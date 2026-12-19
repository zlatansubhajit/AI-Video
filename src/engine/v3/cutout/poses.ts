// Every motion is a pure function of (local frame, seed, params, geometry). Positions are in HD relative to
// the hip point, x = forward, y = up. Two-handed tools are posed by where the grip is and which way the tool
// points; the arms are then solved to reach it.
import type { ActionName, Pose, PoseParams, RigGeom } from "./types";
import events from "./action_events.json";

const D = Math.PI / 180;
const TAU = Math.PI * 2;
type V = [number, number];

export const ACTION_EVENTS = events as unknown as Record<string, { period: number; impact: number; clod?: number }>;

const clamp = (x: number, a: number, b: number) => Math.min(b, Math.max(a, x));
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const smooth = (t: number) => { const x = clamp(t, 0, 1); return x * x * (3 - 2 * x); };
const mod = (a: number, n: number) => ((a % n) + n) % n;
export const hash = (a: number, b = 0) => {
  const s = Math.sin(a * 127.1 + b * 311.7) * 43758.5453;
  return s - Math.floor(s);
};

/** keyframed value: [[frame, value], ...], eased between keys, looping at `period` */
const keys = <T extends number[]>(t: number, period: number, k: [number, T][]): T => {
  const f = mod(t, period);
  let i = k.length - 1;
  while (i > 0 && k[i][0] > f) i--;
  const [f0, v0] = k[i];
  const [f1, v1] = i + 1 < k.length ? k[i + 1] : [period, k[0][1]];
  const u = smooth((f - f0) / Math.max(1e-6, f1 - f0));
  return v0.map((v, j) => lerp(v, v1[j], u)) as T;
};

const dirAngle = (x: number, y: number) => Math.atan2(x, -y);
const wrap = (a: number) => mod(a + Math.PI, TAU) - Math.PI;

/** two-bone IK: shoulder + elbow angles that put the hand on the target (clamped to reach). Without `bend`, the
 *  elbow takes the side nearer a pole out and down from the shoulder (away from the body centre), so it never
 *  crosses the torso */
export const reach = (sx: number, sy: number, tx: number, ty: number, seg: number, bend?: number): [number, number] => {
  const dx = tx - sx, dy = ty - sy;
  const d = clamp(Math.hypot(dx, dy), 0.08, seg * 2 - 0.002);
  const base = dirAngle(dx, dy);
  const alpha = Math.acos(clamp((seg * seg + d * d - seg * seg) / (2 * seg * d), -1, 1));
  if (bend === undefined) {
    const out = sx >= 0 ? 1 : -1, px = sx + out * seg, py = sy - seg;
    const elbow = (b: number) => [sx + seg * Math.sin(base + b * alpha), sy - seg * Math.cos(base + b * alpha)];
    const far = (b: number) => { const [ex, ey] = elbow(b); return Math.hypot(ex - px, ey - py); };
    bend = far(-1) <= far(1) ? -1 : 1;
  }
  const s = base + bend * alpha;
  const ex = sx + seg * Math.sin(s), ey = sy - seg * Math.cos(s);
  const hx = sx + d * Math.sin(base), hy = sy - d * Math.cos(base);
  return [s, wrap(dirAngle(hx - ex, hy - ey) - s)];
};

/** hand position for given arm angles */
export const handPos = (sx: number, sy: number, a: [number, number], seg: number): V => [
  sx + seg * Math.sin(a[0]) + seg * Math.sin(a[0] + a[1]),
  sy - seg * Math.cos(a[0]) - seg * Math.cos(a[0] + a[1]),
];

const rest = (): Pose => ({
  rootDx: 0, rootDy: 0, lean: 0, bob: 0,
  // soft elbows at rest: the noodle arms hang in a slight arc, not as straight sticks
  arm: { back: [-11 * D, -20 * D], front: [11 * D, 20 * D] },
  leg: { back: [-5 * D, 0], front: [5 * D, 0] },
  prop: null, headTilt: 0, rock: 0, seatHip: null, maskLift: 0,
});

const deg = (s: number, e: number): [number, number] => [s * D, e * D];

type Ctx = { t: number; seed: number; geom: RigGeom; params: PoseParams; dist: number };

