// Stage glue for the desert object kinds (thumper, worm_spin): builds the piece from the resolved object.
import { Mats, Piece } from "./materials";
import { buildThumper } from "./Thumper";
import { buildWormSpin } from "./WormSpin";
import { buildWormRise } from "./WormRise";
import type { ResolvedObject } from "../episode/resolve";

export const DESERT_TEXTURES = ["prop_worm_capchain", "worm_rise", "worm_rise_capchain", "worm_pretzel", "prop_cap_red", "prop_chain_gold"];

export const buildDesertObject = (mats: Mats, o: ResolvedObject): Piece | null => {
  const fr = o.fr ?? {};
  if (o.def.type === "thumper") {
    const slide: [number, number, number] | undefined = o.to && [o.to[0] - o.at[0], o.to[1] - o.at[1], o.to[2] - o.at[2]];
    return buildThumper(mats, () => ({ openAt: fr.openAt, pressAt: fr.pressAt, beatFrom: fr.beatFrom, dim: fr.dim, from: fr.from, until: fr.until, slide }));
  }
  if (o.def.type === "worm_spin") {
    const h = o.def.height;
    return buildWormSpin(mats, () => ({ from: fr.from, freezeAt: fr.freezeAt, spinAgainAt: fr.spinAgainAt, height: h, pretzelAt: fr.pretzelAt, pretzelUntil: fr.pretzelUntil }));
  }
  if (o.def.type === "worm_rise") {
    const d = o.def;
    return buildWormRise(mats, () => ({ height: d.height ?? 9, riseAt: fr.riseAt, riseFrames: d.riseFrames ?? 12, shake: d.shake ?? 0.35, capAt: fr.capAt, dropAt: fr.dropAt, dropFrom: d.dropFrom ?? 1.2, dropFrames: d.dropFrames ?? (fr.capAt !== undefined && fr.dropAt !== undefined ? Math.max(1, fr.capAt - fr.dropAt) : 5), slapAt: fr.slapAt, slapDir: d.slapDir }));
  }
  return null;
};
