// Chapter 2, one entry per shot of script.json. Anchors: "w13" = onset of narration word 13 (episode/types.ts).
import type { ObjectDef, ShotDef } from "../../engine/v3/episode/types";
import { FLAT_CAM } from "../../engine/v3/world/FlatStage";
import { cam, HIP, lenny, mia, onScreen, place, pop, push, slide, street, thing, UP, who } from "../../flat2d/kit";

const OFFER: [number, number] = [0.85, 0.25];
const TALK = cam(0, 1.2, 3.3), PAIR = cam(0, 1.15, 4.6);
/** a still prop that is swapped for another drawing at an anchor */
const turns = (a: string, b: string, at: string, x: number, y: number, length: number): ObjectDef[] => [{ ...thing(a, x, y, length), gone: at } as ObjectDef, pop(b, x, y, length, at)];

export const SHOTS: ShotDef[] = [
  // ---- from squeezers to chips: the same picture, other goods
  { id: "swap_a", ...street, camera: FLAT_CAM, cast: [lenny({ expr: "yell_happy", handF: [0.78, 1.0], prop: "prop_squeezer" }), mia({ expr: "neutral", handF: HIP })] },
  { id: "swap_b", ...place("chip_street"), camera: { ...FLAT_CAM, moves: push() }, cast: [lenny({ expr: "yell_happy", handF: [0.78, 1.0], prop: "prop_chip" }), mia({ expr: "curious", handF: HIP })] },
  { id: "nvidia", ...place("office"), camera: { ...cam(0.1, 1.2, 3.6), moves: push() }, cast: [who("nvidia", -0.1, 1, { expr: "smug", keys: [{ at: "w10", expr: "grin_teeth", handF: [0.85, 0.95], prop: "prop_chip" }] })] },
  { id: "chatgpt", ...place("plain_blue"), camera: { ...cam(0, 1.25, 4), moves: push() }, cast: [who("openai", -0.35, 1, { expr: "neutral", keys: [{ at: "w13", expr: "happy_closed", handF: UP }] })], objects: [pop("prop_chat", 0.65, 1.3, 0.85, "w13")] },
  // ---- the plan that never happened
  {
    id: "letter", ...place("office"), camera: { ...FLAT_CAM, moves: [{ type: "GLIDE", at: "w18", dur: 40, to: cam(-0.1, 0.95, 2.6) }] },
    cast: [who("nvidia", -0.75, 1, { expr: "grin_teeth", handF: OFFER, prop: "prop_letter" }), who("openai", 0.95, -1, { expr: "happy_closed", keys: [{ at: "w17", expr: "curious", handF: OFFER }] })],
  },
  { id: "never", ...place("table"), camera: { ...cam(0, 1.15, 4.6), moves: push(0.0016) }, objects: turns("prop_letter", "prop_letter_old", "w25", 0, 0.2, 1.5) },
  { id: "thirty", ...place("table"), ui: [{ kind: "bar_chart", at: "+0", title: "Nvidia's money for OpenAI", bars: [{ label: "the plan", value: 100, text: "up to $100B", color: "#b9c2cc" }, { label: "agreed", value: 30, text: "$30B", color: "#76c043", from: "w36" }] }] },
  { id: "august", ...place("plain_blue"), camera: { ...cam(0, 1.1, 4), moves: push(0.002) }, objects: [pop("prop_calendar_aug", 0, 0.45, 1.5, "+1")] },
  {
    id: "back", ...place("plain_yellow"), camera: { ...FLAT_CAM, moves: [{ type: "GLIDE", at: "w50", dur: 40, to: cam(0.1, 1.2, 3.9) }] },
    cast: [who("nvidia", -1.0, 1, { expr: "smug", keys: [{ at: "w46", handF: OFFER, expr: "grin_teeth" }] }), who("openai", 1.25, -1, { expr: "curious", keys: [{ at: "w50", expr: "shock" }, { at: "w54", expr: "happy_closed" }] })],
    objects: [pop("prop_guarantee", 0.08, 0.75, 1.1, "w47")],
  },
  {
    id: "leases", ...place("datacenter"), camera: { ...FLAT_CAM, moves: push(0.0015) },
    cast: [who("openai", 0.25, 1, { expr: "happy_closed", handF: [0.8, 0.7], prop: "prop_lease" }), who("nvidia", -0.75, 1, { expr: "smug", handF: [0.95, 0.6] })],
  },
  // ---- AMD
  {
    id: "circles", ...place("plain_red"), camera: FLAT_CAM,
    ui: [{ kind: "circle_arrows", at: "+0", x: 0.26, y: 0.5, w: 0.26, h: 0.46, frames: 10 }, { kind: "circle_arrows", at: "w63", x: 0.74, y: 0.5, w: 0.26, h: 0.46, frames: 10, colors: ["#f08a3c", "#f08a3c"] }],
  },
  {
    id: "amd", ...place("office"), camera: { ...FLAT_CAM, moves: [{ type: "GLIDE", at: "w70", dur: 40, to: cam(0.1, 1.1, 4) }] },
    cast: [
      who("amd", -2.9, 1, { action: "walk", expr: "grin_teeth", handF: null, handB: null, to: [-0.75, 0, 0], until: "w67", keys: [{ at: "w67", action: "idle", handF: HIP, handB: [-0.36, 0.12] }, { at: "w73", handF: OFFER, prop: "prop_chip", expr: "smug" }] }),
      who("openai", 0.95, -1, { expr: "neutral", keys: [{ at: "w70", expr: "curious" }, { at: "w73", expr: "happy_closed", handF: OFFER }] }),
    ],
  },
  {
    id: "shares", ...place("plain_red"), camera: { ...FLAT_CAM, moves: push() },
    cast: [who("amd", -1.45, 1, { expr: "smug", keys: [{ at: "w78", handF: OFFER }] }), who("openai", 1.45, -1, { expr: "curious", keys: [{ at: "w81", expr: "shock" }, { at: "w84", expr: "happy_closed" }] })],
    objects: [{ type: "prop", id: "prop_share_stack", at: [-0.75, 0.7, 0.1], to: [0.45, 0.55, 0.1], length: 1.25, from: "w78", until: "w82", hideBefore: true }],
  },
  { id: "cent", ...place("table"), camera: { ...cam(0, 1.15, 4.6), moves: push(0.0018) }, objects: [thing("prop_share", -0.65, 0.7, 1.6), pop("prop_penny", 1.0, 0.75, 0.8, "w86")] },
  {
    id: "one_cent", ...place("plain_blue"), camera: { ...TALK, moves: push() },
    cast: [who("openai", -0.25, 1, { expr: "small_surprise", speaks: [[89, 90]], handF: [0.75, 0.75], prop: "prop_penny" })],
    ui: [{ kind: "speech", at: "w89", bubble: true, text: "One cent?", x: 0.68, y: 0.17, mouth: onScreen(TALK, 0.0, 1.2), size: 72 }],
  },
  {
    id: "keep", ...place("plain_yellow"), camera: { ...TALK, moves: push() },
    cast: [who("amd", 0.25, -1, { expr: "smug", speaks: [[91, 94]], handF: HIP, keys: [{ at: "w94", handF: [0.85, 0.85], prop: "prop_chip", expr: "wink" }] })],
    ui: [{ kind: "speech", at: "w91", text: "Just keep buying chips.", x: 0.27, y: 0.14, mouth: onScreen(TALK, 0.0, 1.2), size: 62 }],
  },
  // ---- CoreWeave
  {
    id: "coreweave", ...place("datacenter"), camera: { ...FLAT_CAM, moves: push(0.0016) },
    cast: [who("coreweave", 0, 1, { expr: "smug", keys: [{ at: "w97", expr: "yell_happy", handF: UP }, { at: "w101", handF: [1.0, 0.7] }, { at: "w105", expr: "grin_teeth", handF: HIP }] })],
  },
  {
    id: "owns", ...place("datacenter"), camera: { ...PAIR, moves: push() },
    cast: [who("coreweave", -0.75, 1, { expr: "grin_teeth", handF: OFFER, keys: [{ at: "w108", expr: "neutral", handF: HIP }] }), who("nvidia", 0.75, -1, { expr: "smug", handF: OFFER, prop: "prop_stake" })],
  },
  {
    id: "unsold", ...place("datacenter"), camera: { ...FLAT_CAM, moves: push() },
    cast: [
      who("coreweave", -0.6, 1, { expr: "tired", keys: [{ at: "w116", expr: "small_surprise" }, { at: "w119", expr: "happy_closed", handF: UP }] }),
      who("nvidia", 0.7, -1, { expr: "smug", keys: [{ at: "w114", handF: OFFER, prop: "prop_cash" }] }),
    ],
    objects: [pop("prop_for_rent", -1.98, 1.25, 0.72, "+6"), pop("prop_for_rent", 1.98, 1.25, 0.72, "+12"), pop("prop_for_rent", -1.98, 0.6, 0.72, "+18"), pop("prop_for_rent", 1.98, 0.6, 0.72, "+24")],
  },
  { id: "order", ...place("table"), camera: { ...cam(0, 1.15, 4.4), moves: push(0.0018) }, objects: [pop("prop_receipt", 0, 0.22, 1.4, "+2")] },
  // ---- Lucent
  { id: "before", ...place("plain_yellow"), camera: { ...cam(0, 1.1, 4), moves: push(0.0016) }, objects: turns("prop_calendar_aug", "prop_calendar", "w131", 0, 0.45, 1.4) },
  {
    id: "nineties", ...place("nineties"), camera: { ...FLAT_CAM, moves: push() },
    cast: [who("lucent", 0, 1, { expr: "grin_teeth", keys: [{ at: "w139", expr: "yell_happy", handF: [0.85, 0.75], prop: "prop_phone_desk" }] })],
  },
  {
    id: "lent", ...place("nineties"), camera: FLAT_CAM,
    cast: [who("lucent", -1.35, 1, { expr: "smug" }), who("neighbour_c", 1.35, -1, { expr: "curious", keys: [{ at: "w148", expr: "happy_closed" }] })],
    ui: [{ kind: "circle_arrows", at: "w143", x: 0.5, y: 0.52, w: 0.34, h: 0.54, labels: ["LOAN", "PHONES"], colors: ["#3cb55a", "#e2564a"], frames: 20 }],
  },
  {
    id: "broke", ...place("plain_blue"), camera: { ...FLAT_CAM, moves: push() },
    cast: [who("neighbour_a", -1.2, 1, { expr: "small_surprise", keys: [{ at: "w157", expr: "sad_cry" }] }), who("neighbour_c", 1.2, -1, { expr: "curious", keys: [{ at: "w157", expr: "tired" }] })],
    objects: [pop("prop_closed", 0, 1.05, 1.3, "w156")],
  },
  // fiscal years, from Lucent's 2002 annual report (STORY.md, Sources)
  { id: "sales", ...place("table"), ui: [{ kind: "bar_chart", at: "+0", title: "Lucent's yearly sales", bars: [{ label: "2000", value: 28.9, text: "$28.9B" }, { label: "2002", value: 12.3, text: "$12.3B", color: "#e2564a", from: "w163" }] }] },
  // ---- Nvidia's answer
  { id: "different", ...place("office"), camera: { ...cam(0.1, 1.2, 3.8), moves: push() }, cast: [who("nvidia", 0, 1, { expr: "calm_closed", keys: [{ at: "w170", expr: "smug", handF: UP }] })] },
  {
    id: "small", ...place("plain_yellow"), camera: { ...FLAT_CAM, moves: slide(0.15) },
    cast: [who("nvidia", -0.55, -1, { expr: "neutral", handF: OFFER, keys: [{ at: "w181", facing: 1, expr: "grin_teeth", handF: OFFER }] })],
    objects: [pop("prop_cash", -1.7, 0, 0.6, "w177"), pop("prop_cash_pile", 1.3, 0, 2, "w183")],
  },
  {
    id: "own_cash", ...place("chip_street"), camera: { ...cam(-0.08, 1.15, 5.1), moves: push() },
    cast: [
      who("nvidia", -1.0, 1, { expr: "grin_teeth", keys: [{ at: "w194", handF: OFFER }] }),
      who("neighbour_a", 0.05, -1, { expr: "neutral", handF: OFFER, prop: "prop_cash", keys: [{ at: "w193", expr: "happy_closed" }] }),
      who("neighbour_c", 0.75, -1, { expr: "neutral", handF: [0.55, 0.45], prop: "prop_cash" }),
      who("neighbour_b", 1.4, -1, { expr: "neutral", handF: [0.55, 0.45], prop: "prop_cash" }),
    ],
  },
  // ---- is it a bubble?
  { id: "bubble", ...place("plain_blue"), camera: { ...cam(0, 1.2, 4.2), moves: push(0.002) }, cast: [who("neighbour_b", -0.75, 1, { expr: "curious", look: 1 })], objects: [pop("prop_bubble_chip", 0.55, 0.75, 1.1, "+3")] },
  { id: "stand", ...street, camera: { ...FLAT_CAM, moves: [{ type: "GLIDE", at: "w204", dur: 36, to: cam(0.9, 1.15, 3.9) }] }, cast: [lenny({ expr: "neutral", handF: HIP }), mia({ expr: "neutral", handF: HIP, keys: [{ at: "w208", expr: "happy_closed" }] })] },
  {
    id: "works", ...street, camera: FLAT_CAM,
    cast: [lenny({ at: [-1.35, 0, 0], expr: "neutral", handF: HIP, keys: [{ at: "w216", expr: "happy_closed" }] }), mia({ at: [1.35, 0, 0], expr: "neutral", handF: HIP, keys: [{ at: "w216", expr: "happy_closed" }] })],
    ui: [{ kind: "circle_arrows", at: "+2", x: 0.5, y: 0.5, w: 0.34, h: 0.54, labels: ["$100", "$100"], frames: 18 }],
  },
  {
    id: "buys", ...street, camera: { ...cam(0.6, 1.15, 4.3), moves: push() },
    cast: [
      who("neighbour_b", -1.7, 1, { action: "walk", expr: "neutral", handF: null, handB: null, to: [0.05, 0, 0], until: "w222", keys: [{ at: "w222", action: "idle", expr: "yell_happy", handF: OFFER, handB: [-0.36, 0.12] }, { at: "w224", prop: "prop_glass_full", handF: [0.55, 0.75] }, { at: "w224+22", expr: "happy_closed", handF: [0.5, 0.9] }] }),
      mia({ at: [1.1, 0, 0], expr: "small_surprise", handF: HIP, keys: [{ at: "w222", expr: "yell_happy", handF: OFFER, prop: "prop_glass_full" }, { at: "w224", prop: null, handF: UP, expr: "happy_closed" }] }),
    ],
  },
];
