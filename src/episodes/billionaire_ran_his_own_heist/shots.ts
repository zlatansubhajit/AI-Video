// Setups of SCRIPT.md (each "## Shot" is one setup: one place, a camera that keeps moving; MOTION.md), matched to
// the timeline by id. Anchors: "w13", "w13-2", "+10", "end-4". Part keys ARRIVE at their anchor after `ease` frames.
// Layout (metres, the camera looks toward -Z by default, +X is screen right):
//   casino booth: monitor wall x -1.7 (centre screen BOOTH.screen), desk along x at z 0 (top 0.78), the chair
//   BOOTH.chair (0.35, 0, 0.45) facing the wall, tinted glass at z -1.6, the hall beyond (z -2..-16), the staff
//   door at (-3, 0, -9), the front glass doors at z -16 (right leaf hinged at x 1.2, state.gateOpen 0..1).
//   vault: round door at z -4, logo at (0, 0, -0.6), shelves at x +-2.1, CCTV at (2, 2.6, -3.7); vault_replica is
//   the plywood copy (no logo) in a warehouse; getaway_van: benches at x +-0.65, rear windows at z -2.2.
// The security feed (monitors) is painted per frame by world/Feed.ts; its cues (crew, point, bomb, blast, smoke)
// are set from the word timings in index.ts.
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
const POLICE = { police: true } as const;

// ---------------------------------------------------------------------------------------------- the booth
const billionaire = (extra: Partial<ActorDef> = {}): ActorDef => ({ id: "billionaire", at: BOOTH.chair, facing: -1, action: "sit_rock", look: -1, ...extra });

