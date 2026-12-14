// Long version, chapter 2, one entry per shot of script.json. Anchors: "w13" = onset of narration word 13 (episode/types.ts).
import type { ObjectDef, ShotDef } from "../../engine/v3/episode/types";
import { FLAT_CAM } from "../../engine/v3/world/FlatStage";
import { cam, HIP, lenny, mia, onScreen, place, pop, push, slide, street, thing, UP, who } from "../../flat2d/kit";

const CLOSE_L = cam(-0.75, 1.15, 2.9), BUYER = cam(-0.65, 1.2, 2.7), DEALER = cam(0.6, 1.2, 2.7), TALK = cam(0, 1.15, 3.9), PAINT = cam(1.35, 1.15, 3.3);
/** a prop that travels between two anchors */
const move = (id: string, length: number, at: [number, number, number], to: [number, number, number], from: string, until: string) =>
  ({ type: "prop", id, at, to, length, from, until, hideBefore: true }) as ObjectDef;

export const SHOTS: ShotDef[] = [
  { id: "cheating", ...street, camera: { ...CLOSE_L, moves: push(0.002) }, cast: [lenny({ expr: "curious", handF: [0.5, 0.6], prop: "prop_bill", keys: [{ at: "w4", expr: "grin_teeth" }] })] },
  {
    id: "watched", ...street, camera: { ...cam(0.45, 1.15, 4.1), moves: push() },
    cast: [who("neighbour_a", -0.55, -1, { expr: "curious" }), who("neighbour_b", 0.2, -1, { expr: "skeptical" }), who("neighbour_e", 0.9, -1, { expr: "neutral" }), who("neighbour_c", 1.6, -1, { expr: "curious", keys: [{ at: "w9", expr: "small_surprise" }] })],
  },
  // ---- 1919
  { id: "long_time", ...place("carlot"), camera: { ...FLAT_CAM, moves: slide(0.35) }, cast: [who("dealer", 0.35, -1, { expr: "grin_teeth", handF: HIP, keys: [{ at: "w19", handF: UP }] })] },
  { id: "gm", ...place("plain_yellow"), camera: { ...cam(0, 1.1, 4), moves: push(0.0018) }, objects: [pop("prop_calendar_1919", 0, 0.45, 1.5, "+2")] },
  {
    id: "no_loan", ...place("carlot"), camera: { ...cam(0.35, 1.1, 4.4), moves: slide(0.3) },
    cast: [who("buyer", -0.45, 1, { expr: "happy_closed", handF: [0.6, 0.7], keys: [{ at: "w40", expr: "tired", handF: HIP }] }), who("dealer", 0.55, 1, { expr: "neutral", keys: [{ at: "w40", facing: -1, expr: "curious" }] })],
  },
  {
    id: "cant", ...place("carlot"), camera: { ...BUYER, moves: push(0.002) },
    cast: [who("buyer", -0.75, 1, { expr: "tired", speaks: [[48, 51]], handF: [0.5, 0.5] })],
    ui: [{ kind: "speech", at: "w48", text: "I can't afford it.", x: 0.76, y: 0.2, mouth: onScreen(BUYER, -0.5, 1.13) }],
  },
  {
    id: "today", ...place("carlot"), camera: { ...DEALER, moves: push(0.002) },
    cast: [who("dealer", 0.75, -1, { expr: "smug", speaks: [[52, 56]], handF: [0.75, 0.8], prop: "prop_key" })],
    ui: [{ kind: "speech", at: "w52", text: "You can't afford it today.", x: 0.25, y: 0.32, mouth: onScreen(DEALER, 0.48, 1.15) }],
  },
  {
    id: "worked", ...place("carlot"), camera: { ...FLAT_CAM },
    cast: [who("dealer", 1.0, -1, { expr: "happy_closed", handF: UP })],
    objects: [{ ...move("prop_car_old", 2.3, [0.3, 0, 0.25], [-3.6, 0, 0.25], "+0", "end"), hideBefore: false } as ObjectDef],
  },
  {
    id: "wages", ...place("carlot"), camera: { ...TALK, moves: push() },
    cast: [
      who("buyer", -0.85, 1, { expr: "happy_closed", handF: "offer", prop: "prop_coins", keys: [{ at: "w70", expr: "grin_teeth", prop: null }] }),
      who("dealer", 0.85, -1, { expr: "neutral", keys: [{ at: "w70", expr: "happy_closed", handF: "offer" }] }),
    ],
    objects: [move("prop_coins", 0.42, [-0.35, 0.72, 0.15], [0.35, 0.72, 0.15], "w70", "w73")],
  },
  // ---- the rule: new money must come from somewhere else
  {
    id: "seller_first", ...place("plain_yellow"), camera: { ...FLAT_CAM, moves: push() },
    cast: [who("dealer", -1.2, 1, { expr: "grin_teeth", handF: "offer" }), who("buyer", 0.5, -1, { expr: "small_surprise", keys: [{ at: "w81", expr: "happy_closed", handF: "offer" }] })],
    objects: [move("prop_bill", 0.6, [-0.65, 0.85, 0.15], [0.0, 0.85, 0.15], "w79", "w81")],
  },
  {
    id: "new_money", ...place("plain_yellow"), camera: { ...cam(0.5, 1.15, 4.9), moves: push() },
    cast: [who("dealer", -1.2, 1, { expr: "neutral", keys: [{ at: "w85", expr: "small_surprise" }] }), who("buyer", 0.5, 1, { expr: "curious", handF: "offer", keys: [{ at: "w87", expr: "yell_happy" }] })],
    objects: [move("prop_coins", 0.65, [3.2, 0.75, 0.15], [1.15, 0.75, 0.15], "w83", "w87")],
  },
  // ---- back on the street
  { id: "same_bet", ...street, camera: { ...FLAT_CAM, moves: slide(0.2) }, cast: [lenny({ expr: "smug", handF: HIP }), mia({ expr: "neutral", handF: [0.5, 0.5], prop: "prop_squeezer" })] },
  {
    id: "wins", ...street, camera: { ...cam(0.55, 1.15, 4.2), moves: push() },
    cast: [
      lenny({ at: [-0.6, 0, 0], expr: "grin_teeth", handF: HIP, keys: [{ at: "w100", expr: "yell_happy", handF: UP }] }),
      who("neighbour_b", 0.25, -1, { expr: "happy_closed", handF: [0.5, 0.85], prop: "prop_glass_full" }),
      mia({ at: [1.15, 0, 0], expr: "happy_closed", handF: "offer", prop: "prop_pitcher", keys: [{ at: "w100", expr: "yell_happy" }] }),
    ],
  },
  {
    id: "how_many", ...street, camera: { ...TALK, moves: push() },
    cast: [lenny({ at: [-0.95, 0, 0], view: "side", expr: "neutral", speaks: [[102, 108]], handF: HIP }), mia({ at: [0.95, 0, 0], view: "side", expr: "neutral", handF: [0.6, 0.9], prop: "prop_brush", keys: [{ at: "w107", expr: "small_surprise" }] })],
    ui: [{ kind: "speech", at: "w102", text: "So, how many glasses\nhave you sold?", x: 0.55, y: 0.19, mouth: [0.3, 0.5] }],
  },
  {
    id: "painting", ...street, camera: { ...PAINT, moves: push() },
    cast: [mia({ at: [0.75, 0, 0], facing: 1, expr: "curious", speaks: [[109, 113]], handF: [0.75, 1.05], prop: "prop_brush", keys: [{ at: "w113", expr: "grin_teeth" }] })],
    objects: [thing("prop_sign_half", 2.0, 0.99, 1.24, -0.25)],
    ui: [{ kind: "speech", at: "w109", bubble: true, text: "I'm still painting the sign.", x: 0.6, y: 0.12, mouth: onScreen(PAINT, 0.95, 1.1) }],
  },
  {
    id: "lennys", ...street, camera: { ...FLAT_CAM, moves: [{ type: "GLIDE", at: "w118", dur: 40, to: cam(-0.7, 1.12, 4.1) }] },
    cast: [lenny({ expr: "neutral", handF: [0.6, 0.75], prop: "prop_bill", keys: [{ at: "w122", expr: "smug" }] }), mia({ expr: "tired", handF: [0.6, 0.6], prop: "prop_jar" })],
    objects: [thing("prop_sign_half", 2.0, 0.99, 1.24, -0.25)],
  },
];
