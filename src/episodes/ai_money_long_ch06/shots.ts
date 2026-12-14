// Long version, chapter 6, one entry per shot of script.json. Anchors: "w13" = onset of narration word 13 (episode/types.ts).
import type { ShotDef } from "../../engine/v3/episode/types";
import { FLAT_CAM } from "../../engine/v3/world/FlatStage";
import { cam, HIP, lenny, mia, OFFER, paper, place, pop, push, slide, street, talk, thing, UP, who } from "../../flat2d/kit";

const QUEUE = ["neighbour_d", "neighbour_e", "neighbour_a", "neighbour_b", "neighbour_c"], FREE = thing("prop_free", 1.95, 1.6, 0.75);
const queue = (x: number, prop?: string) => QUEUE.map((id, i) => who(id, x - 0.62 * i, 1, { expr: i % 2 ? "happy_closed" : "grin_teeth", ...(prop && { handF: [0.5, 0.85], prop }) }));

export const SHOTS: ShotDef[] = [
  { id: "different", ...place("office"), camera: { ...cam(0.1, 1.2, 3.8), moves: push() }, cast: [who("huang", 0, 1, { expr: "calm_closed", keys: [{ at: "w5", expr: "smug" }] })] },
  { id: "argument", ...place("plain_blue"), camera: { ...cam(0, 1.2, 3.8), moves: push() }, cast: [who("huang", -0.1, 1, { expr: "smug", handF: UP })] },
  // ---- first: who is buying
  {
    id: "who", ...place("chip_street"), camera: { ...FLAT_CAM, moves: push() },
    cast: [who("huang", -1.0, 1, { expr: "grin_teeth", handF: OFFER }), who("nadella", 0.1, -1, { expr: "smug", handF: OFFER, prop: "prop_cash" }), who("neighbour_a", 0.85, -1, { expr: "neutral" }), who("neighbour_c", 1.5, -1, { expr: "neutral" })],
  },
  { id: "half", ...paper([pop("prop_pie_half", 0, 0.15, 1.9, "+3")]) },
  { id: "giants", ...place("datacenter"), camera: { ...cam(0, 1.2, 3.6), moves: push(0.0025) }, cast: [who("nadella", 0, 1, { expr: "smug", handF: [0.7, 0.7], prop: "prop_cash" })] },
  {
    id: "long_before", ...place("plain_yellow"), camera: { ...FLAT_CAM, moves: push() },
    objects: [pop("prop_laptop", -1.35, 0.75, 1.15, "w35"), pop("prop_cart", 0, 0.75, 1.05, "w36"), pop("prop_ad", 1.35, 0.75, 1.1, "w38")],
  },
  // ---- second: small investments
  {
    id: "small", ...place("plain_yellow"), camera: { ...FLAT_CAM, moves: slide(0.15) },
    cast: [who("huang", -0.55, -1, { expr: "neutral", handF: OFFER, keys: [{ at: "w51", facing: 1, expr: "grin_teeth", handF: OFFER }] })],
    objects: [pop("prop_cash", -1.7, 0, 0.6, "w46"), pop("prop_cash_pile", 1.3, 0, 2, "w52")],
  },
  { id: "chief", ...place("office"), camera: { ...cam(0.1, 1.2, 3.4), moves: push() }, cast: [who("huang", -0.1, 1, { expr: "grin_teeth", handF: UP })] },
  { id: "quote", ...place("table"), ui: [{ kind: "card", at: "+0", text: "\"We put in one,\nand a hundred\ncomes back in.\"", pace: 5 }] },
  // ---- third: the chips are used
  { id: "third", ...place("datacenter"), camera: { ...FLAT_CAM, moves: push(0.002) }, cast: [who("huang", -0.65, 1, { expr: "smug", handF: [0.95, 0.7] }), who("altman", 0.65, -1, { expr: "happy_closed", handF: UP })] },
  { id: "users", ...street, camera: { ...FLAT_CAM, moves: push() }, cast: [...queue(1.0, "prop_phone")], objects: [pop("prop_chat", 1.6, 1.45, 0.8, "w86")] },
  { id: "next", ...talk(street, mia({ expr: "yell_happy", handF: UP }), 89, 90, "Next, please!", true, 64) },
  { id: "lemonade", ...street, camera: { ...cam(0.9, 1.15, 3.8), moves: push() }, cast: [who("neighbour_d", 0.2, 1, { expr: "happy_closed", handF: [0.5, 0.85], prop: "prop_sample" }), mia({ at: [1.15, 0, 0], expr: "happy_closed", handF: OFFER, prop: "prop_pitcher" })] },
  { id: "love", ...street, camera: { ...cam(-0.3, 1.15, 4), moves: push() }, cast: QUEUE.slice(0, 3).map((id, i) => who(id, 0.5 - 0.8 * i, 1, { expr: "yell_happy", handF: UP, prop: "prop_sample" })) },
  { id: "queue", ...street, camera: { ...FLAT_CAM, moves: slide(-0.3) }, cast: [mia({ at: [1.2, 0, 0], expr: "yell_happy", handF: OFFER, prop: "prop_sample" }), ...queue(0.45)] },
  { id: "look", ...talk(street, lenny({ expr: "yell_happy", handF: UP }), 108, 112, "Look at all\nthose customers!") },
  {
    id: "samples", ...street, camera: { ...cam(1.1, 1.2, 3.9), moves: push() },
    cast: [mia({ at: [1.0, 0, 0], expr: "grin_teeth", speaks: [[113, 122]], handF: [0.6, 0.75], prop: "prop_sample", keys: [{ at: "w121", expr: "wink" }] })],
    objects: [{ ...FREE, from: "w121" } as typeof FREE],
    ui: [{ kind: "speech", at: "w113", text: "Oh, most of them are here\nfor the free samples.", x: 0.27, y: 0.2, mouth: [0.42, 0.46] }],
  },
];
