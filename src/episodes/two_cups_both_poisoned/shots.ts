// Setups of SCRIPT.md (each "## Shot" is one setup: one place, a camera that keeps moving; MOTION.md), matched to
// the timeline by id. All times are anchors: "w13" (onset of narration word 13), "w13-2", "+10" (frames after the
// shot starts), "end-4". Format: src/engine/v3/episode/types.ts. Part keys (handF, head, eyes, lean ...) ARRIVE at
// their anchor after `ease` frames.
// Layout (cliff_top, metres, camera looks toward -Z): the stranger sits at seat_left (-0.55, 0.3) facing screen
// right, the genius at seat_right (0.6, 0.3) facing left; goblets G1 (stranger's) and G2 on the cloth; the
// princess on princess_rock (-1.5, -1.3); the Plato, Aristotle and Socrates busts on plinths at x 1.3 / 1.8 / 2.3,
// z -1.6; the empty outcrop at (-2.6, -4.5); the cliff edge at z -6.
import type { ActorDef, HoleDef, ObjectDef, ShotDef, VfxDef } from "../../engine/v3/episode/types";
import { CLIFF, TABLE_Y } from "../../engine/v3/world/anchors";

export const HOLES: HoleDef[] = [];

type V3 = [number, number, number];
const G1: V3 = [-0.22, 0, 0.42];
const G2: V3 = [0.24, 0, 0.42];
const S = CLIFF.seatLeft;
const SG = CLIFF.seatRight;
const up = (p: V3, y: number): V3 => [p[0], y, p[2]];
const POISON = "#45ff5a";

const goblet = (at: V3, gone?: string): ObjectDef => ({ type: "prop", id: "prop_goblet", at, gone });
const GOBLETS: ObjectDef[] = [goblet(G1), goblet(G2)];
/** a prop that pops up from under the ground at `when` (static props have no start time) */
const appear = (id: string, at: V3, when: string): ObjectDef => ({ type: "prop", id, at: up(at, -0.6), to: at, from: `${when}-1`, until: when });
const BUST_IDS = ["prop_bust_plato", "prop_bust_aristotle", "prop_bust_socrates"];
const BUSTS: ObjectDef[] = CLIFF.plinths.map(([x, , z], i) => ({ type: "prop", id: BUST_IDS[i], at: [x, CLIFF.plinthY + 0.06, z] as V3 }));
// marks are anchored at their bottom-left corner: shift by about half their width to centre them
const cross = (at: V3, from: string): ObjectDef => ({ type: "mark", text: "X", at: [at[0] - 0.08, 0.03, at[2] + 0.08], size: 0.22, color: "#e23a2e", from });
const ask = (at: V3, from: string, size = 0.3): ObjectDef => ({ type: "mark", text: "?", at: [at[0] - size * 0.3, at[1], at[2]], size, from });
/** green poison going into a goblet whose rim is at `rim`: three glowing drops, a flash, then fumes */
/** word anchor with a frame offset (anchors cannot chain) */
const wAt = (w: number, off: number) => `w${w}${off < 0 ? off : `+${off}`}`;
const pour = (rim: V3, w: number, off: number, drop = 0.22, glow = 0.16): { objects: ObjectDef[]; vfx: VfxDef[] } => ({
  objects: [{ type: "drip", at: [rim[0], rim[1] + drop, rim[2] + 0.02], from: wAt(w, off), every: 3, count: 3, fall: drop + 0.05, color: POISON }],
  vfx: [
    { kind: "flash", at: wAt(w, off + 6), pos: [rim[0], rim[1] + 0.02, rim[2] + 0.03], scale: glow, color: POISON },
    { kind: "steam", at: wAt(w, off + 9), pos: [rim[0], rim[1] + 0.04, rim[2] + 0.03], scale: glow * 1.4, color: "#8dff86" },
  ],
});

const stranger = (extra: Partial<ActorDef> = {}): ActorDef => ({ id: "stranger", at: S, facing: 1, action: "sit_rock", expr: "calm_closed", ...extra });
const genius = (extra: Partial<ActorDef> = {}): ActorDef => ({ id: "genius", at: SG, facing: -1, action: "sit_rock", expr: "smug", ...extra });
/** the genius lying where he fell, feet up */
const geniusDown: ActorDef = { id: "genius", at: SG, facing: -1, action: "topple", params: { down: true }, expr: "ko", fx: false };
const drift = (deg: number, push = 0.002) => [{ type: "ARC" as const, deg }, { type: "HOLD_PUSH" as const, rate: push }];

