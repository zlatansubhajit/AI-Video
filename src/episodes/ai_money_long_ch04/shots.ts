// Long version, chapter 4, one entry per shot of script.json. Anchors: "w13" = onset of narration word 13 (episode/types.ts).
import type { ShotDef } from "../../engine/v3/episode/types";
import { FLAT_CAM } from "../../engine/v3/world/FlatStage";
import { cam, HIP, lenny, mia, move, OFFER, paper, place, pop, push, street, talk, thing, UP, who } from "../../flat2d/kit";

const rental = place("rental_street"), TAGS = [[-1.78, 1.25], [1.78, 1.25], [-1.78, 0.6], [1.78, 0.6]];

export const SHOTS: ShotDef[] = [
  { id: "not_alone", ...place("plain_red"), camera: FLAT_CAM, ui: [{ kind: "circle_arrows", at: "+0", x: 0.26, y: 0.5, w: 0.26, h: 0.46, frames: 8 }, { kind: "circle_arrows", at: "w3", x: 0.74, y: 0.5, w: 0.26, h: 0.46, frames: 8, colors: ["#f08a3c", "#f08a3c"] }] },
  // ---- AMD
  {
    id: "amd", ...place("office"), camera: { ...FLAT_CAM, moves: [{ type: "GLIDE", at: "w9", dur: 40, to: cam(0.1, 1.1, 4) }] },
    cast: [
      who("su", -2.9, 1, { action: "walk", expr: "grin_teeth", handF: null, handB: null, to: [-0.75, 0, 0], until: "w7", keys: [{ at: "w7", action: "idle", handF: HIP, handB: [-0.36, 0.12] }, { at: "w9", handF: OFFER, prop: "prop_chip", expr: "smug" }] }),
      who("altman", 0.95, -1, { expr: "neutral", keys: [{ at: "w7", expr: "curious" }, { at: "w11", expr: "happy_closed", handF: OFFER }] }),
    ],
  },
  {
    id: "shares", ...place("plain_red"), camera: { ...FLAT_CAM, moves: push() },
    cast: [who("su", -1.45, 1, { expr: "smug", keys: [{ at: "w17", handF: OFFER }] }), who("altman", 1.45, -1, { expr: "curious", keys: [{ at: "w20", expr: "shock" }, { at: "w23", expr: "happy_closed" }] })],
    objects: [move("prop_share_stack", 1.25, [-0.75, 0.7, 0.1], [0.45, 0.55, 0.1], "w17", "w21")],
  },
  { id: "cent", ...paper([thing("prop_share", -0.65, 0.7, 1.6), pop("prop_penny", 1.0, 0.75, 0.8, "w25")]) },
  // invented lines: the street says them, never the lookalikes
  { id: "one_cent", ...talk(street, mia({ expr: "small_surprise", handF: [0.75, 0.75], prop: "prop_penny" }), 28, 29, "One cent?", true, 72) },
  { id: "keep", ...talk(street, lenny({ expr: "smug", handF: HIP, keys: [{ at: "w33", handF: [0.85, 0.85], prop: "prop_squeezer", expr: "wink" }] }), 30, 33, "Just keep buying\nsqueezers.") },
  // ---- Anthropic
  { id: "pair", ...place("plain_blue"), camera: { ...cam(0, 1.15, 4.4), moves: push() }, cast: [who("nadella", -0.65, 1, { expr: "smug" }), who("huang", 0.65, -1, { expr: "grin_teeth" })] },
  {
    id: "fifteen", ...place("plain_yellow"), camera: { ...FLAT_CAM, moves: push() },
    cast: [who("nadella", -1.75, 1, { expr: "smug", keys: [{ at: "w41", handF: OFFER }] }), who("huang", -0.95, 1, { expr: "grin_teeth", keys: [{ at: "w41", handF: OFFER }] }), who("amodei", 1.35, -1, { expr: "curious", keys: [{ at: "w47", expr: "happy_closed", handF: OFFER }] })],
    objects: [move("prop_cash_pile", 1.0, [-0.35, 0, 0.1], [0.5, 0, 0.1], "w42", "w47")],
  },
  {
    id: "thirty", ...place("plain_yellow"), camera: { ...FLAT_CAM },
    cast: [who("nadella", -1.35, 1, { expr: "neutral", keys: [{ at: "w57", expr: "yell_happy" }] }), who("amodei", 1.35, -1, { expr: "happy_closed" })],
    ui: [{ kind: "circle_arrows", at: "+0", x: 0.5, y: 0.5, w: 0.34, h: 0.54, labels: ["INVESTS", "$30 BILLION"], colors: ["#3cb55a", "#4f7fe0"], frames: 24 }],
  },
  { id: "running", ...place("datacenter"), camera: { ...cam(0, 1.15, 4.2), moves: push(0.002) }, cast: [who("huang", -0.1, 1, { expr: "smug", handF: [0.85, 0.95], prop: "prop_chip" })] },
  // ---- Rita
  { id: "rita", ...rental, camera: { ...cam(1.2, 1.15, 3.2), moves: push() }, cast: [who("rita", 0.75, 1, { expr: "neutral", handF: HIP, keys: [{ at: "w72", expr: "grin_teeth", handF: UP }] })] },
  {
    id: "rents", ...rental, camera: { ...FLAT_CAM, moves: [{ type: "GLIDE", at: "w80", dur: 40, to: cam(0.45, 1.12, 4.5) }] },
    cast: [
      lenny({ expr: "yell_happy", handF: OFFER, prop: "prop_squeezer", keys: [{ at: "w78", prop: "prop_bill", expr: "grin_teeth" }] }),
      who("rita", 0.6, -1, { expr: "happy_closed", handF: OFFER, prop: "prop_bill", keys: [{ at: "w78", prop: "prop_squeezer" }, { at: "w81", facing: 1 }] }),
      who("neighbour_d", 3.4, -1, { action: "walk", expr: "neutral", handF: null, handB: null, to: [1.35, 0, 0.2], until: "w85", keys: [{ at: "w85", action: "idle", handF: OFFER, handB: [-0.36, 0.12], expr: "happy_closed" }] }),
    ],
  },
  { id: "what_if", ...talk(rental, who("rita", 0.7, -1, { expr: "skeptical", handF: [0.55, 0.45] }), 87, 91, "What if nobody\nrents them?") },
  { id: "then_i", ...talk(rental, lenny({ expr: "smug", handF: HIP }), 92, 94, "Then I will.", false, 72) },
  { id: "your_own", ...talk(rental, who("rita", 0.7, -1, { expr: "small_surprise", handF: [0.6, 0.8], prop: "prop_squeezer" }), 95, 99, "You'd rent your\nown squeezers?") },
  { id: "believe", ...talk(rental, lenny({ expr: "happy_closed", handF: UP }), 100, 104, "I believe in the product.") },
  // ---- CoreWeave
  { id: "coreweave", ...place("datacenter"), camera: { ...cam(0.1, 1.15, 3.8), moves: push() }, cast: [who("coreweave", -0.1, 1, { expr: "smug", keys: [{ at: "w112", expr: "yell_happy", handF: UP }] })] },
  { id: "full", ...place("datacenter"), camera: { ...FLAT_CAM, moves: push(0.0016) }, cast: [who("coreweave", 0, 1, { expr: "grin_teeth", handF: [1.0, 0.7] })], objects: TAGS.map(([x, y], i) => pop("prop_for_rent", x, y, 0.72, `w${114 + i}`)) },
  { id: "owns", ...place("datacenter"), camera: { ...cam(0, 1.15, 4.6), moves: push() }, cast: [who("coreweave", -0.75, 1, { expr: "grin_teeth", handF: OFFER }), who("huang", 0.75, -1, { expr: "smug", handF: OFFER, prop: "prop_stake" })] },
  {
    id: "unsold", ...place("datacenter"), camera: { ...FLAT_CAM, moves: push() },
    cast: [who("coreweave", -0.6, 1, { expr: "tired", keys: [{ at: "w129", expr: "small_surprise" }, { at: "w135", expr: "happy_closed", handF: UP }] }), who("huang", 0.7, -1, { expr: "smug", keys: [{ at: "w128", handF: OFFER, prop: "prop_cash" }] })],
    objects: TAGS.map(([x, y]) => thing("prop_for_rent", x, y, 0.72)),
  },
  { id: "order", ...paper([pop("prop_receipt", 0, 0.22, 1.4, "+2")], 4.4) },
  {
    id: "all_three", ...place("plain_yellow"), camera: { ...FLAT_CAM, moves: push() },
    cast: [who("huang", 0, 0, { expr: "smug", keys: [{ at: "w156", expr: "grin_teeth" }] })],
    objects: [pop("prop_chip", -1.35, 0.95, 0.75, "w151"), pop("prop_stake", 1.3, 1.0, 1.0, "w153"), pop("prop_cash", 1.3, 0.25, 0.9, "w156")],
  },
];
