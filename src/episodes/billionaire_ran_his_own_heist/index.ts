// How a Mastermind Tricked a Billionaire into Running His Own Heist (v3 episode "billionaire_ran_his_own_heist"). Story: STORY.md, shot list: SCRIPT.md.
// The timeline, word timings and voice envelope come from scripts/v3 (do not edit them by hand).
import type { EpisodeV3Def } from "../../engine/v3/episode/types";
import timeline from "../../../public/audio/billionaire_ran_his_own_heist_timeline.json";
import words from "../../../public/audio/billionaire_ran_his_own_heist_words.json";
import env from "../../../public/audio/billionaire_ran_his_own_heist_env.json";
import script from "./script.json";
import { CAST } from "./cast";
import { HOLES, SHOTS, wordFrame } from "./shots";
import { FEED } from "../../engine/v3/world/Feed";

// the security feed's story beats on the global frame: masked men from w44, boss points w62-2, bomb LED w62, blast w97, smoke from w101 (thick by w107, while S07 looks at the monitor wall)
FEED.cues = { crew: wordFrame(44), point: wordFrame(62) - 2, bomb: wordFrame(62), blast: wordFrame(97), smoke: wordFrame(101) };

export const BILLIONAIRE_RAN_HIS_OWN_HEIST: EpisodeV3Def = {
  slug: "billionaire_ran_his_own_heist",
  id: "billionaire-ran-his-own-heist",
  /** lettering of the farm sign ("\n" breaks the line) */
  signText: script.sign ?? undefined,
  /** lettering of the porch price board, e.g. "SHOVELS\n$2" */
  priceText: undefined,
  timeline,
  words,
  env,
  cast: CAST,
  shots: SHOTS,
  holes: HOLES,
  /** no word captions: every line is spoken (captions only for unspoken information) */
  captions: false,
};
