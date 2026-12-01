// Who appears: rig id -> bust card (and optional build, extras, head mask, scale).
// Cards come from the library (public/assets/v3/lib) or this video (public/assets/v3/two_cups_both_poisoned).
import type { CharacterDef } from "../../engine/v3/cutout/types";

export const CAST: Record<string, CharacterDef> = {
  // the mask spans the whole face; its eye holes (found at ingest) place it and space the eyes
  stranger: { card: "stranger", extras: ["eye_mask_black"] },
  genius: { card: "genius", scale: 0.8 },
  princess_blind: { card: "princess", extras: ["blindfold"] },
  princess: { card: "princess" },
};