/** both hands on a long tool: back hand at the grip, front hand `spread` further along the shaft */
const twoHanded = (p: Pose, c: Ctx, gx: number, gy: number, angle: number, spread: number) => {
  const g = c.geom;
  p.arm.back = reach(-g.shoulderX, g.shoulderY, gx, gy, g.armSeg);
  const [hx, hy] = handPos(-g.shoulderX, g.shoulderY, p.arm.back, g.armSeg);
  p.arm.front = reach(g.shoulderX, g.shoulderY, hx + spread * Math.cos(angle), hy + spread * Math.sin(angle), g.armSeg);
  p.prop = { hand: "back", angle, behind: angle > 70 * D };
};

/** the lute bowl on the lap (HD from the hip) and its resting angle once the music stops */
const LUTE_GRIP: V = [-0.25, 0.25];
const LUTE_REST = 18;

const frontTo = (p: Pose, c: Ctx, x: number, y: number, bend?: number) => { p.arm.front = reach(c.geom.shoulderX, c.geom.shoulderY, x, y, c.geom.armSeg, bend); };
const backTo = (p: Pose, c: Ctx, x: number, y: number, bend?: number) => { p.arm.back = reach(-c.geom.shoulderX, c.geom.shoulderY, x, y, c.geom.armSeg, bend); };

// walk: 1.4 HD per cycle of two steps (0.7 HD a step): short steps; the swing angle follows from the leg length
const stride = (action: Stride) => (action === "walk" ? 1.4 : action === "run" ? 2.6 : 1.1);
/** natural ground speed in HD per frame (stride length / stride time: feet do not skate) */
export type Stride = "walk" | "run" | "sneak";
export const speedOf = (action: Stride) => stride(action) / ACTION_EVENTS[action].period;

