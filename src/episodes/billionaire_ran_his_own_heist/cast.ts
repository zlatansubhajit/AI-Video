// Who appears: rig id -> bust card (and optional build, extras, head mask, scale).
// Cards come from the library (public/assets/v3/lib) or this video (public/assets/v3/billionaire_ran_his_own_heist).
import type { CharacterDef } from "../../engine/v3/cutout/types";

export const CAST: Record<string, CharacterDef> = {
  billionaire: { card: "billionaire", build: "stout", scale: 1.05 },
  boss: { card: "crew_boss_swat", torsoNoMirror: true },
  crew_a: { card: "crew_a_swat", torsoNoMirror: true },
  crew_b: { card: "crew_b_swat", torsoNoMirror: true },
  boss_plain: { card: "crew_boss" },
  crew_b_plain: { card: "crew_b" },
  boss_mask: { card: "crew_boss_bare", extras: ["ski_mask_black"] },
  crew_a_mask: { card: "crew_a_bare", extras: ["ski_mask_black"] },
  crew_b_mask: { card: "crew_b_bare", extras: ["ski_mask_black"] },
};
