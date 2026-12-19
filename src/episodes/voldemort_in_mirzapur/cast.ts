// Who appears: rig id -> bust card (and optional build, extras, head mask, scale).
// Cards come from the library (public/assets/v3/lib) or this video (public/assets/v3/voldemort_in_mirzapur).
import type { CharacterDef } from "../../engine/v3/cutout/types";

export const CAST: Record<string, CharacterDef> = {
  dark_lord: { card: "dark_wizard" },
  // bare arms and legs in his own skin (a gym vest over shorts); the card is long, so he is scaled to 1.9 m
  guddu: { card: "gym_bro_vest", scale: 0.81, limbs: { width: 1.8, color: "#c8966f" } },
  munna: { card: "munna" },
  kaleen: { card: "village_boss_shawl" },
};
