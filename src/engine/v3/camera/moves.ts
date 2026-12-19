// Camera library of the v3 shorts. A shot camera is a base { pos, target, fov, roll } followed by moves
// applied in order (HOLD_PUSH always last). Everything is a pure function of the frame inside the shot.
import * as THREE from "three";

export type V3 = [number, number, number];

type Timing = {
  /** resolved start, frames from the shot start (default 0) */
  from?: number;
  /** frames; clamped to the rest of the shot */
  dur?: number;
};
type Pose = { pos?: V3; target?: V3; fov?: number };

export type ResolvedMove = Timing &
  (
    | { type: "HOLD_PUSH"; rate?: number }
    | { type: "SNAP_IN"; to: Pose }
    | { type: "PUNCH_IN_SMALL"; scale?: number }
    | { type: "REVEAL_OUT"; to: Pose }
    | { type: "QUICK_PAN"; toTarget: V3 }
    | { type: "QUICK_TILT"; toTarget: V3 }
    | { type: "TRACK_SLIDE"; offset: V3 }
    | { type: "CRANE_DOWN"; to: Pose }
    /** close-up to vista: the camera lifts straight up and back to `to` */
    | { type: "CRANE_UP"; to: Pose }
    | { type: "FLY_THROUGH"; path: V3[]; targets: V3[]; fov?: number }
    | { type: "HANDHELD_SWAY"; amp?: number; roll?: number }
    /** `actor` is a cast id or the id of a moving world prop */
    | { type: "FOLLOW"; actor: string; lag?: number }
    | { type: "DRIFT"; offset: V3 }
    /** reframe inside a setup (MOTION.md): position, target and lens travel together; `arc` bows the path
     *  sideways by that many metres (+ = camera right) for parallax */
    | { type: "GLIDE"; to: Pose; /** linear: keeps pace with a thrown prop on a linear path */ ease?: "inout" | "out" | "in" | "linear"; arc?: number }
    /** slow orbit about the current target, degrees (+ = camera moves right); applied on top of every move */
    | { type: "ARC"; deg: number }
    /** low rumble: 3 sines at 7-13 Hz across the view; `amp` = fraction of frame width (max 0.012); `ramp` grows it 0 -> amp over the move */
    | { type: "RUMBLE"; amp: number; ramp?: boolean }
  );

export type MoveType = ResolvedMove["type"];

export const DEFAULT_DUR: Partial<Record<MoveType, number>> = {
  SNAP_IN: 6, PUNCH_IN_SMALL: 4, REVEAL_OUT: 40, QUICK_PAN: 5, QUICK_TILT: 4, TRACK_SLIDE: 25, CRANE_DOWN: 45, CRANE_UP: 45, FLY_THROUGH: 38,
  GLIDE: 24,
};

/** drift curve: eases in over the first 15 %, then constant speed (a setup's camera never stops) */
export const softStart = (u: number) => {
  const x = clamp01(u), a = 0.15;
  return x < a ? (x * x) / (2 * a) / (1 - a / 2) : (x - a / 2) / (1 - a / 2);
};
/** moves applied after all others, on top of the framing they produced */
const LAYERED: MoveType[] = ["ARC", "HOLD_PUSH"];
/** moves that author a framing: a layered drift left at frame 0 waits until the last of them lands, so every
 *  glide arrives exactly where it was framed and the orbit and push-in then run around that framing */
const FRAMING: MoveType[] = ["SNAP_IN", "PUNCH_IN_SMALL", "REVEAL_OUT", "QUICK_PAN", "QUICK_TILT", "TRACK_SLIDE", "CRANE_DOWN", "CRANE_UP", "FLY_THROUGH", "GLIDE"];

const clamp01 = (x: number) => Math.min(1, Math.max(0, x));
export const smootherstep = (u: number) => { const x = clamp01(u); return x * x * x * (x * (6 * x - 15) + 10); };
export const easeOutCubic = (u: number) => 1 - Math.pow(1 - clamp01(u), 3);
export const easeOutQuad = (u: number) => 1 - Math.pow(1 - clamp01(u), 2);
export const easeInOutSine = (u: number) => 0.5 - 0.5 * Math.cos(Math.PI * clamp01(u));
/** front-loaded: peak speed at ~20-30 % of the move (REVEAL_OUT, FLY_THROUGH) */
export const easeFront = (u: number) => { const x = clamp01(u); return 1 - Math.pow(1 - x, 2.2) * (1 - 0.35 * x); };

export type CameraState = { pos: THREE.Vector3; target: THREE.Vector3; fov: number; roll: number };

export type CameraBase = { pos: V3; target: V3; fov: number; roll?: number };

type Env = {
  /** frames since the shot started */
  frame: number;
  shotLength: number;
  fps: number;
  aspect: number;
  /** world x of a cast member at a shot-local frame (for FOLLOW) */
  actorX: (id: string, localFrame: number) => number;
};

