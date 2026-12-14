// The AI Money Circle. Story: STORY.md, state: STATE.md.
// So far only test stills, one shot each: steps 1 and 2 (look, views, overlays), then step 3 (every place, character and prop). The two chapters replace them in step 5.
// The art is drawn by src/flat2d/art.mjs; run it with the slug ai_money_circle once on a fresh checkout.
import type { EpisodeV3Def, ObjectDef, ShotDef } from "../../engine/v3/episode/types";
import { FLAT_CAM } from "../../engine/v3/world/FlatStage";
import { cam, CAST, HIP, lenny, MEDIUM, mia, OFFER, place, street, thing, UP, who } from "../../flat2d/kit";

const SHOTS: ShotDef[] = [
  {
    id: "street", ...street, camera: FLAT_CAM,
    cast: [lenny({ expr: "yell_happy", prop: "prop_squeezer", handF: [0.78, 1.0] }), mia({ expr: "curious", prop: "prop_lemon", handF: [0.55, 0.5] })],
  },
  {
    id: "side", ...street, camera: MEDIUM,
    cast: [lenny({ at: [-0.95, 0, 0], view: "side", expr: "grin_teeth", mouth: "mouth_open_happy", handF: "offer", prop: "prop_bill" }), mia({ at: [0.95, 0, 0], view: "side", expr: "curious", handF: [0.4, 0.1] })],
    ui: [{ kind: "speech", at: "+0", text: "I'll give you a hundred dollars,\nfor a slice of your stand.", x: 0.57, y: 0.19, mouth: [0.3, 0.5] }],
  },
  {
    id: "lenny_back", ...street, camera: FLAT_CAM,
    cast: [mia({ at: [0.6, 0, 0], expr: "curious", mouth: "mouth_talk_a", handF: [0.55, 0.5], prop: "prop_bill" }), lenny({ at: [-0.75, 0, 2], view: "back", handF: [0.5, 0.2] })],
    ui: [{ kind: "speech", at: "+0", bubble: true, text: "And what do I do with it?", x: 0.66, y: 0.15, mouth: [0.61, 0.5] }],
  },
  {
    id: "mia_back", ...street, camera: FLAT_CAM,
    cast: [lenny({ at: [-0.6, 0, 0], expr: "smug", mouth: "mouth_talk_e", handF: [0.78, 1.0], prop: "prop_squeezer" }), mia({ at: [0.75, 0, 2], view: "back", handF: [0.5, 0.2] })],
    ui: [{ kind: "speech", at: "+0", text: "Buy a squeezer.", x: 0.585, y: 0.22, mouth: [0.445, 0.5], size: 72 }],
  },
  { id: "card", ...street, camera: FLAT_CAM, ui: [{ kind: "card", at: "+0", text: "It's the same\nhundred-dollar bill." }] },
  {
    id: "arrows", ...street, camera: FLAT_CAM,
    cast: [lenny({ at: [-1.35, 0, 0], expr: "happy_closed", handF: [0.36, 0.12] }), mia({ at: [1.35, 0, 0], expr: "happy_closed", handF: [0.36, 0.12] })],
    ui: [{ kind: "circle_arrows", at: "+0", x: 0.5, y: 0.5, w: 0.34, h: 0.54, labels: ["$100", "$100"] }],
  },
  {
    id: "chart", ...street, camera: FLAT_CAM,
    // fiscal years, from Lucent's 2002 annual report (STORY.md, Sources)
    ui: [{ kind: "bar_chart", at: "+0", title: "Lucent's yearly sales", bars: [{ label: "2000", value: 28.9, text: "$28.9B" }, { label: "2002", value: 12.3, text: "$12.3B", color: "#e2564a" }] }],
  },
  // ---- step 3, chapter 1
  { id: "announce", ...place("stage"), cast: [who("nvidia", -1.29, 1, { expr: "yell_happy", handF: [0.95, 1.35] }), who("openai", 1.5, -1, { expr: "happy_closed" })] },
  { id: "genius_or_bubble", ...place("plain_yellow"), cast: [who("neighbour_a", -1.1, 1, { expr: "yell_happy", handF: [0.95, 1.35] }), who("neighbour_b", 1.1, -1, { expr: "skeptical" })], objects: [thing("prop_bulb", -0.95, 1.85, 0.46), thing("prop_bubble", 0.95, 1.8, 0.62)] },
  { id: "notebook", ...place("table"), objects: [thing("prop_notebook", 0, 0.2, 2.7)] },
  { id: "neighbours", ...street, camera: FLAT_CAM, cast: [lenny({ expr: "smug", at: [-0.95, 0, 0], handF: [0.36, 0.12] }), who("neighbour_a", 0.15, -1, { expr: "yell_happy", handF: [0.95, 1.35] }), who("neighbour_b", 0.9, -1, { expr: "grin_teeth" }), who("neighbour_c", 1.6, -1, { expr: "small_surprise" })], objects: [thing("prop_price_tag", -1.85, 0.95, 0.75)] },
  { id: "same_bill", ...place("table"), objects: [thing("prop_bill", -0.75, 0.72, 1.7), thing("prop_glass", 1.05, 0.55, 0.85)] },
  // ---- step 3, chapter 2
  { id: "chip_street", ...place("chip_street"), cast: [lenny({ expr: "grin_teeth", handF: [0.78, 1.0], prop: "prop_chip" }), mia({ expr: "curious", handF: [0.36, 0.12] })] },
  { id: "letter", ...place("office"), cast: [who("nvidia", -0.7, 1, { expr: "grin_teeth", handF: "offer", prop: "prop_letter" }), who("openai", 0.95, -1, { expr: "neutral", handF: "offer" })] },
  { id: "one_cent", ...place("plain_red"), cast: [who("openai", -0.95, 1, { expr: "small_surprise", handF: "offer", prop: "prop_penny" }), who("amd", 0.95, -1, { expr: "smug", handF: "offer", prop: "prop_share" })] },
  { id: "datacenter", ...place("datacenter"), cast: [who("coreweave", -0.6, 1, { expr: "yell_happy", handB: "behind" }), who("nvidia", 0.7, -1, { expr: "smug", handF: "offer", prop: "prop_cash" })] },
  { id: "nineties", ...place("nineties"), cast: [who("lucent", -0.75, 1, { expr: "grin_teeth", handF: "offer", prop: "prop_cash" }), who("neighbour_c", 0.75, -1, { expr: "curious", handF: "offer", prop: "prop_phone_desk" })], objects: [thing("prop_calendar", 2.15, 0.55, 0.5)] },
  { id: "broke", ...place("plain_blue"), cast: [who("neighbour_a", -1.2, 1, { expr: "sad_cry" }), who("neighbour_b", 1.2, -1, { expr: "tired" })], objects: [thing("prop_closed", 0, 1.1, 1.2)] },
  { id: "small_next_to", ...place("plain_yellow"), cast: [who("nvidia", -0.55, 0, { expr: "calm_closed" })], objects: [thing("prop_cash", -1.7, 0, 0.6), thing("prop_cash_pile", 1.15, 0, 2)] },
  { id: "lemonade", ...street, camera: FLAT_CAM, cast: [who("neighbour_b", -0.45, 1, { expr: "happy_closed", handF: [0.5, 0.85], prop: "prop_glass_full" }), mia({ expr: "yell_happy", handF: "offer", prop: "prop_pitcher" })] },
  // ---- the long version: frames 1220 on
  { id: "carlot", ...place("carlot"), cast: [who("buyer", -0.75, 1, { expr: "scared", handF: [0.5, 0.5] }), who("dealer", 0.45, -1, { expr: "grin_teeth", handF: "offer", prop: "prop_key" })], objects: [thing("prop_calendar_1919", -1.75, 1.75, 0.6)] },
  { id: "sign", ...street, camera: FLAT_CAM, cast: [lenny({ expr: "curious" }), mia({ expr: "grin_teeth", handF: [0.6, 0.9], prop: "prop_brush" })], objects: [thing("prop_sign_half", 1.8, 0.97, 1.12, 0.05)] },
  { id: "shopfront", ...place("shopfront"), cast: [mia({ at: [-0.75, 0, 0], expr: "happy_closed" }), who("landlord", 0.1, -1, { expr: "skeptical" }), lenny({ at: [1.2, 0, 0], facing: -1, expr: "grin_teeth", handF: [0.6, 0.6], prop: "prop_lease_signed" })], objects: [thing("prop_board_rent", 0, 1.56, 2.6, -0.1)] },
  { id: "rental", ...place("rental_street"), cast: [lenny({ expr: "yell_happy", handF: UP }), who("rita", 0.85, -1, { expr: "skeptical", handF: HIP })] },
  { id: "badges", ...place("plain_blue"), cast: [who("microsoft", -1.5, 1, { expr: "smug" }), who("anthropic", -0.5, 1, { expr: "happy_closed" }), who("nvidia", 0.5, -1, { expr: "grin_teeth" }), who("winstar", 1.5, -1, { expr: "neutral" })] },
  { id: "warehouse", ...place("warehouse"), cast: [who("winstar", -0.6, 1, { expr: "scared", handF: "offer", prop: "prop_box" }), who("lucent", 0.75, -1, { expr: "grin_teeth", handF: UP })], objects: [thing("prop_calendar_2001", 0, 1.9, 0.6)] },
  { id: "queue", ...street, camera: FLAT_CAM, cast: [mia({ at: [1.2, 0, 0], expr: "yell_happy", handF: "offer", prop: "prop_sample" }), ...["neighbour_d", "neighbour_e", "neighbour_a", "neighbour_b", "neighbour_c"].map((id, i) => who(id, 0.45 - 0.62 * i, 1, { expr: "happy_closed" }))], objects: [thing("prop_free", 1.95, 1.6, 0.75)] },
  { id: "towers", ...street, camera: FLAT_CAM, cast: [mia({ at: [-0.9, 0, 0], facing: 1, expr: "shock" }), who("neighbour_a", -1.7, 1, { expr: "curious" })], objects: [thing("prop_tower_50", 0.1, 0, 0.5), thing("prop_tower_750", 1.0, 0, 0.5)] },
  { id: "rain", ...place("rain_street"), cast: [lenny({ expr: "sad_cry" }), who("landlord", 0.75, -1, { expr: "angry_yell", handF: [0.7, 1.1], prop: "prop_umbrella" })], objects: [{ ...thing("prop_rain_a", 0, -0.5, 5.6, 1), swap: { id: "prop_rain_b", every: 3 } } as ObjectDef] },
  { id: "sunset", ...place("sunset_street"), cast: [mia({ at: [0.75, 0, 0], expr: "happy_closed", handF: "offer", prop: "prop_glass_full" }), who("stranger", -0.45, 1, { expr: "grin_teeth", handF: "offer", prop: "prop_dollar" })] },
  { id: "old_street", ...place("old_street"), cast: [who("lucent", -0.6, 1, { expr: "smug", handF: "offer", prop: "prop_cash" }), who("winstar", 0.7, -1, { expr: "small_surprise" })] },
  { id: "papers", ...place("table"), objects: [thing("prop_small_print", -1.25, 0.95, 1.35), thing("prop_paper", 0.25, 1.0, 1.2), thing("prop_pie", 1.6, 1.0, 1), thing("prop_coins", -1.4, 0.2, 0.7), thing("prop_box_open", -0.35, 0.15, 0.7), thing("prop_board_mia", 1.1, 0.35, 1.6), thing("prop_bill_senate", 0.42, 0.1, 0.5)] },
  // ---- mascots, now and proposed (frames 1940 on)
  ...([["now", ["nvidia", "openai", "amd", "anthropic", "microsoft"]], ["new", ["huang", "altman", "su", "amodei", "nadella"]]] as const).flatMap(([k, ids]) =>
    (["neutral", "yell_happy"] as const).map((expr): ShotDef => ({ id: `mascots_${k}_${expr}`, ...place("plain_blue"), camera: FLAT_CAM, cast: ids.map((id, i) => who(id, [-1.72, -0.86, 0, 0.86, 1.72][i], 1, { expr })) }))),
  { id: "mascot_huang", ...place("office"), camera: cam(0.1, 1.2, 3.2), cast: [who("huang", -0.1, 1, { expr: "smug", handF: [0.85, 0.95], prop: "prop_chip" })] },
  { id: "mascot_deal", ...place("office"), camera: cam(0.1, 1.15, 4), cast: [who("su", -0.75, 1, { expr: "wink", handF: "offer", prop: "prop_share" }), who("altman", 0.95, -1, { expr: "small_surprise" })] },
  { id: "mascot_pair", ...place("plain_yellow"), camera: cam(0, 1.15, 4), cast: [who("nadella", -0.75, 1, { expr: "grin_teeth", handF: "offer", prop: "prop_cash" }), who("amodei", 0.8, -1, { expr: "happy_closed", handF: "offer" })] },
  // ---- thumbnails: the last three shots
  {
    id: "thumb_circle", ...place("plain_blue"), camera: cam(0, 1.15, 3.35),
    cast: [who("huang", -1.02, 1, { expr: "grin_teeth", handF: OFFER, prop: "prop_cash" }), who("altman", 1.02, -1, { expr: "yell_happy", handF: OFFER, prop: "prop_chip" })],
    objects: [thing("prop_thumb_it_s_a_circle", 0, 1.55, 2.5, 0.3)],
    ui: [{ kind: "circle_arrows", at: "+0", x: 0.5, y: 0.6, w: 0.27, h: 0.48, frames: 8, colors: ["#3cb55a", "#e2564a"] }],
  },
  {
    id: "thumb_same", ...street, camera: cam(0, 1.15, 3.35),
    cast: [lenny({ at: [-1.05, 0, 0], expr: "grin_teeth", handF: OFFER }), mia({ at: [1.05, 0, 0], expr: "shock", handF: OFFER })],
    objects: [thing("prop_thumb_same_100", 0, 1.5, 2.1, 0.3), thing("prop_bill_walk_a", 0, 0.45, 0.95, 0.2)],
  },
  {
    id: "thumb_bubble", ...place("plain_red"), camera: cam(0, 1.12, 3.1),
    cast: [who("huang", -0.85, 1, { expr: "small_surprise", handF: UP })],
    objects: [thing("prop_thumb_bubble", 0.62, 0.35, 1.15, 0.1), thing("prop_thumb_bubble_", 0.5, 1.48, 1.45, 0.3)],
  },
];

export const AI_MONEY_CIRCLE_LOOK: EpisodeV3Def = {
  slug: "ai_money_circle",
  id: "ai-money-circle-look",
  format: "16:9",
  timeline: { total_frames: 60 * SHOTS.length, shots: SHOTS.map((s, i) => ({ id: s.id, start: 60 * i, end: 60 * (i + 1), firstWord: 0, lastWord: 0 })) },
  words: [],
  env: [],
  cast: CAST,
  shots: SHOTS,
  audio: null,
  captions: false,
};
