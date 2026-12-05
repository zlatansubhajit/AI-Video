// Setups of SCRIPT.md (each "## Shot" is one setup: one place, a camera that keeps moving; MOTION.md), matched to
// the timeline by id. Anchors: "w13", "w13-2", "+10", "end-4". Part keys ARRIVE at their anchor after `ease` frames.
// Layout (metres, the camera looks toward -Z by default, +X is screen right):
//   casino: the surveillance office (x -1.7..2.6, z -1.6..3.6) with the monitor wall on its left wall, the desk, the
//   chair card at BOOTH.chair (0.35, 0, 0.45) facing the wall, a glass wall at z -1.6 over the hall (x -9..9, z -1.6..-13,
//   three slot rows at z -3.8 / -6.4 / -9, a walking aisle at z -11, the staff door at (-4.4, 0, -13), the front glass
//   doors at z -13 with the right leaf hinged at x 1.3 and the street beyond: pavement z -13..-18, road, vans).
//   vault / vault_replica: x -2.6..2.6, z +3 (front) .. -6 (back, the round door), logo at (0, 0, -1.5) in the real
//   vault; the replica has no logo and no front wall, a film camera at REPLICA.camera, a prop table at REPLICA.table.
//   getaway_van: benches at x +-0.45, rear windows at z -2.2.
// The monitors' small pictures are painted by world/Feed.ts (cues from index.ts); the big "feed" setups are the real
// vault_replica set seen through a CCTV overlay (`cctv: true`).
import type { ActorDef, HoleDef, ObjectDef, ShotDef } from "../../engine/v3/episode/types";
import { BOOTH, CASINO, REPLICA } from "../../engine/v3/world/anchors";
import words from "../../../public/audio/billionaire_ran_his_own_heist_words.json";

export const HOLES: HoleDef[] = [];

type V3 = [number, number, number];
/** global frame of a word's onset (the voice is 30 fps) */
export const wordFrame = (w: number) => Math.round(words[w].start_s * 30);
const drift = (deg: number, push = 0.004) => [{ type: "ARC" as const, deg }, { type: "HOLD_PUSH" as const, rate: push }];
const up = (p: V3, y: number): V3 => [p[0], y, p[2]];
/** a prop that appears at `when` (static props have no start time): it pops up from below the floor */
const appear = (id: string, at: V3, when: string, length?: number): ObjectDef => ({ type: "prop", id, at: up(at, -0.8), to: at, from: `${when}-1`, until: when, length });

// the office camera pose reused across the booth setups
const MS: { pos: V3; target: V3; fov: number } = { pos: [0.4, 1.4, 3.5], target: [0.1, 1.25, 0.4], fov: 52 };
/** the SWAT van brakes outside on "and SWAT rolls up" (S06) and pulls away while S07 looks out over the hall */
const SWAT_VAN: [number, number] = [wordFrame(88), wordFrame(117)];
const billionaire = (extra: Partial<ActorDef> = {}): ActorDef => ({ id: "billionaire", at: BOOTH.chair, facing: -1, action: "sit_rock", look: -1, ...extra });

