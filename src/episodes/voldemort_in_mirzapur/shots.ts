// Setups of SCRIPT.md (each "## Shot" is one setup: one place, a camera that keeps moving; MOTION.md), matched to
// the timeline by id. All times are anchors: "w13" (onset of narration word 13), "w13-2", "+10" (frames after the
// shot starts), "end-4". Format: src/engine/v3/episode/types.ts. Part keys (handF, head, eyes, lean ...) ARRIVE at
// their anchor after `ease` frames.
// Layout (haveli_courtyard, metres, every camera looks toward -Z; anchors.ts HAVELI): the Dark Lord on the rangoli at
// apparate_spot (-0.3, 1.0); Guddu by the tulsi planter (1.32, -1.1), later at the gym (3.3, 1.4); Munna at the left
// pillar of the middle arch (-1.2, -2.1); Kaleen in his armchair on the veranda (0, -3.9, floor y 0.3).
// Cards always face the lens, so over-the-shoulder frames stay on the +Z side and show the Dark Lord's drawn back view.
import env from "../../../public/audio/voldemort_in_mirzapur_env.json";
import words from "../../../public/audio/voldemort_in_mirzapur_words.json";
import { HAVELI as H } from "../../engine/v3/world/anchors";
import type { ActorDef, ActorKey, HoleDef, ObjectDef, ShotDef } from "../../engine/v3/episode/types";

export const HOLES: HoleDef[] = [];

type V3 = [number, number, number];
const A = H.apparate;
const GREEN = "#3dff6a";
const WAND = "prop_wand_pale";
/** word anchor with a frame offset (anchors cannot chain) */
const wAt = (w: number, off: number) => `w${w}${off < 0 ? off : `+${off}`}`;
const onset = (w: number) => Math.round(words[w].start_s * 30);
/** the slow drift turns about the camera target, so a wide aims at a point near the cast (same view line), not at the back wall */
const drift = (deg: number, push = 0.0045) => [{ type: "ARC" as const, deg }, { type: "HOLD_PUSH" as const, rate: push }];
/** the late-afternoon sun comes over the street wall from behind the camera's left shoulder */
const SUN = { az: -128, el: 36 }, LOW = { az: -116, el: 21 };
const OPENING = { pos: [0, 6.8, 10.2] as V3, target: [-0.3, 0.9, 0.3] as V3, fov: 44 };
/** propTilt that lays a diagonal prop (wand, katta) level; more negative points it up */
const LEVEL = -60;

const lord = (extra: Partial<ActorDef> = {}): ActorDef => ({ id: "dark_lord", at: A, facing: 1, action: "idle", ...extra });
const munna = (extra: Partial<ActorDef> = {}): ActorDef => ({ id: "munna", at: H.pillar, facing: 1, action: "idle", lean: -6, expr: "smug", handF: "low", handB: "low", ...extra });
const kaleen = (extra: Partial<ActorDef> = {}): ActorDef => ({ id: "kaleen", at: H.chair, facing: 0, action: "sip_tea", prop: "prop_chai_cup", expr: "calm_closed", ...extra });
const guddu = (extra: Partial<ActorDef> = {}): ActorDef => ({ id: "guddu", at: H.tulsi, facing: -1, action: "idle", expr: "neutral", mouth: "mouth_dash", ...extra });

/** the hat's mouth, from the loudness of the voice: wide on the loud syllables, half shut between them */
const hatTalk = (a: number, b: number): ActorKey[] => {
  const keys: ActorKey[] = [];
  let last = "";
  for (let f = onset(a) - 1; f < Math.round(words[b].end_s * 30); f += 2) {
    const art = Math.max(env[f] ?? 0, env[f + 1] ?? 0) > 0.42 ? "munna_hat_yell__hat" : "munna_hat_talk__hat";
    if (art !== last) keys.push({ at: `${f}`, hat: art });
    last = art;
  }
  return keys;
};