const P1 = pour(up(G1, 0.27), 1, -3, 0.08, 0.05);
const P2 = pour(up(G2, 0.27), 2, -2, 0.08, 0.05);
const BOULDER_G1: V3 = [-0.63, 0.38, 0.14];
const BOULDER_G2: V3 = [-0.47, 0.38, 0.14];
const P3 = pour(up(BOULDER_G1, 0.65), 32, -1, 0.03);
const P4 = pour(up(BOULDER_G2, 0.65), 35, -1, 0.03);

export const SHOTS: ShotDef[] = [
  // ------------------------------------------------------------------ hook
  {
    // macro on the cloth: a vial tips green poison into one goblet, glides over, tips into the other; fumes rise
    id: "S01", location: "cliff_top", light: "golden", dof: 6, focus: 0.95,
    camera: {
      pos: [-0.42, 0.36, 1.3], target: [-0.2, 0.17, 0.42], fov: 30,
      moves: [{ type: "GLIDE", at: "w1+5", dur: 12, to: { pos: [0.04, 0.37, 1.3], target: [0.24, 0.17, 0.42] } }, ...drift(-8, 0.003)],
    },
    objects: [
      ...GOBLETS,
      { type: "prop", id: "prop_vial", at: up(G1, 0.3), to: up(G2, 0.3), via: [[0.01, 0.36, 0.42]], from: "w1+4", until: "w2-3", turn: -55 },
      ...P1.objects, ...P2.objects,
    ],
    vfx: [...P1.vfx, ...P2.vfx, { kind: "sparkle", at: "w3-2", pos: up(G2, 0.3), count: 1, scale: 0.2, color: "#9dff92" }],
  },
  {
    // he drains one, sets it down, stands and strolls toward the camera; a wink at the end
    id: "S02", location: "cliff_top", light: "golden", out: { type: "dip_black", frames: 6 },
    camera: {
      pos: [-0.3, 1.3, 2.9], target: [-0.6, 1.05, 0.45], fov: 34,
      moves: [{ type: "GLIDE", at: "w7-2", dur: 20, to: { pos: [-0.75, 1.35, 2.85], target: [-0.95, 1.35, 0.95], fov: 26 } }, ...drift(8)],
    },
    cast: [stranger({
      action: "sip", prop: "prop_goblet", eyes: "eye_closed_line",
      keys: [
        { at: "w5+6", eyes: null, expr: "smug" },
        { at: "w6", action: "walk", prop: null, to: [-0.95, 0, 0.95], until: "w8" },
        { at: "w8", action: "idle", facing: 0 },
        { at: "w8+6", handF: "hip", ease: 8 },
        { at: "w9-2", expr: "wink", head: { tilt: 7 }, ease: 5 },
      ],
    })],
    objects: [goblet(G2), appear("prop_goblet", G1, "w6")],
  },
  // ------------------------------------------------------------------ setup
  {
    // close on the picnic, reveal the whole hilltop over the valley, then glide back in to the two-shot
    id: "S03", location: "cliff_top", light: "golden", gusts: ["w10+6"],
    camera: {
      pos: [0, 1.3, 3.3], target: [0, 0.8, 0.3], fov: 34,
      moves: [
        { type: "REVEAL_OUT", at: "+2", dur: 40, to: { pos: [1.4, 4.6, 12.5], target: [-0.6, 0.4, -2.2], fov: 44 } },
        { type: "GLIDE", ending: "w20", dur: 30, to: { pos: [0, 1.15, 4.5], target: [0.02, 0.8, 0.3], fov: 36 } },
        ...drift(10, 0.0015),
      ],
    },
    cast: [
      stranger({ keys: [{ at: "w12", expr: "smug" }, { at: "w13+4", blink: true }, { at: "w22-2", brows: "brow_flat/brow_skeptical", lean: -3 }] }),
      genius({ look: -1, keys: [{ at: "w16-2", expr: "grin_teeth", head: { tilt: -6 } }, { at: "w20", lean: 7, ease: 8 }, { at: "w21", handF: "temple", ease: 8 }, { at: "w22+8", handF: null }] }),
      { id: "princess_blind", at: CLIFF.princessRock, facing: 1, action: "sit_rock", expr: "neutral" },
    ],
    objects: [...GOBLETS, ...BUSTS],
  },
  {
    // the genius at the busts: the camera flicks from bust to bust on each name, then snaps back onto "Morons!"
    id: "S05", location: "cliff_top", light: "golden", gusts: ["w29"], dof: 4, focus: 2.4,
    camera: {
      pos: [1.05, 1.3, 1.9], target: [1.05, 1.0, -1.2], fov: 34,
      moves: [
        { type: "GLIDE", ending: "w26-1", dur: 8, ease: "out", to: { target: [1.3, 1.3, -1.6] } },
        { type: "GLIDE", ending: "w27-1", dur: 8, ease: "out", to: { target: [1.8, 1.3, -1.6] } },
        { type: "GLIDE", ending: "w28-1", dur: 8, ease: "out", to: { target: [2.3, 1.3, -1.6] } },
        { type: "GLIDE", ending: "w29-1", dur: 8, ease: "out", to: { pos: [1.0, 1.2, 1.15], target: [0.95, 1.1, -1.05], fov: 26 } },
        ...drift(6),
      ],
    },
    cast: [{
      id: "genius", at: [0.95, 0, -1.05], facing: 1, action: "idle", expr: "smug", speaks: [[26, 29]], handB: "hip",
      keys: [
        { at: "w25", head: { tilt: -9 }, brows: "brow_flat/brow_raised", ease: 6 },
        { at: "w26-2", handF: "point", expr: "skeptical" },
        { at: "w27-2", head: { tilt: -4 }, blink: true },
        { at: "w28-2", head: { tilt: -10 } },
        { at: "w29-3", handF: "raise", handB: "raise", expr: "angry_yell", head: { tilt: 0 }, ease: 5 },
      ],
    }],
    objects: [...BUSTS, ask([1.3, 1.62, -1.6], "w26"), ask([1.8, 1.62, -1.6], "w27"), ask([2.3, 1.62, -1.6], "w28")],
  },
  {
    // standing by his seat boulder, smiling at the genius, his far hand tips the vial over both goblets behind him;
    // then the camera glides into his face for "Where is the poison?"
    id: "S07", location: "cliff_top", light: "golden", gusts: ["w32"],
    camera: {
      pos: [-0.12, 1.2, 4.0], target: [-0.05, 0.85, 0.3], fov: 41,
      moves: [
        { type: "GLIDE", ending: "w38-1", dur: 14, to: { pos: [-0.2, 1.5, 2.9], target: [-0.15, 1.38, 0.62], fov: 30 } },
        { type: "GLIDE", ending: "w41-1", dur: 6, ease: "out", to: { fov: 25 } },
        ...drift(10),
      ],
    },
    cast: [
      {
        id: "stranger", at: [-0.15, 0, 0.62], facing: 1, action: "idle", look: 1, expr: "smug", speaks: [[38, 41]],
        prop: "prop_vial", propHand: "back", propBehind: true, handF: "hip", handB: [-0.5, 0.25],
        keys: [
          { at: "w32-6", handB: [-0.72, -0.02], ease: 6, style: "smooth" },
          { at: "w32-1", propTilt: 75, ease: 5 },
          { at: "w32+8", propTilt: 0, ease: 4 },
          { at: "w35-5", handB: [-0.45, -0.02], ease: 6, style: "smooth" },
          { at: "w35-1", propTilt: 75, ease: 4 },
          { at: "w35+8", propTilt: 0, ease: 4 },
          { at: "w36", head: { nod: 0.35 }, eyes: "eye_lidded", ease: 4 },
          { at: "w37+2", head: { nod: 0 }, handB: null, prop: null, eyes: null, ease: 8 },
          { at: "w39", handF: "offer", ease: 8 },
          { at: "w41-2", expr: "scheming", head: { tilt: 8 }, ease: 5 },
        ],
      },
      genius({ look: -1, expr: "skeptical", keys: [{ at: "w33+6", lean: 7, ease: 8 }, { at: "w34+8", brows: "brow_skeptical/brow_angry" }, { at: "w40", expr: "scheming" }] }),
    ],
    objects: [...BUSTS, goblet(BOULDER_G1), goblet(BOULDER_G2), ...P3.objects, ...P4.objects],
    vfx: [...P3.vfx, ...P4.vfx],
  },
  // ------------------------------------------------------------------ the battle of wits
  {
    // the genius paces and lectures, finger up; the camera follows, then glides down onto the stranger's goblet: X
    id: "S09", location: "cliff_top", light: "golden",
    camera: {
      pos: [0.75, 1.3, 3.0], target: [0.75, 0.9, -0.3], fov: 34,
      moves: [
        { type: "FOLLOW", actor: "genius", lag: 0.7 },
        { type: "GLIDE", at: "w49-2", dur: 22, to: { pos: [-0.22, 0.32, 1.35], target: [-0.22, 0.16, 0.42], fov: 30 } },
        { type: "GLIDE", ending: "w57-2", dur: 6, ease: "out", to: { fov: 24 } },
        ...drift(-8),
      ],
    },
    cast: [
      { id: "genius", at: [0.95, 0, -0.3], facing: -1, action: "walk", to: [-0.15, 0, -0.35], until: "w43", expr: "scheming", speaks: [[42, 57]],
        keys: [
          { at: "w43-1", handF: "point_up", ease: 7 },
          { at: "w44", expr: "grin_teeth", head: { tilt: -6 } },
          { at: "w46-1", handF: "chest", expr: "smug", head: { tilt: 0 } },
          { at: "w48+4", handF: null, ease: 8 },
        ] },
      stranger({ keys: [{ at: "w44", look: 1 }, { at: "w53", brows: "brow_flat/brow_skeptical" }] }),
    ],
    objects: [...GOBLETS, cross(G1, "w57-2")],
  },
  {
    // the genius spins round, taps his temple; the camera drops onto his own goblet: a second X
    id: "S11", location: "cliff_top", light: "golden",
    camera: {
      pos: [-0.1, 1.2, 2.15], target: [0.35, 1.1, -0.35], fov: 28,
      moves: [
        { type: "QUICK_PAN", at: "w58-4", dur: 6, toTarget: [-0.15, 1.12, -0.35] },
        { type: "GLIDE", at: "w63-6", dur: 20, to: { pos: [0.24, 0.32, 1.35], target: [0.24, 0.16, 0.42], fov: 30 } },
        { type: "GLIDE", ending: "w71-2", dur: 6, ease: "out", to: { fov: 24 } },
        ...drift(8),
      ],
    },
    cast: [{
      id: "genius", at: [-0.15, 0, -0.35], facing: -1, action: "idle", expr: "skeptical", speaks: [[58, 71]],
      keys: [
        { at: "w58", facing: 1 },
        { at: "w60-1", handF: "temple", expr: "scheming", ease: 8 },
        { at: "w61", blink: true },
        { at: "w62", handF: "point", expr: "determined", head: { tilt: 5 }, ease: 6 },
        { at: "w63+6", handF: null, ease: 8 },
      ],
    }],
    objects: [...GOBLETS, cross(G1, "+0"), cross(G2, "w71-2")],
  },
  {
    // the stranger, chin on his fist, sighs; behind him the genius takes it as praise and preens
    id: "S13", location: "cliff_top", light: "golden",
    camera: {
      pos: [-1.6, 1.15, 2.5], target: [-0.45, 0.95, 0.25], fov: 32,
      moves: [{ type: "GLIDE", ending: "w79-2", dur: 10, to: { target: [-0.5, 1.15, 0.25], fov: 24 } }, ...drift(8)],
    },
    cast: [
      stranger({
        expr: "tired", lean: 10, handF: "chin", speaks: [[75, 80]],
        keys: [
          { at: "w74+4", head: { nod: 0.4 }, eyes: "eye_lidded_tired", ease: 10 },
          { at: "w75", expr: "calm_closed", eyes: null },
          { at: "w77", head: { nod: 0 }, ease: 10 },
          { at: "w79-2", expr: "skeptical", brows: "brow_flat/brow_raised" },
        ],
      }),
      { id: "genius", at: [0.5, 0, -0.9], facing: -1, action: "idle", expr: "smug",
        keys: [{ at: "w80", expr: "happy_closed", handF: "chest", head: { tilt: 9 }, ease: 8 }, { at: "w80+6", handB: "hip" }] },
    ],
    objects: [...GOBLETS],
  },
  {
    // the genius thrusts his arm out; whip to the empty outcrop ("?"); whip back as the stranger turns to look
    id: "S14", location: "cliff_top", light: "golden",
    camera: {
      // high enough that the line to the outcrop passes over the seated stranger
      pos: [0.6, 2.3, 2.4], target: [0.5, 1.05, -0.9], fov: 26,
      moves: [
        { type: "QUICK_PAN", at: "w84-6", dur: 7, toTarget: [-2.6, 0.9, -4.5] },
        { type: "QUICK_PAN", at: "w91-6", dur: 7, toTarget: [-0.55, 1.0, 0.3] },
        ...drift(6),
      ],
    },
    cast: [
      { id: "genius", at: [0.5, 0, -0.9], facing: -1, action: "idle", expr: "scheming", speaks: [[84, 90]],
        keys: [{ at: "w82-2", handF: "point", expr: "shock", lean: 6, ease: 6 }, { at: "w83", eyes: "eye_wide_dot" }] },
      stranger({ expr: "neutral", keys: [{ at: "w92", expr: "small_surprise" }, { at: "w93-2", facing: -1, look: -1, head: { turn: -0.4 }, ease: 6 }] }),
    ],
    objects: [...GOBLETS, ask([-2.6, 1.75, -4.5], "w89", 0.55)],
  },
  {
    // macro: the goblets slide past each other and trade places; pull back as both pick one up and drink
    id: "S17", location: "cliff_top", light: "golden", dof: 6, focus: 1.6,
    camera: {
      pos: [0.01, 0.45, 2.0], target: [0.01, 0.15, 0.42], fov: 34,
      moves: [{ type: "GLIDE", at: "w98+3", dur: 18, to: { pos: [0.02, 1.15, 4.9], target: [0.02, 0.85, 0.3], fov: 36 } }, ...drift(-8)],
    },
    cast: [
      stranger({ facing: -1, look: -1, expr: "neutral", keys: [{ at: "w99-6", facing: 1, look: 0 }, { at: "w99-4", action: "hold", params: { seated: true }, prop: "prop_goblet" }, { at: "w100-4", action: "sip" }] }),
      genius({ expr: "scheming", keys: [{ at: "w99-4", action: "hold", params: { seated: true }, prop: "prop_goblet" }, { at: "w100-4", action: "sip" }, { at: "w101", expr: "smug" }] }),
    ],
    objects: [
      { type: "prop", id: "prop_goblet", at: G1, to: G2, via: [[0, 0, 0.58]], from: "w96-2", until: "w98", gone: "w99-4" },
      { type: "prop", id: "prop_goblet", at: G2, to: G1, via: [[0, 0, 0.28]], from: "w96-2", until: "w98", gone: "w99-4" },
    ],
    vfx: [{ kind: "dust", at: "w98", pos: [0.01, 0.02, 0.42], count: 1, scale: 0.6 }],
  },
  // ------------------------------------------------------------------ the turn
  {
    // the genius jumps up cackling and points; wider to the calm stranger; then back on his boulder, boasting
    id: "S19", location: "cliff_top", light: "golden",
    camera: {
      pos: [0.9, 1.2, 3.2], target: [0.75, 0.85, 0.6], fov: 30,
      moves: [
        { type: "GLIDE", ending: "w106-2", dur: 8, ease: "out", to: { target: [0.75, 1.05, 0.6], fov: 24 } },
        { type: "GLIDE", ending: "w110", dur: 22, to: { pos: [1.1, 1.3, 4.4], target: [0.3, 0.95, 0.6], fov: 34 } },
        { type: "GLIDE", ending: "w115", dur: 18, to: { pos: [0.75, 1.15, 2.8], target: [0.6, 1.0, 0.3], fov: 28 } },
        ...drift(8),
      ],
    },
    cast: [
      { id: "genius", at: [0.75, 0, 0.6], facing: -1, action: "idle", expr: "smug", speaks: [[105, 118]],
        keys: [
          { at: "w104-2", expr: "yell_happy" },
          { at: "w104", handF: "point", params: { hopAt: "w105" }, ease: 6 },
          { at: "w106-2", expr: "grin_teeth" },
          { at: "w108", action: "cheer", handF: null, expr: "yell_happy" },
          { at: "w111", expr: "happy_closed" },
          { at: "w112+2", action: "walk", to: SG, until: "w113+2" },
          { at: "w113+2", action: "sit_rock", facing: -1 },
          { at: "w114", handF: "point_up", ease: 7 },
          { at: "w116", head: { tilt: -12 }, expr: "happy_closed", handB: "hip", ease: 6 },
          { at: "w118", expr: "grin_teeth" },
        ] },
      stranger({ action: "hold", params: { seated: true }, prop: "prop_goblet", keys: [{ at: "w112", expr: "smug" }, { at: "w112+8", blink: true }] }),
    ],
  },
  {
    // mid-laugh the laugh freezes, then he tips straight over backward off the boulder, feet up
    id: "S22", location: "cliff_top", light: "golden",
    camera: {
      pos: [1.0, 1.1, 3.4], target: [0.95, 0.65, 0.3], fov: 36,
      moves: [{ type: "GLIDE", ending: "w121", dur: 6, ease: "out", to: { fov: 31 } }, ...drift(-6)],
    },
    cast: [genius({
      action: "hold", params: { seated: true }, prop: "prop_goblet", expr: "yell_happy", head: { tilt: -10 },
      keys: [
        { at: "w120", eyes: "eye_shock_small_pupil", brows: "brow_worried", head: { tilt: 0 }, ease: 3 },
        { at: "w121", action: "topple", prop: null, expr: "ko", eyes: null, brows: null },
      ],
    })],
    objects: [{ type: "prop", id: "prop_goblet", at: [0.42, 0.62, 0.35], to: [0.3, 0, 0.5], from: "w121", until: "w121+6" }],
    vfx: [{ kind: "dust", at: "w122", pos: [1.25, 0.05, 0.3], count: 2, scale: 0.9 }],
  },
  // ------------------------------------------------------------------ why is he alive
  {
    // low on his empty goblet, rise to the stranger dabbing his mouth, push in as he breathes slowly: "?"
    id: "S23", location: "cliff_top", light: "golden", out: { type: "dip_black", frames: 8 },
    camera: {
      pos: [-0.12, 0.74, 1.6], target: [-0.2, 0.72, 0.3], fov: 32,
      moves: [
        { type: "GLIDE", at: "w125-6", dur: 14, to: { pos: [-0.45, 1.15, 2.3], target: [-0.55, 1.1, 0.3], fov: 28 } },
        { type: "GLIDE", ending: "w133-2", dur: 10, to: { target: [-0.55, 1.18, 0.3], fov: 22 } },
        ...drift(8),
      ],
    },
    cast: [
      stranger({
        action: "hold", params: { seated: true }, prop: "prop_goblet", expr: "neutral",
        keys: [
          { at: "w126", handB: "mouth", ease: 8 },
          { at: "w128+2", handB: null, ease: 8 },
          { at: "w130", look: 0 },
          { at: "w131", lean: 3, eyes: "eye_closed_line", ease: 10 },
          { at: "w133-2", lean: 0, expr: "smug", eyes: null, ease: 10 },
        ],
      }),
      geniusDown,
    ],
    objects: [ask([-0.36, 1.33, 0.36], "w129", 0.2)],
  },
  {
    id: "S25", location: "macro_tabletop", light: "golden", dof: 6, focus: 0.55, out: { type: "dip_black", frames: 6 },
    camera: { pos: [-0.42, 0.9, 0.55], target: [-0.36, 0.8, 0], fov: 32, moves: [{ type: "DRIFT", offset: [0.14, 0, 0] }, ...drift(6)] },
    objects: [
      ...[-0.4, -0.2, 0, 0.2, 0.4].map((x): ObjectDef => ({ type: "prop", id: "prop_thimble_cup", at: [x, TABLE_Y, 0] })),
      { type: "prop", id: "prop_vial", at: [-0.4, TABLE_Y + 0.1, 0.02], to: [0, TABLE_Y + 0.1, 0.02], via: [[-0.2, TABLE_Y + 0.13, 0.02]], from: "w137", until: "w141", turn: -40 },
    ],
    vfx: [-0.4, -0.2, 0].map((x, i): VfxDef => ({ kind: "sparkle", at: `w${137 + 2 * i}`, pos: [x, TABLE_Y + 0.1, 0.02], count: 1, scale: 0.35, color: "#9dff92" })),
  },
  {
    id: "S26", location: "cliff_top", light: "night",
    camera: { pos: [-0.35, 1.15, 2.9], target: [-0.55, 0.95, 0.3], fov: 32, moves: drift(8, 0.003) },
    cast: [stranger({
      action: "sip", prop: "prop_thimble_cup", lit: true, expr: "determined",
      keys: [{ at: "w144", expr: "calm_closed" }, { at: "w145-2", expr: "smug", head: { tilt: 6 }, ease: 6 }],
    })],
    objects: [{ type: "lantern", at: [-0.15, 0, 0.55] }],
    vfx: [{ kind: "sparkle", at: "w145-2", pos: [-0.55, 1.2, 0.35], count: 1, scale: 0.8 }],
  },
  {
    id: "S27", location: "macro_tabletop", light: "golden", dof: 4, focus: 0.95, out: { type: "dip_black", frames: 6 },
    camera: { pos: [-0.06, 1.5, 0.62], target: [-0.06, TABLE_Y, 0], fov: 36, moves: drift(-8, 0.003) },
    objects: [
      { type: "prop", id: "prop_jalapeno_sliver", at: [0, TABLE_Y, 0], flat: true },
      ...([[-0.14, 0.05, "w149-4", "w149"], [0.13, -0.06, "w150-4", "w150"], [0.02, 0.15, "w151-4", "w151"], [-0.06, -0.15, "w151+2", "w151+6"]] as const).map(
        ([x, z, from, until]): ObjectDef => ({ type: "prop", id: "prop_jalapeno_sliver", flat: true, at: [x, TABLE_Y + 0.5, z], to: [x, TABLE_Y, z], from, until }),
      ),
    ],
  },
  {
    // back on the hilltop he holds up a ghost pepper, inspects it, then takes a huge crunchy bite
    id: "S28", location: "cliff_top", light: "golden",
    camera: {
      pos: [-0.45, 1.15, 2.7], target: [-0.48, 1.0, 0.3], fov: 30,
      moves: [
        { type: "GLIDE", ending: "w157-2", dur: 10, to: { target: [-0.5, 1.12, 0.3], fov: 25 } },
        { type: "GLIDE", ending: "w160-1", dur: 6, ease: "out", to: { target: [-0.42, 1.1, 0.3], fov: 27 } },
        ...drift(8),
      ],
    },
    cast: [stranger({
      action: "hold", params: { seated: true, handY: 0.75 }, prop: "prop_ghost_pepper", expr: "skeptical",
      keys: [
        { at: "w155", head: { tilt: 8 }, ease: 8 },
        { at: "w157-2", expr: "smug", head: { tilt: 0 } },
        // the bite: the pepper tip comes to his open mouth, snaps to the bitten pepper on "apple", then he chews
        // with the bitten pepper lowered so the missing end shows
        // hand one pepper-length in front of the mouth, the pepper turned back so its tip meets the lips
        { at: "w160-2", handF: ["mouth", 0.48, -0.14], propTilt: -172, mouth: "mouth_O_big", expr: "happy_closed", ease: 8 },
        { at: "w160", prop: "prop_ghost_pepper_bitten", mouth: "mouth_chew" },
        { at: "w160+4", mouth: "mouth_closed_smile_wide", head: { nod: 0.12 }, ease: 3 },
        { at: "w160+6", handF: ["chest", 0.25, 0.05], propTilt: -60, ease: 7 },
        { at: "w160+8", mouth: "mouth_chew", head: { nod: 0 }, ease: 3 },
        { at: "w161", mouth: "mouth_closed_smile_wide", head: { nod: 0.12 }, expr: "calm_closed", ease: 3 },
        { at: "w161+4", mouth: "mouth_chew", head: { nod: 0 }, ease: 3 },
        { at: "w161+8", mouth: "mouth_closed_smile_wide", head: { nod: 0.1 }, ease: 3 },
      ],
    }), geniusDown],
    vfx: [{ kind: "splinters", at: "w160", pos: [-0.36, 1.08, 0.42], count: 1, scale: 0.3, color: "#ff2a18" }],
  },
  {
    id: "S30", location: "cliff_top", light: "golden", dof: 5, focus: 1.1,
    camera: {
      pos: [-0.22, 0.35, 1.55], target: [-0.22, 0.15, 0.42], fov: 32,
      moves: [
        { type: "QUICK_PAN", at: "w163-4", toTarget: [0.24, 0.15, 0.42] },
        { type: "GLIDE", at: "w167-4", dur: 8, ease: "out", to: { pos: [0.45, 1.0, 2.8], target: [0.85, 0.6, 0.3], fov: 32 } },
        ...drift(-6),
      ],
    },
    cast: [geniusDown],
    objects: [...GOBLETS, cross(G1, "w163"), cross(G2, "w166")],
  },
  // ------------------------------------------------------------------ last line
  {
    // the stranger slips the blindfold off; her eyes go wide; pull back as she points at his goblet
    id: "S31", location: "cliff_top", light: "golden",
    camera: {
      pos: [-1.36, 1.2, 1.0], target: [-1.36, 1.05, -1.3], fov: 40,
      moves: [
        { type: "GLIDE", ending: "w172-1", dur: 6, ease: "out", to: { target: [-1.48, 1.05, -1.3], fov: 29 } },
        { type: "GLIDE", at: "w173", dur: 20, to: { pos: [-1.1, 1.2, 1.5], target: [-1.15, 0.95, -1.4], fov: 44 } },
        ...drift(-8),
      ],
    },
    cast: [
      // the blindfold must read for about half a second before it comes off
      { id: "princess_blind", at: CLIFF.princessRock, facing: 1, action: "sit_rock", expr: "neutral", keys: [{ at: "w172-4", visible: false }] },
      { id: "princess", at: CLIFF.princessRock, facing: 1, action: "sit_rock", expr: "neutral", visible: false, speaks: [[173, 179]],
        keys: [
          { at: "w172-4", visible: true },
          { at: "w172", expr: "shock" },
          { at: "w175", handF: "point", ease: 7 },
          { at: "w177", expr: "skeptical", brows: "brow_angry/brow_skeptical" },
        ] },
      { id: "stranger", at: [-0.9, 0, -1.6], facing: -1, action: "point", params: { angle: 150 }, expr: "calm_closed",
        keys: [
          { at: "w172-4", params: { angle: 165 } },
          // his goblet in the far hand, out to his side where the camera can see it
          { at: "w173", action: "idle", handB: [-0.5, 0.75], prop: "prop_goblet", propHand: "back", ease: 6 },
          { at: "w176+2", head: { nod: 0.45 }, eyes: "eye_dot", ease: 6 },
          { at: "w178+2", head: { nod: 0 }, eyes: null, ease: 6 },
          { at: "w179", expr: "smug" },
        ] },
    ],
  },
  {
    // he shrugs, tosses the goblet over his shoulder and lands the line with a wink
    // the punchline: low raking sun, deep shadow side, vignette; the camera settles on his face for the line
    id: "S33", location: "cliff_top", light: "golden_drama", vignette: 0.7,
    camera: {
      pos: [-0.75, 1.4, 3.4], target: [0.25, 1.2, 1.0], fov: 34,
      moves: [
        { type: "GLIDE", ending: "w184", dur: 26, to: { pos: [-0.35, 1.55, 3.3], target: [0.2, 1.4, 1.0], fov: 30 } },
        { type: "GLIDE", ending: "w185-1", dur: 6, ease: "out", to: { fov: 27 } },
        ...drift(6),
      ],
    },
    cast: [
      { id: "stranger", at: [0.2, 0, 1.0], facing: 1, action: "sip", params: { seated: false }, prop: "prop_goblet", expr: "calm_closed", speaks: [[182, 185]],
        keys: [
          { at: "w181-2", action: "shrug", prop: null },
          { at: "w182", action: "idle", expr: "smug", brows: "brow_flat/brow_raised" },
          { at: "w183", blink: true },
          { at: "w184", head: { tilt: 7 }, handF: "hip", ease: 8 },
          { at: "w185-2", expr: "wink", brows: null },
        ] },
      geniusDown,
    ],
    objects: [{ type: "prop", id: "prop_goblet", at: [0.35, 1.3, 1.05], to: [-0.7, 0, -0.9], via: [[0.15, 1.9, 0.8]], from: "w181-2", until: "w181+12" }],
  },
];