export const SHOTS: ShotDef[] = [
  {
    // S01: along the CRT monitor wall, smoothly round onto the smug billionaire in his big chair, then back into the
    // centre screen until the vault feed fills the frame
    id: "S01", location: "casino_booth", light: "interior_warm", out: { type: "flash", frames: 5 },
    camera: {
      pos: [-0.3, 1.6, 2.6], target: [-1.7, 1.6, 1.0], fov: 36,
      moves: [
        { type: "GLIDE", ending: "w4", dur: 36, to: MS },
        { type: "GLIDE", ending: "w13", dur: 22, to: { pos: [1.8, 1.6, 2.3], target: [-1.7, 1.6, 0.9], fov: 34 } },
        ...drift(5),
      ],
    },
    cast: [billionaire({
      expr: "smug", handF: "chest", handB: "chest", lean: -8,
      keys: [
        { at: "w9-3", handF: "offer", ease: 8 },
        { at: "w9-2", expr: "scheming" },
        { at: "w10", head: { tilt: 8 }, ease: 6 },
        { at: "w12", handF: "chest", expr: "smug", head: { tilt: 0 }, ease: 8 },
      ],
    })],
  },
  {
    // S02: the feed: CCTV wide of the film-set vault from its open side, then a long fall down into the room: packed
    // cash shelves that glint, the thick steel round door at the back
    id: "S02", location: "vault_replica", light: "interior_warm", cctv: true, state: { shelvesEmpty: false },
    camera: {
      pos: [0.5, 3.6, 13], target: [0, 1.4, -2], fov: 56,
      moves: [
        { type: "GLIDE", ending: "w19", dur: 70, to: { pos: [0.3, 1.9, 4.6], target: [0, 1.3, -4], fov: 46 } },
        { type: "GLIDE", ending: "w26", dur: 36, to: { pos: [-0.5, 1.5, 0.8], target: [-2.0, 1.4, -2.5], fov: 40 } },
        { type: "GLIDE", ending: "w31", dur: 44, to: { pos: [0.3, 1.4, -1.2], target: [0, 1.25, -6], fov: 36 } },
        ...drift(5),
      ],
    },
  },
  {
    // S03: the desk phone rings, he picks it up and listens with one eyebrow raised
    id: "S03", location: "casino_booth", light: "interior_warm",
    camera: {
      ...MS,
      moves: [
        { type: "GLIDE", ending: "w35", dur: 18, to: { pos: [1.3, 1.15, 2.4], target: [0.1, 0.9, 0.2], fov: 40 } },
        { type: "GLIDE", ending: "w40", dur: 20, to: MS },
        ...drift(4),
      ],
    },
    cast: [billionaire({
      expr: "smug", handF: "chest", handB: "chest", lean: -8,
      keys: [
        { at: "w35-4", lean: 14, handB: "low", prop: "prop_phone", propHand: "back", propBehind: true, ease: 8 },
        { at: "w35-2", expr: "small_surprise" },
        { at: "w36", handB: "ear", propTilt: 80, lean: -8, ease: 8 },
        { at: "w39", brows: "brow_flat/brow_skeptical" },
        { at: "w42-2", expr: "determined", brows: null },
      ],
    })],
    objects: [{ type: "prop", id: "prop_phone", at: [0.05, BOOTH.deskY + 0.01, 0.1], length: 0.3, flat: true, gone: "w35-4" }],
    vfx: [{ kind: "sparkle", at: "w32", pos: [0.05, BOOTH.deskY + 0.08, 0.1], every: 12, count: 3, scale: 0.12, color: "#7fb0ff" }],
  },
  {
    // S04: the feed again: masked men stuffing cash into duffel bags; the boss points at the blinking bomb
    id: "S04", location: "vault_replica", light: "interior_warm", cctv: true, state: { shelvesEmpty: false },
    camera: {
      pos: [1.4, 2.8, 5.4], target: [0, 1.0, -2.6], fov: 54,
      moves: [
        { type: "GLIDE", ending: "w52", dur: 40, to: { pos: [0.6, 2.2, 3.0], target: [-0.2, 1.0, -2.2], fov: 46 } },
        { type: "GLIDE", ending: "w62", dur: 30, to: { pos: [0.4, 1.7, 2.2], target: [0.3, 1.0, -2.4], fov: 40 } },
        ...drift(4),
      ],
    },
    cast: [
      { id: "boss_mask", at: [0.4, 0, -3.6], facing: 0, action: "idle", expr: "determined", handB: "ear", prop: "prop_phone", propHand: "back", propBehind: true, propTilt: 80, keys: [
        { at: "w53", handF: "raise", ease: 8 },
        { at: "w55", handF: null, ease: 8 },
        { at: "w62-2", handF: "point", ease: 6 },
      ] },
      { id: "crew_a_mask", at: [-1.2, 0, -2.4], facing: 1, action: "idle", expr: "neutral", keys: [
        { at: "w47-3", handF: "low", lean: 35, ease: 6 },
        { at: "w48", handF: "forward", lean: 18, ease: 5 },
        { at: "w49", handF: "low", lean: 35, ease: 6 },
        { at: "w50", handF: "forward", lean: 18, ease: 5 },
        { at: "w51", handF: "low", lean: 35, ease: 6 },
        { at: "w53", handF: null, lean: 0, ease: 8 },
      ] },
      { id: "crew_b_mask", at: [1.5, 0, -2.2], facing: -1, action: "idle", expr: "neutral", keys: [
        { at: "w47+2", handF: "low", lean: 35, ease: 6 },
        { at: "w48+2", handF: "forward", lean: 18, ease: 5 },
        { at: "w49+2", handF: "low", lean: 35, ease: 6 },
        { at: "w50+2", handF: "forward", lean: 18, ease: 5 },
        { at: "w53", handF: null, lean: 0, ease: 8 },
      ] },
    ],
    objects: [
      { type: "prop", id: "prop_duffel_open", at: [-0.45, 0, -2.1], length: 1.1 },
      { type: "prop", id: "prop_duffel_open", at: [0.95, 0, -2.0], length: 1.1, flip: true },
      { type: "prop", id: "prop_cash_stack", at: [-0.9, 0, -1.4], length: 0.4 },
      { type: "prop", id: "prop_cash_stack", at: [1.35, 0, -1.3], length: 0.4 },
      { type: "bomb", at: [0.3, 0, -1.5], from: "w62", scale: 1.3 },
    ],
    vfx: [{ kind: "sparkle", at: "w47", pos: [-0.45, 0.45, -2.1], every: 6, count: 6, scale: 0.3, color: "#ffe28a" }],
  },
  {
    // S05: leaning back in his chair, smirking, phone at his ear; under the desk his thumb texts the cops
    id: "S05", location: "casino_booth", light: "interior_warm", out: { type: "dip_black", frames: 5 },
    camera: {
      pos: [0.4, 1.4, 3.2], target: [0.1, 1.25, 0.4], fov: 54,
      moves: [
        { type: "GLIDE", ending: "w76-1", dur: 10, ease: "out", to: { fov: 44 } },
        { type: "GLIDE", ending: "w84", dur: 24, to: { pos: [0.6, 1.1, 3.15], target: [0.2, 0.9, 0.3], fov: 58 } },
        ...drift(-5),
      ],
    },
    cast: [billionaire({
      expr: "smug", speaks: [[72, 79]], prop: "prop_phone", propHand: "back", propBehind: true, propTilt: 80, handB: "ear", handF: "chest",
      keys: [
        { at: "w68-6", lean: -20, ease: 8 },
        { at: "w71-2", expr: "smug", brows: "brow_flat/brow_raised" },
        { at: "w72", head: { tilt: 7 }, ease: 5 },
        { at: "w76-2", head: { tilt: -7 }, expr: "scheming", brows: null, ease: 5 },
        { at: "w79", blink: true },
        // "Under the desk": the phone comes down from the ear to his lap (upright, in front), the other hand taps it
        { at: "w80", handB: [0.6, 0.02], propBehind: false, propTilt: -90, handF: [0.62, 0.16], lean: 8, ease: 10 },
        { at: "w84", handF: [0.6, 0.06], ease: 3 },
        { at: "w84+4", handF: [0.64, 0.14], ease: 3 },
        { at: "w85-2", expr: "determined" },
        { at: "w85", handF: [0.58, 0.04], ease: 3 },
        { at: "w85+4", handF: [0.64, 0.14], ease: 3 },
        { at: "w86", handF: [0.62, 0.05], ease: 3 },
        { at: "w86+4", handF: [0.6, 0.15], ease: 3 },
        { at: "w87", handF: [0.6, 0.04], ease: 2 },
      ],
    })],
    vfx: [{ kind: "sparkle", at: "w87", pos: [0.3, 0.55, 0.6], count: 1, scale: 0.12, color: "#7fb0ff" }],
  },
  {
    // S06: from inside the hall, past the slot banks: the SWAT van brakes outside the glass doors in red and blue,
    // the officers jump out and head for the open door (the van pulls away behind the glass in S07)
    id: "S06", location: "casino_doors", light: "interior_warm", state: { police: true, gateOpen: 1, swatVan: SWAT_VAN },
    camera: {
      pos: [0.3, 1.6, -3.2], target: [-0.6, 1.3, -18], fov: 56,
      moves: [
        { type: "GLIDE", ending: "end-1", dur: 50, to: { pos: [0.2, 1.55, -4.8], target: [-0.5, 1.2, -18], fov: 50 } },
        ...drift(4),
      ],
    },
    cast: [
      { id: "boss", at: [-1.0, 0, -17.6], facing: 0, action: "idle", expr: "determined", visible: false, keys: [
        { at: "w88+27", visible: true, action: "walk", to: [0.6, 0, -13.4] },
      ] },
      { id: "crew_a", at: [-1.9, 0, -17.8], facing: 0, action: "idle", expr: "neutral", visible: false, keys: [
        { at: "w88+32", visible: true, action: "walk", to: [0.3, 0, -13.6] },
      ] },
      { id: "crew_b", at: [-2.7, 0, -17.8], facing: 0, action: "idle", expr: "neutral", visible: false, keys: [
        { at: "w88+37", visible: true, action: "walk", to: [0.0, 0, -13.8] },
      ] },
    ],
  },
  {
    // S07: the orange blast, the grey screens, the grin; behind the glass the SWAT team files in and runs for the staff door
    // between the blast and the grin the camera swings onto the monitor wall: grey smoke fills the vault feed
    id: "S07", location: "casino_booth", light: "interior_warm", state: { police: true, swatVan: SWAT_VAN }, out: { type: "dip_black", frames: 7 },
    camera: {
      pos: [0.4, 1.4, 3.5], target: [0.1, 1.25, 0.4], fov: 52,
      moves: [
        { type: "GLIDE", ending: "w101", dur: 18, to: { pos: [0.1, 1.6, 2.5], target: [-1.7, 1.55, 0.9], fov: 44 } },
        { type: "GLIDE", ending: "w108", dur: 16, to: { pos: [0.5, 1.4, 3.3], target: [0.2, 1.3, 0.45], fov: 44 } },
        { type: "GLIDE", ending: "w119-1", dur: 24, to: { pos: [1.4, 1.4, 3.2], target: [-0.3, 1.2, -6], fov: 50 } },
        ...drift(-5),
      ],
    },
    shake: [{ at: "w97", amp: 0.025, frames: 6 }],
    cast: [
      billionaire({
        expr: "smug", prop: "prop_phone", propHand: "back", propBehind: true, propTilt: 80, handB: "ear", handF: "chest", lean: -10,
        keys: [
          { at: "w97-2", expr: "shock", head: { turn: -0.2, tilt: -10 }, lean: -30, ease: 2 },
          { at: "w97+8", lean: -10, head: { tilt: 0 }, ease: 4 },
          { at: "w107-2", expr: "grin_teeth" },
          { at: "w110", expr: "yell_happy", head: { tilt: 12 }, ease: 4 },
          { at: "w113", head: { tilt: 0 }, ease: 6 },
          { at: "w119-2", expr: "determined", handF: "point", lean: 12, ease: 6 },
        ],
      }),
      { id: "boss", at: [0.9, 0, -12.4], facing: 0, action: "walk", to: [0.4, 0, -6.4], until: "w112", expr: "neutral", keys: [
        { at: "w112", action: "idle", facing: 0 },
        { at: "w119", action: "walk", to: [...CASINO.staffDoor] as V3, facing: -1 },
      ] },
      { id: "crew_a", at: [1.3, 0, -12.0], facing: 0, action: "walk", to: [-0.5, 0, -6.5], until: "w112", expr: "neutral", keys: [
        { at: "w112", action: "idle", facing: 0 },
        { at: "w119+3", action: "walk", to: [-3.6, 0, -12.2], facing: -1 },
      ] },
      { id: "crew_b", at: [1.9, 0, -12.2], facing: 0, action: "walk", to: [1.5, 0, -6.8], until: "w112", expr: "neutral", keys: [
        { at: "w112", action: "idle", facing: 0 },
        { at: "w119+5", action: "walk", to: [-3.0, 0, -12.0], facing: -1 },
      ] },
    ],
    vfx: [{ kind: "dust", at: "w97", pos: [0.1, BOOTH.deskY, 0], scale: 0.4, count: 1 }],
  },
  {
    // S08: the squad marches from the staff door to the glass doors with heavy bags; he pushes the door open and holds it
    id: "S08", location: "casino_doors", light: "interior_warm", state: { police: true, gateOpen: 0 },
    then: { at: "w137-6", state: { gateOpen: 1 }, fade: 14 },
    camera: {
      pos: [0.6, 1.5, -4.6], target: [0.4, 1.3, -13], fov: 42,
      moves: [
        { type: "GLIDE", ending: "w137-1", dur: 22, to: { pos: [0.2, 1.45, -8.6], target: [1.0, 1.35, -12.2], fov: 34 } },
        ...drift(5),
      ],
    },
    cast: [
      { id: "billionaire", at: [1.35, 0, -11.9], facing: -1, action: "idle", expr: "happy_closed", handB: "low", keys: [
        { at: "w131", expr: "smug" },
        { at: "w135+6", head: { nod: 0.2 }, ease: 5 },
        { at: "w137-6", lean: 20, handB: "forward", ease: 8 },
        { at: "w137-2", expr: "grin_teeth" },
        { at: "w138", lean: 8, handF: "offer", ease: 8 },
      ] },
      { id: "boss", at: [-4.0, 0, -12.2], facing: 1, action: "walk", to: [0.65, 0, -12.9], until: "w137-8", expr: "neutral", lean: 12, prop: "prop_gear_bag", propHand: "front" },
      { id: "crew_a", at: [-4.8, 0, -12.0], facing: 1, action: "walk", to: [-0.4, 0, -12.1], until: "w137-8", expr: "neutral", lean: 12, prop: "prop_gear_bag", propHand: "front" },
      { id: "crew_b", at: [-5.6, 0, -12.2], facing: 1, action: "walk", to: [-1.4, 0, -12.1], until: "w137-8", expr: "determined", lean: 8, prop: "prop_gear_bag", handF: "chest", handB: "chest" },
    ],
    vfx: [{ kind: "sparkle", at: "w137", pos: [0.3, 1.4, -12.8], scale: 0.25, count: 1, color: "#ffe0a0" }],
  },
  {
    // S09: he steps through the round door into his vault, looks down at the logo, his stomach drops; up to the CCTV
    id: "S09", location: "vault", light: "interior_warm", vignette: 0.4, state: { shelvesEmpty: true, lampDim: false },
    then: { at: "w153", state: { lampDim: true } }, out: { type: "dip_black", frames: 8 },
    camera: {
      pos: [0.8, 1.4, 2.2], target: [0, 1.2, -5.5], fov: 38,
      moves: [
        { type: "GLIDE", ending: "w147", dur: 20, to: { pos: [1.5, 2.2, 0.8], target: [0.1, 1.0, -1.6], fov: 34 } },
        { type: "GLIDE", ending: "w159", dur: 28, to: { pos: [-1.2, 1.3, 0.4], target: [2.2, 2.6, -5.3], fov: 40 } },
        ...drift(-5),
      ],
    },
    cast: [{
      id: "billionaire", at: [0, 0, -5.4], facing: 0, action: "walk", to: [0.1, 0, -1.7], until: "w147-4", expr: "smug", look: 0,
      keys: [
        { at: "w147-4", action: "idle", facing: 1 },
        { at: "w146", expr: "neutral" },
        { at: "w147-1", head: { nod: 0.5 }, lean: 25, ease: 6 },
        { at: "w150-2", expr: "small_surprise" },
        { at: "w153-2", expr: "shock", head: { tilt: 8 }, ease: 4 },
        { at: "w153-1", handF: "chest", lean: 30, ease: 6 },
        { at: "w158", expr: "scared" },
      ],
    }],
    vfx: [{ kind: "sparkle", at: "w148", pos: [0, 0.05, -1.5], count: 1, scale: 0.4, color: "#fff2c0" }],
  },
  {
    // S10, weeks earlier: the three-walled vault set in a big warehouse; the film camera; a bowl of dough swapped for a cake
    id: "S10", location: "vault_replica", light: "interior_warm", state: { shelvesEmpty: false, tallyFrom: wordFrame(175) }, out: { type: "dip_black", frames: 8 },
    camera: {
      pos: [1.2, 3.0, 11], target: [0, 1.4, 0], fov: 46,
      moves: [
        { type: "GLIDE", ending: "w175", dur: 26, to: { pos: [3.2, 1.7, 8.6], target: [0.4, 1.2, 0.8], fov: 38 } },
        { type: "GLIDE", ending: "w182", dur: 24, arc: 0.7, to: { pos: [-3.7, 1.6, 8.4], target: [REPLICA.table[0], 1.1, REPLICA.table[2] - 0.4], fov: 46 } },
        { type: "GLIDE", ending: "w195", dur: 26, to: { pos: [0.6, 0.7, 2.4], target: [0.2, 0, 0.4], fov: 34 } },
        ...drift(5),
      ],
    },
    cast: [
      { id: "crew_b_plain", at: [1.3, 0, -2.6], facing: 1, action: "hammer", expr: "determined", lean: 15, keys: [
        { at: "w172", action: "idle", lean: 0, expr: "neutral" },
      ] },
      { id: "boss_plain", at: [2.5, 0, 6.2], facing: -1, action: "idle", expr: "scheming", handF: "forward", keys: [
        { at: "w175-3", handF: "point", ease: 8 },
        { at: "w175", expr: "smug" },
        { at: "w180", handF: "forward", ease: 8 },
        { at: "w188", expr: "happy_closed", head: { tilt: 8 }, ease: 6 },
      ] },
      // fills the bag at the vault's open side, then walks round to stand behind the prop table like a TV cook
      { id: "crew_a_mask", at: [-1.7, 0, 3.4], facing: 1, action: "idle", expr: "neutral", keys: [
        { at: "w173", handF: "low", lean: 30, ease: 5 },
        { at: "w174", handF: "forward", lean: 15, ease: 5 },
        { at: "w175-4", handF: null, lean: 0, ease: 4 },
        { at: "w175", action: "walk", to: [REPLICA.table[0], 0, REPLICA.table[2] - 0.85], until: "w182", facing: -1 },
        { at: "w182", action: "idle", facing: 0 },
        { at: "w184-3", handF: "forward", ease: 6 },
        { at: "w184", prop: "prop_dough_bowl", propHand: "front", ease: 1 },
        { at: "w185", handF: "chest", ease: 5 },
        { at: "w186", prop: null, handF: "offer", ease: 6 },
        { at: "w186-2", expr: "happy_closed" },
      ] },
    ],
    objects: [
      { type: "prop", id: "prop_duffel_open", at: [-1.0, 0, 2.9], length: 1.1 },
      { type: "bomb", at: [0.9, 0, -1.4] },
      { type: "prop", id: "prop_dough_bowl", at: [REPLICA.table[0], 0.95, REPLICA.table[2]], length: 0.5, gone: "w184" },
      appear("prop_dough_bowl", [REPLICA.table[0] - 0.75, 0.95, REPLICA.table[2] + 0.2], "w186", 0.5),
      appear("prop_cake", [REPLICA.table[0] + 0.5, 0.95, REPLICA.table[2]], "w187", 0.6),
    ],
    vfx: [
      { kind: "splinters", at: "w165", pos: [2.2, 1.0, -2.4], every: 8, count: 3, scale: 0.3 },
      { kind: "sparkle", at: "w187", pos: [REPLICA.table[0] + 0.5, 1.3, REPLICA.table[2]], count: 1, scale: 0.3, color: "#fff2c0" },
    ],
  },
  {
    // S11: the clean gold logo under the cold lamp; up to the billionaire among bare shelves
    id: "S11", location: "vault", light: "interior_warm", vignette: 0.5, state: { shelvesEmpty: true, lampDim: false },
    then: { at: "w216", state: { lampDim: true } },
    camera: {
      pos: [-0.8, 0.5, 1.4], target: [0.2, 0.05, -1.5], fov: 36,
      moves: [
        { type: "GLIDE", ending: "w207-1", dur: 8, ease: "out", to: { fov: 30 } },
        { type: "GLIDE", ending: "w215", dur: 28, to: { pos: [-1.2, 1.4, 1.0], target: [1.5, 1.2, -2.2], fov: 36 } },
        ...drift(-5),
      ],
    },
    cast: [{
      id: "billionaire", at: [1.5, 0, -2.2], facing: 1, action: "idle", expr: "shock", look: 0, handB: "low",
      keys: [
        { at: "w214", handF: "forward", lean: 20, ease: 12 },
        { at: "w216-2", expr: "sad_cry", lean: 15, ease: 8 },
      ],
    }],
    vfx: [{ kind: "sparkle", at: "w206", pos: [0, 0.05, -1.5], count: 1, scale: 0.45, color: "#fff2c0" }],
  },
  {
    // S12: the van at night: helmets off (leaning in), the bag of cash glows, the clapperboard snaps shut on "directed"
    id: "S12", location: "getaway_van", light: "night_lamp", vignette: 0.45, state: { headlightAt: wordFrame(240), cashGlowFrom: wordFrame(233) },
    camera: {
      pos: [0, 1.2, 2.0], target: [0, 1.1, -1.0], fov: 62,
      moves: [
        { type: "GLIDE", ending: "w230", dur: 22, to: { pos: [0.05, 1.2, 1.7], target: [0, 1.1, -0.7], fov: 58 } },
        { type: "GLIDE", ending: "w236", dur: 20, to: { pos: [0, 1.15, 1.2], target: [0, 0.2, 0.25], fov: 52 } },
        { type: "GLIDE", ending: "w246", dur: 30, arc: -0.5, to: { pos: [0.2, 1.2, 0.4], target: [0.4, 1.2, -2.4], fov: 44 } },
        { type: "GLIDE", ending: "w251-1", dur: 18, to: { pos: [0.25, 1.4, 1.6], target: [-0.2, 1.4, -0.6], fov: 48 } },
        ...drift(4),
      ],
    },
    cast: [
      { id: "boss", at: [-0.42, 0, -0.7], facing: 1, action: "sit_rock", expr: "neutral", lean: 8, keys: [
        { at: "w229-2", hatOff: true, handF: "raise", ease: 8 },
        { at: "w229+4", handF: "low", expr: "calm_closed", ease: 8 },
        { at: "w233-6", handF: "low", lean: 30, ease: 8 },
        { at: "w235", expr: "smug", lean: 6, handF: null, ease: 8 },
        { at: "w244", head: { turn: -0.3 }, ease: 6 },
        // the slate held out upright at shoulder height beside his face (propTilt -90 = the card's own upright),
        // a small wind-up, then the sticks snap shut
        { at: "w249-6", prop: "prop_clapperboard", propHand: "front", propTilt: -90, handF: ["forward", -0.1, 0.45], head: { turn: 0 }, ease: 8 },
        { at: "w251-3", propTilt: -98, ease: 2 },
        { at: "w251-1", prop: "prop_clapperboard_closed", propTilt: -90, ease: 1, style: "snap" },
        { at: "w251-2", eyes: "eye_closed_line" },
      ] },
      { id: "crew_a", at: [0.42, 0, -0.5], facing: -1, action: "sit_rock", expr: "neutral", lean: 8, keys: [
        { at: "w229+2", hatOff: true, handF: "raise", ease: 8 },
        { at: "w229+10", handF: "low", ease: 8 },
        { at: "w230", expr: "happy_closed" },
      ] },
      { id: "crew_b", at: [0.42, 0, -1.3], facing: -1, action: "sit_rock", expr: "neutral", lean: 8, keys: [
        { at: "w229+5", hatOff: true, handF: "raise", ease: 8 },
        { at: "w229+13", handF: "low", ease: 8 },
        { at: "w231", expr: "grin_teeth" },
      ] },
      { id: "billionaire", at: [0.4, 0, -24], facing: 0, action: "idle", expr: "happy_closed", handB: "raise", keys: [{ at: "w246", handF: "raise", ease: 10 }] },
    ],
    objects: [
      // both gear bags turn out to be stuffed with cash on "those gear bags": on the open floor in front of the
      // benches (clear of the seated legs), one behind the other, both in the low shot
      { type: "prop", id: "prop_gear_bag", at: [0, 0, 0.6], length: 0.42, gone: "w233" },
      appear("prop_duffel_open", [0, 0, 0.6], "w233", 0.42),
      { type: "prop", id: "prop_gear_bag", at: [0, 0, 0.12], length: 0.42, gone: "w233" },
      appear("prop_duffel_open", [0, 0, 0.12], "w233", 0.42),
      { type: "prop", id: "prop_clapperboard", at: [-0.62, 0.45, -0.3], length: 0.4, gone: "w249-6" },
    ],
    vfx: [
      { kind: "sparkle", at: "w233", pos: [0, 0.3, 0.6], every: 8, count: 4, scale: 0.25, color: "#ffe28a" },
      { kind: "sparkle", at: "w233+4", pos: [0, 0.3, 0.12], every: 8, count: 4, scale: 0.25, color: "#ffe28a" },
      { kind: "dust", at: "w251", pos: [-0.35, 1.0, -0.4], scale: 0.2, count: 1 },
    ],
  },
];