const ACTIONS: Record<ActionName, (c: Ctx) => Pose> = {
  idle: ({ t, seed }) => {
    const p = rest();
    // still by default (MOTION.md): only a faint breath, no arm swing
    p.bob = 0.004 * Math.sin((t / 90 + hash(seed)) * TAU);
    p.arm.back = [-10 * D, -20 * D];
    p.arm.front = [10 * D, 20 * D];
    return p;
  },
  walk: (c) => {
    const p = rest();
    const u = mod(c.dist / stride("walk") + hash(c.seed), 1) * TAU;
    const co = Math.cos(u), si = Math.sin(u);
    // like the reference cartoons: short quick steps on nearly straight stick legs, an upright body with a small bob,
    // arms that barely swing. Only the stepping leg bends (the knee lifts it clear); the planted leg stays straight.
    const swingF = Math.max(0, -si), swingB = Math.max(0, si);
    if (c.params.frontal) {
      // toward or away from the lens: the legs stay under the hips and take turns lifting (hip half the knee bend
      // keeps the foot under the hip), the body sways onto the planted leg and rocks a little
      p.leg.front = [14 * swingF * D, 28 * swingF * D];
      p.leg.back = [14 * swingB * D, 28 * swingB * D];
      p.rootDx = 0.03 * co;
      p.rock = 2.2 * co * D;
      p.bob = 0.018 * (1 - Math.abs(co));
      p.arm.front = deg(12 + 5 * co, 48);
      p.arm.back = deg(-12 + 5 * co, -48);
      return p;
    }
    // the planted foot sweeps 0.35 HD either side of the hip: asin of that over the leg (2 segments), so long-legged
    // cards take the same short steps instead of a wide scissor
    const sw = Math.asin(Math.min(0.6, stride("walk") / 4 / (2 * c.geom.legSeg)));
    p.hipX = 0.03;
    p.leg.front = [sw * co, (3 + 22 * swingF) * D];
    p.leg.back = [-sw * co, (3 + 22 * swingB) * D];
    // weight: the body rises over the passing leg and settles onto each step
    p.bob = 0.02 * (1 - Math.abs(co));
    p.squash = -0.015 * Math.cos(2 * u);
    p.lean = 3 * D;
    p.headTilt = -0.015 * Math.sin(2 * u);
    // elbows bent: the hands ride by the hips, so the arms never read as a second pair of legs
    p.arm.front = deg(10 - 12 * co, 50);
    p.arm.back = deg(-6 + 12 * co, 50);
    return p;
  },
  /** sprint (E4, indian_mom_6am): 20 degree lean, long strides at about twice the walk cadence, knees high, arms
   *  pumping with bent elbows; frontal (toward the lens) the knees come up in turn and the body rocks harder */
  run: (c) => {
    const p = rest();
    const u = mod(c.dist / stride("run") + hash(c.seed), 1) * TAU;
    const co = Math.cos(u), si = Math.sin(u);
    const swingF = Math.max(0, -si), swingB = Math.max(0, si);
    p.lean = 20 * D;
    p.bob = 0.04 * (1 - Math.abs(co));
    p.squash = -0.025 * Math.cos(2 * u);
    p.headTilt = -0.02 * Math.sin(2 * u);
    if (c.params.frontal) {
      p.leg.front = [40 * swingF * D, 75 * swingF * D];
      p.leg.back = [40 * swingB * D, 75 * swingB * D];
      p.rootDx = 0.05 * co;
      p.rock = 4 * co * D;
      p.arm.front = deg(20 + 35 * co, 95);
      p.arm.back = deg(-20 + 35 * co, -95);
      return p;
    }
    const sw = Math.asin(Math.min(0.85, stride("run") / 4 / (2 * c.geom.legSeg)));
    p.hipX = 0.05;
    p.leg.front = [sw * co, (8 + 70 * swingF) * D];
    p.leg.back = [-sw * co, (8 + 70 * swingB) * D];
    p.arm.front = deg(10 - 45 * co, 95);
    p.arm.back = deg(-10 + 45 * co, 95);
    return p;
  },
  sneak: (c) => {
    const p = rest();
    const u = mod(c.dist / stride("sneak") + c.t / 360 + hash(c.seed), 1) * TAU;
    const si = Math.sin(u), co = Math.cos(u);
    p.leg.front = [(10 * co + 52 * Math.max(0, -si)) * D, 85 * Math.max(0, -si) * D];
    p.leg.back = [(-10 * co + 52 * Math.max(0, si)) * D, 85 * Math.max(0, si) * D];
    p.lean = 10 * D;
    p.bob = 0.03 * Math.abs(si);
    const g = c.geom;
    frontTo(p, c, g.shoulderX + 0.55, g.shoulderY - 0.35 + 0.03 * si);
    backTo(p, c, 0.25, g.shoulderY - 0.5);
    p.prop = { hand: "front", angle: (-90 + 8 * Math.sin((c.t / 30) * 0.9 * TAU - 0.8)) * D };
    return p;
  },
  dig: (c) => {
    const p = rest();
    const [gx, gy, ang, lean, knee] = keys<[number, number, number, number, number]>(c.t, ACTION_EVENTS.dig.period, [
      [0, [-0.25, 0.55, -35, 8, 6]], [7, [0.0, 1.05, 128, -8, 2]], [11, [-0.1, 0.5, -55, 22, 24]],
      [17, [-0.35, 0.35, -28, 26, 34]], [21, [-0.05, 0.8, 32, -2, 6]],
    ]);
    p.lean = lean * D;
    p.leg.front = deg(14 + knee * 0.4, knee);
    p.leg.back = deg(-14, knee * 0.7);
    twoHanded(p, c, gx, gy, ang * D, 0.85);
    return p;
  },
  swing_pick: (c) => {
    const p = rest();
    const [gx, gy, ang, lean, knee] = keys<[number, number, number, number, number]>(c.t, ACTION_EVENTS.swing_pick.period, [
      [0, [0.0, 0.6, 25, 4, 6]], [9, [-0.05, 1.45, 128, -10, 2]], [14, [0.05, 0.4, -48, 26, 26]], [19, [0.05, 0.4, -50, 25, 26]],
    ]);
    p.lean = lean * D;
    p.leg.front = deg(16, knee);
    p.leg.back = deg(-14, knee * 0.6);
    twoHanded(p, c, gx, gy, ang * D, 0.75);
    return p;
  },
  spoon_dig: (c) => {
    const p = rest();
    const [x, y, ang] = keys<[number, number, number]>(c.t, ACTION_EVENTS.spoon_dig.period, [[0, [0.85, -0.05, -35]], [5, [0.95, -0.45, -75]], [9, [0.75, -0.2, -20]]]);
    p.lean = 24 * D;
    p.leg.front = deg(48, 78);
    p.leg.back = deg(-6, 68);
    frontTo(p, c, x, y);
    backTo(p, c, 0.15, 0.1);
    p.prop = { hand: "front", angle: ang * D };
    return p;
  },
  hammer: (c) => {
    const p = rest();
    const [x, y, ang, lean] = keys<[number, number, number, number]>(c.t, ACTION_EVENTS.hammer.period, [
      [0, [0.95, 0.95, 20, 3]], [8, [0.85, 1.75, 100, -4]], [10, [1.15, 0.85, -8, 8]], [12, [1.08, 0.92, 4, 6]],
    ]);
    p.lean = lean * D;
    frontTo(p, c, x, y);
    p.prop = { hand: "front", angle: ang * D, behind: ang > 80 };
    return p;
  },
  shrug: ({ t }) => {
    const p = rest();
    const u = smooth(t / 12);
    p.bob = 0.05 * u;
    p.arm.front = [lerp(11, 42, u) * D, lerp(5, 92, u) * D];
    p.arm.back = [lerp(-11, -42, u) * D, lerp(-5, -92, u) * D];
    p.headTilt = 0.05 * u;
    p.squash = 0.05 * Math.sin(Math.PI * Math.min(1, t / 12)) - 0.03 * Math.max(0, Math.sin(Math.PI * Math.min(1, (t - 12) / 6)));
    return p;
  },
  megaphone_yell: (c) => {
    const p = rest();
    const g = c.geom;
    p.lean = -6 * D;
    frontTo(p, c, 0.42, g.headY - 0.34);
    p.prop = { hand: "front", angle: 8 * D };
    const pump = (c.params.pumps ?? []).reduce((m, f) => (c.t >= f && c.t < f + 8 ? Math.max(m, Math.sin(((c.t - f) / 8) * Math.PI)) : m), 0);
    p.arm.back = deg(-40 - 75 * pump, -70 - 20 * pump);
    p.bob = 0.04 * pump;
    return p;
  },
  lantern_hold: (c) => {
    const p = rest();
    frontTo(p, c, 0.95, c.geom.shoulderY - 0.25);
    p.prop = { hand: "front", angle: (-90 + 6 * Math.sin((c.t / 30) * 0.9 * TAU)) * D };
    return p;
  },
  tremble: (c) => {
    const p = rest();
    frontTo(p, c, 0.45, c.geom.shoulderY - 0.45);
    backTo(p, c, -0.05, c.geom.shoulderY - 0.5);
    p.leg.front = deg(3, 10);
    p.leg.back = deg(-3, 10);
    c.params.tremble = true;
    return p;
  },
  sit_rock: (c) => {
    const p = rest();
    p.seatHip = 0.95;
    p.seatLegs = true;
    p.leg.front = deg(88, 86);
    p.leg.back = deg(70, 72);
    p.rock = 0; // no idle rocking (MOTION.md)
    p.lean = -6 * D;
    frontTo(p, c, 0.75, 0.2);
    backTo(p, c, 0.25, 0.2);
    return p;
  },
  /** astride a side-view mount: hip on the saddle, the near leg hangs down the flank to the stirrup, the far leg is
   *  hidden behind the horse; hands forward on the reins */
  ride: (c) => {
    const p = ACTIONS.sit_rock(c);
    p.lean = 0;
    p.seatLegs = false;
    p.leg.front = deg(14, 22);
    p.leg.back = deg(14, 22);
    p.noBackLeg = true;
    // both hands forward together on the reins, a small bob with the gait
    const b = 0.02 * Math.sin((c.t / 10) * TAU);
    frontTo(p, c, 0.88, 0.36 + b);
    backTo(p, c, 0.72, 0.34 + b);
    return p;
  },
  /** a broom in both hands, bristles on the ground ahead: draw back, sweep forward (period 14 = one swish) */
  sweep: (c) => {
    const p = rest();
    const u = mod(c.t + 14 * hash(c.seed), 14) / 14;
    const k = u < 0.4 ? smooth(u / 0.4) : 1 - smooth((u - 0.4) / 0.6);
    p.lean = (16 + 6 * k) * D;
    p.leg.front = deg(14, 12);
    p.leg.back = deg(-12, 8);
    twoHanded(p, c, lerp(0.0, 0.4, k), lerp(0.62, 0.5, k), lerp(-62, -76, k) * D, 0.42);
    return p;
  },
  /** shoulder into a heavy gate leaf: wind-up back 3f, shove 6f with a 35 degree lean, then hold the push */
  push_gate: (c) => {
    const p = rest();
    const u = c.t < 3 ? -smooth(c.t / 3) * 0.3 : smooth((c.t - 3) / 6);
    p.lean = lerp(-6, 35, Math.max(0, u)) * D + (u < 0 ? -8 * D * -u : 0);
    p.leg.front = deg(lerp(5, 24, Math.max(0, u)), 18);
    p.leg.back = deg(lerp(-5, -30, Math.max(0, u)), 6);
    const y = c.geom.shoulderY - 0.05;
    frontTo(p, c, lerp(0.75, 1.02, Math.max(0, u)), y);
    backTo(p, c, lerp(0.6, 0.9, Math.max(0, u)), y - 0.06);
    return p;
  },
  /** a real kneel: a small rise (2f), the hips drop over 6f until the knees hit the ground in front of the body,
   *  thighs sloping forward, shins flat on the ground behind (a crisp knee corner, the far knee a little behind),
   *  a squash on landing; hands come to the thighs (params.plead: clasped up in front of the chest) */
  kneel: (c) => {
    const p = rest();
    const t = c.params.down ? 99 : c.t;
    const up = t < 2 ? Math.sin((t / 2) * Math.PI) : 0;
    const u = smooth((t - 2) / 6);
    p.leg.front = deg(lerp(5, 24, u), lerp(0, 114, u));
    p.leg.back = deg(lerp(-5, 12, u), lerp(0, 102, u));
    p.rootDy = 0.06 * up;
    p.squash = t >= 8 ? -0.12 * Math.exp(-0.5 * (t - 8)) * Math.cos(1.2 * (t - 8)) : 0;
    p.lean = 10 * D * u;
    if (c.params.plead) {
      frontTo(p, c, 0.5, c.geom.shoulderY - 0.15);
      backTo(p, c, 0.38, c.geom.shoulderY - 0.12);
    } else {
      frontTo(p, c, 0.5, lerp(0.1, 0.02, u));
      backTo(p, c, 0.3, lerp(0.1, 0.02, u));
    }
    return p;
  },
  /** the knees buckle (5f) and the whole body flops over sideways onto the ground (7f), a bounce and a squash */
  flop: (c) => {
    const p = rest();
    const t = c.params.down ? 99 : c.t;
    const b = smooth(t / 5), u = smooth((t - 5) / 7);
    p.leg.front = deg(lerp(5, 30, b), lerp(0, 60, b) * (1 - u));
    p.leg.back = deg(lerp(-5, 10, b), lerp(0, 50, b) * (1 - u));
    p.rock = -86 * D * u;
    p.arm.front = deg(lerp(11, 160, u), 30 * u);
    p.arm.back = deg(lerp(-11, 130, u), 20 * u);
    p.rootDy = t > 12 && t < 17 ? 0.05 * Math.sin(((t - 12) / 5) * Math.PI) : 0;
    p.squash = t >= 12 ? -0.14 * Math.exp(-0.5 * (t - 12)) * Math.cos(1.2 * (t - 12)) : 0;
    return p;
  },
  /** cowering: crouched low, both arms up over the head, trembling */
  cower: (c) => {
    const p = rest();
    const u = smooth(c.t / 6);
    // the crouch outweighs a shocked face's recoil: the body still folds forward
    p.lean = 40 * D * u;
    p.leg.front = deg(lerp(5, 62, u), 124 * u);
    p.leg.back = deg(lerp(-5, 22, u), 112 * u);
    const hy = c.geom.headY;
    // forearms up over the head, elbows out in front of the face
    frontTo(p, c, lerp(0.4, 0.62, u), lerp(0.2, hy + 0.25, u));
    backTo(p, c, lerp(0.2, 0.4, u), lerp(0.2, hy + 0.42, u));
    c.params.tremble = true;
    return p;
  },
  /** seated, then tips over backward off the seat in 9 frames and stays down, feet in the air (seated false: from standing) */
  topple: (c) => {
    const p = c.params.seated === false ? rest() : ACTIONS.sit_rock(c);
    const t = c.params.down ? 99 : c.t;
    const u = smooth(t / 9);
    p.rock = 92 * D * u;
    p.seatLegs = u < 0.05;
    p.lean = lerp(p.lean, -4 * D, u);
    p.arm.front = deg(lerp(30, 150, u), 25 * u);
    p.arm.back = deg(lerp(-20, 120, u), 15 * u);
    p.leg.front = deg(lerp(88, 70, u), lerp(86, 40, u));
    p.leg.back = deg(lerp(70, 55, u), lerp(72, 30, u));
    // one small bounce on landing
    p.rootDy = t > 9 && t < 15 ? 0.05 * Math.sin(((t - 9) / 6) * Math.PI) : 0;
    // the landing squashes and rings out
    p.squash = t >= 9 ? -0.15 * Math.exp(-0.5 * (t - 9)) * Math.cos(1.2 * (t - 9)) : 0;
    return p;
  },
  /** asleep on the back (params.bedH, params.dangle), the head away from the facing side; the chest heaves every 75 frames.
   *  Hand keys still work: a flex or hands behind the head carry over from a standing pose */
  sleep: (c) => {
    const p = rest();
    p.seatHip = 0;
    p.rock = 90 * D;
    p.rootDx = (c.params.bedH ?? 0) + Math.max(0.46, c.geom.shoulderX + 0.06); // HD, up from the mattress once the rig lies down
    p.leg.front = c.params.dangle ? deg(4, 88) : deg(52, 104);
    p.leg.back = c.params.dangle ? deg(-2, 80) : deg(0, 4);
    p.squash = -0.035 * Math.sin((c.t / 75 + hash(c.seed)) * TAU);
    return p;
  },
  /** bolt upright out of `sleep` in the same place: the trunk swings up, the legs stay where they lay (key it with blend 5) */
  sit_up: (c) => {
    const p = rest();
    p.seatHip = 0;
    p.rootDy = (c.params.bedH ?? 0) + 0.12;
    p.leg.front = c.params.dangle ? deg(88, 88) : deg(86, 4);
    p.leg.back = c.params.dangle ? deg(80, 80) : deg(84, 2);
    backTo(p, c, -0.45, 0.12);
    frontTo(p, c, 0.5, 0.2);
    return p;
  },
  count_coins: (c) => {
    const p = c.params.seated === false ? rest() : ACTIONS.sit_rock(c);
    const u = (c.t / ACTION_EVENTS.count_coins.period) * TAU;
    const pass = 0.5 + 0.5 * Math.sin(u);
    const hy = c.params.handY ?? 0.42;
    frontTo(p, c, 0.5 + 0.28 * pass, hy + 0.1 * Math.max(0, Math.cos(u)));
    backTo(p, c, 0.2 + 0.18 * pass, hy - 0.1);
    p.prop = { hand: "front", angle: 0 };
    p.headTilt = 0.04 * Math.sin(u * 0.5);
    return p;
  },
  /** a paper or object held still in front of the chest, read by the character (no hand motion) */
  hold: (c) => {
    const p = c.params.seated === true ? ACTIONS.sit_rock(c) : rest();
    p.rock = 0;
    const hy = c.params.handY ?? 0.55;
    frontTo(p, c, 0.62, hy);
    backTo(p, c, 0.36, hy - 0.1);
    p.prop = { hand: "front", angle: 0 };
    p.bob = 0.003 * Math.sin((c.t / 90) * TAU);
    return p;
  },
  /** glass held at the mouth (seated unless params.seated is false); small sips every 50 frames */
  sip: (c) => {
    const p = c.params.seated === false ? rest() : ACTIONS.sit_rock(c);
    const g = c.geom;
    p.rock = 0;
    const tip = Math.max(0, Math.sin((mod(c.t, 50) / 50) * TAU));
    // hand in front of the chin, elbow down by the side; the glass tips toward the mouth on each sip
    frontTo(p, c, 0.62 - 0.04 * tip, g.headY - 0.62 + 0.05 * tip);
    backTo(p, c, 0.25, 0.25);
    p.prop = { hand: "front", angle: (-90 + 22 * tip) * D };
    p.headTilt = -0.06 * tip;
    return p;
  },
  /** a tea cup at the lips (seated unless params.seated is false): the rim rests on the mouth corner, the hand
   *  under the cup; it tips up into a slow sip every 60 frames while the head tips back a little */
  sip_tea: (c) => {
    const p = c.params.seated === false ? rest() : ACTIONS.sit_rock(c);
    const g = c.geom;
    p.rock = 0;
    const tip = 0.5 - 0.5 * Math.cos((mod(c.t, 60) / 60) * TAU);
    // the cup comes up from the table at his side to the lips over the first 14 frames
    const lift = smooth(c.t / 14);
    const rim: V = [lerp(0.95, 0.07, lift), lerp(0.55, g.headY - 0.24, lift)];
    const a = (-90 + 18 * lift + 22 * tip) * D;
    if (c.params.lap) p.lap = { id: c.params.lap, at: LUTE_GRIP, angle: LUTE_REST * D };
    p.prop = { hand: "front", angle: a, at: rim };
    frontTo(p, c, rim[0] + 0.2 * Math.cos(a) + 0.07, rim[1] + 0.2 * Math.sin(a));
    backTo(p, c, 0.3, 0.3);
    p.headTilt = 0.05 * tip;
    return p;
  },
  /** seated lute (pipa) player: the bowl on the lap, the neck up past the front shoulder. The near hand holds the
   *  neck and steps along it; the far hand crosses in front of the body and strums every 12 frames
   *  (params.muted: it rests flat on the strings, the music has stopped) */
  play_lute: (c) => {
    const p = ACTIONS.sit_rock(c);
    p.rock = 0;
    // muted: the neck sinks from 52 degrees to rest across the lap over 10 frames
    const a = (c.params.muted ? lerp(52, LUTE_REST, smooth(c.t / 10)) : 52) * D, ax = Math.cos(a), ay = Math.sin(a);
    const [gx, gy] = LUTE_GRIP;
    p.prop = { hand: "front", angle: a, at: [gx, gy] };
    const along = (d: number, side = 0): V => [gx + d * ax - side * ay, gy + d * ay + side * ax];
    const fret = c.params.muted ? 1.5 : 1.5 + 0.06 * Math.sin((c.t / 36 + hash(c.seed)) * TAU);
    frontTo(p, c, ...along(fret, 0.02));
    // strum: a quick stroke across the strings (4 frames), a slower return (8 frames)
    const u = mod(c.t, 12) / 12;
    const s = c.params.muted ? 0 : u < 0.33 ? lerp(0.12, -0.12, smooth(u / 0.33)) : lerp(-0.12, 0.12, smooth((u - 0.33) / 0.67));
    backTo(p, c, ...along(0.62, s + 0.03));
    p.backArmFront = true;
    p.headTilt = c.params.muted ? 0 : 0.035 * Math.sin((c.t / 48) * TAU);
    return p;
  },
  plow_push: (c) => {
    const p = rest();
    const u = (c.t / ACTION_EVENTS.plow_push.period) * TAU;
    p.lean = 20 * D;
    p.leg.front = deg(26 + 16 * Math.sin(u), 34 + 20 * Math.max(0, Math.sin(u)));
    p.leg.back = deg(-24 - 8 * Math.sin(u), 10);
    frontTo(p, c, 1.05, 0.45 + 0.03 * Math.sin(u * 2));
    backTo(p, c, 0.8, 0.55 + 0.03 * Math.sin(u * 2));
    p.rootDx = 0.03 * Math.sin(u * 2);
    return p;
  },
  unmask: (c) => {
    const p = rest();
    const u = smooth(c.t / 18);
    p.maskLift = u;
    const g = c.geom;
    frontTo(p, c, lerp(0.35, 0.95, u), lerp(g.headY, g.headY + 0.55, u));
    backTo(p, c, -0.7, 0.35);
    p.prop = { hand: "back", angle: 68 * D };
    return p;
  },
  point: (c) => {
    const p = rest();
    const a = (c.params.angle ?? 88) * D;
    const u = smooth(c.t / 5);
    p.arm.front = [lerp(11 * D, a, u), lerp(5 * D, 0, u)];
    p.lean = 3 * D * u;
    return p;
  },
  wave: ({ t }) => {
    const p = rest();
    p.arm.front = [150 * D, (20 + 28 * Math.sin((t / 12) * TAU)) * D];
    return p;
  },
  cheer: ({ t, seed }) => {
    const p = rest();
    const w = Math.sin((t / 14 + hash(seed)) * TAU);
    p.arm.front = deg(138 + 8 * w, 22);
    p.arm.back = deg(-138 - 8 * w, -22);
    p.bob = 0.04 * Math.max(0, w);
    p.squash = 0.04 * w;
    return p;
  },
  peek: (c) => {
    const p = rest();
    const u = smooth(c.t / 8);
    p.lean = 30 * D * u;
    p.leg.front = deg(14, 22 * u);
    p.leg.back = deg(-8, 18 * u);
    p.arm.front = deg(lerp(11, 40, u), 20 * u);
    p.arm.back = deg(lerp(-11, 5, u), 10 * u);
    return p;
  },
  crouch: (c) => {
    const p = rest();
    const u = smooth(c.t / 7);
    p.lean = 22 * D * u;
    p.leg.front = deg(lerp(5, 62, u), 118 * u);
    p.leg.back = deg(lerp(-5, 18, u), 104 * u);
    const [x, y] = [0.95 + 0.07 * Math.sin((c.t / 10) * TAU), lerp(0.2, -0.35, u)];
    frontTo(p, c, x, y);
    p.arm.back = deg(-15, 20);
    return p;
  },
  hands_back: () => {
    const p = rest();
    p.arm.front = deg(-8, -28);
    p.arm.back = deg(8, 28);
    return p;
  },
  carry: (c) => {
    // tool resting on the shoulder; combine with walk through `carry` on the actor
    const p = rest();
    frontTo(p, c, 0.55, c.geom.shoulderY - 0.2);
    p.prop = { hand: "front", angle: 142 * D };
    return p;
  },
};

