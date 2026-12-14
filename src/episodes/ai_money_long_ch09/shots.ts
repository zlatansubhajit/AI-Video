// Long version, chapter 9, one entry per shot of script.json. Anchors: "w13" = onset of narration word 13 (episode/types.ts).
import type { ShotDef } from "../../engine/v3/episode/types";
import { FLAT_CAM } from "../../engine/v3/world/FlatStage";
import { cam, HIP, lenny, mia, move, OFFER, paper, place, pop, push, slide, street, talk, thing, UP, who } from "../../flat2d/kit";

const dusk = place("sunset_street");

export const SHOTS: ShotDef[] = [
  { id: "genius", ...place("plain_yellow"), camera: { ...FLAT_CAM, moves: push() }, cast: [who("neighbour_a", -1.1, 1, { expr: "yell_happy", handF: UP }), who("neighbour_b", 1.1, -1, { expr: "skeptical" })], objects: [pop("prop_bulb", -0.35, 1.45, 0.5, "w3"), pop("prop_bubble", 0.35, 0.85, 0.62, "w6")] },
  { id: "question", ...place("plain_yellow"), camera: { ...cam(0, 1.15, 4.2), moves: push(0.002) }, objects: [pop("prop_question", 0, 0.35, 1.2, "w9")] },
  {
    id: "outside", ...place("plain_blue"), camera: FLAT_CAM,
    cast: [lenny({ at: [-1.35, 0, 0], expr: "curious", handF: HIP }), mia({ at: [0.75, 0, 0], expr: "neutral", handF: HIP, keys: [{ at: "w19", facing: 1, expr: "curious" }] })],
    objects: [move("prop_dollar", 0.6, [3.0, 0.85, 0.15], [1.75, 0.85, 0.15], "w18", "w22")],
    ui: [{ kind: "circle_arrows", at: "w14", x: 0.43, y: 0.5, w: 0.26, h: 0.5, labels: ["$100", "$100"], frames: 10 }],
  },
  // ---- three places to check
  { id: "three", ...paper([thing("prop_checklist", 0, 0.15, 2.1)], 4.4) },
  { id: "earned", ...place("plain_yellow"), camera: { ...FLAT_CAM, moves: push() }, cast: [who("neighbour_d", -1.0, 1, { expr: "happy_closed", handF: [0.6, 0.65], prop: "prop_dollar" }), lenny({ at: [0.45, 0, 0], expr: "neutral", handF: HIP, keys: [{ at: "w38", expr: "smug", handF: OFFER }] }), who("neighbour_c", 1.6, -1, { expr: "neutral", keys: [{ at: "w41", expr: "happy_closed", handF: OFFER, prop: "prop_bill" }] })] },
  { id: "growing", ...street, camera: { ...FLAT_CAM, moves: push() }, cast: [mia({ at: [-0.4, 0, 0], facing: 1, expr: "effort", handF: OFFER, prop: "prop_pitcher" })], objects: [thing("prop_tower_750", 1.0, 0, 0.5)] },
  { id: "whose_name", ...place("table"), camera: { ...cam(0, 1.15, 4.2), moves: [{ type: "GLIDE", at: "w53", dur: 34, to: cam(0.15, 0.75, 2) }] }, objects: [thing("prop_lease_signed", 0, 0.1, 1.6)] },
  { id: "easier", ...place("table"), camera: { ...cam(0, 1.2, 3), moves: [{ type: "GLIDE", at: "+4", dur: 50, to: cam(0, 1.15, 4.8) }] }, objects: [thing("prop_small_print", 0, 0.3, 2.5)] },
  {
    id: "washington", ...place("capitol"), camera: { ...FLAT_CAM, moves: push() },
    cast: [who("neighbour_c", -0.85, 1, { expr: "neutral", handF: OFFER, prop: "prop_bill_senate", keys: [{ at: "w72", expr: "smug" }] }), who("neighbour_d", 0.85, -1, { expr: "neutral", keys: [{ at: "w72", expr: "happy_closed", handF: OFFER }] })],
  },
  { id: "proposal", ...paper([thing("prop_bill_senate", 0, 0.15, 1.5)], 4.7) },
  // ---- the dollar from outside
  { id: "stopped", ...dusk, camera: { ...FLAT_CAM, moves: push() }, cast: [lenny({ expr: "tired", keys: [{ at: "w95", expr: "small_surprise" }] }), mia({ expr: "tired", handF: HIP, keys: [{ at: "w95", expr: "happy_closed" }] })] },
  { id: "corner", ...dusk, camera: { ...FLAT_CAM, moves: slide(0.2) }, cast: [mia({ at: [0.95, 0, 0], expr: "curious", handF: HIP }), who("stranger", -2.9, 1, { action: "walk", expr: "neutral", handF: null, handB: null, to: [-0.2, 0, 0.1], until: "end" })] },
  { id: "one_please", ...talk(dusk, who("stranger", -0.3, 1, { expr: "happy_closed", handF: HIP }), 104, 106, "One lemonade, please.") },
  { id: "one_dollar", ...talk(dusk, mia({ expr: "happy_closed", handF: OFFER, prop: "prop_glass_full" }), 107, 109, "That's one dollar.", true) },
  { id: "thats_it", ...talk(dusk, lenny({ expr: "skeptical", handF: [0.6, 0.6], keys: [{ at: "w112", expr: "shock" }] }), 110, 113, "One dollar?\nThat's it?") },
  { id: "look", ...dusk, camera: { ...cam(0.15, 1.12, 3), moves: push(0.0025) }, cast: [who("stranger", -0.6, 1, { expr: "happy_closed", handF: OFFER, prop: "prop_dollar" })] },
  { id: "not_lenny", ...dusk, camera: { ...cam(-0.55, 1.15, 2.9), moves: push() }, cast: [lenny({ expr: "curious", handF: [0.4, 0.95] })] },
  { id: "not_rita", ...dusk, camera: { ...cam(0.3, 1.15, 2.9), moves: push() }, cast: [who("rita", 0.6, -1, { expr: "calm_closed", handF: HIP })] },
  { id: "smallest", ...paper([pop("prop_dollar", 0, 0.65, 1.9, "+2")], 4.4) },
  {
    id: "waiting", ...dusk, camera: { ...cam(0, 1.15, 4.6), moves: push() },
    cast: [lenny({ at: [-1.1, 0, 0], expr: "grin_teeth" }), who("stranger", -0.2, 1, { expr: "happy_closed", handF: [0.5, 0.85], prop: "prop_glass_full" }), mia({ at: [0.85, 0, 0], expr: "yell_happy", handF: UP, prop: "prop_dollar" })],
  },
  // ---- the last line
  { id: "works", ...dusk, camera: FLAT_CAM, cast: [lenny({ at: [-1.35, 0, 0], expr: "neutral", handF: HIP, keys: [{ at: "w151", expr: "happy_closed" }] }), mia({ at: [1.35, 0, 0], expr: "neutral", handF: HIP, keys: [{ at: "w151", expr: "happy_closed" }] })], ui: [{ kind: "circle_arrows", at: "+2", x: 0.5, y: 0.5, w: 0.34, h: 0.54, labels: ["$100", "$100"], frames: 16 }] },
  {
    id: "someday", ...dusk, camera: { ...cam(0.2, 1.15, 4), moves: [{ type: "GLIDE", at: "w157", dur: 90, to: FLAT_CAM }] },
    cast: [lenny({ expr: "happy_closed", handF: HIP }), who("stranger", 0.1, 1, { expr: "neutral", handF: OFFER, prop: "prop_dollar", keys: [{ at: "w159", prop: "prop_glass_full", handF: [0.5, 0.9], expr: "happy_closed" }] }), mia({ at: [1.05, 0, 0], expr: "happy_closed", handF: OFFER, prop: "prop_glass_full", keys: [{ at: "w159", prop: "prop_dollar", handF: UP, expr: "yell_happy" }] })],
  },
];
