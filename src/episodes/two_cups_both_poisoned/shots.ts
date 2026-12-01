// Shots of SCRIPT.md, matched to the timeline by id. All times are anchors: "w13" (onset of narration word
// 13), "w13-2", "+10" (frames after the shot starts), "end-4". Format: src/engine/v3/episode/types.ts.
// Layout (cliff_top, metres, camera looks toward -Z): the stranger sits at seat_left (-0.55, 0.3) facing
// screen right, the genius at seat_right (0.6, 0.3) facing left; goblets G1 (stranger's) and G2 on the cloth;
// the princess on princess_rock (-1.5, -1.3); three bust plinths at x 1.3 / 1.8 / 2.3, z -1.6; the empty
// outcrop at (-2.6, -4.5); the cliff edge at z -6.
import type { ActorDef, HoleDef, ObjectDef, ShotDef } from "../../engine/v3/episode/types";
import { CLIFF, TABLE_Y } from "../../engine/v3/world/anchors";

export const HOLES: HoleDef[] = [];

type V3 = [number, number, number];
const G1: V3 = [-0.22, 0, 0.42];
const G2: V3 = [0.24, 0, 0.42];
const S = CLIFF.seatLeft;
const SG = CLIFF.seatRight;
const up = (p: V3, y: number): V3 => [p[0], y, p[2]];

const goblet = (at: V3): ObjectDef => ({ type: "prop", id: "prop_goblet", at });
const GOBLETS: ObjectDef[] = [goblet(G1), goblet(G2)];
/** a prop that pops up from under the ground at `when` (static props have no start time) */
const appear = (id: string, at: V3, when: string): ObjectDef => ({ type: "prop", id, at: up(at, -0.6), to: at, from: `${when}-1`, until: when });
const BUSTS: ObjectDef[] = CLIFF.plinths.map(([x, , z]) => ({ type: "prop", id: "prop_marble_bust", at: [x, CLIFF.plinthY + 0.06, z] as V3 }));
// marks are anchored at their bottom-left corner: shift by about half their width to centre them
const cross = (at: V3, from: string): ObjectDef => ({ type: "mark", text: "X", at: [at[0] - 0.06, 0.03, at[2] + 0.08], size: 0.28, color: "#e23a2e", from });
const ask = (at: V3, from: string, size = 0.3): ObjectDef => ({ type: "mark", text: "?", at: [at[0] - size * 0.3, at[1], at[2]], size, from });

const stranger = (extra: Partial<ActorDef> = {}): ActorDef => ({ id: "stranger", at: S, facing: 1, action: "sit_rock", expr: "calm_closed", ...extra });
const genius = (extra: Partial<ActorDef> = {}): ActorDef => ({ id: "genius", at: SG, facing: -1, action: "sit_rock", expr: "smug", ...extra });
/** the genius lying where he fell, feet up */
const geniusDown: ActorDef = { id: "genius", at: SG, facing: -1, action: "topple", params: { down: true }, expr: "ko", fx: false };

