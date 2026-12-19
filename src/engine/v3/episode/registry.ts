// Every v3 video. Adding one = one folder in src/episodes/<slug>/ plus one import and one entry here.
// Root.tsx registers each as "<id>" (1080x1920) and "<id>Draft" (540x960); format "16:9" swaps the sides.
import type { EpisodeV3Def } from "./types";
import { VOLDEMORT_IN_MIRZAPUR } from "../../../episodes/voldemort_in_mirzapur";
import { TWO_CUPS_BOTH_POISONED } from "../../../episodes/two_cups_both_poisoned";
import { AI_MONEY_CIRCLE_LOOK } from "../../../episodes/ai_money_circle";
import { AI_MONEY_CIRCLE_CH01 } from "../../../episodes/ai_money_circle_ch01";
import { AI_MONEY_CIRCLE_CH02 } from "../../../episodes/ai_money_circle_ch02";
import { AI_MONEY_LONG_CH01 } from "../../../episodes/ai_money_long_ch01";
import { AI_MONEY_LONG_CH02 } from "../../../episodes/ai_money_long_ch02";
import { AI_MONEY_LONG_CH03 } from "../../../episodes/ai_money_long_ch03";
import { AI_MONEY_LONG_CH04 } from "../../../episodes/ai_money_long_ch04";
import { AI_MONEY_LONG_CH05 } from "../../../episodes/ai_money_long_ch05";
import { AI_MONEY_LONG_CH06 } from "../../../episodes/ai_money_long_ch06";
import { AI_MONEY_LONG_CH07 } from "../../../episodes/ai_money_long_ch07";
import { AI_MONEY_LONG_CH08 } from "../../../episodes/ai_money_long_ch08";
import { AI_MONEY_LONG_CH09 } from "../../../episodes/ai_money_long_ch09";

export const V3_EPISODES: EpisodeV3Def[] = [
  TWO_CUPS_BOTH_POISONED,
  AI_MONEY_CIRCLE_LOOK,
  AI_MONEY_CIRCLE_CH01,
  AI_MONEY_CIRCLE_CH02,
  AI_MONEY_LONG_CH01,
  AI_MONEY_LONG_CH02,
  AI_MONEY_LONG_CH03,
  AI_MONEY_LONG_CH04,
  AI_MONEY_LONG_CH05,
  AI_MONEY_LONG_CH06,
  AI_MONEY_LONG_CH07,
  AI_MONEY_LONG_CH08,
  AI_MONEY_LONG_CH09,
  VOLDEMORT_IN_MIRZAPUR,
];
