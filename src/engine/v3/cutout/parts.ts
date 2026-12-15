// Layered part keys (references/MOTION.md): head, lean, each hand and face features are keyed on their own,
// on top of the action's pose. A key ARRIVES at its frame: the move runs over the `ease` frames before it.
// "gesture" style = anticipation (a small move the other way), ease-out action, overshoot, settle.
import { reach } from "./poses";
import type { FaceState } from "./face";
import type { Pose, RigGeom } from "./types";

const D = Math.PI / 180;
const clamp01 = (x: number) => Math.min(1, Math.max(0, x));
const smoother = (u: number) => { const x = clamp01(u); return x * x * x * (x * (6 * x - 15) + 10); };
const backOut = (u: number, s = 1.6) => { const x = clamp01(u) - 1; return 1 + (s + 1) * x * x * x + s * x * x; };

export type PartStyle = "gesture" | "smooth" | "snap";

/** 0..1 progress of a move (values outside 0..1 = anticipation / overshoot) */
export const partEase = (u: number, style: PartStyle): number => {
  if (u <= 0) return 0;
  if (u >= 1 || style === "snap") return 1;
  if (style === "smooth") return smoother(u);
  // gesture: first 22 % pulls back by 10 %, then an ease-out with a small overshoot that settles by the end
  if (u < 0.22) return -0.1 * Math.sin((Math.PI * u) / 0.22);
  return backOut((u - 0.22) / 0.78);
};

/** named hand targets, HD from the hip point (x = forward, y = up) */
export const HAND_GESTURES = ["hip", "chest", "chin", "mouth", "temple", "raise", "point", "point_up", "offer", "forward", "behind", "low", "ear", "cross"] as const;
export type HandGesture = (typeof HAND_GESTURES)[number];
/** a named gesture, a point [x, y] in HD from the hip, or a gesture shifted by [dx, dy] HD */
export type HandTarget = HandGesture | [number, number] | [HandGesture, number, number];

const gesturePoint = (g: HandGesture, geom: RigGeom): [number, number] => {
  const hy = geom.headY, sy = geom.shoulderY;
  switch (g) {
    case "hip": return [0.34, 0.1];
    case "chest": return [0.42, sy - 0.22];
    case "chin": return [0.4, hy - 0.46];
    case "mouth": return [0.34, hy - 0.22];
    case "temple": return [0.5, hy + 0.08];
    case "raise": return [0.3, hy + 0.85];
    case "point": return [1.1, sy + 0.04];
    case "point_up": return [0.5, hy + 0.9];
    case "offer": return [0.85, sy - 0.38];
    case "forward": return [0.95, sy - 0.1];
    case "behind": return [-0.42, 0.28];
    case "low": return [0.55, -0.15];
    case "ear": return [0.62, hy - 0.05]; // a phone held beside the head, at the ear
    case "cross": return [0.3, sy - 0.46]; // arms folded: both hands (handF and handB) to the opposite elbow
  }
};

export const handPoint = (t: HandTarget, geom: RigGeom): [number, number] => {
  if (!Array.isArray(t)) return gesturePoint(t, geom);
  if (typeof t[0] === "string") {
    const [x, y] = gesturePoint(t[0], geom);
    return [x + (t[1] as number), y + (t[2] as number)];
  }
  return [t[0], t[1] as number];
};

/** one keyed value: arrives at `frame` after `ease` frames */
export type PartKey<T> = { frame: number; value: T; ease: number; style: PartStyle };

/** numeric channel value at a frame (starts from `rest`) */
export const numAt = (keys: PartKey<number>[], frame: number, rest = 0): number => {
  let v = rest;
  for (const k of keys) {
    const start = k.frame - k.ease;
    if (frame < start) break;
    const u = k.ease > 0 ? (frame - start) / k.ease : 1;
    v = v + (k.value - v) * partEase(u, k.style);
    if (u < 1) return v;
    v = k.value;
  }
  return v;
};

/** step channel (face features): the latest key at or before the frame; undefined = none yet */
export const stepAt = <T>(keys: PartKey<T>[], frame: number): T | undefined => {
  let v: T | undefined;
  for (const k of keys) if (k.frame <= frame) v = k.value;
  return v;
};

export type HandKeyValue = HandTarget | null;

/** hand channel: weight 0 = the action's own arm, 1 = on the target; moves ease between targets */
export const handAt = (keys: PartKey<HandKeyValue>[], frame: number, geom: RigGeom): { w: number; x: number; y: number } => {
  // a hand at rest (w 0) starts from beside the hip; released hands fade back to the action's arm in place
  let cur = { w: 0, x: 0.3, y: 0.15 };
  for (const k of keys) {
    const start = k.frame - k.ease;
    if (frame < start) break;
    const [tx, ty] = k.value === null ? [cur.x, cur.y] : handPoint(k.value, geom);
    const tw = k.value === null ? 0 : 1;
    const u = k.ease > 0 ? (frame - start) / k.ease : 1;
    if (u < 1) {
      const e = partEase(u, k.style);
      return { w: cur.w + (tw - cur.w) * smoother(u), x: cur.x + (tx - cur.x) * e, y: cur.y + (ty - cur.y) * e };
    }
    cur = tw ? { w: 1, x: tx, y: ty } : { w: 0, x: 0.3, y: 0.15 };
  }
  return cur;
};

