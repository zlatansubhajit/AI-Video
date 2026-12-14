// Long version, chapter 8, one entry per shot of script.json. Anchors: "w13" = onset of narration word 13 (episode/types.ts).
import type { ShotDef } from "../../engine/v3/episode/types";
import { FLAT_CAM } from "../../engine/v3/world/FlatStage";
import { cam, HIP, lenny, mia, OFFER, paper, place, pop, push, rain, slide, talk, thing, UP, who } from "../../flat2d/kit";

const wet = place("rain_street"), BOXES = [1.75, 1.1, 0.45];
/** three labels in a column beside the speaker */
const labels = (ids: string[], at: string[]) => ids.map((id, i) => pop(id, 0.75, BOXES[i], 1.9, at[i]));

export const SHOTS: ShotDef[] = [
  { id: "rain", ...wet, camera: { ...FLAT_CAM, moves: push() }, cast: [lenny({ expr: "small_surprise" }), mia({ expr: "curious", handF: HIP })], objects: [rain()] },
  { id: "story", ...wet, camera: { ...cam(-0.5, 1.15, 3.4), moves: push() }, cast: [lenny({ expr: "neutral", handF: [0.6, 1.1], prop: "prop_umbrella" })], objects: [rain(-0.5)] },
  { id: "nobody", ...wet, camera: { ...cam(1.1, 1.15, 3.8), moves: push() }, cast: [mia({ at: [0.75, 0, 0], expr: "tired", handF: [0.6, 0.6], prop: "prop_glass_full", keys: [{ at: "w20", prop: "prop_jar", expr: "sad_cry" }] })], objects: [rain(1.1)] },
  {
    id: "crosses", ...wet, camera: { ...FLAT_CAM, moves: push() },
    cast: [lenny({ expr: "neutral", keys: [{ at: "w30", expr: "scared" }] }), who("landlord", 2.4, -1, { action: "walk", expr: "skeptical", handF: [0.6, 1.1], handB: null, prop: "prop_umbrella", to: [0.0, 0, 0], until: "w31", keys: [{ at: "w31", action: "idle", handB: [-0.36, 0.12] }] })],
    objects: [rain()],
  },
  { id: "the_bill", ...talk(wet, who("landlord", 0.5, -1, { expr: "skeptical", handF: [0.6, 0.6], prop: "prop_lease_signed" }), 34, 40, "You said to send\nyou the bill."), objects: [rain(0.15)] },
  { id: "stops", ...wet, camera: { ...cam(0.5, 1.15, 4.2), moves: push() }, cast: [mia({ at: [0.9, 0, 0], expr: "tired", handF: HIP }), lenny({ at: [-0.3, 0, 0], expr: "scared", handF: OFFER, prop: "prop_squeezer" })], objects: [rain(0.5)] },
  { id: "ritas", ...place("rain_rental"), camera: { ...cam(0.9, 1.15, 4.2), moves: push() }, cast: [who("rita", 0.7, -1, { expr: "tired", keys: [{ at: "w50", expr: "skeptical", handF: OFFER }] }), lenny({ at: [-0.45, 0, 0], expr: "scared", handF: HIP })], objects: [rain(0.9)] },
  { id: "slice", ...paper([thing("prop_slice", 0, 0.45, 1.9), pop("prop_worth_0", 0.35, 0.5, 1.5, "w61", 0.2)]) },
  {
    id: "neighbours", ...wet, camera: { ...FLAT_CAM, moves: push(0.0016) },
    cast: [lenny({ at: [-1.2, 0, 0], expr: "scared", handF: HIP }), ...["neighbour_a", "neighbour_b", "neighbour_d", "neighbour_c"].map((id, i) => who(id, -0.2 + i * 0.62, -1, { expr: "angry_yell", handF: i % 2 ? UP : OFFER }))],
    objects: [rain()],
  },
  // ---- one bill, three meanings
  { id: "way_up", ...place("plain_yellow"), camera: { ...FLAT_CAM, moves: push() }, cast: [lenny({ at: [-1.1, 0, 0], expr: "grin_teeth", handF: [0.75, 0.85], prop: "prop_bill", keys: [{ at: "w91", expr: "yell_happy" }] })], objects: labels(["prop_label_investment", "prop_label_sale", "prop_label_boom"], ["w86", "w88", "w91"]) },
  { id: "way_down", ...place("plain_red"), camera: { ...FLAT_CAM, moves: push() }, cast: [lenny({ at: [-1.1, 0, 0], expr: "scared", handF: [0.5, 0.5], keys: [{ at: "w104", expr: "shock" }] })], objects: labels(["prop_label_customer", "prop_label_investment_red", "prop_label_promise"], ["w99", "w101", "w104"]) },
  { id: "at_once", ...wet, camera: { ...cam(-0.7, 1.2, 2.8), moves: push(0.002) }, cast: [lenny({ expr: "sad_cry", handF: HIP })], objects: [rain(-0.7)] },
  // ---- you
  { id: "you", ...wet, camera: { ...cam(0, 1.15, 4.4), moves: push(0.002) }, cast: ["neighbour_e", "neighbour_a", "neighbour_b"].map((id, i) => who(id, -0.85 + i * 0.85, 0, { expr: i === 1 ? "curious" : "neutral" })), objects: [rain()] },
  { id: "index", ...paper([thing("prop_pie_index", -0.65, 0.2, 1.8), pop("prop_tag_nvidia", 0.75, 1.35, 1.2, "w118")]) },
  { id: "savings", ...place("plain_blue"), camera: { ...cam(0, 1.2, 3.8), moves: push() }, cast: [who("neighbour_e", -0.1, 1, { expr: "curious", handF: [0.65, 0.65], prop: "prop_jar" })] },
  { id: "five_cents", ...paper([thing("prop_pie", -0.6, 0.2, 1.7), pop("prop_coins", 1.0, 0.65, 1.1, "w136")]) },
];
