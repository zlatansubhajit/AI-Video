// Chapter 1, one entry per shot of script.json. Anchors: "w13" = onset of narration word 13 (episode/types.ts).
// Layout (metres): Lenny's stall x -2.5..-1.3, Mia's stand x 1.3..2.4, the road between them; everybody stands at z 0.
import type { ActorDef, ObjectDef, ShotDef } from "../../engine/v3/episode/types";
import { FLAT_CAM } from "../../engine/v3/world/FlatStage";
import { cam, HIP, lenny, mia, onScreen, place, pop, push, slide, street, thing, UP, who } from "../../flat2d/kit";

const LENNY_CLOSE = cam(-0.75, 1.15, 2.9), OFFER = cam(0, 1.15, 3.9), BACK = cam(0, 1.15, 5.0), CROWD = cam(0.5, 1.15, 4.2);

export const SHOTS: ShotDef[] = [
  // ---- the announcement
  { id: "date", ...place("plain_blue"), camera: { ...cam(0, 1.1, 4), moves: push(0.002) }, objects: [thing("prop_calendar_sept", 0, 0.45, 1.5)] },
  {
    id: "announce", ...place("stage"), camera: { ...cam(-0.25, 1.15, 3.9), moves: push() },
    cast: [who("nvidia", -1.29, 1, { expr: "smug", keys: [{ at: "w9", expr: "yell_happy", handF: UP }, { at: "w11+8", expr: "grin_teeth" }] })],
  },
  {
    id: "invest", ...place("stage"), camera: { ...FLAT_CAM, moves: [{ type: "GLIDE", at: "w21", dur: 26, to: cam(0.6, 1.02, 4.2) }] },
    cast: [
      who("nvidia", -1.29, 1, { expr: "grin_teeth", handF: UP, keys: [{ at: "w14", handF: "offer", expr: "smug" }] }),
      who("openai", 1.5, -1, { expr: "neutral", keys: [{ at: "w18", expr: "small_surprise" }, { at: "w23", expr: "happy_closed", handF: "offer" }] }),
    ],
    objects: [{ type: "prop", id: "prop_cash_pile", at: [-0.75, 0.95, 0.1], to: [0.75, 0, 0.1], length: 0.95, from: "w17", until: "w22", hideBefore: true }],
  },
  {
    id: "circle", ...place("plain_yellow"), camera: { ...FLAT_CAM },
    cast: [who("nvidia", -1.35, 1, { expr: "smug" }), who("openai", 1.35, -1, { expr: "neutral", keys: [{ at: "w31", expr: "happy_closed" }] })],
    ui: [{ kind: "circle_arrows", at: "+3", x: 0.5, y: 0.5, w: 0.34, h: 0.54, labels: ["$100B", "CHIPS"], colors: ["#3cb55a", "#4f7fe0"], frames: 18 }],
  },
  // ---- genius or bubble
  { id: "genius", ...place("plain_blue"), camera: { ...cam(0, 1.25, 4.3), moves: push() }, cast: [who("neighbour_a", 0, 1, { expr: "smug", keys: [{ at: "w38", expr: "yell_happy", handF: UP }] })], objects: [pop("prop_bulb", 0.72, 1.55, 0.5, "w38")] },
  { id: "bubble", ...place("plain_red"), camera: { ...cam(0, 1.25, 4.3), moves: push() }, cast: [who("neighbour_b", 0, -1, { expr: "skeptical", keys: [{ at: "w43", handF: UP }] })], objects: [pop("prop_bubble", -0.72, 1.5, 0.66, "w43")] },
  // ---- the street
  { id: "stand", ...street, camera: { ...cam(1.45, 1.25, 2.7), moves: [{ type: "GLIDE", at: "w47", dur: 44, to: FLAT_CAM }, ...push(0.001)] } },
  {
    id: "lenny", ...street, camera: { ...cam(-1.15, 1.1, 3.6), moves: push() },
    cast: [lenny({ expr: "happy_closed", handF: UP, keys: [{ at: "w53", handF: [1.05, 1.2] }, { at: "w54", handF: [0.85, 1.4] }, { at: "w55", expr: "grin_teeth", handF: HIP }, { at: "w57", handF: [0.78, 1.0], prop: "prop_squeezer", expr: "yell_happy" }] })],
  },
  {
    id: "slow", ...street, camera: { ...FLAT_CAM, moves: slide(-0.25) },
    cast: [
      lenny({ expr: "grin_teeth", handF: [0.78, 1.0], prop: "prop_squeezer", keys: [{ at: "w61", expr: "curious", look: 1 }, { at: "w66", expr: "tired", handF: [0.45, 0.15] }] }),
      who("neighbour_a", 2.9, -1, { at: [2.9, 0, 0.5], action: "walk", expr: "neutral", handF: null, handB: null, to: [-0.1, 0, 0.5], until: "end", keys: [{ at: "w62", look: -1 }] }),
      who("neighbour_c", 3.7, -1, { at: [3.7, 0, 0.5], action: "walk", expr: "calm_closed", handF: null, handB: null, to: [0.9, 0, 0.5], until: "end" }),
    ],
  },
  {
    id: "shout", ...street, camera: { ...LENNY_CLOSE, moves: push(0.002) },
    cast: [lenny({ expr: "yell_happy", speaks: [[70, 74]], handF: [0.75, 0.55], prop: "prop_squeezer", keys: [{ at: "w70", handF: [0.82, 0.75] }, { at: "w72", handF: [0.75, 0.55] }, { at: "w74", handF: [0.82, 0.75] }] })],
    ui: [{ kind: "speech", at: "w70", text: "Squeezers!\nOnly a hundred dollars!", x: 0.76, y: 0.14, mouth: onScreen(LENNY_CLOSE, -0.5, 1.15) }],
  },
  {
    id: "across", ...street, camera: { ...cam(-0.8, 1.15, 3.6), moves: [{ type: "GLIDE", at: "+4", dur: 30, to: cam(1.25, 1.1, 3.4) }] },
    cast: [lenny({ expr: "tired", handF: [0.45, 0.15], prop: "prop_squeezer" }), mia({ expr: "calm_closed", handF: HIP, keys: [{ at: "w78", expr: "yell_happy", handF: UP }, { at: "w82", expr: "happy_closed", handF: [0.55, 0.5], prop: "prop_lemon" }] })],
  },
  {
    id: "recipe", ...street, camera: { ...cam(0.95, 1.1, 2.9), moves: push() },
    cast: [mia({ expr: "grin_teeth", handF: [0.7, 0.75], prop: "prop_recipe", keys: [{ at: "w86", expr: "happy_closed" }, { at: "w88", prop: "prop_jar", expr: "tired", handF: [0.6, 0.6] }] })],
  },
  // ---- the deal
  {
    id: "offer", ...street, camera: { ...OFFER, moves: push() },
    cast: [
      lenny({ at: [-0.95, 0, 0], view: "side", expr: "neutral", speaks: [[91, 102]], handF: HIP, keys: [{ at: "w94", handF: "offer", prop: "prop_bill" }] }),
      mia({ at: [0.95, 0, 0], view: "side", expr: "neutral", handF: HIP, keys: [{ at: "w96", expr: "small_surprise" }, { at: "w101", expr: "curious" }] }),
    ],
    ui: [{ kind: "speech", at: "w91", text: "I'll give you a hundred dollars,\nfor a slice of your stand.", x: 0.57, y: 0.19, mouth: [0.3, 0.5] }],
  },
  {
    id: "what", ...street, camera: { ...BACK, moves: push() },
    cast: [
      mia({ at: [0.6, 0, 0], expr: "curious", speaks: [[103, 109]], handF: [0.55, 0.5], prop: "prop_bill", keys: [{ at: "w108", handF: [0.6, 0.85] }] }),
      lenny({ at: [-0.75, 0, 1.8], view: "back", handF: [0.5, 0.2] }),
    ],
    ui: [{ kind: "speech", at: "w103", bubble: true, text: "And what do I do with it?", x: 0.66, y: 0.13, mouth: onScreen(BACK, 0.56, 1.02) }],
  },
  {
    id: "buy", ...street, camera: { ...BACK, moves: push() },
    cast: [
      lenny({ at: [-0.6, 0, 0], expr: "smug", speaks: [[110, 112]], handF: HIP, keys: [{ at: "w112", handF: [0.78, 1.0], prop: "prop_squeezer" }] }),
      mia({ at: [0.75, 0, 1.8], view: "back", handF: [0.5, 0.2] }),
    ],
    ui: [{ kind: "speech", at: "w110", text: "Buy a squeezer.", x: 0.585, y: 0.2, mouth: [0.445, 0.5], size: 72 }],
  },
  {
    id: "walks", ...street, camera: { ...FLAT_CAM, moves: [{ type: "GLIDE", at: "w118", dur: 40, to: cam(-0.35, 1.1, 4.6) }] },
    cast: [
      mia({ at: [1.1, 0, 0], expr: "curious", handF: [0.6, 0.6], prop: "prop_squeezer", keys: [{ at: "w117", look: -1 }] }),
      lenny({ at: [-1.1, 0, 0], expr: "grin_teeth", handF: HIP, keys: [{ at: "w122", handF: "low" }, { at: "w123", expr: "yell_happy" }] }),
    ],
    // two pictures of one step, swapped every 5 frames: the note really walks
    objects: walkingBill("w115", "w123", 0.75, -0.55),
  },
  // ---- the notebook
  { id: "notebook", ...place("table"), camera: { ...cam(0, 1.15, 5), moves: push(0.0018) }, objects: [{ ...thing("prop_notebook_blank", 0, 0.2, 2.7), gone: "w130" } as ObjectDef, { ...thing("prop_notebook", 0, 0.2, 2.7), from: "w130" } as ObjectDef] },
  {
    id: "booming", ...street, camera: { ...CROWD, moves: push() },
    cast: [
      who("neighbour_a", -0.35, 1, { expr: "small_surprise", keys: [{ at: "w137", look: 1, expr: "curious" }] }),
      who("neighbour_b", 0.5, 1, { expr: "small_surprise", speaks: [[137, 139]], keys: [{ at: "w137", expr: "yell_happy", handF: UP }] }),
      who("neighbour_c", 1.35, -1, { expr: "shock", keys: [{ at: "w137", expr: "curious" }] }),
    ],
    ui: [{ kind: "speech", at: "w137", bubble: true, text: "Squeezers are booming!", x: 0.5, y: 0.13, mouth: onScreen(CROWD, 0.52, 1.08) }],
  },
  {
    id: "doubles", ...street, camera: { ...FLAT_CAM, moves: [{ type: "GLIDE", at: "w144", dur: 36, to: cam(-0.65, 1.15, 4.5) }] },
    cast: [
      lenny({ at: [-0.95, 0, 0], expr: "small_surprise", handF: HIP, keys: [{ at: "w147", expr: "grin_teeth" }, { at: "w151", expr: "yell_happy", handF: UP }] }),
      ...rush("neighbour_a", 1.4, -0.15, "w141"), ...rush("neighbour_b", 2.1, 0.45, "w141+4"), ...rush("neighbour_c", 2.8, 1.02, "w141+8"),
    ],
    objects: [pop("prop_price_tag", -1.85, 0.95, 0.8, "w151")],
  },
  // ---- the reveal
  { id: "count", ...place("table"), camera: { ...cam(0, 1.15, 5), moves: push(0.002) }, objects: [pop("prop_bill", 0, 0.7, 1.9, "w152+4")] },
  { id: "same_bill", ...place("table"), ui: [{ kind: "card", at: "+0", text: "It's the same\nhundred-dollar bill.", pace: 7 }] },
  {
    id: "nobody", ...street, camera: { ...cam(1.3, 1.1, 3.4), moves: push(0.0008) },
    cast: [mia({ at: [0.75, 0, 0], expr: "neutral", handF: [0.6, 0.6], prop: "prop_glass", keys: [{ at: "w168", look: -1 }, { at: "w170", expr: "tired", handF: [0.5, 0.3] }] })],
  },
];

function rush(id: string, from: number, to: number, at: string): ActorDef[] {
  return [who(id, from, -1, { expr: "neutral", keys: [{ at, action: "walk", handF: null, handB: null, to: [to, 0, 0], until: "w147", expr: "yell_happy" }, { at: "w147", action: "idle", handF: UP, handB: [-0.36, 0.12] }] })];
}

/** the note on legs: two drawings taking turns along the same path */
function walkingBill(from: string, until: string, x0: number, x1: number): ObjectDef[] {
  return [{ type: "prop", id: "prop_bill_walk_a", swap: { id: "prop_bill_walk_b", every: 5 }, at: [x0, 0, 0.2], to: [x1, 0, 0.2], length: 0.62, from, until, linear: true, hideBefore: true }];
}