export const poseFor = (action: ActionName, t: number, seed: number, geom: RigGeom, params: PoseParams = {}, dist = 0): Pose => {
  const fn = ACTIONS[action];
  if (!fn) throw new Error(`unknown action "${action}"`);
  const prm = { ...params };
  const p = fn({ t, seed, geom, params: prm, dist });
  if (prm.lean) p.lean += prm.lean * D;
  if (prm.noArms) p.noArms = true;
  if (prm.tremble) {
    const s = t / 30;
    p.rootDx += 0.012 * (Math.sin(TAU * 5.3 * s) + 0.6 * Math.sin(TAU * 7.1 * s + 1));
  }
  if (prm.hopAt !== undefined) {
    const h = t - prm.hopAt;
    if (h >= 0 && h < 4) p.rootDy += 0.08 * Math.sin(((h + 0.5) / 4) * Math.PI);
    // crouch before the take-off, stretch in the air, squash on landing
    if (h >= -2 && h < 10) p.squash = (p.squash ?? 0) + (h < 0 ? -0.06 : h < 4 ? 0.1 * Math.sin(((h + 0.5) / 4) * Math.PI) : -0.1 * Math.exp(-0.6 * (h - 4)) * Math.cos(1.3 * (h - 4)));
  }
  return p;
};

