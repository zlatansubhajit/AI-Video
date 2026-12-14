// Long version, chapter 5, one entry per shot of script.json. Anchors: "w13" = onset of narration word 13 (episode/types.ts).
import type { ShotDef } from "../../engine/v3/episode/types";
import { FLAT_CAM } from "../../engine/v3/world/FlatStage";
import { cam, HIP, move, OFFER, paper, place, pop, push, slide, talk, thing, turns, UP, who } from "../../flat2d/kit";

const old = place("old_street"), store = place("warehouse");

export const SHOTS: ShotDef[] = [
  { id: "before", ...place("plain_yellow"), camera: { ...cam(0, 1.1, 4), moves: push(0.0016) }, objects: turns("prop_calendar_aug", "prop_calendar", "w4", 0, 0.45, 1.4) },
  { id: "internet", ...place("nineties"), camera: { ...FLAT_CAM, moves: push() }, cast: [who("lucent", 0, 1, { expr: "neutral", keys: [{ at: "w15", expr: "yell_happy", handF: [0.85, 0.75], prop: "prop_phone_desk" }] })] },
  { id: "sold", ...old, camera: { ...cam(0.1, 1.15, 4.2), moves: push() }, cast: [who("lucent", -0.4, 1, { expr: "grin_teeth", handF: OFFER, prop: "prop_box" })] },
  { id: "peak", ...place("nineties"), camera: { ...FLAT_CAM, moves: push() }, cast: [who("lucent", -0.9, 1, { expr: "smug", handF: HIP, keys: [{ at: "w32", expr: "grin_teeth", handF: UP }] })], objects: [pop("prop_cash_pile", 0.8, 0, 2.1, "w30")] },
  // ---- Winstar
  {
    id: "customer", ...old, camera: { ...FLAT_CAM, moves: push() },
    cast: [who("lucent", -1.2, 1, { expr: "neutral" }), who("winstar", 3.2, -1, { action: "walk", expr: "grin_teeth", handF: null, handB: null, to: [0.6, 0, 0], until: "w44", keys: [{ at: "w44", action: "idle", handF: UP, handB: [-0.36, 0.12], expr: "yell_happy" }] })],
  },
  { id: "plans", ...old, camera: { ...cam(0.3, 1.15, 3.1), moves: push() }, cast: [who("winstar", 0, 1, { expr: "happy_closed", handF: UP, keys: [{ at: "w50", expr: "tired", handF: [0.6, 0.6], prop: "prop_jar" }] })] },
  {
    id: "credit", ...old, camera: { ...cam(0, 1.1, 5), moves: push() },
    cast: [who("lucent", -0.95, 1, { expr: "smug", handF: OFFER }), who("winstar", 0.95, -1, { expr: "curious", keys: [{ at: "w64", expr: "shock" }] })],
    objects: [move("prop_cash_pile", 0.9, [-0.35, 0, 0.1], [0.35, 0, 0.1], "w57", "w64")],
  },
  { id: "to_buy", ...place("plain_yellow"), camera: FLAT_CAM, cast: [who("lucent", -1.35, 1, { expr: "grin_teeth" }), who("winstar", 1.35, -1, { expr: "happy_closed" })], ui: [{ kind: "circle_arrows", at: "+0", x: 0.5, y: 0.5, w: 0.34, h: 0.54, labels: ["LOAN", "ORDERS"], colors: ["#3cb55a", "#e2564a"], frames: 14 }] },
  { id: "yet", ...talk(store, who("winstar", -0.4, 1, { expr: "skeptical", handF: [0.6, 0.5], prop: "prop_box" }), 72, 77, "We don't need\nall this yet.") },
  { id: "ahead", ...talk(store, who("lucent", 0.4, -1, { expr: "wink", handF: UP }), 78, 83, "Think of it as\nplanning ahead.") },
  // ---- the court
  { id: "court", ...paper([thing("prop_gavel", 0, 0.45, 1.7)], 4.4), shake: [{ at: "w87", amp: 0.6 }] },
  {
    id: "pushed", ...store, camera: { ...FLAT_CAM, moves: push() },
    cast: [who("lucent", -1.1, 1, { expr: "grin_teeth", handF: OFFER }), who("winstar", 0.75, -1, { expr: "scared", handF: HIP })],
    objects: [0, 1, 2, 3].map((i) => pop("prop_box", 0.02, i * 0.5, 0.66, `w${93 + i * 2}`, 0.1 - i * 0.01)),
  },
  { id: "never_needed", ...store, camera: { ...cam(0.15, 1.15, 3.3), moves: push() }, cast: [who("winstar", -0.1, 1, { expr: "tired", handF: OFFER, prop: "prop_box" })] },
  { id: "never_left", ...store, camera: { ...cam(0, 1.3, 5.2), moves: push(0.0035) } },
  { id: "notebook", ...paper([thing("prop_notebook_lucent", 0, 0.2, 2.7)], 5) },
  { id: "boxes", ...store, camera: { ...cam(0, 1.05, 4.2), moves: slide(0.25) }, objects: [thing("prop_box", -0.75, 0, 0.8), thing("prop_box", 0.05, 0, 0.8), thing("prop_box", 0.85, 0, 0.8), thing("prop_box", -0.35, 0.62, 0.8, 0.05), thing("prop_box", 0.45, 0.62, 0.8, 0.05)] },
  // ---- the fall
  { id: "april", ...place("plain_blue"), camera: { ...cam(0, 1.1, 4), moves: push(0.002) }, objects: [pop("prop_calendar_2001", 0, 0.45, 1.5, "+1")] },
  { id: "bankrupt", ...place("plain_blue"), camera: { ...FLAT_CAM, moves: push() }, cast: [who("winstar", -1.2, 1, { expr: "sad_cry" }), who("neighbour_c", 1.2, -1, { expr: "curious", keys: [{ at: "w138", expr: "tired" }] })], objects: [pop("prop_closed", 0, 1.05, 1.3, "w135")] },
  { id: "loans", ...old, camera: { ...cam(0.1, 1.15, 3.6), moves: push() }, cast: [who("lucent", -0.2, 1, { expr: "tired", handF: [0.5, 0.4] })] },
  // fiscal years, from Lucent's 2002 annual report (STORY.md, Sources)
  { id: "half", ...place("table"), ui: [{ kind: "bar_chart", at: "+0", title: "Lucent's yearly sales", bars: [{ label: "2000", value: 28.9, text: "$28.9B" }, { label: "2002", value: 12.3, text: "$12.3B", color: "#e2564a", from: "w151" }] }] },
  { id: "shares", ...paper([thing("prop_fall", 0, 0.28, 2.5)]) },
  {
    id: "jobs", ...old, camera: { ...FLAT_CAM, moves: push() },
    cast: ["neighbour_a", "neighbour_e", "neighbour_d", "neighbour_b"].map((id, i) => who(id, -1.5 + i * 0.85, 1, { action: "walk", expr: "tired", handF: [0.55, 0.5], handB: null, prop: "prop_box", to: [-0.3 + i * 0.85, 0, 0], until: "end" })),
  },
  // ---- right, but too early
  { id: "strange", ...place("plain_yellow"), camera: { ...cam(0, 1.2, 3.8), moves: push() }, cast: [who("neighbour_b", 0, 1, { expr: "curious", handF: [0.4, 0.95] })] },
  { id: "right", ...old, camera: { ...cam(0.1, 1.15, 3.2), moves: push(0.002) }, cast: [who("lucent", -0.15, 1, { expr: "small_surprise", keys: [{ at: "w183", expr: "yell_happy", handF: UP }] })] },
  {
    id: "changed", ...place("lemon_street"), camera: { ...cam(0, 1.15, 4.6), moves: push() },
    cast: ["neighbour_a", "neighbour_e", "neighbour_d", "neighbour_b"].map((id, i) => who(id, -1.35 + i * 0.9, i % 2 ? -1 : 1, { expr: i % 2 ? "happy_closed" : "grin_teeth", handF: [0.5, 0.85], prop: "prop_phone" })),
  },
  { id: "bills", ...old, camera: { ...cam(0.35, 1.15, 4.6), moves: push() }, cast: [who("lucent", -0.5, 1, { expr: "sad_cry" })], objects: [pop("prop_closed", 1.1, 0.85, 1.3, "w197")] },
];