export const SHOTS: ShotDef[] = [
  {
    // S01: sweep along the monitor wall onto the smug billionaire, over his shoulder to the centre screen, down to
    // the ringing phone, back to him on the call, then push into the feed until it fills the frame
    id: "S01", location: "casino_booth", light: "interior_warm",
    camera: {
      pos: [-0.9, 1.6, 1.9], target: [-1.7, 1.6, 0.3], fov: 32,
      moves: [
        { type: "GLIDE", ending: "w3", dur: 30, arc: 0.6, to: { pos: [1.0, 1.35, 2.8], target: [0.35, 1.2, 0.45], fov: 30 } },
        { type: "GLIDE", ending: "w17", dur: 26, to: { pos: [1.3, 1.9, 0.9], target: [-1.7, 1.55, 0.5], fov: 34 } },
        { type: "GLIDE", ending: "w34-1", dur: 18, to: { pos: [0.55, 1.15, 0.95], target: [0.05, 0.82, 0.1], fov: 30 } },
        { type: "GLIDE", ending: "w38", dur: 20, to: { pos: [1.5, 1.3, 3.2], target: [0.1, 1.2, 0.3], fov: 32 } },
        { type: "GLIDE", ending: "w44-1", dur: 30, to: { pos: [1.8, 1.6, 1.3], target: [-1.7, 1.6, 0.5], fov: 34 } },
        ...drift(6),
      ],
    },
    cast: [billionaire({
      expr: "smug", handF: "chest", handB: "chest", prop: "prop_hundred_bill", propHand: "front", lean: -10,
      keys: [
        { at: "w9-3", handF: "offer", ease: 8 },
        { at: "w9-2", expr: "scheming" },
        { at: "w10", head: { tilt: 8 }, ease: 6 },
        { at: "w14", handF: "chest", expr: "smug", head: { tilt: 0 }, ease: 8 },
        { at: "w21-2", handF: "forward", ease: 6 },
        { at: "w22+4", handF: "chest", ease: 8 },
        { at: "w28-2", expr: "determined", head: { nod: 0.15 }, ease: 5 },
        { at: "w29+3", head: { nod: 0 }, ease: 5 },
        { at: "w33", prop: null },
        { at: "w35-4", lean: 15, handB: "low", prop: "prop_phone", propHand: "back", ease: 8 },
        { at: "w35-2", expr: "small_surprise" },
        { at: "w36", handB: "ear", lean: -10, ease: 8 },
        { at: "w39", brows: "brow_flat/brow_skeptical" },
        { at: "w41-2", head: { turn: -0.4 }, ease: 6 },
        { at: "w42-2", expr: "determined", brows: null },
      ],
    })],
    objects: [
      { type: "prop", id: "prop_phone", at: [0.05, BOOTH.deskY + 0.01, 0.1], length: 0.3, flat: true, gone: "w35-4" },
    ],
    vfx: [{ kind: "sparkle", at: "w32", pos: [0.05, BOOTH.deskY + 0.08, 0.1], every: 12, count: 3, scale: 0.12, color: "#7fb0ff" }],
  },
  {
    // S02: the mocker's close-up with the phone at his ear; under the desk his thumb texts; SWAT jogs in behind the
    // glass in red and blue light; the blast lights every screen; he grins and sends them to the vault stairs
    id: "S02", location: "casino_booth", light: "interior_warm", state: { police: false }, out: { type: "dip_black", frames: 7 },
    then: { at: "w89", state: POLICE },
    camera: {
      pos: [1.4, 1.2, 2.8], target: [0.35, 1.25, 0.45], fov: 28,
      moves: [
        { type: "GLIDE", ending: "w76-1", dur: 8, ease: "out", to: { fov: 25 } },
        { type: "GLIDE", ending: "w80+2", dur: 20, to: { pos: [0.9, 0.8, 1.3], target: [0.2, 0.72, 0.55], fov: 30 } },
        { type: "GLIDE", ending: "w90", dur: 26, arc: -0.8, to: { pos: [1.2, 1.6, 1.4], target: [0.2, 1.3, -8], fov: 36 } },
        { type: "GLIDE", ending: "w97-1", dur: 7, ease: "out", to: { pos: [1.2, 1.4, 2.2], target: [-0.3, 1.3, 0.4], fov: 28 } },
        { type: "GLIDE", ending: "w108", dur: 20, to: { pos: [0.9, 1.35, 1.9], target: [0.2, 1.3, 0.45], fov: 27 } },
        { type: "GLIDE", ending: "w119-1", dur: 24, to: { pos: [1.3, 1.3, 2.8], target: [0, 1.2, -3], fov: 36 } },
        ...drift(-8),
      ],
    },
    shake: [{ at: "w97", amp: 0.025, frames: 6 }],
    cast: [
      billionaire({
        expr: "smug", prop: "prop_phone", propHand: "back", handB: "ear", handF: "chest", speaks: [[72, 79]],
        keys: [
          { at: "w68-6", lean: -20, ease: 8 },
          { at: "w71-2", expr: "smug", brows: "brow_flat/brow_raised" },
          { at: "w72", head: { tilt: 7 }, ease: 5 },
          { at: "w76-2", head: { tilt: -7 }, expr: "scheming", brows: null, ease: 5 },
          { at: "w79", blink: true },
          { at: "w80-8", handF: "chest", lean: 0, ease: 6 },
          { at: "w80", handF: "low", ease: 8 },
          { at: "w85-2", expr: "determined" },
          { at: "w85", handF: [0.55, -0.22], ease: 3 },
          { at: "w86", handF: "low", ease: 3 },
          { at: "w86+3", handF: [0.55, -0.22], ease: 3 },
          { at: "w87+3", handF: "low", ease: 3 },
          { at: "w91", head: { turn: 0.4 }, expr: "scheming", ease: 6 },
          { at: "w95", handF: "chest", ease: 8 },
          { at: "w97-2", expr: "shock", head: { turn: -0.2, tilt: -10 }, lean: -30, ease: 2 },
          { at: "w97+8", lean: -10, head: { tilt: 0 }, ease: 4 },
          { at: "w107-2", expr: "grin_teeth" },
          { at: "w110", expr: "yell_happy", head: { tilt: 12 }, ease: 4 },
          { at: "w113", head: { tilt: 0 }, ease: 6 },
          { at: "w119-2", expr: "determined", handF: "point", lean: 12, ease: 6 },
        ],
      }),
      { id: "boss", at: [0.8, 0, -15], facing: 0, expr: "neutral", visible: false, keys: [
        { at: "w89", visible: true, action: "walk", to: [0.6, 0, -6], until: "w94" },
        { at: "w94", action: "idle", facing: 0 },
        { at: "w94+8", head: { nod: 0.3 }, ease: 5 },
        { at: "w119", action: "walk", to: [...CASINO.staffDoor] as V3, until: "w122", facing: -1 },
      ] },
      { id: "crew_a", at: [-0.4, 0, -15.5], facing: 0, expr: "neutral", visible: false, keys: [
        { at: "w89", visible: true, action: "walk", to: [-0.7, 0, -6.6], until: "w94" },
        { at: "w94", action: "idle" },
        { at: "w119+3", action: "walk", to: [-2.6, 0, -9.4], until: "end", facing: -1 },
      ] },
      { id: "crew_b", at: [1.6, 0, -16], facing: 0, expr: "neutral", visible: false, keys: [
        { at: "w89", visible: true, action: "walk", to: [1.5, 0, -7.2], until: "w94" },
        { at: "w94", action: "idle" },
        { at: "w119+5", action: "walk", to: [-2.4, 0, -8.6], until: "end", facing: -1 },
      ] },
    ],
    vfx: [
      { kind: "dust", at: "w97", pos: [0.1, BOOTH.deskY, 0], scale: 0.4, count: 1 },
      { kind: "sparkle", at: "w85", pos: [0.3, 0.72, 0.55], every: 4, count: 3, scale: 0.1, color: "#7fb0ff" },
    ],
  },
  {
    // S03: minutes later, the squad marches past the lens with heavy black bags; he pushes the glass door open and holds it
    id: "S03", location: "casino_doors", light: "interior_warm", state: { police: true, gateOpen: 0 }, gusts: [],
    then: { at: "w137-6", state: { gateOpen: 1 }, fade: 14 },
    camera: {
      pos: [-0.8, 1.4, -8.8], target: [0.4, 1.3, -16], fov: 36,
      moves: [
        { type: "GLIDE", ending: "w137-1", dur: 22, to: { pos: [-0.1, 1.45, -12.6], target: [1.1, 1.35, -15.6], fov: 30 } },
        ...drift(8),
      ],
    },
    cast: [
      { id: "billionaire", at: [1.3, 0, -15.6], facing: -1, action: "idle", expr: "happy_closed", handB: "low", keys: [
        { at: "w131", expr: "smug" },
        { at: "w135+6", head: { nod: 0.2 }, ease: 5 },
        { at: "w137-6", lean: 20, handB: "forward", ease: 8 },
        { at: "w137-2", expr: "grin_teeth" },
        { at: "w138", lean: 8, handF: "offer", ease: 8 },
      ] },
      { id: "boss", at: [-1.8, 0, -11.5], facing: 1, action: "walk", to: [0.6, 0, -16.8], until: "w139", expr: "neutral", lean: 12,
        prop: "prop_gear_bag", propHand: "front", keys: [
          { at: "w135", head: { turn: -0.3 }, ease: 6 },
          { at: "w136+4", head: { turn: 0 }, ease: 6 },
        ] },
      { id: "crew_a", at: [-2.6, 0, -11], facing: 1, action: "walk", to: [-0.4, 0, -15.4], until: "end", expr: "neutral", lean: 12, prop: "prop_gear_bag", propHand: "front" },
      { id: "crew_b", at: [-3.4, 0, -10.6], facing: 1, action: "walk", to: [-1.2, 0, -14.6], until: "end", expr: "neutral", lean: 8,
        prop: "prop_gear_bag", handF: "chest", handB: "chest", keys: [{ at: "w133", expr: "determined" }] },
    ],
    vfx: [
      { kind: "dust", at: "w127", pos: [-1.0, 0, -13], scale: 0.3, count: 1 },
      { kind: "dust", at: "w131", pos: [-0.5, 0, -14], scale: 0.3, count: 1 },
      { kind: "sparkle", at: "w137", pos: [0.3, 1.4, -16.2], scale: 0.25, count: 1, color: "#ffe0a0" },
    ],
  },
  {
    // S04: he steps into his real vault, looks down at the logo, and his stomach drops; up to the CCTV camera
    id: "S04", location: "vault", light: "interior_warm", vignette: 0.4, state: { shelvesEmpty: true, lampDim: false },
    then: { at: "w153", state: { lampDim: true } }, out: { type: "dip_black", frames: 8 },
    camera: {
      pos: [0.3, 1.4, 2.4], target: [0, 1.0, -3], fov: 34,
      moves: [
        { type: "GLIDE", ending: "w147", dur: 20, to: { pos: [1.4, 2.2, 0.6], target: [0.1, 1.0, -1.3], fov: 32 } },
        { type: "GLIDE", ending: "w159", dur: 28, to: { pos: [-1.2, 1.2, 0.2], target: [1.0, 1.8, -2.4], fov: 38 } },
        ...drift(-8),
      ],
    },
    cast: [{
      id: "billionaire", at: [0, 0, -4.4], facing: 1, action: "walk", to: [0.1, 0, -1.3], until: "w145", expr: "smug", look: 0,
      keys: [
        { at: "w145", action: "idle", facing: 1 },
        { at: "w146", expr: "neutral" },
        { at: "w147-1", head: { nod: 0.5 }, lean: 25, ease: 6 },
        { at: "w150-2", expr: "small_surprise" },
        { at: "w153-2", expr: "shock", head: { tilt: 8 }, ease: 4 },
        { at: "w153-1", handF: "chest", lean: 30, ease: 6 },
        { at: "w158", expr: "scared" },
      ],
    }],
    vfx: [{ kind: "sparkle", at: "w148", pos: [0, 0.05, -0.6], count: 1, scale: 0.4, color: "#fff2c0" }],
  },
  {
    // S05, weeks earlier: the plywood copy in a warehouse; the crew films the robbery; the cooking-show cake
    id: "S05", location: "vault_replica", light: "interior_warm", state: { shelvesEmpty: false, tallyFrom: wordFrame(175) }, out: { type: "dip_black", frames: 8 },
    camera: {
      pos: [0.8, 2.4, 7.0], target: [0, 1.0, 0], fov: 40,
      moves: [
        { type: "GLIDE", ending: "w175", dur: 26, to: { pos: [1.6, 1.5, 5.4], target: [0.3, 1.1, 0], fov: 34 } },
        { type: "GLIDE", ending: "w182", dur: 24, arc: 0.7, to: { pos: [0.1, 1.3, 4.6], target: [-1.7, 1.0, 2.6], fov: 32 } },
        { type: "GLIDE", ending: "w195", dur: 26, to: { pos: [0.8, 0.55, 2.8], target: [0.8, 0, 1.2], fov: 32 } },
        ...drift(6),
      ],
    },
    cast: [
      { id: "crew_b_plain", at: [1.7, 0, -1.4], facing: 1, action: "hammer", expr: "determined", lean: 15, keys: [
        { at: "w172", action: "walk", to: [3.4, 0, 1.2], until: "w178", expr: "neutral" },
      ] },
      { id: "boss_plain", at: [0.95, 0, 3.55], facing: -1, action: "idle", expr: "scheming", handF: "forward", keys: [
        { at: "w175-3", handF: "point", ease: 8 },
        { at: "w175", expr: "smug" },
        { at: "w180", handF: "forward", ease: 8 },
        { at: "w188", expr: "happy_closed", head: { tilt: 8 }, ease: 6 },
      ] },
      { id: "crew_a_mask", at: [-0.8, 0, -1.2], facing: 1, action: "idle", expr: "neutral", keys: [
        { at: "w176", handF: "low", lean: 35, ease: 5 },
        { at: "w177", handF: "forward", lean: 20, ease: 4 },
        { at: "w178", handF: "low", lean: 35, ease: 5 },
        { at: "w179", handF: null, lean: 0, action: "walk", to: [-1.6, 0, 2.2], until: "w182" },
        { at: "w182", action: "idle", facing: 1 },
        { at: "w184-4", handB: "forward", ease: 6 },
        { at: "w184", prop: "prop_cake", propHand: "front", handB: null, ease: 4 },
        { at: "w186-6", handF: "chest", ease: 8 },
        { at: "w186-2", expr: "happy_closed" },
      ] },
    ],
    objects: [
      { type: "prop", id: "prop_duffel_open", at: [-0.1, 0, -0.7], length: 1.0 },
      { type: "bomb", at: [0.7, 0, -1.7] },
      { type: "prop", id: "prop_cake", at: [REPLICA.table[0], 0.93, REPLICA.table[2]], length: 0.5, gone: "w184" },
    ],
    vfx: [
      { kind: "splinters", at: "w165", pos: [2.0, 1.0, -1.4], every: 8, count: 3, scale: 0.3 },
      { kind: "sparkle", at: "w186", pos: [-1.6, 1.3, 2.3], count: 1, scale: 0.3, color: "#fff2c0" },
    ],
  },
  {
    // S06: the real floor has a brand new logo, no scorch; every shelf is empty
    id: "S06", location: "vault", light: "interior_warm", vignette: 0.5, state: { shelvesEmpty: true, lampDim: false },
    then: { at: "w216", state: { lampDim: true } },
    camera: {
      pos: [-0.6, 0.4, 1.2], target: [0.2, 0.05, -0.6], fov: 32,
      moves: [
        { type: "GLIDE", ending: "w207-1", dur: 8, ease: "out", to: { fov: 27 } },
        { type: "GLIDE", ending: "w215", dur: 28, to: { pos: [-0.9, 1.4, 1.2], target: [1.3, 1.2, -1.6], fov: 34 } },
        ...drift(-8),
      ],
    },
    cast: [{
      id: "billionaire", at: [1.3, 0, -1.6], facing: 1, action: "idle", expr: "shock", look: 0, handB: "low",
      keys: [
        { at: "w214", handF: "forward", lean: 20, ease: 12 },
        { at: "w216-2", expr: "sad_cry", lean: 15, ease: 8 },
      ],
    }],
    vfx: [{ kind: "sparkle", at: "w206", pos: [0, 0.05, -0.6], count: 1, scale: 0.45, color: "#fff2c0" }],
  },
  {
    // S07: the van at night: helmets off, the bag of cash glows, the clapperboard snaps on "directed"
    id: "S07", location: "getaway_van", light: "night", vignette: 0.7, state: { headlightAt: wordFrame(240) },
    camera: {
      pos: [0, 1.3, 2.2], target: [0, 1.0, -1.0], fov: 50,
      moves: [
        { type: "GLIDE", ending: "w230", dur: 22, to: { pos: [0.1, 1.25, 1.9], target: [0, 1.05, -0.5], fov: 44 } },
        { type: "GLIDE", ending: "w236", dur: 20, to: { pos: [0, 1.0, 0.8], target: [0, 0.25, -0.9], fov: 40 } },
        { type: "GLIDE", ending: "w246", dur: 30, arc: -0.5, to: { pos: [0.2, 1.2, 0.4], target: [0.4, 1.2, -2.4], fov: 36 } },
        { type: "GLIDE", ending: "w251-1", dur: 18, to: { pos: [0.7, 1.2, 1.7], target: [-0.6, 1.1, -0.6], fov: 30 } },
        ...drift(6),
      ],
    },
    cast: [
      { id: "boss", at: [-0.6, 0, -0.6], facing: 1, action: "sit_rock", expr: "neutral", keys: [
        { at: "w229-2", hatOff: true, handF: "raise", ease: 8 },
        { at: "w229+4", handF: "low", expr: "calm_closed", ease: 8 },
        { at: "w233-6", handF: "low", lean: 35, ease: 8 },
        { at: "w235", expr: "smug", lean: 0, handF: null, ease: 8 },
        { at: "w240-6", prop: "prop_hundred_bill", propHand: "back", handB: "forward", ease: 8 },
        { at: "w244", head: { turn: -0.3 }, ease: 6 },
        { at: "w249-6", prop: "prop_clapperboard", propHand: "front", handF: "forward", handB: null, head: { turn: 0 }, ease: 8 },
        { at: "w251-3", propTilt: -35, ease: 2 },
        { at: "w251-1", propTilt: 0, ease: 1, style: "snap" },
        { at: "w251-2", eyes: "eye_closed_line" },
      ] },
      { id: "crew_a", at: [0.6, 0, -0.4], facing: -1, action: "sit_rock", expr: "neutral", keys: [
        { at: "w229+2", hatOff: true, handF: "raise", ease: 8 },
        { at: "w229+10", handF: "low", ease: 8 },
        { at: "w230", expr: "happy_closed" },
      ] },
      { id: "crew_b", at: [0.6, 0, -1.4], facing: -1, action: "sit_rock", expr: "neutral", keys: [
        { at: "w229+5", hatOff: true, handF: "raise", ease: 8 },
        { at: "w229+13", handF: "low", ease: 8 },
        { at: "w231", expr: "grin_teeth" },
      ] },
      { id: "billionaire", at: [0.4, 0, -24], facing: 0, action: "idle", expr: "happy_closed", handB: "raise", keys: [
        { at: "w246", handF: "raise", ease: 10 },
      ] },
    ],
    objects: [
      { type: "prop", id: "prop_gear_bag", at: [-0.1, 0, -0.9], length: 0.9, gone: "w233" },
      appear("prop_duffel_open", [-0.1, 0, -0.9], "w233", 0.9),
      { type: "prop", id: "prop_gear_bag", at: [0.2, 0, -0.1], length: 0.9 },
      { type: "prop", id: "prop_clapperboard", at: [-0.85, 0.5, -0.9], length: 0.4, gone: "w249-6" },
    ],
    vfx: [
      { kind: "sparkle", at: "w235", pos: [-0.1, 0.45, -0.9], every: 5, count: 5, scale: 0.35, color: "#ffd24a" },
      { kind: "dust", at: "w251", pos: [-0.2, 1.0, -0.2], scale: 0.2, count: 1 },
    ],
  },
];