const v = (a: V3) => new THREE.Vector3(...a);

const curveThrough = (start: THREE.Vector3, pts: V3[]) => {
  const list = pts.map(v);
  if (!list.length) return null;
  if (list[0].distanceTo(start) > 0.05) list.unshift(start.clone());
  return list.length < 2 ? null : new THREE.CatmullRomCurve3(list, false, "centripetal");
};

const rotateView = (s: CameraState, toTarget: V3, u: number, pitchOnly: boolean) => {
  const a = s.target.clone().sub(s.pos), b = v(toTarget).sub(s.pos);
  const polar = (d: THREE.Vector3) => ({ r: d.length(), yaw: Math.atan2(d.x, d.z), pitch: Math.asin(d.y / Math.max(1e-6, d.length())) });
  const pa = polar(a), pb = polar(b);
  let dy = pb.yaw - pa.yaw;
  dy = Math.atan2(Math.sin(dy), Math.cos(dy));
  const yaw = pa.yaw + (pitchOnly ? 0 : dy * u);
  const pitch = pa.pitch + (pb.pitch - pa.pitch) * u;
  const r = pa.r + (pb.r - pa.r) * u;
  s.target.set(Math.sin(yaw) * Math.cos(pitch), Math.sin(pitch), Math.cos(yaw) * Math.cos(pitch)).multiplyScalar(r).add(s.pos);
};

const apply = (s: CameraState, m: ResolvedMove, env: Env) => {
  const from = m.from ?? 0;
  const t = env.frame - from;
  const left = Math.max(1, env.shotLength - from);
  const dur = Math.max(1, Math.min(m.dur ?? DEFAULT_DUR[m.type] ?? left, left));
  const u = clamp01(t / dur);
  const lerpPose = (to: Pose, k: number) => {
    if (to.pos) s.pos.lerp(v(to.pos), k);
    if (to.target) s.target.lerp(v(to.target), k);
    if (to.fov !== undefined) s.fov += (to.fov - s.fov) * k;
  };
  switch (m.type) {
    case "HOLD_PUSH": {
      const k = Math.pow(1 - (m.rate ?? 0.002), Math.max(0, t));
      s.pos.sub(s.target).multiplyScalar(k).add(s.target);
      break;
    }
    case "SNAP_IN":
      if (t > 0) lerpPose(m.to, easeOutCubic(u));
      break;
    case "PUNCH_IN_SMALL":
      if (t > 0) s.fov /= 1 + ((m.scale ?? 1.12) - 1) * easeOutCubic(u);
      break;
    case "REVEAL_OUT":
      if (t > 0) lerpPose(m.to, easeFront(u));
      break;
    case "QUICK_PAN":
      if (t > 0) rotateView(s, m.toTarget, smootherstep(u), false);
      break;
    case "QUICK_TILT":
      if (t > 0) rotateView(s, m.toTarget, smootherstep(u), true);
      break;
    case "TRACK_SLIDE": {
      const o = v(m.offset).multiplyScalar(t > 0 ? easeOutQuad(u) : 0);
      s.pos.add(o);
      s.target.add(o);
      break;
    }
    case "DRIFT": {
      const o = v(m.offset).multiplyScalar(u);
      s.pos.add(o);
      s.target.add(o);
      break;
    }
    case "CRANE_DOWN":
    case "CRANE_UP": {
      if (t <= 0) break;
      const k = easeInOutSine(u);
      const end = m.to.pos ? v(m.to.pos) : s.pos.clone();
      const mid = s.pos.clone().lerp(end, 0.5).add(new THREE.Vector3(0, m.type === "CRANE_UP" ? 0.4 : 1.5, 0));
      const p = new THREE.CatmullRomCurve3([s.pos.clone(), mid, end]).getPoint(k);
      lerpPose({ target: m.to.target, fov: m.to.fov }, k);
      s.pos.copy(p);
      break;
    }
    case "FLY_THROUGH": {
      if (t <= 0) break;
      const k = easeFront(u);
      const path = curveThrough(s.pos, m.path);
      const look = curveThrough(s.target, m.targets);
      if (path) s.pos.copy(path.getPointAt(k));
      if (look) s.target.copy(look.getPointAt(k));
      if (m.fov !== undefined) s.fov += (m.fov - s.fov) * k;
      break;
    }
    case "FOLLOW": {
      const dx = (env.actorX(m.actor, env.frame) - env.actorX(m.actor, from)) * (t > 0 ? (m.lag ?? 0.7) : 0);
      s.pos.x += dx;
      s.target.x += dx;
      break;
    }
    case "GLIDE": {
      if (t <= 0) break;
      const k = m.ease === "out" ? easeOutCubic(u) : m.ease === "in" ? u * u * u : m.ease === "linear" ? u : smootherstep(u);
      if (m.to.pos) {
        const a = s.pos.clone(), b = v(m.to.pos);
        const p = a.clone().lerp(b, k);
        if (m.arc) {
          const side = b.clone().sub(a).cross(new THREE.Vector3(0, 1, 0)).normalize();
          // side = travel x up: camera right when travelling forward
          p.addScaledVector(side, m.arc * 4 * k * (1 - k));
        }
        s.pos.copy(p);
      }
      if (m.to.target) s.target.lerp(v(m.to.target), k);
      if (m.to.fov !== undefined) s.fov += (m.to.fov - s.fov) * k;
      break;
    }
    case "ARC": {
      const ang = ((m.deg * Math.PI) / 180) * softStart(u);
      const d = s.pos.clone().sub(s.target);
      d.applyAxisAngle(new THREE.Vector3(0, 1, 0), ang);
      s.pos.copy(s.target).add(d);
      break;
    }
    case "RUMBLE": {
      if (t < 0 || t > dur) break;
      const sec = env.frame / env.fps;
      const d = s.pos.distanceTo(s.target);
      const width = 2 * d * Math.tan((s.fov * Math.PI) / 360) * env.aspect;
      const wave = (a: number) => 0.5 * Math.sin(2 * Math.PI * 7 * sec + a) + 0.3 * Math.sin(2 * Math.PI * 10 * sec + 1.7 + a) + 0.2 * Math.sin(2 * Math.PI * 13 * sec + 4.1 + a);
      const amp = Math.min(m.amp, 0.012) * width * (m.ramp ? u : 1);
      const fwd = s.target.clone().sub(s.pos).normalize();
      const right = fwd.clone().cross(new THREE.Vector3(0, 1, 0)).normalize();
      const up = right.clone().cross(fwd).normalize();
      const o = right.multiplyScalar(amp * wave(0)).add(up.multiplyScalar(amp * 0.7 * wave(2.3)));
      s.pos.add(o);
      s.target.add(o);
      break;
    }
    case "HANDHELD_SWAY": {
      const sec = env.frame / env.fps;
      const d = s.pos.distanceTo(s.target);
      const width = 2 * d * Math.tan((s.fov * Math.PI) / 360) * env.aspect;
      const wave = (a: number) => 0.6 * Math.sin(2 * Math.PI * 0.45 * sec + a) + 0.4 * Math.sin(2 * Math.PI * 0.71 * sec + 1.3 + a);
      const right = s.target.clone().sub(s.pos).cross(new THREE.Vector3(0, 1, 0)).normalize();
      const o = right.multiplyScalar((m.amp ?? 0.02) * width * wave(0));
      s.pos.add(o);
      s.target.add(o);
      s.roll += (m.roll ?? 0.5) * wave(2.1);
      break;
    }
  }
};