/** spinning on the spot: the card flips every 3 frames */
const spin = (a: number, b: number): ActorKey[] => Array.from({ length: Math.floor((b - a) / 3) }, (_, i) => ({ at: `${a + i * 3}`, facing: i % 2 ? 1 : -1 }));

const HAT: V3 = [-1.52, 1.54, -2.0];
const CLANG: V3 = [-0.22, 2.52, 1.06];

export const SHOTS: ShotDef[] = [
  // ------------------------------------------------------------------ hook: the wrong haveli
  {
    // high over the gate: a black smoke column on the rangoli bursts and the Dark Lord rises; crane down to his face;
    // he turns round, and three calm men are looking at him
    id: "S01", location: "haveli_courtyard", light: "golden", key: SUN, gusts: ["w5+2", "w20"],
    camera: {
      ...OPENING,
      moves: [
        { type: "CRANE_DOWN", at: "w4", dur: 76, to: { pos: [-0.2, 1.45, 4.2], target: [-0.26, 1.42, 1.0], fov: 31 } },
        { type: "GLIDE", ending: "w22", dur: 26, to: { pos: [-0.16, 3.08, 5.9], target: [0.04, 1.8, 0.1], fov: 48 } },
        ...drift(28, 0.0036),
      ],
    },
    cast: [
      lord({
        action: "crouch", expr: "determined", prop: WAND, handF: "low",
        keys: [
          { at: "w5-3", action: "idle", blend: 9, handF: ["offer", 0.1, 0.1], propTilt: -20, ease: 9 },
          { at: "w5+8", params: { hopAt: "w5+8" } },
          { at: "w8-2", expr: "smug", head: { tilt: 6 } },
          { at: "w12", handF: "low", propTilt: 0, head: { tilt: 0 } },
          { at: "w14-2", blink: true },
          { at: "w16-2", expr: "skeptical", head: { turn: -0.8 }, handF: "chest", propTilt: -75 },
          { at: "w18-2", head: { turn: 0.8 }, handF: ["chest", 0.2, 0.1] },
          { at: "w20-1", view: "back", head: { turn: 0 }, handF: "low", propTilt: -10, ease: 5 },
          { at: "w22+8", lean: -7, ease: 5 },
          { at: "w25", head: { tilt: 7 } },
        ],
      }),
      guddu({ look: -0.5, handF: "low", handB: "hip", keys: [{ at: "w22+6", head: { tilt: 9 }, ease: 10 }, { at: "w24-2", expr: "skeptical" }] }),
      munna({ look: 0.6, keys: [{ at: "w24-2", brows: "brow_flat/brow_raised", head: { tilt: -6 } }] }),
      kaleen({ look: -0.2, keys: [{ at: "w23", action: "hold", params: { seated: true, handY: 0.75 } }, { at: "w24-2", expr: "neutral" }] }),
    ],
    objects: [{ type: "apparate", at: A, full: true, burstAt: "w5" }],
    vfx: [
      { kind: "dust", at: "w5", pos: [A[0], 0.05, A[2] + 0.1], every: 3, count: 4, scale: 1.6, color: "#6d5a78" },
      { kind: "lightning", at: "w5-1", pos: [A[0], 1.2, A[2]], scale: 1.1, color: "#b58cff" },
      { kind: "sparkle", at: "w15-2", pos: [-0.36, 1.86, 1.12], scale: 0.28 },
    ],
  },
  // ------------------------------------------------------------------ the green flash
  {
    // he screams the curse into the lens; a huge green beam floods the courtyard, then dies an inch from Guddu, who has
    // not blinked; Guddu strolls up, cocks a katta and taps the wand aside
    id: "S02", location: "haveli_courtyard", light: "golden", key: SUN, gusts: ["w34+2"], shake: [{ at: "w34", amp: 0.018 }],
    camera: {
      pos: [-0.28, 0.95, 3.45], target: [-0.36, 1.55, 1.0], fov: 34,
      moves: [
        { type: "SNAP_IN", ending: "w33-1", dur: 7, to: { pos: [0.14, 1.05, 3.05], target: [0.13, 1.5, 1.0], fov: 32 } },
        { type: "GLIDE", at: "w34+9", dur: 32, arc: 0.6, to: { pos: [0.5, 1.6, 5.8], target: [0.42, 1.3, 0], fov: 45 } },
        { type: "GLIDE", ending: "w47-1", dur: 24, to: { pos: [0.85, 1.62, 1.65], target: [1.25, 1.5, -1.1], fov: 34 } },
        { type: "GLIDE", ending: "w53", dur: 26, to: { pos: [0.12, 1.5, 5.4], target: [0.1, 1.3, 0.8], fov: 41 } },
        { type: "GLIDE", ending: "w65-1", dur: 9, ease: "out", to: { pos: [0.3, 1.55, 3.7], target: [0.36, 1.5, 0.7], fov: 32 } },
        ...drift(-50, 0.0026),
      ],
    },
    cast: [
      guddu({
        handF: "low", handB: "hip", look: -0.6, speaks: [[56, 67]],
        keys: [
          { at: "w50+3", action: "walk", to: [0.62, 0, 0.72], until: "w53", facing: -1 },
          { at: "w51+2", handF: "behind", ease: 6 },
          { at: "w51+3", prop: "prop_katta", propTilt: LEVEL },
          { at: "w52-1", handF: ["chest", 0.05, 0.02], ease: 7 },
          { at: "w52+5", handB: ["chest", -0.02, 0.1], ease: 5 },
          { at: "w53+6", handB: "hip", head: { tilt: 5 } },
          { at: "w54", action: "idle" },
          { at: "w55", handF: ["offer", 0.0, 0.16], ease: 8 },
          { at: "w56-2", expr: "smug" },
          { at: "w58-1", handF: ["forward", 0.05, 0.14], propTilt: LEVEL - 14, ease: 5 },
          { at: "w59+6", handF: ["offer", 0.0, 0.2], propTilt: LEVEL },
          { at: "w62", head: { tilt: 8 } },
          { at: "w65-2", expr: "determined", head: { tilt: -3 }, lean: 6, ease: 5 },
          { at: "w67", expr: "smug", handF: ["offer", 0.05, 0.24] },
        ],
      }),
      munna({ look: 0.7, keys: [{ at: "w48+6", expr: "grin_teeth" }, { at: "w65+6", head: { tilt: -9 } }] }),
      kaleen({ look: -0.2 }),
      lord({
        expr: "smug", prop: WAND, handF: "low", speaks: [[33, 34]],
        keys: [
          { at: "w28", handF: ["raise", 0.45, -0.15], propTilt: -130, lean: -10, ease: 9 },
          { at: "w32-2", expr: "angry_yell" },
          { at: "w33-1", lean: 20, head: { tilt: -8 }, ease: 2, style: "snap" },
          { at: "w34-1", handF: ["chest", 0.05, 0.5], propTilt: LEVEL + 4, lean: 14, ease: 4, style: "gesture" },
          { at: "w35", lean: 10, ease: 10 },
          { at: "w44", expr: "grin_teeth" },
          { at: "w47-2", expr: "shock", lean: 0 },
          { at: "w52-2", expr: "scared", handF: ["offer", 0.1, 0.2], propTilt: LEVEL - 6, lean: -3 },
          { at: "w58+1", handF: ["offer", -0.2, -0.28], propTilt: -8, ease: 5 },
          { at: "w60+6", lean: -11 },
          { at: "w65-1", head: { tilt: 9 }, ease: 4 },
          { at: "w66", head: { tilt: -7 }, ease: 5 },
          { at: "w67", head: { tilt: 0 } },
        ],
      }),
    ],
    objects: [
      { type: "beam", actor: "dark_lord", hand: "tip", chargeFrom: "w32", from: "w34", until: "w48-2", fizzleAt: "w46", dir: [1, 0, -1.4], aim: [1.08, 1.34, -0.85], color: GREEN, r: 0.27, lamp: 15 },
    ],
    vfx: [
      { kind: "flash", at: "w34", pos: [0.1, 1.5, 0.4], scale: 1.2, color: GREEN },
      { kind: "lightning", at: "w34+2", pos: [0.45, 1.45, 0.5], every: 9, count: 12, scale: 0.55, color: "#b6ffc4" },
      { kind: "lightning", at: "w34+6", pos: [0.8, 1.4, -0.2], every: 11, count: 10, scale: 0.45, color: "#b6ffc4" },
      { kind: "embers", at: "w34+4", pos: [0.2, 0.2, 0], scale: 0.8, color: GREEN, until: 110 },
      { kind: "steam", at: "w48", pos: [1.1, 1.34, -0.82], scale: 0.26, color: "#8dff9e" },
      { kind: "spark", at: "w52+5", pos: [0.42, 1.42, 0.9], scale: 0.18, color: "#ffd27a" },
      { kind: "spark", at: "w58", pos: [0.14, 1.42, 1.1], scale: 0.2, color: "#ffe3a8" },
    ],
  },
  // ------------------------------------------------------------------ the owl, the letter, the hat
  {
    // an owl swoops over the gallery and drops a letter; two red crosses; a whip to Munna, whose sideways hat peeks into
    // his head, sweats and yells
    id: "S03", location: "haveli_courtyard", light: "golden", key: SUN, gusts: ["w109"],
    camera: {
      pos: [0.4, 1.05, 4.2], target: [0.05, 1.95, 0.7], fov: 44,
      moves: [
        { type: "GLIDE", ending: "w75", dur: 22, to: { pos: [-0.26, 1.5, 3.0], target: [-0.08, 1.42, 1.05], fov: 39 } },
        { type: "GLIDE", ending: "w86-2", dur: 16, to: { pos: [-0.42, 1.62, 2.9], target: [-0.2, 1.52, 1.05], fov: 40 } },
        { type: "GLIDE", ending: "w88", dur: 9, to: { pos: [-0.85, 1.5, 0.9], target: [-1.22, 1.45, -2.1], fov: 38 } },
        { type: "GLIDE", ending: "w99-1", dur: 22, to: { pos: [-1.18, 1.6, 0.45], target: [-1.4, 1.44, -2.1], fov: 38 } },
        { type: "SNAP_IN", ending: "w109-1", dur: 7, to: { pos: [-1.28, 1.58, 0.1], target: [-1.45, 1.47, -2.1], fov: 38 } },
        ...drift(48, 0.003),
      ],
    },
    cast: [
      guddu({
        at: [0.62, 0, 0.72], prop: "prop_katta", propTilt: LEVEL, handF: "offer", handB: "hip", expr: "smug",
        keys: [
          { at: "+5", handF: "behind", ease: 5 },
          { at: "+6", prop: null, handF: null, handB: null },
          { at: "+8", action: "walk", to: H.gym, until: "w79" },
          { at: "w80", action: "idle", facing: -1, handB: "hip" },
        ],
      }),
      kaleen(),
      munna({
        look: 0.6,
        keys: [
          { at: "w88+4", look: 0, brows: "brow_flat/brow_raised" },
          { at: "w93-2", expr: "scheming", head: { tilt: 6 } },
          { at: "w95-1", handB: ["temple", 0.0, 0.16], ease: 7 },
          { at: "w96", head: { tilt: -7 }, ease: 4 },
          { at: "w97", handB: "low", head: { tilt: 0 } },
          { at: "w99", hat: "munna_hat_peek__hat" },
          { at: "w100-2", eyes: "eye_side", look: -1 },
          // the hat trembles as it sweats
          ...Array.from({ length: 11 }, (_, i): ActorKey => ({ at: wAt(103, i * 3), head: { tilt: i === 10 ? 0 : i % 2 ? 2.5 : -2.5 }, ease: 2 })),
          { at: "w106", hat: "munna_hat_talk__hat" },
          ...hatTalk(107, 111),
          { at: "w107", head: { tilt: 5 }, eyes: null },
          { at: "w109-2", expr: "yell_happy", head: { tilt: -8 }, lean: -10, ease: 4 },
        ],
      }),
      lord({
        expr: "scared", prop: WAND, propHand: "back", handB: "low", handF: "low", look: 0.3, head: { tilt: 8 },
        keys: [
          { at: "w70", eyes: "eye_wide_dot", head: { tilt: 14, nod: -0.5 }, look: 0.6 },
          { at: "w72+2", handF: ["chest", 0.35, 0.5], ease: 8 },
          { at: "w73+1", prop: "prop_letter_rejected", propHand: "front", handF: ["chest", 0.1, 0.05], head: { tilt: 0, nod: 0.5 }, look: 0.4, expr: "curious", ease: 6 },
          { at: "w75", lean: 6, handF: ["chest", 0.02, 0.1] },
          { at: "w78-2", expr: "skeptical" },
          // the letter jolts on each red cross
          { at: "w79", propTilt: 7, ease: 3 }, { at: "w79+6", propTilt: 0 },
          { at: "w85", propTilt: -7, ease: 3 }, { at: "w85+6", propTilt: 0 },
          { at: "w86-2", expr: "shock", lean: -2 },
        ],
      }),
    ],
    objects: [
      { type: "prop", id: "prop_owl", at: [0.8, 4.0, -0.6], via: [[0.85, 3.05, 0.4]], to: [0.28, 2.45, 1.05], from: "+0", until: "w72", linear: true, length: 0.95, swap: { id: "prop_owl_flap", every: 4 }, gone: "w72" },
      { type: "prop", id: "prop_owl_flap", at: [0.28, 2.45, 1.05], via: [[-0.5, 3.2, 1.0]], to: [-1.9, 4.6, 0.2], from: "w72", until: "w75", linear: true, length: 0.95, swap: { id: "prop_owl", every: 4 }, hideBefore: true },
      { type: "prop", id: "prop_letter_rejected", at: [0.24, 2.05, 1.1], via: [[0.42, 1.75, 1.1]], to: [0.12, 1.22, 1.1], from: "w71", until: "w73+1", hideBefore: true, gone: "w73+1", spin: 0.12 },
      { type: "drip", at: [-1.66, 1.36, -1.98], from: "w103", every: 7, count: 5, fall: 0.8, color: "#9fe0ff" },
      { type: "drip", at: [-1.3, 1.72, -1.98], from: "w103+4", every: 8, count: 4, fall: 0.9, color: "#9fe0ff" },
    ],
    vfx: [
      { kind: "flash", at: "w109", pos: [HAT[0], HAT[1] + 0.1, HAT[2] - 0.3], scale: 0.3, color: "#ffc84a" },
      { kind: "sparkle", at: "w109", pos: [HAT[0], HAT[1] + 0.15, HAT[2]], scale: 0.5, color: "#ffd76a" },
    ],
  },
  // ------------------------------------------------------------------ the boss
  {
    // Kaleen sips; the camera slides back until the Dark Lord's bald dome fills the foreground, and he stares at it; the
    // light sinks for his line; then the whole carpet store, and one carpet takes off
    id: "S04", location: "haveli_courtyard", light: "golden", key: SUN, keyTo: LOW, then: { at: "w112", light: "golden_drama", fade: 36 },
    vignette: 0.6, vignetteFrom: { at: "w124", fade: 14 }, gusts: ["w141"],
    camera: {
      pos: [0.22, 1.5, -0.7], target: [0.1, 1.38, -3.9], fov: 37,
      moves: [
        { type: "GLIDE", ending: "w119", dur: 30, arc: -0.5, to: { pos: [-0.1, 2.0, 3.4], target: [-0.2, 1.42, -3.9], fov: 19.5 } },
        { type: "GLIDE", ending: "w125-1", dur: 24, arc: 0.5, to: { pos: [0.02, 1.66, -1.6], target: [-0.06, 1.55, -3.9], fov: 35 } },
        { type: "REVEAL_OUT", at: "w132-2", dur: 46, to: { pos: [0.2, 2.25, 5.6], target: [0.05, 1.86, -0.8], fov: 47 } },
        ...drift(-22, 0.003),
      ],
    },
    cast: [
      guddu({ at: H.gym, handB: "hip", expr: "neutral" }),
      kaleen({
        speaks: [[125, 131]],
        keys: [
          { at: "w118-1", action: "sit_rock", prop: null, handF: [0.8, 0.2], handB: [0.3, 0.2], ease: 7 },
          { at: "w118-2", expr: "neutral" },
          { at: "w122", look: -0.2, eyes: "eye_lidded" },
          { at: "w125-1", expr: "neutral", head: { tilt: 6 }, ease: 8 },
          { at: "w128-2", expr: "smug" },
          { at: "w130", blink: true, head: { tilt: 0 } },
          { at: "w136-2", handF: ["offer", 0.25, 0.1], palm: 1, ease: 8 },
          { at: "w138", look: 0.5 },
        ],
      }),
      munna({ expr: "grin_teeth", look: 0.6, keys: [{ at: "w141+6", head: { tilt: -10 } }] }),
      lord({
        view: "back", expr: "scared", prop: "prop_letter_rejected", handF: "low", handB: "low",
        keys: [
          { at: "w123+4", lean: -6, head: { tilt: -6 } },
          { at: "w132+16", view: "front", expr: "scared", look: 0.8, lean: 0, head: { tilt: 0 } },
          { at: "w137-2", expr: "small_surprise", head: { tilt: 8 } },
          { at: "w142", expr: "shock" },
        ],
      }),
    ],
    objects: [
      { type: "prop", id: "prop_chai_cup", at: [H.tableTop[0] - 0.1, H.tableTop[1], H.tableTop[2] + 0.1], from: "w118" },
      { type: "flying_carpet", at: [0.62, 1.08, -4.1], to: H.hover, openAt: "w136", riseAt: "w136+18", length: 1.85 },
    ],
    vfx: [
      { kind: "steam", at: "+0", pos: [0.14, 1.5, -3.75], every: 14, count: 5, scale: 0.16 },
      { kind: "sparkle", at: "w122-1", pos: [-0.24, 1.74, 1.2], scale: 0.26 },
      { kind: "dust", at: "w136+2", pos: [1.0, 1.15, -3.8], every: 4, count: 4, scale: 0.8, color: "#d8b890" },
    ],
  },
  // ------------------------------------------------------------------ the escape
  {
    // he drops the letter and spins up inside the smoke; a whip to the gym: Guddu hurls a dumbbell; clang; he falls back
    // into the courtyard as the camera cranes up to the opening frame (the loop)
    id: "S05", location: "haveli_courtyard", light: "golden_drama", key: LOW, keyTo: SUN, then: { at: "w161", light: "golden", fade: 24 },
    gusts: ["w146", "w162+4"], shake: [{ at: "w159", amp: 0.045 }],
    camera: {
      pos: [0.15, 1.5, 5.0], target: [-0.08, 1.45, 0.9], fov: 42,
      moves: [
        { type: "GLIDE", ending: "w153-1", dur: 9, to: { pos: [1.55, 1.45, 4.3], target: [3.2, 1.35, 1.4], fov: 42 } },
        { type: "GLIDE", ending: "w159-2", dur: 46, ease: "linear", to: { pos: [0.1, 1.75, 4.5], target: [-0.18, 2.0, 1.0], fov: 41 } },
        { type: "CRANE_UP", at: "w161", dur: 52, to: OPENING },
        ...drift(30),
      ],
    },
    cast: [
      guddu({
        at: H.gym, expr: "neutral", handB: "hip",
        keys: [
          { at: "w151-2", handB: [-0.5, -0.1], lean: 12, ease: 6 },
          { at: "w151", prop: "prop_dumbbell", propHand: "back", expr: "determined" },
          { at: "w153", handB: ["raise", -0.95, 0], handF: ["forward", -0.1, 0.1], lean: -22, propTilt: 20, ease: 9 },
          { at: "w153+9", handB: ["forward", 0, 0.55], handF: "hip", lean: 30, ease: 5, style: "smooth" },
          { at: "w153+9", prop: null },
          { at: "w154+6", lean: 14, handB: ["offer", 0, 0] },
          { at: "w155+4", lean: 0, handB: "hip", head: { tilt: 5 } },
          { at: "w160", expr: "smug" },
        ],
      }),
      kaleen({ expr: "smug", action: "sit_rock", prop: null }),
      munna({ expr: "grin_teeth", keys: [{ at: "w159+6", expr: "yell_happy", head: { tilt: -10 } }] }),
      lord({
        expr: "determined", prop: "prop_letter_rejected", handF: "chest", handB: "low",
        keys: [
          { at: "w144+2", prop: null, handF: "low", ease: 3 },
          { at: "w146", prop: WAND, handF: "raise", propTilt: -130, head: { tilt: 10 }, ease: 7 },
          { at: "w147-2", expr: "effort" },
          ...spin(onset(147), onset(159) - 3),
          { at: "w147", to: [A[0], 0.45, A[2]], until: "w150" },
          { at: "w151", to: [A[0], 0.85, A[2]], until: "w158" },
          { at: "w159", facing: 1, expr: "ko", head: { tilt: 30 }, lean: -14, handF: ["forward", 0, 0.5], propTilt: -90, ease: 2, style: "snap" },
          { at: "w160", head: { tilt: 12 }, lean: 0, to: [A[0], 0.7, A[2]], until: "w161+3" },
          { at: "w161+3", to: [A[0], 0, A[2]], until: "w162+4" },
          { at: "w162+3", action: "crouch", blend: 3, expr: "dizzy", handF: "low", propTilt: 0, ease: 5 },
          { at: "w165", expr: "determined", head: { tilt: 0 } },
        ],
      }),
    ],
    objects: [
      { type: "prop", id: "prop_letter_rejected", at: [0.05, 1.2, 1.15], via: [[0.28, 0.7, 1.25]], to: [0.2, 0.03, 1.4], from: "w144+2", until: "w146", hideBefore: true, spin: 0.2, gone: "w146" },
      { type: "prop", id: "prop_letter_rejected", at: [0.2, 0, 1.4], flat: true, from: "w146" },
      { type: "apparate", at: A, from: "w145", until: "w159+9", height: 2.9 },
      { type: "apparate", at: A, from: "w162+2", until: "end+40" },
      { type: "prop", id: "prop_dumbbell", at: [2.85, 1.75, 1.5], via: [[1.3, 2.55, 1.25]], to: CLANG, from: "w153+9", until: "w159", hideBefore: true, gone: "w159", spin: -2, linear: true, length: 0.52 },
      { type: "prop", id: "prop_dumbbell", at: CLANG, via: [[0.25, 2.7, 1.25], [0.62, 1.4, 1.5]], to: [0.8, 0.12, 1.7], from: "w159", until: "w160+10", hideBefore: true, spin: 1, linear: true, length: 0.52 },
      { type: "flying_carpet", at: [0.62, 1.08, -4.1], to: H.hover, openAt: "0", riseAt: "20", length: 1.85 },
    ],
    vfx: [
      { kind: "spark", at: "w159", pos: CLANG, scale: 0.9, color: "#ffb84a" },
      { kind: "flash", at: "w159", pos: [CLANG[0], CLANG[1], CLANG[2] + 0.1], scale: 0.2, color: "#ffe0a0" },
      { kind: "dust", at: "w162+4", pos: [A[0], 0.05, A[2] + 0.1], every: 3, count: 4, scale: 1.6, color: "#6d5a78" },
      { kind: "cracks", at: "w162+4", pos: [A[0], 0.01, A[2]], scale: 0.7 },
    ],
  },
];
