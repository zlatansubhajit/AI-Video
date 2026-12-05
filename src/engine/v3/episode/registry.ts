// Every v3 video. Adding one = one folder in src/episodes/<slug>/ plus one import and one entry here.
// Root.tsx registers each as "<id>" (1080x1920) and "<id>Draft" (540x960).
import type { EpisodeV3Def } from "./types";
import { BILLIONAIRE_RAN_HIS_OWN_HEIST } from "../../../episodes/billionaire_ran_his_own_heist";
import { TWO_CUPS_BOTH_POISONED } from "../../../episodes/two_cups_both_poisoned";

export const V3_EPISODES: EpisodeV3Def[] = [
  TWO_CUPS_BOTH_POISONED,
  BILLIONAIRE_RAN_HIS_OWN_HEIST,
];