export const evalCamera = (base: CameraBase, moves: ResolvedMove[], env: Env): CameraState => {
  const s: CameraState = { pos: v(base.pos), target: v(base.target), fov: base.fov, roll: base.roll ?? 0 };
  for (const m of moves) if (!LAYERED.includes(m.type) && m.type !== "RUMBLE") apply(s, m, env);
  const spans = moves.filter((m) => FRAMING.includes(m.type)).map((m) => [m.from ?? 0, (m.from ?? 0) + (m.dur ?? DEFAULT_DUR[m.type] ?? 0)] as [number, number]);
  const te = driftFrame(env.frame, spans);
  for (const t of LAYERED) for (const m of moves) if (m.type === t) apply(s, m.from ? m : { ...m, from: 0 }, m.from ? env : { ...env, frame: te });
  for (const m of moves) if (m.type === "RUMBLE") apply(s, m, env); // real clock, never the drift clock
  return s;
};

/** Drift clock of a layered move left at the shot start: it runs from frame 0, fades back to zero while a framing
 *  move plays (so a glide lands exactly on its framing) and restarts when it lands. The camera never freezes. */
export const driftFrame = (frame: number, spans: [number, number][]) => {
  let seg = 0;
  for (const [a, b] of [...spans].sort((x, y) => x[0] - y[0])) {
    if (frame < a) break;
    if (frame < b) return Math.max(0, a - seg) * (1 - smootherstep((frame - a) / Math.max(1, b - a)));
    seg = Math.max(seg, b);
  }
  return frame - seg;
};

export const placeCamera = (cam: THREE.PerspectiveCamera, s: CameraState) => {
  cam.position.copy(s.pos);
  cam.up.set(0, 1, 0);
  cam.lookAt(s.target);
  if (s.roll) cam.rotateZ((s.roll * Math.PI) / 180);
  cam.fov = s.fov;
  cam.near = 0.1;
  cam.far = 900;
  cam.updateProjectionMatrix();
  cam.updateMatrixWorld(true);
};
