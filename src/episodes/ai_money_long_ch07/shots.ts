// Long version, chapter 7, one entry per shot of script.json. Anchors: "w13" = onset of narration word 13 (episode/types.ts).
import type { ShotDef } from "../../engine/v3/episode/types";
import { FLAT_CAM } from "../../engine/v3/world/FlatStage";
import { cam, HIP, lenny, mia, move, OFFER, paper, place, pop, push, street, talk, thing, UP, who } from "../../flat2d/kit";

const SMALL = thing("prop_tower_50", 0.1, 0, 0.5), TALL = thing("prop_tower_750", 1.0, 0, 0.5);

export const SHOTS: ShotDef[] = [
  { id: "one_in_twelve", ...paper([pop("prop_twelve", 0, 0.4, 2.9, "+2")], 4.8) },
  { id: "a_lot", ...street, camera: { ...cam(0.9, 1.15, 3.8), moves: push() }, cast: [who("neighbour_d", 0.2, 1, { expr: "happy_closed", handF: OFFER, prop: "prop_dollar" }), mia({ at: [1.15, 0, 0], expr: "yell_happy", handF: OFFER, prop: "prop_pitcher" })] },
  { id: "november", ...place("plain_blue"), camera: { ...FLAT_CAM, moves: push() }, cast: [who("altman", -0.5, 1, { expr: "curious", keys: [{ at: "w19", expr: "happy_closed", handF: OFFER }] })], objects: [move("prop_cash", 0.8, [3.2, 0.7, 0.15], [0.3, 0.7, 0.15], "w17", "w21")] },
  { id: "pace", ...place("plain_blue"), camera: { ...FLAT_CAM, moves: push() }, cast: [who("altman", -0.8, 1, { expr: "grin_teeth", handF: UP })], objects: [pop("prop_cash_pile", 0.8, 0, 2.1, "+2")] },
  // both figures as reported by the press (STORY_LONG.md, Facts)
  { id: "signed", ...place("table"), ui: [{ kind: "bar_chart", at: "+0", title: "OpenAI, as reported", bars: [{ label: "yearly sales", value: 50, text: "$50B", color: "#76c043" }, { label: "orders to 2030", value: 750, text: "$750B", color: "#e2564a", from: "w40" }] }] },
  // ---- on the street
  { id: "street", ...street, camera: { ...cam(1.2, 1.2, 3.2), moves: [{ type: "GLIDE", at: "+4", dur: 34, to: FLAT_CAM }] }, cast: [mia({ at: [-0.9, 0, 0], facing: 1, expr: "neutral", handF: HIP })] },
  { id: "fifty", ...street, camera: { ...cam(-0.3, 1.0, 4.7), moves: push() }, cast: [mia({ at: [-0.9, 0, 0], facing: 1, expr: "happy_closed", handF: OFFER })], objects: [{ ...SMALL, from: "w57" } as typeof SMALL] },
  { id: "tower", ...street, camera: { ...cam(0, 1.0, 4.7), moves: [{ type: "GLIDE", at: "w66", dur: 50, to: cam(0.1, 1.5, 6.2) }] }, cast: [mia({ at: [-0.9, 0, 0], facing: 1, expr: "neutral", handF: HIP, keys: [{ at: "w66", expr: "shock" }] })], objects: [SMALL, { ...TALL, from: "w66" } as typeof TALL] },
  { id: "how_long", ...talk(street, who("neighbour_b", -0.6, 1, { expr: "curious", handF: [0.5, 0.5] }), 73, 80, "How long will that\ntake to pay off?") },
  { id: "fifteen", ...talk(street, mia({ expr: "neutral", handF: [0.6, 0.6], prop: "prop_jar", keys: [{ at: "w84", expr: "scared" }] }), 81, 85, "At this speed?\nFifteen years.", true) },
  { id: "how_long_got", ...talk(street, who("neighbour_b", -0.6, 1, { expr: "skeptical", handF: HIP }), 86, 91, "And how long\nhave you got?") },
  { id: "four", ...talk(street, mia({ expr: "tired", handF: [0.5, 0.4] }), 92, 92, "Four.", true, 84) },
  // ---- growing, or not
  { id: "grow", ...street, camera: { ...FLAT_CAM, moves: push() }, cast: [mia({ at: [-1.6, 0, 0.2], facing: 1, action: "walk", expr: "effort", handF: [0.6, 0.5], handB: null, prop: "prop_pitcher", to: [0.6, 0, 0.2], until: "end" })], objects: [TALL] },
  { id: "says", ...place("plain_blue"), camera: { ...cam(0, 1.2, 3.8), moves: push() }, cast: [who("altman", -0.1, 1, { expr: "happy_closed", handF: UP })] },
  { id: "journal", ...place("table"), camera: { ...cam(0, 1.15, 4.8), moves: [{ type: "GLIDE", at: "w115", dur: 44, to: cam(-0.15, 0.95, 2.7) }] }, objects: [thing("prop_paper", 0, 0.1, 2.5)] },
  { id: "pause", ...place("plain_yellow"), camera: { ...FLAT_CAM, moves: push() }, cast: [who("neighbour_a", -1.0, 1, { expr: "calm_closed", handF: UP }), who("neighbour_c", 1.0, -1, { expr: "neutral", keys: [{ at: "w128", expr: "skeptical", handF: UP }] })] },
  { id: "nobody_knows", ...place("office"), camera: { ...cam(0.1, 1.2, 4), moves: push() }, cast: [who("altman", 0, 1, { expr: "calm_closed", keys: [{ at: "w136", expr: "neutral" }] })] },
  { id: "backwards", ...place("plain_red"), camera: FLAT_CAM, cast: [lenny({ at: [-1.35, 0, 0], expr: "curious", handF: HIP, keys: [{ at: "w145", expr: "scared" }] }), mia({ at: [1.35, 0, 0], expr: "tired", handF: HIP })], ui: [{ kind: "circle_arrows", at: "w142", x: 0.5, y: 0.5, w: 0.34, h: 0.54, labels: ["$100", "$100"], colors: ["#e2564a", "#e2564a"], frames: 16 }] },
];
