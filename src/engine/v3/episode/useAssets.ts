// Loads manifests, textures and fonts before the 3D canvas mounts (Remotion waits via delayRender).
import { useEffect, useState } from "react";
import { cancelRender, continueRender, delayRender, staticFile } from "remotion";
import { loadAssetSet } from "../cutout/manifest";
import { loadTextures, TextureBank } from "../cutout/textures";
import type { AssetSet } from "../cutout/types";
import { loadModels, ModelBank } from "../world/models";

export type V3Assets = { set: AssetSet; bank: TextureBank; models: ModelBank };

const FONTS: [string, string, string][] = [
  ["Fredoka", "fonts/fredoka-latin-600-normal.woff2", "600"],
  ["Fredoka", "fonts/fredoka-latin-700-normal.woff2", "700"],
  ["Rye", "fonts/rye-latin-400-normal.woff2", "400"],
];

let fontsReady: Promise<unknown> | null = null;
export const loadFonts = () => {
  if (!fontsReady) {
    fontsReady = Promise.all(
      FONTS.map(async ([family, file, weight]) => {
        const face = new FontFace(family, `url(${staticFile(file)})`, { weight });
        await face.load();
        (document.fonts as unknown as { add: (f: FontFace) => void }).add(face);
      }),
    );
  }
  return fontsReady;
};

/** `need` lists the asset ids whose textures the scene will use. */
export const useV3Assets = (slug: string | undefined, need: (set: AssetSet) => string[]): V3Assets | null => {
  const [data, setData] = useState<V3Assets | null>(null);
  const [handle] = useState(() => delayRender("v3 assets", { timeoutInMilliseconds: 110000 }));

  useEffect(() => {
    let alive = true;
    (async () => {
      const set = await loadAssetSet(slug);
      const ids = need(set);
      const isModel = (id: string) => set.assets[id]?.kind === "model";
      const [bank, models] = await Promise.all([loadTextures(set, ids.filter((id) => !isModel(id))), loadModels(set, ids.filter(isModel)), loadFonts()]);
      if (alive) setData({ set, bank, models });
    })().catch((e) => cancelRender(e));
    return () => {
      alive = false;
    };
    // the asset list of a composition never changes while it is mounted
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [slug]);

  useEffect(() => {
    if (data) continueRender(handle);
  }, [data, handle]);

  return data;
};
