// Voldemort in Mirzapur Picked the Wrong Haveli (v3 episode "voldemort_in_mirzapur"). Story: STORY.md, shot list: SCRIPT.md.
// The timeline, word timings and voice envelope come from scripts/v3 (do not edit them by hand).
import type { EpisodeV3Def } from "../../engine/v3/episode/types";
import timeline from "../../../public/audio/voldemort_in_mirzapur_timeline.json";
import words from "../../../public/audio/voldemort_in_mirzapur_words.json";
import env from "../../../public/audio/voldemort_in_mirzapur_env.json";
import script from "./script.json";
import { CAST } from "./cast";
import { HOLES, SHOTS } from "./shots";

export const VOLDEMORT_IN_MIRZAPUR: EpisodeV3Def = {
  slug: "voldemort_in_mirzapur",
  id: "voldemort-in-mirzapur",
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
  // no word captions: on-screen text only for what the voice does not say
  captions: false,
};
