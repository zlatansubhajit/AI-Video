// Both Cups Were Poisoned (v3 episode "two_cups_both_poisoned"). Story: STORY.md, shot list: SCRIPT.md.
// The timeline, word timings and voice envelope come from scripts/v3 (do not edit them by hand).
import type { EpisodeV3Def } from "../../engine/v3/episode/types";
import timeline from "../../../public/audio/two_cups_both_poisoned_timeline.json";
import words from "../../../public/audio/two_cups_both_poisoned_words.json";
import env from "../../../public/audio/two_cups_both_poisoned_env.json";
import script from "./script.json";
import { CAST } from "./cast";
import { HOLES, SHOTS } from "./shots";

export const TWO_CUPS_BOTH_POISONED: EpisodeV3Def = {
  slug: "two_cups_both_poisoned",
  id: "two-cups-both-poisoned",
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
  // no word captions: on-screen text only for what the voice does not say
  captions: false,
};