/** carrying a tool on the shoulder while walking: walking legs, carry arms */
export const withCarry = (walk: Pose, t: number, seed: number, geom: RigGeom): Pose => {
  const c = poseFor("carry", t, seed, geom);
  walk.arm.front = c.arm.front;
  walk.prop = c.prop;
  return walk;
};

/** blend joint angles for a short transition between two actions */
/** hip height in HD at which the lowest foot of these legs touches the ground (the rig's standing hip) */
export const groundHip = (leg: Pose["leg"], seg: number) => Math.max(...[leg.back, leg.front].map((a) => seg * Math.cos(a[0]) + seg * Math.cos(a[0] - a[1])));

/** `legSeg` (the rig's leg segment, HD) lets a seated <-> standing change ease the hip height linearly over the blend, never below the ground */
export const blendPose = (a: Pose, b: Pose, u: number, legSeg?: number): Pose => {
  const k = smooth(u);
  const L = (x: number, y: number) => x + wrap(y - x) * k;
  const pair = (x: [number, number], y: [number, number]): [number, number] => [L(x[0], y[0]), L(x[1], y[1])];
  const leg = { back: pair(a.leg.back, b.leg.back), front: pair(a.leg.front, b.leg.front) };
  const sitting = (a.seatHip === null) !== (b.seatHip === null);
  const seatHip = legSeg !== undefined && sitting
    ? Math.max(lerp(a.seatHip ?? groundHip(a.leg, legSeg), b.seatHip ?? groundHip(b.leg, legSeg), u), groundHip(leg, legSeg))
    : b.seatHip;
  return {
    ...b,
    seatHip,
    rootDx: lerp(a.rootDx, b.rootDx, k), rootDy: lerp(a.rootDy, b.rootDy, k), lean: lerp(a.lean, b.lean, k), bob: lerp(a.bob, b.bob, k),
    rock: lerp(a.rock, b.rock, k),
    arm: { back: pair(a.arm.back, b.arm.back), front: pair(a.arm.front, b.arm.front) },
    leg,
    headTilt: lerp(a.headTilt, b.headTilt, k),
    squash: lerp(a.squash ?? 0, b.squash ?? 0, k),
    hipX: lerp(a.hipX ?? 0.16, b.hipX ?? 0.16, k),
  };
};
