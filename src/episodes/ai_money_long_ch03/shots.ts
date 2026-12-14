// Long version, chapter 3, one entry per shot of script.json. Anchors: "w13" = onset of narration word 13 (episode/types.ts).
import type { ShotDef } from "../../engine/v3/episode/types";
import { FLAT_CAM } from "../../engine/v3/world/FlatStage";
import { cam, HIP, lenny, mia, move, OFFER, paper, place, pop, push, slide, street, talk, thing, turns, UP, who } from "../../flat2d/kit";

const shop = place("shopfront"), rentBoard = thing("prop_board_rent", 0, 1.56, 2.6, -0.1);

export const SHOTS: ShotDef[] = [
  { id: "swap_a", ...street, camera: FLAT_CAM, cast: [lenny({ expr: "yell_happy", handF: [0.78, 1.0], prop: "prop_squeezer" }), mia({ expr: "neutral", handF: HIP })] },
  { id: "swap_b", ...place("chip_street"), camera: { ...FLAT_CAM, moves: push() }, cast: [lenny({ expr: "yell_happy", handF: [0.78, 1.0], prop: "prop_chip" }), mia({ expr: "curious", handF: HIP })] },
  { id: "nvidia", ...place("office"), camera: { ...cam(0.1, 1.2, 3.6), moves: push() }, cast: [who("huang", -0.1, 1, { expr: "smug", keys: [{ at: "w10", expr: "grin_teeth", handF: [0.85, 0.95], prop: "prop_chip" }] })] },
  { id: "chatgpt", ...place("plain_blue"), camera: { ...cam(0, 1.25, 4), moves: push() }, cast: [who("altman", -0.35, 1, { expr: "neutral", keys: [{ at: "w13", expr: "happy_closed", handF: UP }] })], objects: [pop("prop_chat", 0.65, 1.3, 0.85, "w13")] },
  // ---- the plan that never happened
  {
    id: "letter", ...place("office"), camera: { ...FLAT_CAM, moves: [{ type: "GLIDE", at: "w18", dur: 40, to: cam(-0.1, 0.95, 2.6) }] },
    cast: [who("huang", -0.75, 1, { expr: "grin_teeth", handF: OFFER, prop: "prop_letter" }), who("altman", 0.95, -1, { expr: "happy_closed", keys: [{ at: "w17", expr: "curious", handF: OFFER }] })],
  },
  { id: "never", ...paper(turns("prop_letter", "prop_letter_old", "w25", 0, 0.2, 1.5)) },
  { id: "thirty", ...place("table"), ui: [{ kind: "bar_chart", at: "+0", title: "Nvidia's money for OpenAI", bars: [{ label: "the plan", value: 100, text: "up to $100B", color: "#b9c2cc" }, { label: "agreed", value: 30, text: "$30B", color: "#76c043", from: "w36" }] }] },
  // ---- the much bigger promise
  { id: "careful", ...place("office"), camera: { ...cam(0.1, 1.2, 3.6), moves: push() }, cast: [who("huang", -0.1, 1, { expr: "calm_closed", handF: [0.7, 0.6], prop: "prop_cash", keys: [{ at: "w43", expr: "smug" }] })] },
  { id: "august", ...place("plain_blue"), camera: { ...cam(0, 1.1, 4), moves: push(0.002) }, objects: [pop("prop_calendar_aug", 0, 0.45, 1.5, "+1")] },
  { id: "bigger", ...place("plain_red"), camera: { ...cam(0, 1.2, 4), moves: push(0.003) }, cast: [who("huang", -0.1, 1, { expr: "grin_teeth", handF: HIP, keys: [{ at: "w52", expr: "yell_happy", handF: UP }] })] },
  {
    id: "landlord", ...shop, camera: { ...FLAT_CAM, moves: push() },
    cast: [
      mia({ at: [-0.95, 0, 0], facing: 1, expr: "happy_closed", keys: [{ at: "w62", expr: "curious" }] }),
      who("landlord", 3.0, -1, { action: "walk", expr: "neutral", handF: null, handB: null, to: [0.75, 0, 0], until: "w63", keys: [{ at: "w63", action: "idle", handF: HIP, handB: [-0.36, 0.12], expr: "skeptical" }] }),
    ],
    objects: [rentBoard],
  },
  { id: "cant_pay", ...talk(shop, who("landlord", 0.6, -1, { expr: "skeptical", handF: HIP, keys: [{ at: "w69", handF: [0.7, 0.6] }] }), 64, 75, "She's never run a shop.\nWhat if she can't pay the rent?", true, 46) },
  { id: "send_me", ...talk(shop, lenny({ at: [-0.6, 0, 0], expr: "grin_teeth", handF: HIP, keys: [{ at: "w78", handF: UP }] }), 76, 80, "Then send me the bill.", true) },
  { id: "not_spent", ...shop, camera: { ...cam(0.1, 1.15, 4.4), moves: push() }, cast: [mia({ at: [-1.0, 0, 0], facing: 1, expr: "happy_closed" }), lenny({ at: [0, 0, 0], expr: "smug", handF: [0.6, 0.75], prop: "prop_bill" }), who("landlord", 1.1, -1, { expr: "calm_closed" })], objects: [rentBoard] },
  { id: "signed", ...paper(turns("prop_lease", "prop_lease_signed", "w88", 0, 0.15, 1.5), 4.6) },
  // ---- the real one
  { id: "guarantee", ...place("table"), ui: [{ kind: "card", at: "+0", text: "That's called\na guarantee.", pace: 7 }] },
  {
    id: "behind", ...place("plain_yellow"), camera: { ...FLAT_CAM, moves: push() },
    cast: [who("altman", -0.4, 1, { expr: "happy_closed" }), who("huang", -1.4, 1, { expr: "smug", handF: [0.9, 0.7] })],
    objects: [pop("prop_guarantee", 1.05, 0.7, 1.3, "w103")],
  },
  { id: "leases", ...place("datacenter"), camera: { ...FLAT_CAM, moves: push(0.0015) }, cast: [who("altman", 0.25, 1, { expr: "happy_closed", handF: [0.8, 0.7], prop: "prop_lease" }), who("huang", -0.75, 1, { expr: "smug", handF: [0.95, 0.6] })] },
  { id: "not_a_cent", ...place("office"), camera: { ...cam(0.1, 1.2, 3.6), moves: push() }, cast: [who("huang", -0.1, 1, { expr: "neutral", keys: [{ at: "w121", expr: "grin_teeth", handF: [0.8, 0.95], prop: "prop_penny" }] })] },
  { id: "maybe", ...place("datacenter"), camera: { ...cam(0, 1.15, 4.4), moves: slide(0.15) }, cast: [who("huang", -0.7, 1, { expr: "calm_closed" }), who("altman", 0.7, -1, { expr: "happy_closed", handF: UP })] },
  { id: "notebook", ...paper([thing("prop_notebook", 0, 0.2, 2.7)], 5) },
  { id: "small_print", ...place("table"), camera: { ...cam(0, 1.15, 4.8), moves: [{ type: "GLIDE", at: "w145", dur: 36, to: cam(0, 1.08, 2.95) }] }, objects: [thing("prop_small_print", 0, 0.3, 2.5)] },
];