export const SHOTS: ShotDef[] = [
  // ------------------------------------------------------------------ hook
  {
    id: "S01", location: "cliff_top", light: "day", dof: 6, focus: 0.95,
    camera: {
      pos: [-0.42, 0.36, 1.3], target: [-0.2, 0.17, 0.42], fov: 30,
      moves: [{ type: "TRACK_SLIDE", offset: [0.45, 0, 0] }, { type: "HOLD_PUSH", rate: 0.003 }],
    },
    objects: [
      ...GOBLETS,
      { type: "prop", id: "prop_vial", at: up(G1, 0.31), to: up(G2, 0.31), via: [[0.01, 0.42, 0.42]], from: "w1+3", until: "w2-2" },
    ],
    vfx: [
      { kind: "dust", at: "w1", pos: up(G1, 0.28), count: 1, scale: 0.4, color: "#ffffff" },
      { kind: "dust", at: "w2", pos: up(G2, 0.28), count: 1, scale: 0.4, color: "#ffffff" },
      { kind: "sparkle", at: "w3-2", pos: up(G2, 0.26), count: 1, scale: 0.5 },
    ],
  },
  {
    id: "S02", location: "cliff_top", light: "day",
    camera: {
      pos: [-0.3, 1.3, 2.9], target: [-0.6, 1.05, 0.45], fov: 34,
      moves: [{ type: "SNAP_IN", ending: "w9-2", to: { pos: [-0.75, 1.35, 2.85], target: [-0.95, 1.4, 0.95], fov: 24 } }, { type: "HOLD_PUSH", rate: 0.002 }],
    },
    cast: [stranger({
      action: "sip", prop: "prop_goblet",
      keys: [
        { at: "w6", action: "walk", prop: null, expr: "smug", to: [-0.95, 0, 0.95], until: "w8" },
        { at: "w8", action: "idle", facing: 0 },
        { at: "w9-2", expr: "wink" },
      ],
    })],
    objects: [goblet(G2), appear("prop_goblet", G1, "w6")],
  },
  // ------------------------------------------------------------------ setup
  {
    id: "S03", location: "cliff_top", light: "day",
    camera: {
      pos: [0, 1.3, 3.3], target: [0, 0.8, 0.3], fov: 34,
      moves: [{ type: "REVEAL_OUT", at: "+2", dur: 40, to: { pos: [1.4, 4.6, 12.5], target: [-0.6, 0.4, -2.2], fov: 44 } }, { type: "HOLD_PUSH", rate: 0.0015 }],
    },
    cast: [
      stranger({ keys: [{ at: "w13", expr: "neutral" }] }),
      genius({ look: -1, keys: [{ at: "w17-2", expr: "grin_teeth" }] }),
      { id: "princess_blind", at: CLIFF.princessRock, facing: 1, action: "sit_rock", expr: "neutral" },
    ],
    objects: [...GOBLETS, ...BUSTS],
  },
  {
    id: "S04", location: "cliff_top", light: "day",
    camera: { pos: [0, 1.15, 4.5], target: [0.02, 0.78, 0.3], fov: 36, moves: [{ type: "DRIFT", offset: [0.25, 0, 0] }, { type: "HOLD_PUSH", rate: 0.0025 }] },
    cast: [
      stranger({ keys: [{ at: "w22-2", expr: "skeptical" }] }),
      genius({ expr: "scheming", keys: [{ at: "w20", params: { lean: 6 } }, { at: "w22-2", expr: "grin_teeth" }] }),
    ],
    objects: [...GOBLETS, ...BUSTS],
  },
  {
    id: "S05", location: "cliff_top", light: "day",
    camera: {
      pos: [1.05, 1.3, 1.9], target: [1.05, 1.0, -1.2], fov: 34,
      moves: [
        { type: "QUICK_PAN", at: "w26-4", toTarget: [1.3, 1.3, -1.6] },
        { type: "QUICK_PAN", at: "w27-4", toTarget: [1.8, 1.3, -1.6] },
        { type: "QUICK_PAN", at: "w28-4", toTarget: [2.3, 1.3, -1.6] },
        { type: "HOLD_PUSH", rate: 0.002 },
      ],
    },
    cast: [{
      id: "genius", at: [0.95, 0, -1.05], facing: 1, action: "idle", expr: "smug", speaks: [[26, 28]],
      keys: [{ at: "w26", action: "point", params: { angle: 70 }, expr: "skeptical" }],
    }],
    objects: [...BUSTS, ask([1.3, 1.62, -1.6], "w26"), ask([1.8, 1.62, -1.6], "w27"), ask([2.3, 1.62, -1.6], "w28")],
  },
  {
    id: "S06", location: "cliff_top", light: "day", dof: 5, focus: 2.2,
    camera: { pos: [1.0, 1.2, 1.15], target: [0.95, 1.12, -1.05], fov: 26, moves: [{ type: "HOLD_PUSH", rate: 0.0035 }] },
    cast: [{
      id: "genius", at: [0.95, 0, -1.05], facing: 1, action: "point", params: { angle: 70 }, expr: "skeptical", speaks: [[29, 29]],
      keys: [{ at: "w29-4", action: "cheer" }, { at: "w29-2", expr: "angry_yell" }],
    }],
    objects: [...BUSTS],
  },
  {
    id: "S07", location: "cliff_top", light: "day",
    camera: { pos: [-2.9, 1.4, 1.75], target: [-0.6, 1.15, 0.45], fov: 34, moves: [{ type: "HOLD_PUSH", rate: 0.003 }] },
    cast: [
      { id: "stranger", at: [-0.75, 0, 0.65], facing: 1, action: "hands_back", look: 1, expr: "scheming", keys: [{ at: "w36", expr: "smug" }] },
      genius({ look: -1, expr: "skeptical" }),
    ],
    objects: [...BUSTS],
    vfx: [
      { kind: "dust", at: "w32", pos: [-0.95, 0.95, 0.6], count: 1, scale: 0.5, color: "#ffffff" },
      { kind: "dust", at: "w35", pos: [-0.95, 0.95, 0.6], count: 1, scale: 0.5, color: "#ffffff" },
    ],
  },
  {
    id: "S08", location: "cliff_top", light: "day",
    camera: {
      pos: [-0.35, 1.15, 2.6], target: [-0.55, 0.95, 0.3], fov: 32,
      moves: [{ type: "SNAP_IN", ending: "w41-2", to: { target: [-0.55, 1.18, 0.3], fov: 22 } }, { type: "HOLD_PUSH", rate: 0.002 }],
    },
    cast: [stranger({
      action: "hold", params: { seated: true }, prop: "prop_goblet", expr: "smug", speaks: [[38, 41]],
      keys: [{ at: "w39", action: "sit_rock", prop: null }, { at: "w40", params: { lean: 8 } }, { at: "w41-2", expr: "determined" }],
    })],
    objects: [appear("prop_goblet", G1, "w39"), appear("prop_goblet", G2, "w39")],
  },
  // ------------------------------------------------------------------ the battle of wits
  {
    id: "S09", location: "cliff_top", light: "day",
    camera: { pos: [0.75, 1.3, 3.0], target: [0.75, 0.9, -0.3], fov: 34, moves: [{ type: "FOLLOW", actor: "genius", lag: 0.7 }] },
    cast: [
      { id: "genius", at: [0.95, 0, -0.3], facing: -1, action: "walk", to: [-0.15, 0, -0.35], until: "w43", expr: "scheming", speaks: [[42, 48]],
        keys: [{ at: "w43", action: "point", params: { angle: 150 } }, { at: "w44", expr: "grin_teeth" }, { at: "w47", expr: "smug" }] },
      stranger(),
    ],
    objects: [...GOBLETS],
  },
  {
    id: "S10", location: "cliff_top", light: "day", dof: 6, focus: 0.85,
    camera: {
      pos: [0.18, 0.3, 1.25], target: [0.08, 0.16, 0.42], fov: 30, // slides 0.3 m left onto G1
      moves: [{ type: "TRACK_SLIDE", offset: [-0.3, 0, 0] }, { type: "SNAP_IN", ending: "w57-2", to: { fov: 22 } }, { type: "HOLD_PUSH", rate: 0.002 }],
    },
    cast: [stranger()],
    objects: [...GOBLETS, cross(G1, "w57-2")],
  },
  {
    id: "S11", location: "cliff_top", light: "day",
    camera: {
      pos: [-0.1, 1.2, 2.15], target: [0.35, 1.1, -0.35], fov: 28,
      moves: [{ type: "QUICK_PAN", at: "w58-4", toTarget: [-0.15, 1.12, -0.35] }, { type: "HOLD_PUSH", rate: 0.003 }],
    },
    cast: [{
      id: "genius", at: [-0.15, 0, -0.35], facing: -1, action: "idle", expr: "skeptical", speaks: [[58, 63]],
      keys: [{ at: "w58", facing: 1 }, { at: "w59", action: "point", params: { angle: 165 } }, { at: "w60", expr: "scheming" }, { at: "w62", expr: "determined" }],
    }],
  },
  {
    id: "S12", location: "cliff_top", light: "day", dof: 6, focus: 0.85,
    camera: {
      pos: [-0.16, 0.3, 1.25], target: [-0.06, 0.16, 0.42], fov: 30, // slides 0.3 m right onto G2
      moves: [{ type: "TRACK_SLIDE", offset: [0.3, 0, 0] }, { type: "SNAP_IN", ending: "w71-2", to: { fov: 22 } }, { type: "HOLD_PUSH", rate: 0.002 }],
    },
    objects: [...GOBLETS, cross(G1, "+0"), cross(G2, "w71-2")],
  },
  {
    id: "S13", location: "cliff_top", light: "day",
    camera: {
      pos: [-1.6, 1.15, 2.5], target: [-0.45, 0.95, 0.25], fov: 32,
      moves: [{ type: "SNAP_IN", ending: "w79-2", to: { target: [-0.5, 1.15, 0.25], fov: 24 } }, { type: "HOLD_PUSH", rate: 0.002 }],
    },
    cast: [
      stranger({ expr: "tired", params: { lean: 10 }, speaks: [[75, 80]], keys: [{ at: "w75", expr: "calm_closed" }, { at: "w79-2", expr: "skeptical" }] }),
      { id: "genius", at: [0.5, 0, -0.9], facing: -1, action: "idle", expr: "smug", keys: [{ at: "w79", action: "cheer", expr: "happy_closed" }] },
    ],
    objects: [...GOBLETS],
  },
  {
    id: "S14", location: "cliff_top", light: "day",
    camera: {
      pos: [0.7, 1.2, 1.45], target: [0.5, 1.1, -0.9], fov: 28,
      moves: [{ type: "PUNCH_IN_SMALL", scale: 1.12, ending: "w83-2" }, { type: "HOLD_PUSH", rate: 0.003 }],
    },
    cast: [{ id: "genius", at: [0.5, 0, -0.9], facing: -1, action: "idle", expr: "scheming", keys: [{ at: "w82-2", action: "point", params: { angle: 95 }, expr: "shock" }] }],
  },
  {
    id: "S15", location: "cliff_top", light: "day",
    camera: {
      pos: [1.6, 1.4, 1.4], target: [0.3, 1.1, -0.9], fov: 36,
      moves: [{ type: "QUICK_PAN", at: "w86-4", toTarget: [-2.6, 0.9, -4.5] }, { type: "HOLD_PUSH", rate: 0.002 }],
    },
    cast: [{ id: "genius", at: [0.5, 0, -0.9], facing: -1, action: "point", params: { angle: 95 }, expr: "shock", speaks: [[84, 90]] }],
    objects: [ask([-2.6, 1.75, -4.5], "w89", 0.55)],
  },
  {
    id: "S16", location: "cliff_top", light: "day",
    camera: { pos: [-0.3, 1.15, 2.8], target: [-0.55, 0.95, 0.3], fov: 32, moves: [{ type: "HOLD_PUSH", rate: 0.003 }] },
    cast: [stranger({ expr: "neutral", keys: [{ at: "w92", expr: "small_surprise" }, { at: "w93-2", facing: -1, look: -1 }] })],
    objects: [...GOBLETS],
  },
  {
    id: "S17", location: "cliff_top", light: "day", dof: 6, focus: 1.6,
    camera: {
      pos: [0.01, 0.45, 2.0], target: [0.01, 0.15, 0.42], fov: 34,
      moves: [{ type: "HOLD_PUSH", rate: 0.003 }],
    },
    objects: [
      { type: "prop", id: "prop_goblet", at: G1, to: G2, via: [[0, 0, 0.58]], from: "w96-2", until: "w98" },
      { type: "prop", id: "prop_goblet", at: G2, to: G1, via: [[0, 0, 0.28]], from: "w96-2", until: "w98" },
    ],
    vfx: [{ kind: "dust", at: "w98", pos: [0.01, 0.02, 0.42], count: 1, scale: 0.6 }],
  },
  {
    id: "S18", location: "cliff_top", light: "day",
    camera: { pos: [0.02, 1.15, 4.9], target: [0.02, 0.85, 0.3], fov: 36, moves: [{ type: "HOLD_PUSH", rate: 0.0025 }] },
    cast: [
      stranger({ action: "hold", params: { seated: true }, prop: "prop_goblet", keys: [{ at: "w100-4", action: "sip" }] }),
      genius({ action: "hold", params: { seated: true }, prop: "prop_goblet", look: -1, expr: "scheming", keys: [{ at: "w100-4", action: "sip" }, { at: "w101", expr: "smug" }] }),
    ],
  },
  // ------------------------------------------------------------------ the turn
  {
    id: "S19", location: "cliff_top", light: "day",
    camera: {
      pos: [0.9, 1.2, 3.2], target: [0.75, 0.85, 0.6], fov: 30,
      moves: [{ type: "SNAP_IN", ending: "w106-2", to: { target: [0.75, 1.1, 0.6], fov: 24 } }, { type: "HOLD_PUSH", rate: 0.003 }],
    },
    cast: [{
      id: "genius", at: [0.75, 0, 0.6], facing: -1, action: "idle", expr: "smug", speaks: [[105, 107]],
      keys: [{ at: "w104-2", expr: "yell_happy" }, { at: "w104", action: "point", params: { angle: 80, hopAt: "w105" } }, { at: "w106-2", expr: "grin_teeth" }],
    }],
  },
  {
    id: "S20", location: "cliff_top", light: "day",
    camera: { pos: [1.1, 1.3, 4.4], target: [0.3, 0.95, 0.6], fov: 34, moves: [{ type: "DRIFT", offset: [-0.2, 0, 0] }, { type: "HOLD_PUSH", rate: 0.002 }] },
    cast: [
      { id: "genius", at: [0.8, 0, 1.2], facing: -1, action: "cheer", expr: "yell_happy", speaks: [[108, 112]], keys: [{ at: "w111", expr: "happy_closed" }] },
      stranger({ action: "hold", params: { seated: true }, prop: "prop_goblet", keys: [{ at: "w112", expr: "smug" }] }),
    ],
  },
  {
    id: "S21", location: "cliff_top", light: "day",
    camera: { pos: [0.75, 1.15, 2.8], target: [0.6, 1.02, 0.3], fov: 28, moves: [{ type: "HOLD_PUSH", rate: 0.0035 }] },
    cast: [genius({ expr: "yell_happy", speaks: [[113, 118]], keys: [{ at: "w116", params: { lean: -8 }, expr: "happy_closed" }, { at: "w118", expr: "grin_teeth" }] })],
  },
  {
    id: "S22", location: "cliff_top", light: "day",
    camera: { pos: [1.0, 1.1, 3.4], target: [0.95, 0.65, 0.3], fov: 36, moves: [{ type: "HOLD_PUSH", rate: 0.002 }] },
    cast: [genius({
      action: "hold", params: { seated: true }, prop: "prop_goblet", expr: "yell_happy",
      keys: [{ at: "w121", action: "topple", prop: null, expr: "ko" }],
    })],
    objects: [{ type: "prop", id: "prop_goblet", at: [0.42, 0.62, 0.35], to: [0.3, 0, 0.5], from: "w121", until: "w121+6" }],
    vfx: [{ kind: "dust", at: "w122", pos: [1.25, 0.05, 0.3], count: 2, scale: 0.9 }],
  },
  // ------------------------------------------------------------------ why is he alive
  {
    id: "S23", location: "cliff_top", light: "day",
    camera: {
      pos: [-0.12, 0.74, 1.6], target: [-0.2, 0.72, 0.3], fov: 32,
      moves: [{ type: "SNAP_IN", at: "w125-4", dur: 5, to: { pos: [-0.45, 1.15, 2.3], target: [-0.55, 1.1, 0.3], fov: 28 } }, { type: "HOLD_PUSH", rate: 0.002 }],
    },
    cast: [stranger({ action: "hold", params: { seated: true }, prop: "prop_goblet", keys: [{ at: "w127", expr: "neutral" }] }), geniusDown],
  },
  {
    id: "S24", location: "cliff_top", light: "day",
    camera: {
      pos: [-0.55, 1.15, 2.7], target: [-0.55, 1.0, 0.3], fov: 30,
      moves: [{ type: "SNAP_IN", ending: "w133-2", to: { target: [-0.55, 1.18, 0.3], fov: 22 } }, { type: "HOLD_PUSH", rate: 0.002 }],
    },
    cast: [stranger({ facing: 0, expr: "neutral", keys: [{ at: "w132", expr: "calm_closed" }, { at: "w133-2", expr: "smug" }] })],
    objects: [ask([-0.2, 1.38, 0.34], "w129", 0.25)],
  },
  {
    id: "S25", location: "macro_tabletop", light: "day", dof: 6, focus: 0.55,
    camera: { pos: [-0.42, 0.9, 0.55], target: [-0.36, 0.8, 0], fov: 32, moves: [{ type: "DRIFT", offset: [0.32, 0, 0] }, { type: "HOLD_PUSH", rate: 0.002 }] },
    objects: [
      ...[-0.4, -0.2, 0, 0.2, 0.4].map((x): ObjectDef => ({ type: "prop", id: "prop_thimble_cup", at: [x, TABLE_Y, 0] })),
      { type: "prop", id: "prop_vial", at: [-0.4, TABLE_Y + 0.1, 0.02], to: [0, TABLE_Y + 0.1, 0.02], via: [[-0.2, TABLE_Y + 0.13, 0.02]], from: "w137", until: "w141" },
    ],
    vfx: [-0.4, -0.2, 0].map((x, i) => ({ kind: "sparkle" as const, at: `w${137 + 2 * i}`, pos: [x, TABLE_Y + 0.1, 0.02] as V3, count: 1, scale: 0.35 })),
  },
  {
    id: "S26", location: "cliff_top", light: "night",
    camera: { pos: [-0.35, 1.15, 2.9], target: [-0.55, 0.95, 0.3], fov: 32, moves: [{ type: "HOLD_PUSH", rate: 0.003 }] },
    cast: [stranger({ action: "sip", prop: "prop_thimble_cup", lit: true, expr: "determined", keys: [{ at: "w144", expr: "calm_closed" }, { at: "w145-2", expr: "smug" }] })],
    objects: [{ type: "lantern", at: [-0.15, 0, 0.55] }],
    vfx: [{ kind: "sparkle", at: "w145-2", pos: [-0.55, 1.2, 0.35], count: 1, scale: 0.8 }],
  },
  {
    id: "S27", location: "macro_tabletop", light: "day", dof: 4, focus: 0.95,
    camera: { pos: [-0.06, 1.5, 0.62], target: [-0.06, TABLE_Y, 0], fov: 36, moves: [{ type: "HOLD_PUSH", rate: 0.003 }] },
    objects: [
      { type: "prop", id: "prop_jalapeno_sliver", at: [0, TABLE_Y, 0], flat: true },
      ...([[-0.14, 0.05, "w149-4", "w149"], [0.13, -0.06, "w150-4", "w150"], [0.02, 0.15, "w151-4", "w151"], [-0.06, -0.15, "w151+2", "w151+6"]] as const).map(
        ([x, z, from, until]): ObjectDef => ({ type: "prop", id: "prop_jalapeno_sliver", flat: true, at: [x, TABLE_Y + 0.5, z], to: [x, TABLE_Y, z], from, until }),
      ),
    ],
  },
  {
    id: "S28", location: "cliff_top", light: "day",
    camera: {
      pos: [-0.35, 1.15, 2.7], target: [-0.38, 1.0, 0.3], fov: 30,
      moves: [{ type: "SNAP_IN", ending: "w157-2", to: { target: [-0.4, 1.12, 0.3], fov: 25 } }, { type: "HOLD_PUSH", rate: 0.002 }],
    },
    cast: [stranger({ action: "hold", params: { seated: true, handY: 0.75 }, prop: "prop_ghost_pepper", expr: "skeptical", keys: [{ at: "w157-2", expr: "smug" }] }), geniusDown],
  },
  {
    id: "S29", location: "cliff_top", light: "day",
    camera: {
      pos: [-0.42, 1.2, 2.3], target: [-0.45, 1.15, 0.3], fov: 25,
      moves: [{ type: "PUNCH_IN_SMALL", scale: 1.12, ending: "w161-2" }, { type: "HOLD_PUSH", rate: 0.002 }],
    },
    cast: [stranger({ action: "sip", prop: "prop_ghost_pepper", expr: "happy_closed", keys: [{ at: "w161", expr: "calm_closed" }] })],
    vfx: [{ kind: "splinters", at: "w160", pos: [-0.45, 1.22, 0.4], count: 1, scale: 0.6, color: "#d8302a" }],
  },
  {
    id: "S30", location: "cliff_top", light: "day", dof: 5, focus: 1.1,
    camera: {
      pos: [-0.22, 0.35, 1.55], target: [-0.22, 0.15, 0.42], fov: 32,
      moves: [
        { type: "QUICK_PAN", at: "w163-4", toTarget: [0.24, 0.15, 0.42] },
        { type: "SNAP_IN", at: "w167-4", dur: 6, to: { pos: [0.45, 1.0, 2.8], target: [0.85, 0.6, 0.3], fov: 32 } },
        { type: "HOLD_PUSH", rate: 0.002 },
      ],
    },
    cast: [geniusDown],
    objects: [...GOBLETS, cross(G1, "w163"), cross(G2, "w166")],
  },
  // ------------------------------------------------------------------ last line
  {
    id: "S31", location: "cliff_top", light: "day",
    camera: {
      pos: [-1.36, 1.2, 1.0], target: [-1.36, 1.05, -1.3], fov: 40,
      moves: [{ type: "SNAP_IN", ending: "w172-2", to: { target: [-1.48, 1.05, -1.3], fov: 29 } }, { type: "HOLD_PUSH", rate: 0.003 }],
    },
    cast: [
      // the blindfold must read for about half a second before it comes off (the shot is only ~1 s)
      { id: "princess_blind", at: CLIFF.princessRock, facing: 1, action: "sit_rock", expr: "neutral", keys: [{ at: "w172-4", visible: false }] },
      { id: "princess", at: CLIFF.princessRock, facing: 1, action: "sit_rock", expr: "neutral", visible: false, keys: [{ at: "w172-4", visible: true }, { at: "w172", expr: "shock" }] },
      { id: "stranger", at: [-1.02, 0, -1.55], facing: -1, action: "point", params: { angle: 150 }, expr: "calm_closed", keys: [{ at: "w172-4", params: { angle: 165 } }] },
    ],
  },
  {
    id: "S32", location: "cliff_top", light: "day",
    camera: { pos: [-0.78, 1.25, 2.3], target: [-0.78, 1.0, -0.9], fov: 38, moves: [{ type: "HOLD_PUSH", rate: 0.002 }] },
    cast: [
      { id: "princess", at: [-1.1, 0, -0.6], facing: 1, action: "idle", expr: "shock", speaks: [[173, 179]], keys: [{ at: "w175", action: "point", params: { angle: 60 } }, { at: "w177", expr: "skeptical" }] },
      { id: "stranger", at: [-0.42, 0, -1.2], facing: -1, action: "hold", prop: "prop_goblet", expr: "neutral", keys: [{ at: "w176", look: -1 }, { at: "w179", expr: "smug" }] },
    ],
  },
  {
    id: "S33", location: "cliff_top", light: "day",
    camera: {
      pos: [-1.0, 1.3, 3.4], target: [0.35, 1.05, 0.8], fov: 32,
      moves: [{ type: "PUNCH_IN_SMALL", scale: 1.12, ending: "w185-2" }, { type: "HOLD_PUSH", rate: 0.002 }],
    },
    cast: [
      { id: "stranger", at: [0.2, 0, 1.0], facing: 1, action: "sip", params: { seated: false }, prop: "prop_goblet", expr: "calm_closed", speaks: [[182, 185]],
        keys: [{ at: "w181-2", action: "shrug", prop: null }, { at: "w182", action: "idle", expr: "smug" }, { at: "w185-2", expr: "wink" }] },
      geniusDown,
    ],
    objects: [{ type: "prop", id: "prop_goblet", at: [0.35, 1.3, 1.05], to: [-0.7, 0, -0.9], via: [[0.15, 1.9, 0.8]], from: "w181-2", until: "w181+12" }],
  },
];