const wrap = (a: number) => Math.atan2(Math.sin(a), Math.cos(a));
const mixAngles = (a: [number, number], b: [number, number], w: number): [number, number] => [a[0] + wrap(b[0] - a[0]) * w, a[1] + wrap(b[1] - a[1]) * w];

export type PartTracks = {
  lean: PartKey<number>[];
  tilt: PartKey<number>[];
  nod: PartKey<number>[];
  turn: PartKey<number>[];
  handF: PartKey<HandKeyValue>[];
  handB: PartKey<HandKeyValue>[];
  eyes: PartKey<string | null>[];
  brows: PartKey<string | null>[];
  mouth: PartKey<string | null>[];
  blink: number[];
  /** held prop: which hand, tilt in degrees (+ = tips forward, eased), drawn behind the body */
  propHand: PartKey<"front" | "back">[];
  propTilt: PartKey<number>[];
  propBehind: PartKey<boolean>[];
  /** eye glow 0..1 (blue halos over the eyes) */
  glow: PartKey<number>[];
  /** front-leg kick 0..1 (thigh up to hip height, knee straight) */
  kick: PartKey<number>[];
  /** ink front hand: 0 off, 1-3 the wrist twist (1 palm, 2 back), 4 pointing */
  palm: PartKey<number>[];
};

export const emptyParts = (): PartTracks => ({ lean: [], tilt: [], nod: [], turn: [], handF: [], handB: [], eyes: [], brows: [], mouth: [], blink: [], propHand: [], propTilt: [], propBehind: [], glow: [], kick: [], palm: [] });

/** eyes lead the head (MOTION.md): how far the head turn will have moved LEAD frames from now, in faceDx units */
export const EYE_LEAD = 3;
export const eyeLeadAt = (t: PartTracks, frame: number) => 0.16 * (numAt(t.turn, frame + EYE_LEAD) - numAt(t.turn, frame));

/** apply the body channels to a pose (in place) */
export const applyParts = (p: Pose, t: PartTracks, frame: number, geom: RigGeom) => {
  p.lean += numAt(t.lean, frame) * D;
  p.headTilt += numAt(t.tilt, frame) * D;
  p.faceDy = (p.faceDy ?? 0) - 0.09 * numAt(t.nod, frame);
  p.faceDx = (p.faceDx ?? 0) + 0.16 * numAt(t.turn, frame);
  const arm = (keys: PartKey<HandKeyValue>[], side: "front" | "back") => {
    if (!keys.length) return;
    const h = handAt(keys, frame, geom);
    if (h.w <= 0) return;
    const sx = (side === "front" ? 1 : -1) * geom.shoulderX;
    // the elbow takes the outward-and-down side (pole IK): it never crosses the torso
    const ik = reach(sx, geom.shoulderY, h.x, h.y, geom.armSeg);
    p.arm[side] = mixAngles(p.arm[side], ik, h.w);
  };
  arm(t.handF, "front");
  arm(t.handB, "back");
  const kick = numAt(t.kick, frame);
  if (kick > 0) p.leg.front = mixAngles(p.leg.front, [88 * D, 4 * D], Math.min(1, kick));
  if (t.propHand.length || t.propTilt.length || t.propBehind.length) {
    // no prop pose: tilt from the asset's own default hold (Cutout2D), not a fixed -90 that turned papers sideways
    const base = p.prop ?? { hand: "front" as const, angle: 0, rel: true };
    p.prop = {
      ...base,
      hand: stepAt(t.propHand, frame) ?? base.hand,
      angle: base.angle - numAt(t.propTilt, frame) * D,
      behind: stepAt(t.propBehind, frame) ?? base.behind,
    };
  }
};

/** apply feature overrides ("id" or "left/right") to a face (in place); blinks come after, from blinkFace */
export const applyFaceParts = (f: FaceState, t: PartTracks, frame: number) => {
  const pair = (v: string) => { const [a, b] = v.split("/"); return [a, b ?? a, b === undefined] as const; };
  const eyes = stepAt(t.eyes, frame);
  if (eyes) { const [l, r, mirror] = pair(eyes); f.eyeL = l; f.eyeR = r; f.mirrorEyeR = mirror; }
  const brows = stepAt(t.brows, frame);
  if (brows) { const [l, r, mirror] = pair(brows); f.browL = l; f.browR = r; f.mirrorBrowR = mirror; }
  const mouth = stepAt(t.mouth, frame);
  if (mouth) f.mouth = mouth;
};
