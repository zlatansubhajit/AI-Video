// __TITLE__ (v3 episode "__SLUG__"). Story: STORY.md, shot list: SCRIPT.md.
// The timeline, word timings and voice envelope come from scripts/v3 (do not edit them by hand).
import type { EpisodeV3Def } from "../../engine/v3/episode/types";
import timeline from "../../../public/audio/__SLUG___timeline.json";
import words from "../../../public/audio/__SLUG___words.json";
import env from "../../../public/audio/__SLUG___env.json";
import script from "./script.json";
import { CAST } from "./cast";
import { HOLES, SHOTS } from "./shots";

export const __CONST__: EpisodeV3Def = {
  slug: "__SLUG__",
  id: "__ID__",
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
  /** real light on the drawn cast: each part shades from the sun, the moon and every lamp (CHARACTERS.md "Relight") */
  relight: true,
};
