// Dug holes: plain data plus seeded placement helpers. Growth is a pure function of the global frame.
import { rng } from "./materials";

export type Hole = {
  id: string;
  x: number;
  z: number;
  /** final radius, metres (0.35 .. 0.6) */
  r: number;
  /** global frames */
  digStart: number;
  digEnd: number;
  hideFrom?: number;
};

export const holeProgress = (h: Hole, frame: number) => {
  const x = Math.min(1, Math.max(0, (frame - h.digStart) / Math.max(1, h.digEnd - h.digStart)));
  return x * x * (3 - 2 * x);
};

export type Bounds = { x: [number, number]; z: [number, number] };
export type Zone = { x: number; z: number; r: number };

/** seeded Poisson-disc placement by dart throwing */
export const scatter = (bounds: Bounds, n: number, minDist: number, avoid: Zone[], seed: number): [number, number][] => {
  const r = rng(seed);
  const out: [number, number][] = [];
  for (let i = 0; i < n * 60 && out.length < n; i++) {
    const x = bounds.x[0] + r() * (bounds.x[1] - bounds.x[0]);
    const z = bounds.z[0] + r() * (bounds.z[1] - bounds.z[0]);
    if (avoid.some((a) => Math.hypot(x - a.x, z - a.z) < a.r)) continue;
    if (out.some(([px, pz]) => Math.hypot(x - px, z - pz) < minDist)) continue;
    out.push([x, z]);
  }
  return out;
};

/** areas of the farm set that crowds and random holes keep clear of: sign, porch, windmill, cottage */
export const FARM_KEEP_OUT: Zone[] = [
  { x: 0, z: 0, r: 2.2 },
  { x: 7.5, z: -5, r: 5.5 },
  { x: 7.5, z: -10, r: 6 },
  { x: 13, z: -15, r: 3 },
];

export const scatterHoles = (
  prefix: string,
  n: number,
  opts: { bounds: Bounds; digStart: [number, number]; duration: number; seed: number; minDist?: number; avoid?: Zone[] },
): Hole[] => {
  const r = rng(opts.seed + 7);
  return scatter(opts.bounds, n, opts.minDist ?? 1.5, opts.avoid ?? FARM_KEEP_OUT, opts.seed).map(([x, z], i) => {
    const digStart = Math.round(opts.digStart[0] + r() * (opts.digStart[1] - opts.digStart[0]));
    return { id: `${prefix}${i + 1}`, x, z, r: 0.38 + r() * 0.2, digStart, digEnd: digStart + opts.duration };
  });
};
