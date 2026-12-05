// Faces: expression timeline (instant swaps), blinks, mouth flap for in-story speech, emotes.
// Everything is derived from the global frame, so a face is the same on every render.
import data from "./expressions.json";
import { hash } from "./poses";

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
};

type Row = { eyeL: string; eyeR: string | null; browL: string; browR: string | null; mouth: string; emote: string | null };
const TABLE = data.expressions as unknown as Record<string, Row>;
const NO_FLIP = new Set<string>(data.noFlipEyes);
const CLOSED = new Set<string>(data.closedEyes);
const FLAP = data.flap as Record<string, string[]>;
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

const blinkEye = (seed: number, frame: number): string | null => {
  const list = blinks(seed, frame);
  for (let i = list.length - 1; i >= 0; i--) {
    const d = frame - list[i];
    if (d < 0) continue;
    return d < data.blink.length ? data.blink[d] : null;
  }
  return null;
};

export const faceAt = (steps: ExprStep[], frame: number, seed: number, flap = 0): FaceState => {
  let i = 0;
  while (i + 1 < steps.length && steps[i + 1].frame <= frame) i++;
  const cur = steps[i] ?? { frame: 0, expr: "neutral" as ExprName };
  const row = TABLE[cur.expr] ?? TABLE.neutral;
  let eyeL = row.eyeL;
  let eyeR = row.eyeR ?? row.eyeL;
  let mirrorEyeR = row.eyeR === null && !NO_FLIP.has(row.eyeL);

  const next = steps[i + 1];
  const forced = !!next && next.frame - frame === 1 && next.expr !== cur.expr && !CLOSED.has((TABLE[next.expr] ?? TABLE.neutral).eyeL);
  if (!CLOSED.has(row.eyeL)) {
    const blink = forced ? "eye_half" : blinkEye(seed, frame);
    if (blink) {
      eyeL = blink;
      eyeR = blink;
      mirrorEyeR = true;
    }
  }

  let mouth = row.mouth;
  if (flap > 0) {
    const pair = FLAP[cur.expr] ?? FLAP.default;
    // visemes: 3 = a loud peak, the wide "o" shape when the expression has one
    mouth = flap === 3 ? pair[2] ?? pair[0] : pair[flap >= 2 ? 0 : 1];
  }
  return {
    expr: cur.expr,
    eyeL,
    eyeR,
    mirrorEyeR,
    browL: row.browL,
    browR: row.browR ?? row.browL,
    mirrorBrowR: row.browR === null,
    mouth,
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

/** Per-frame flap track of spoken lines: 0 = silent, 1 = mouth closed, 2 = open, 3 = wide open. Open when the
 *  voice is above 35 % of the line's peak, wide above 75 %; every shape is held at least 3 frames. */
export const flapTrack = (env: number[], ranges: [number, number][], total: number): Uint8Array => {
  const out = new Uint8Array(total);
  for (const [a, b] of ranges) {
    const lo = Math.max(0, a), hi = Math.min(total, b);
    let peak = 0;
    for (let f = lo; f < hi; f++) peak = Math.max(peak, env[f] ?? 0);
    let state = 1, held = 3;
    for (let f = lo; f < hi; f++) {
      const e = env[f] ?? 0;
      const want = e > 0.75 * peak ? 3 : e > 0.35 * peak ? 2 : 1;
      if (want !== state && held >= 3) {
        state = want;
        held = 0;
      }
      held++;
      out[f] = state;
    }
  }
  return out;
};
