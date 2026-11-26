// Loads the asset manifests: the shared library, then a video's own assets on top. When the library has
// not been generated yet, the git-ignored stand-in art (scripts/v3/make_placeholders.py) is used instead and
// the episode is watermarked.
import { staticFile } from "remotion";
import type { AssetRec, AssetSet } from "./types";

type Manifest = { version: number; assets: Record<string, Omit<AssetRec, "url">>; refSize?: Record<string, number> };

const fetchManifest = async (dir: string): Promise<Manifest | null> => {
  try {
    const r = await fetch(staticFile(`assets/v3/${dir}/manifest.json`));
    if (!r.ok) return null;
    return (await r.json()) as Manifest;
  } catch {
    return null;
  }
};

export async function loadAssetSet(slug?: string): Promise<AssetSet> {
  const set: AssetSet = { assets: {}, refSize: {}, placeholder: false };
  const add = (m: Manifest | null, dir: string) => {
    if (!m) return false;
    for (const [id, rec] of Object.entries(m.assets)) set.assets[id] = { ...rec, url: staticFile(`assets/v3/${dir}/${rec.file}`) } as AssetRec;
    Object.assign(set.refSize, m.refSize ?? {});
    return true;
  };
  const lib = await fetchManifest("lib");
  const complete = !!lib && Object.values(lib.assets).some((a) => a.kind === "bust") && Object.keys(lib.refSize ?? {}).length === 4;
  if (!complete) {
    set.placeholder = add(await fetchManifest("_placeholder"), "_placeholder");
  }
  add(lib, "lib");
  if (slug) add(await fetchManifest(slug), slug);
  if (Object.keys(set.assets).length === 0) {
    throw new Error("No v3 assets found. Generate the library (assets_src/v3/lib/ASSETS_REQUEST.md) and ingest it, or run scripts/v3/make_placeholders.py.");
  }
  return set;
}

export const asset = (set: AssetSet, id: string): AssetRec => {
  const a = set.assets[id];
  if (!a) throw new Error(`v3 asset "${id}" is not in any manifest`);
  return a;
};
