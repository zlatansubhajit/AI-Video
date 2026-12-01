// Worked example of a shot file: the 34-shot pilot "No Treasure Buried Here" (SCRIPT.md next to it).
// World coordinates in metres: the sign is at the origin facing +Z, +X is screen right for the default camera.
// A vertical frame is narrow: its width at distance d is about d * 0.34 at fov 34, so groups are staged in
// depth rather than side by side.
import type { ActorDef, HoleDef, ShotDef } from "../../engine/v3/episode/types";
import { FARM_KEEP_OUT, scatterHoles } from "../../engine/v3/world/holes";

// ---------------------------------------------------------------- holes
const story: HoleDef[] = [
  { id: "H1", at: [-1.8, 3.4], r: 0.45, digStart: "w23-2", dur: 102 },
  { id: "H2", at: [-0.08, 2.55], r: 0.42, digStart: "w32-2", dur: 150 },
  { id: "H3", at: [0.1, 1.2], r: 0.42, digStart: "w32+6", dur: 150 },
  { id: "H4", at: [0.45, -0.9], r: 0.45, digStart: "w32+14", dur: 150 },
  { id: "H5", at: [-0.05, 1.65], r: 0.3, digStart: "w59", dur: 60 },
  { id: "H6", at: [0.1, 5.0], r: 0.55, digStart: "w98", dur: 100 },
];

const keepClear = [...FARM_KEEP_OUT, ...story.map((h) => ({ x: h.at[0], z: h.at[1], r: 1.3 })), { x: 0, z: 6.4, r: 1.8 }];
/** a wave of crowd holes: they start between two anchors and take 144 frames each */
const wave = (prefix: string, n: number, from: string, spread: number, seed: number, avoid = keepClear): HoleDef[] =>
  scatterHoles(prefix, n, { bounds: { x: [-15, 15], z: [-2, 20] }, digStart: [0, spread], duration: 144, seed, avoid, minDist: 1.35 })
    .map((h) => ({ id: h.id, at: [h.x, h.z], r: h.r, digStart: `${from}+${h.digStart}`, dur: 144 }));

const first = wave("M", 60, "w74", 50, 17);
const second = wave("N", 100, "w86", 110, 53, [...keepClear, ...first.map((h) => ({ x: h.at[0], z: h.at[1], r: 1.0 }))]);

export const HOLES: HoleDef[] = [...story, ...first, ...second];

// ---------------------------------------------------------------- shots
const nearDiggers = (list: [string, number, number, ActorDef["action"], 1 | -1][]): ActorDef[] =>
  list.map(([id, x, z, action, facing]) => ({ id, at: [x, 0, z], action, facing, expr: "determined" }));

const HARVEST = { harvest: true, holesHidden: true };

