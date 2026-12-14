// The flat 2D library: who can appear, and short forms for placing them.
import type { CharacterDef } from "../engine/v3/cutout/types";
import type { ActorDef, ObjectDef, ShotDef } from "../engine/v3/episode/types";
import { FLAT_CAM } from "../engine/v3/world/FlatStage";

export const CAST: Record<string, CharacterDef> = {
  lenny: { card: "lenny", legs: 0.38, scale: 1.12 },
  mia: { card: "mia", legs: 0.36, scale: 1.04 },
  neighbour_a: { card: "neighbour_a", legs: 0.38, scale: 1.06 },
  neighbour_b: { card: "neighbour_b", legs: 0.37, scale: 1.02 },
  neighbour_c: { card: "neighbour_c", legs: 0.36, scale: 0.98 },
  // the companies in the long version, as lookalikes of their chief executives (chosen 2026-12-14)
  ...Object.fromEntries(["huang", "altman", "su", "amodei", "nadella"].map((id) => [id, { card: id, legs: 0.37, scale: 1.08, torsoNoMirror: true }])),
  // the long version
  neighbour_d: { card: "neighbour_d", legs: 0.38, scale: 1.04 },
  neighbour_e: { card: "neighbour_e", legs: 0.35, scale: 0.96 },
  rita: { card: "rita", legs: 0.37, scale: 1.06 },
  landlord: { card: "landlord", legs: 0.36, scale: 1.1 },
  stranger: { card: "stranger", legs: 0.37, scale: 1.04 },
  buyer: { card: "buyer", legs: 0.38, scale: 1.04 },
  dealer: { card: "dealer", legs: 0.37, scale: 1.08 },
  // the name badge must not mirror
  ...Object.fromEntries(["nvidia", "openai", "amd", "coreweave", "lucent", "winstar", "microsoft", "anthropic"].map((id) => [id, { card: id, legs: 0.37, scale: 1.08, torsoNoMirror: true }])),
};

export const lenny = (extra: Partial<ActorDef>): ActorDef => ({ id: "lenny", at: [-0.86, 0, 0], facing: 1, action: "idle", handB: [-0.36, 0.12], ...extra });
export const mia = (extra: Partial<ActorDef>): ActorDef => ({ id: "mia", at: [0.92, 0, 0], facing: -1, action: "idle", handB: [-0.36, 0.12], seed: 3, ...extra });
export const street = { location: "flat_lemon_street", light: "flat" } as const;
export const MEDIUM: ShotDef["camera"] = { pos: [0, 1.15, 3.9], target: [0, 1.15, 0], fov: 30 };

export const who = (id: string, x: number, facing: -1 | 0 | 1, extra: Partial<ActorDef> = {}): ActorDef => ({ id, at: [x, 0, 0], facing, action: "idle", handF: [0.36, 0.12], handB: [-0.36, 0.12], ...extra });
export const thing = (id: string, x: number, y: number, length: number, z = 0.1): ObjectDef => ({ type: "prop", id, at: [x, y, z], length });
export const place = (name: string) => ({ location: `flat_${name}`, light: "flat", camera: FLAT_CAM }) as const;

/** a level camera looking straight at (x, y) from z metres; the frame is 0.536 z high */
export const cam = (x: number, y: number, z: number) => ({ pos: [x, y, z] as [number, number, number], target: [x, y, 0] as [number, number, number], fov: 30 });
/** where a world point lands in the frame of `cam(...)`, as fractions (for the mouth of a speech text) */
export const onScreen = (c: ReturnType<typeof cam>, x: number, y: number, z = 0): [number, number] => {
  const h = 2 * (c.pos[2] - z) * Math.tan((c.fov * Math.PI) / 360);
  return [0.5 + (x - c.pos[0]) / ((h * 16) / 9), 0.5 - (y - c.pos[1]) / h];
};

/** raised hand, hand on the hip */
export const UP: [number, number] = [0.95, 1.35];
export const HIP: [number, number] = [0.36, 0.12];
/** a prop that pops in at an anchor */
export const pop = (id: string, x: number, y: number, length: number, from: string, z = 0.1): ObjectDef => ({ ...thing(id, x, y, length, z), from }) as ObjectDef;
/** slow camera push, slow sideways drift */
export const push = (rate = 0.0012) => [{ type: "HOLD_PUSH" as const, rate }];
export const slide = (x: number) => [{ type: "DRIFT" as const, offset: [x, 0, 0] as [number, number, number] }];

// ---- the long version
export const OFFER: [number, number] = [0.85, 0.25];
/** a prop that travels between two anchors */
export const move = (id: string, length: number, at: [number, number, number], to: [number, number, number], from: string, until: string) =>
  ({ type: "prop", id, at, to, length, from, until, hideBefore: true }) as ObjectDef;
/** a still prop that is swapped for another drawing at an anchor */
export const turns = (a: string, b: string, at: string, x: number, y: number, length: number): ObjectDef[] => [{ ...thing(a, x, y, length), gone: at } as ObjectDef, pop(b, x, y, length, at)];
/** one drawing on the wooden table, pushed in */
export const paper = (objects: ObjectDef[], z = 4.6) => ({ ...place("table"), camera: { ...cam(0, 1.15, z), moves: push(0.0018) }, objects });
/** falling rain in front of the actors, for a camera at x */
export const rain = (x = 0): ObjectDef => ({ type: "prop", id: "prop_rain_a", swap: { id: "prop_rain_b", every: 3 }, at: [x, -0.35, 1], to: [x, -0.75, 1], length: 5.6, linear: true }) as ObjectDef;
/** a close-up of one speaker: words a to b, the line typed on the side they face */
export const talk = (set: object, actor: ActorDef, a: number, b: number, text: string, bubble = false, size?: number): Omit<ShotDef, "id"> => {
  const x = actor.at[0] as number, f = actor.facing as number, c = cam(x + 0.35 * f, 1.15, 2.9);
  return {
    ...(set as ReturnType<typeof place>), camera: { ...c, moves: push(0.0016) },
    cast: [{ ...actor, speaks: [[a, b]] }],
    ui: [{ kind: "speech", at: `w${a}`, text, x: f > 0 ? 0.73 : 0.27, y: bubble ? 0.13 : 0.17, mouth: onScreen(c, x + 0.26 * f, 1.14), ...(bubble && { bubble }), ...(size && { size }) }],
  };
};
