// Faces: expression timeline (instant swaps) owning eyes, brows, body and a mood; blinks (blinkFace, applied last, eyes only);
// the speaking mouth comes from the letters (visemes.ts) and is set by the Stage. Emotes.
// Everything is derived from the global frame, so a face is the same on every render.
import data from "./expressions.json";
import { hash } from "./poses";
import type { MouthShape } from "./visemes";

export type ExprName = keyof typeof data.expressions;
export type ExprStep = { frame: number; expr: ExprName };

export type FaceState = {
  expr: ExprName;
  eyeL: string;
  eyeR: string;
  mirrorEyeR: boolean;
  browL: string;
  browR: string;
  mirrorBrowR: boolean;
  mouth: string;
  emote: string | null;
  /** frames since the current expression started (drives emote animation) */
  emoteT: number;
  /** horizontal eye spacing in head radii */
  eyeSpread: number;
  /** brows float this far above their slot (head radii): shock, fear */
  browLift: number;
  /** face shake (head radii), changes every 2 frames: fear, rage, strain */
  jitter: [number, number];
  /** skin tint of the head: colour and 0..1 strength (rage red, ko pale) */
  tint: [string, number] | null;
  /** body lean the expression adds, radians (+ = forward), eased over 6 frames from the previous expression's */
  lean: number;
  /** the shape of the mouth while its character speaks (null: draw the expression's resting `mouth`); set by the Stage */
  talk: MouthShape | null;
};

type Row = { eyeL: string; eyeR: string | null; browL: string; browR: string | null; mouth: string; emote: string | null };
const TABLE = data.expressions as unknown as Record<string, Row>;
const NO_FLIP = new Set<string>(data.noFlipEyes);
const CLOSED = new Set<string>(data.closedEyes);
const SNAP = new Set<string>(data.snap);
const LIFT = data.browLift as Record<string, number>;
const SHAKE = new Set<string>(data.shake);
const TINT = data.tint as unknown as Record<string, [string, number]>;
const LEAN = data.lean as Record<string, number>;

/** eye frames of one blink */
export const BLINK: readonly string[] = data.blink;

export const isExpr =(s: string): s is ExprName => s in TABLE;

const blinkCache = new Map<number, number[]>();
/** frames on which a spontaneous blink starts: every 15..69 frames (0.5-2.3 s, the reference rate), seeded */
const blinks = (seed: number, upTo: number): number[] => {
  let list = blinkCache.get(seed);
  if (!list) {
    list = [Math.round(10 + hash(seed, 1) * 30)];
    blinkCache.set(seed, list);
  }
  while (list[list.length - 1] <= upTo) list.push(list[list.length - 1] + 15 + Math.floor(hash(seed, list.length + 1) * 54));
  return list;
};

/** the blink frame a spontaneous blink shows now (null: none), unless it started within 10 frames after an expression change */
const blinkEye = (seed: number, frame: number, changes: number[]): string | null => {
  const list = blinks(seed, frame);
  for (let i = list.length - 1; i >= 0; i--) {
    const d = frame - list[i];
    if (d < 0) continue;
    if (d >= BLINK.length || changes.some((c) => list[i] - c >= 0 && list[i] - c < 10)) return null;
    return BLINK[d];
  }
  return null;
};

export const faceAt = (steps: ExprStep[], frame: number, seed: number): FaceState => {
  let i = 0;
  while (i + 1 < steps.length && steps[i + 1].frame <= frame) i++;
  const cur = steps[i] ?? { frame: 0, expr: "neutral" as ExprName };
  const row = TABLE[cur.expr] ?? TABLE.neutral;
  const eyeL = row.eyeL;
  const eyeR = row.eyeR ?? row.eyeL;
  const mirrorEyeR = row.eyeR === null && !NO_FLIP.has(row.eyeL);

  return {
    expr: cur.expr,
    eyeL,
    eyeR,
    mirrorEyeR,
    browL: row.browL,
    browR: row.browR ?? row.browL,
    mirrorBrowR: row.browR === null,
    mouth: row.mouth,
    talk: null,
    emote: row.emote,
    emoteT: frame - cur.frame,
    eyeSpread: /shock|scared/.test(row.eyeL) ? 0.36 : 0.32,
    browLift: LIFT[cur.expr] ?? 0,
    jitter: SHAKE.has(cur.expr) ? [0.03 * (hash(seed, frame >> 1) - 0.5), 0.03 * (hash(seed + 7, frame >> 1) - 0.5)] : [0, 0],
    // the tint creeps in over 12 frames
    lean: (() => {
      const prev = i > 0 ? LEAN[steps[i - 1].expr] ?? 0 : LEAN[cur.expr] ?? 0;
      const u = Math.min(1, Math.max(0, (frame - cur.frame) / 6));
      return ((prev + ((LEAN[cur.expr] ?? 0) - prev) * u * u * (3 - 2 * u)) * Math.PI) / 180;
    })(),
    tint: TINT[cur.expr] ? [TINT[cur.expr][0], TINT[cur.expr][1] * Math.min(1, (frame - cur.frame + 1) / 12)] : null,
  };
};

type Change = { frame: number; from: string; to: string };
const changesOf = (steps: ExprStep[]): Change[] => steps.flatMap((st, j) => (j > 0 && st.expr !== steps[j - 1].expr ? [{ frame: st.frame, from: steps[j - 1].expr, to: st.expr }] : []));

/** Blinks, applied last (after the part overrides) and writing only the eyes. In priority order: an expression change
 *  hidden behind a blink (not for snap changes, closed eyes, or changes under 8 frames apart), keyed blinks, spontaneous ones. */
export const blinkFace = (f: FaceState, steps: ExprStep[], keyed: number[], frame: number, seed: number) => {
  const put = (eye: string) => { f.eyeL = f.eyeR = eye; f.mirrorEyeR = true; };
  const changes = changesOf(steps);
  for (let k = 0; k < changes.length; k++) {
    const c = changes[k], d = frame - c.frame;
    if (d < -2 || d > 1) continue;
    if (SNAP.has(c.to) || CLOSED.has((TABLE[c.to] ?? TABLE.neutral).eyeL) || CLOSED.has((TABLE[c.from] ?? TABLE.neutral).eyeL)) continue;
    if ((k > 0 && c.frame - changes[k - 1].frame < 8) || (k + 1 < changes.length && changes[k + 1].frame - c.frame < 8)) continue;
    return put(d === -2 || d === 1 ? BLINK[0] : BLINK[1]);
  }
  if (CLOSED.has(f.eyeL)) return;
  for (const b of keyed) {
    const d = frame - b;
    if (d >= 0 && d < BLINK.length) return put(BLINK[d]);
  }
  const eye = blinkEye(seed, frame, changes.map((c) => c.frame));
  if (eye) put(eye);
};