export const SHOTS: ShotDef[] = [
  {
    id: "S01", location: "farm", light: "day",
    camera: {
      pos: [-0.52, 1.35, 5.3], target: [-0.52, 1.1, 0], fov: 37,
      moves: [{ type: "REVEAL_OUT", at: "w5-6", dur: 40, to: { pos: [1.0, 3.4, 18], target: [2.9, 2.4, -8], fov: 52 } }, { type: "HOLD_PUSH", rate: 0.0015 }],
    },
    cast: [{
      id: "farmer", at: [-0.92, 0, 0.35], facing: 1, action: "hammer", expr: "determined",
      keys: [{ at: "w4", expr: "smug" }, { at: "w5", action: "point", params: { angle: 70 } }],
    }],
  },
  {
    id: "S02", location: "farm", light: "day",
    camera: {
      pos: [-0.85, 1.35, 3.0], target: [-0.9, 1.2, 0.45], fov: 32,
      moves: [{ type: "SNAP_IN", ending: "w13-2", to: { target: [-0.9, 1.45, 0.45], fov: 26 } }, { type: "HOLD_PUSH", rate: 0.002 }],
    },
    cast: [{
      id: "farmer", at: [-0.9, 0, 0.45], expr: "smug",
      keys: [
        { at: "w13", expr: "grin_teeth", params: { lean: -3 } }, { at: "w14", expr: "happy_closed" },
        { at: "w14+6", expr: "wink" }, { at: "w15", expr: "smug" },
      ],
    }],
  },
  {
    id: "S03", location: "farm", light: "day",
    camera: { pos: [0, 1.4, 6.8], target: [0, 1.1, 0.4], fov: 38, moves: [{ type: "DRIFT", offset: [0.3, 0, 0] }, { type: "HOLD_PUSH", rate: 0.0015 }] },
    cast: [
      { id: "redcoat", at: [-2.6, 0, -1.5], action: "walk", to: [2.6, 0, -1.5], until: "end+20" },
      {
        id: "lady_red", at: [2.0, 0, 0.8], action: "walk", to: [0.78, 0, 0.8], until: "w17", facing: -1, expr: "skeptical",
        keys: [{ at: "w17", look: 1 }, { at: "w19", action: "shrug" }],
      },
      {
        id: "boater", at: [-2.0, 0, 1.1], action: "walk", to: [-0.8, 0, 1.1], until: "w17", facing: 1,
        keys: [{ at: "w17", look: 1 }, { at: "w18", expr: "small_surprise" }, { at: "w19", action: "shrug" }],
      },
    ],
  },
  {
    id: "S04", location: "farm", light: "day",
    camera: { pos: [-2.25, 1.35, 7.4], target: [-2.25, 0.95, 3.4], fov: 34, moves: [{ type: "HOLD_PUSH", rate: 0.003 }] },
    cast: [{
      id: "baker", at: "hole:H1", facing: 1, expr: "neutral", look: -1,
      keys: [{ at: "w21", look: 1 }, { at: "w22", look: 0 }, { at: "w23-2", action: "dig", expr: "determined" }],
    }],
  },
  {
    id: "S05", location: "farm", light: "day",
    camera: { pos: [-1.2, 0.55, 5.3], target: [-2.15, 0.88, 3.4], fov: 47, moves: [{ type: "HOLD_PUSH", rate: 0.002 }] },
    cast: [{
      id: "baker", at: "hole:H1", facing: 1, action: "dig", expr: "determined",
      keys: [{ at: "w29-2", action: "peek", expr: "small_surprise" }, { at: "w29+12", expr: "smug" }],
    }],
  },
  {
    id: "S06", location: "farm", light: "golden",
    camera: { pos: [-0.2, 2.2, 9.6], target: [-0.2, 1.0, 0.6], fov: 42, moves: [{ type: "DRIFT", offset: [0.5, 0, 0] }] },
    cast: [{ id: "redcap", at: [1.7, 0, 1.7], action: "walk", carry: true, to: [-1.7, 0, 1.7], until: "end+8" }],
  },
  {
    id: "S07", location: "farm", light: "golden",
    camera: {
      pos: [0, 1.8, 9.4], target: [0, 0.85, 1.0], fov: 34,
      moves: [{ type: "PUNCH_IN_SMALL", ending: "w38-2", scale: 1.12 }, { type: "HOLD_PUSH", rate: 0.0025 }],
    },
    cast: [
      { id: "redcap", at: [-0.72, 0, 2.6], facing: 1, action: "dig", expr: "determined", keys: [{ at: "w38-2", action: "peek", expr: "small_surprise" }] },
      { id: "greencap", at: [0.78, 0, 1.2], facing: -1, action: "dig", expr: "determined", seed: 41, keys: [{ at: "w38-2", action: "peek", expr: "small_surprise" }] },
      { id: "bowler", at: [-0.2, 0, -0.9], facing: 1, action: "swing_pick", expr: "determined", seed: 83, keys: [{ at: "w38-2", action: "peek", expr: "small_surprise" }] },
    ],
  },
  {
    id: "S08", location: "town_square", light: "golden",
    camera: { pos: [0, 1.7, 6.4], target: [0, 1.5, -2], fov: 40, moves: [{ type: "HOLD_PUSH", rate: 0.002 }] },
    cast: [
      { id: "banker", at: "gazebo", expr: "smug" },
      { id: "bonnet", at: [-1.35, 0, 0.7], facing: 1 },
      { id: "flatcap", at: [1.4, 0, 0.8], facing: -1 },
      { id: "kerchief", at: [-1.75, 0, -0.9], facing: 1 },
      { id: "kid", at: [0.95, 0, 2.1], facing: -1 },
    ],
  },
  {
    id: "S09", location: "town_square", light: "golden",
    camera: {
      pos: [0, 2.0, 2.6], target: [0, 1.75, -2], fov: 32,
      moves: [{ type: "SNAP_IN", ending: "w43-2", to: { target: [0, 1.98, -2], fov: 22 } }, { type: "HOLD_PUSH", rate: 0.002 }],
    },
    cast: [{
      id: "banker", at: "gazebo", expr: "calm_closed", params: { lean: -8 }, speaks: [[43, 48]],
      keys: [{ at: "w43", action: "megaphone_yell", expr: "angry_yell", params: { pumps: ["w45", "w48"] } }],
    }],
    vfx: [{ kind: "dust", at: "w44", pos: [-0.45, 2.45, -1.9], scale: 0.35, every: 12, count: 3 }],
  },
  {
    id: "S10", location: "farm", light: "night",
    camera: {
      pos: [-2.4, 1.5, 7.5], target: [-2.4, 1.1, 1.5], fov: 38,
      moves: [{ type: "FOLLOW", actor: "banker", lag: 0.7 }, { type: "HOLD_PUSH", rate: 0.0015 }],
    },
    cast: [{ id: "banker", at: [-2.9, 0, 1.5], facing: 1, action: "sneak", to: [-1.2, 0, 1.6], until: "end", expr: "scared", lantern: true }],
  },
  {
    id: "S11", location: "farm", light: "night",
    camera: { pos: [-0.5, 1.55, 4.4], target: [-0.72, 1.22, 1.65], fov: 30, moves: [{ type: "HANDHELD_SWAY" }, { type: "HOLD_PUSH", rate: 0.001 }] },
    cast: [{
      id: "banker", at: [-0.9, 0, 1.65], facing: 1, action: "sneak", expr: "scared", params: { tremble: true }, lantern: true,
      keys: [{ at: "w59", action: "crouch", look: 1 }],
    }],
  },
  {
    id: "S12", location: "farm", light: "night",
    camera: {
      pos: [0, 1.45, 7.6], target: [0, 1.1, 0.8], fov: 36,
      moves: [{ type: "QUICK_PAN", at: "w62-5", dur: 5, toTarget: [-2.7, 1.2, 0.4] }, { type: "HOLD_PUSH", rate: 0.0015 }],
    },
    cast: [
      { id: "banker", at: [0.45, 0, 1.5], facing: -1, expr: "scared", lantern: true, keys: [{ at: "w62+2", look: -1, expr: "shock" }] },
      { id: "hooded", at: [-3.0, 0, 0.4], facing: 0, lit: true, keys: [{ at: "w62", action: "cheer" }] },
    ],
  },
  {
    id: "S13", location: "farm", light: "night",
    camera: { pos: [0.45, 1.55, 4.3], target: [0.45, 1.42, 1.5], fov: 24, moves: [{ type: "HOLD_PUSH", rate: 0.003 }] },
    cast: [{ id: "banker", at: [0.45, 0, 1.5], facing: -1, look: -1, expr: "shock", lantern: true, params: { hopAt: "w66" } }],
    callouts: [{ text: "GOLD!", at: "w66" }],
  },
  {
    id: "S14", location: "macro_ground", light: "night",
    camera: {
      pos: [-0.65, 0.46, 2.1], target: [-0.4, 0.38, 0.25], fov: 40,
      moves: [{ type: "TRACK_SLIDE", dur: 25, offset: [0.62, -0.06, 0] }, { type: "HOLD_PUSH", rate: 0.003 }],
    },
    dof: 7, focus: 1.75,
    objects: [{ type: "gold_rock", at: [0.22, 0, 0.35] }, { type: "lantern", at: [0.72, 0, 0.5] }],
    vfx: [{ kind: "sparkle", at: "w68", pos: [0.2, 0.28, 0.5], every: 24, scale: 0.6 }],
  },
  {
    id: "S15", location: "farm", light: "sunrise",
    camera: {
      pos: [0, 19.5, 13.5], target: [0, 0, 2], fov: 50,
      moves: [{ type: "CRANE_DOWN", dur: 45, to: { pos: [0, 7, 16], target: [0, 0.4, 2] } }, { type: "HOLD_PUSH", rate: 0.0015 }],
    },
    cast: nearDiggers([
      ["grandma", -1.6, 5.2, "spoon_dig", 1], ["kid", 1.4, 4.2, "dig", -1], ["flatcap", -3.2, 2.8, "swing_pick", 1],
      ["kerchief", 3.0, 3.4, "dig", -1], ["oldman", 0.2, 7.4, "dig", 1], ["girl", -0.9, 1.9, "spoon_dig", 1],
    ]),
    crowd: [{ holes: "M" }],
  },
  {
    id: "S16", location: "farm", light: "day",
    camera: { pos: [-0.65, 1.3, 6.4], target: [-0.82, 1.12, 3.5], fov: 34, moves: [{ type: "HOLD_PUSH", rate: 0.003 }] },
    cast: [{ id: "redcap", at: [-1.0, 0, 3.5], facing: 1, action: "dig", expr: "grin_teeth" }],
    vfx: [{ kind: "clods", at: "+6", pos: [-0.45, 0.8, 4.1], dir: [0.1, 1], scale: 1.3 }],
  },
  {
    id: "S17", location: "farm", light: "day",
    camera: { pos: [0.72, 1.3, 6.3], target: [0.82, 1.12, 3.2], fov: 34, moves: [{ type: "HOLD_PUSH", rate: 0.003 }] },
    cast: [{ id: "bowler", at: [0.95, 0, 3.2], facing: -1, action: "swing_pick", expr: "effort" }],
    vfx: [{ kind: "rocks", at: "+8", pos: [0.4, 0.35, 3.7], dir: [-0.1, 1], scale: 1.3 }],
  },
  {
    id: "S18", location: "farm", light: "day",
    camera: { pos: [0.05, 1.15, 7.0], target: [0.0, 1.02, 4.0], fov: 32, moves: [{ type: "HOLD_PUSH", rate: 0.003 }] },
    cast: [{
      id: "grandma", at: [-0.1, 0, 4.0], facing: 1, action: "spoon_dig", expr: "grin_teeth",
      keys: [{ at: "w85-2", action: "point", facing: 0, prop: "prop_spoon", params: { angle: 105 }, expr: "smug" }],
    }],
  },
  {
    id: "S19", location: "porch", light: "day",
    camera: {
      pos: [3.2, 2.3, 7.0], target: [6.8, 1.1, -4.5], fov: 44,
      moves: [
        {
          type: "FLY_THROUGH", at: "+2", dur: 38, fov: 40,
          path: [[5.6, 2.0, 2.4], [7.05, 1.8, 0.4], [7.05, 1.5, -1.0], [7.1, 1.46, -1.55]],
          targets: [[7.0, 1.2, -5.0], [6.95, 1.15, -5.3], [6.98, 1.12, -5.4], [7.0, 1.12, -5.4]],
        },
        { type: "HOLD_PUSH", rate: 0.002 },
      ],
    },
    cast: [
      { id: "farmer", at: "porch_chair", facing: 1, action: "sit_rock", expr: "smug", keys: [{ at: "w95-2", action: "count_coins", expr: "happy_closed" }] },
      {
        id: "flatcap", at: [9.2, 0, -3.1], facing: -1, visible: false,
        keys: [
          { at: "w92-10", visible: true, to: [8.05, 0, -3.55] },
          { at: "w94", action: "point", params: { angle: 75 }, prop: "prop_coin" },
          { at: "w96", action: "idle", prop: "prop_shovel" },
          { at: "w97-2", carry: true, facing: 1, to: [9.4, 0, -2.6] },
        ],
      },
    ],
    callouts: [{ text: "$2", at: "w95" }],
  },
  {
    id: "S20", location: "farm", light: "overcast_bright",
    camera: { pos: [0, 19, 21], target: [0, 0, 4], fov: 50, moves: [{ type: "HOLD_PUSH", rate: 0.0012 }] },
    crowd: [{ holes: "M" }, { count: 60, area: { x: [-13, 13], z: [-3, 19] }, seed: 31 }],
    callouts: [{ text: "5 DAYS", at: "w99" }],
  },
  {
    id: "S21", location: "farm", light: "overcast_bright",
    camera: {
      pos: [0, 0.9, 7.5], target: [0, 0.9, 3.0], fov: 34,
      moves: [{ type: "QUICK_TILT", at: "w109-4", dur: 5, toTarget: [0.1, 0.28, 5.0] }, { type: "HOLD_PUSH", rate: 0.002 }],
    },
    cast: [
      { id: "oldman", at: [-0.75, 0, 1.6], facing: 1, expr: "tired" },
      { id: "bonnet", at: [0.8, 0, 2.1], facing: -1, expr: "tired" },
      {
        id: "banker", at: [0.1, -2.1, 5.0], expr: "tired", fx: false,
        keys: [{ at: "w109", to: [0.1, -1.0, 5.0], until: "w109+6" }, { at: "w110", expr: "sad_cry" }],
      },
    ],
  },
  {
    id: "S22", location: "macro_ground", light: "day",
    camera: {
      pos: [0.22, 0.34, 1.8], target: [0.22, 0.34, 0.35], fov: 36,
      moves: [{ type: "SNAP_IN", ending: "w116-2", to: { target: [0.22, 0.19, 0.35], fov: 22 } }, { type: "HOLD_PUSH", rate: 0.003 }],
    },
    dof: 9,
    objects: [{ type: "gold_rock", at: [0.22, 0, 0.35] }],
    vfx: [{ kind: "sparkle", at: "+2", pos: [0.19, 0.27, 0.52], every: 22, scale: 0.55 }],
  },
  {
    id: "S23", location: "macro_ground", light: "day",
    camera: { pos: [0.22, 0.36, 1.55], target: [0.22, 0.2, 0.35], fov: 24, moves: [{ type: "HOLD_PUSH", rate: 0.002 }] },
    dof: 9,
    objects: [{ type: "gold_rock", at: [0.22, 0, 0.35], peelAt: "w119" }],
  },
  {
    id: "S24", location: "farm", light: "night",
    camera: {
      pos: [-0.9, 1.45, 5.9], target: [-0.95, 1.15, 0.5], fov: 34,
      moves: [
        { type: "QUICK_PAN", at: "w123", dur: 5, toTarget: [-3.6, 1.15, 0.3] },
        { type: "QUICK_PAN", at: "w125-5", dur: 6, toTarget: [-0.95, 1.15, 0.5] },
        { type: "HOLD_PUSH", rate: 0.0015 },
      ],
    },
    cast: [{ id: "hooded", at: [-1.0, 0, 0.5], facing: 1, lit: true, keys: [{ at: "w126-3", action: "point", params: { angle: 150 } }] }],
    objects: [{ type: "lantern", at: [-0.45, 0, 0.95] }],
  },
  {
    id: "S25", location: "farm", light: "night",
    camera: {
      pos: [-0.95, 1.4, 4.1], target: [-0.95, 1.3, 0.5], fov: 30,
      moves: [{ type: "PUNCH_IN_SMALL", ending: "w130-2", scale: 1.12 }, { type: "HOLD_PUSH", rate: 0.002 }],
    },
    cast: [{
      id: "farmer_masked", at: [-1.0, 0, 0.5], facing: 1, lit: true, action: "unmask", expr: "scheming",
      keys: [{ at: "w130", expr: "wink" }],
    }],
    objects: [{ type: "lantern", at: [-0.45, 0, 0.95] }],
  },
  {
    id: "S26", location: "farm", light: "golden",
    state: { holesHidden: true },
    camera: {
      pos: [1.3, 1.35, 7.0], target: [-0.95, 0.9, 3.0], fov: 34,
      moves: [{ type: "FOLLOW", actor: "farmer", lag: 0.9 }, { type: "HOLD_PUSH", rate: 0.0015 }],
    },
    cast: [{ id: "farmer", at: [-1.7, 0, 3.0], facing: 1, action: "plow_push", expr: "effort", to: [-0.9, 0, 3.0], until: "end" }],
    objects: [{ type: "plow", at: [-1.7, 0, 3.0], facing: 1, with: "farmer", bounce: true }],
    vfx: [{ kind: "dust", at: "+8", pos: [-0.5, 0.08, 3.1], every: 30 }],
  },
  {
    id: "S27", location: "farm", light: "golden",
    state: { holesHidden: true },
    camera: {
      pos: [0.45, 1.3, 6.8], target: [-0.6, 1.02, 3.0], fov: 30,
      moves: [{ type: "PUNCH_IN_SMALL", ending: "w141-2", scale: 1.15 }, { type: "HOLD_PUSH", rate: 0.002 }],
    },
    cast: [{
      id: "farmer", at: [-0.9, 0, 3.0], facing: 1, action: "plow_push", expr: "effort",
      keys: [{ at: "w141-2", expr: "shock" }, { at: "w142", expr: "determined" }],
    }],
    objects: [{ type: "plow", at: [-0.9, 0, 3.0], facing: 1, with: "farmer", breakAt: "w141" }],
    vfx: [{ kind: "splinters", at: "w141", pos: [-0.65, 0.78, 3.15] }],
  },
  {
    id: "S28", location: "farm", light: "day",
    state: { fieldTilled: 1, holesHidden: true },
    camera: {
      pos: [-1.8, 1.9, 12], target: [-1.5, 0.8, 2], fov: 46,
      moves: [{
        type: "FLY_THROUGH", at: "+4", dur: 36,
        path: [[-1.4, 2.6, 12.2], [-0.6, 3.8, 12.4], [0.2, 5.0, 12.6]],
        targets: [[-0.4, 0.8, 2], [1.4, 0.7, 1], [3.0, 0.7, 0]],
      }],
    },
    cast: nearDiggers([
      ["redcap", -1.9, 6.5, "dig", 1], ["greencap", 0.8, 5.0, "dig", -1], ["bowler", -3.0, 3.0, "swing_pick", 1],
      ["grandma", 1.9, 7.6, "spoon_dig", -1], ["kid", -0.4, 3.2, "dig", 1], ["girl", 3.2, 2.4, "dig", -1],
    ]),
    crowd: [{ count: 80, area: { x: [-14, 14], z: [-3, 15] }, seed: 71 }],
  },
  {
    id: "S29", location: "farm", light: "day",
    camera: { pos: [0.15, 0.8, 7.6], target: [0.1, 0.45, 5.0], fov: 26, moves: [{ type: "HOLD_PUSH", rate: 0.002 }] },
    cast: [{ id: "banker", at: [0.1, -1.0, 5.0], expr: "sad_cry", fx: false }],
    vfx: [{ kind: "clods", at: "+0", pos: [0.1, 1.05, 5.0], scale: 0.3 }],
  },
  {
    id: "S30", location: "macro_tabletop", light: "day",
    camera: { pos: [0, 1.5, 1.15], target: [0, 0.82, 0], fov: 34, moves: [{ type: "HOLD_PUSH", rate: 0.003 }] },
    objects: [{ type: "coin_rain", at: "table", from: "w152-18", count: 40, height: 0.7, spread: 0.22 }],
    callouts: [{ text: "$$$", at: "w152" }],
  },
  {
    id: "S31", location: "farm", light: "golden",
    state: HARVEST,
    camera: {
      pos: [4.0, 1.1, 12.5], target: [5.0, 1.4, -6], fov: 46,
      moves: [{
        type: "FLY_THROUGH", dur: 40,
        path: [[4.0, 1.3, 10.5], [4.1, 1.9, 8.8], [4.3, 2.6, 7.6]],
        targets: [[5.4, 1.5, -7], [6.0, 1.7, -8], [6.4, 1.9, -9]],
      }],
    },
  },
  {
    id: "S32", location: "farm", light: "golden",
    state: HARVEST,
    camera: { pos: [-0.3, 2.8, 15.5], target: [1.6, 1.8, -8], fov: 52, moves: [{ type: "HOLD_PUSH", rate: 0.0015 }] },
    cast: [{ id: "farmer", at: [-1.15, 0, 0.35], facing: 1, expr: "smug" }],
  },
  {
    id: "S33", location: "farm", light: "golden",
    state: HARVEST,
    camera: { pos: [-0.55, 1.4, 4.6], target: [-0.6, 1.12, 0.45], fov: 34, moves: [{ type: "HOLD_PUSH", rate: 0.0015 }] },
    cast: [{
      id: "farmer", at: [-1.0, 0, 0.45], action: "hands_back", expr: "smug",
      keys: [{ at: "w166", expr: "skeptical" }, { at: "w166+8", expr: "smug" }],
    }],
  },
  {
    id: "S34", location: "farm", light: "golden",
    state: HARVEST,
    camera: {
      pos: [-0.9, 1.5, 4.0], target: [-0.98, 1.3, 0.45], fov: 24,
      moves: [{ type: "PUNCH_IN_SMALL", ending: "w170-2", scale: 1.12 }, { type: "HOLD_PUSH", rate: 0.002 }],
    },
    cast: [{ id: "farmer", at: [-1.0, 0, 0.45], action: "hands_back", expr: "smug", keys: [{ at: "w171-2", expr: "wink" }] }],
  },
];
