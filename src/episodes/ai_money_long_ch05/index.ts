// The AI Money Circle, long version, chapter 5: the company that was right. Story (STORY_LONG.md) and state: ../ai_money_circle.
// The timeline, word timings and voice envelope come from scripts/v3 (do not edit them by hand).
import type { EpisodeV3Def } from "../../engine/v3/episode/types";
import timeline from "../../../public/audio/ai_money_long_ch05_timeline.json";
import words from "../../../public/audio/ai_money_long_ch05_words.json";
import env from "../../../public/audio/ai_money_long_ch05_env.json";
import { CAST } from "../../flat2d/kit";
import { SHOTS } from "./shots";

export const AI_MONEY_LONG_CH05: EpisodeV3Def = {
  slug: "ai_money_long_ch05",
  assetSlug: "ai_money_circle",
  id: "ai-money-long-ch05",
  format: "16:9",
  timeline,
  words,
  env,
  cast: CAST,
  shots: SHOTS,
  captions: false,
};
