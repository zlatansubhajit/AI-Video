// Image -> three.js texture, loaded up front (under delayRender) so every frame draws complete art.
import * as THREE from "three";
import type { AssetSet } from "./types";

export type TextureBank = Map<string, THREE.Texture>;

const loadImage = (url: string) =>
  new Promise<HTMLImageElement>((resolve, reject) => {
    const im = new Image();
    im.crossOrigin = "anonymous";
    im.onload = () => resolve(im);
    im.onerror = () => reject(new Error("cannot load " + url));
    im.src = url;
  });

export async function loadTextures(set: AssetSet, ids: Iterable<string>): Promise<TextureBank> {
  const bank: TextureBank = new Map();
  await Promise.all(
    [...new Set(ids)].map(async (id) => {
      const a = set.assets[id];
      if (!a) return;
      const t = new THREE.Texture(await loadImage(a.url));
      t.colorSpace = THREE.SRGBColorSpace;
      t.anisotropy = 8;
      t.generateMipmaps = true;
      t.minFilter = THREE.LinearMipmapLinearFilter;
      t.magFilter = THREE.LinearFilter;
      t.needsUpdate = true;
      bank.set(id, t);
    }),
  );
  return bank;
}

let whiteTex: THREE.DataTexture | null = null;
/** 1x1 white: lets untextured limbs share the card shader (which needs a map) */
export const white = () => {
  if (!whiteTex) {
    whiteTex = new THREE.DataTexture(new Uint8Array([255, 255, 255, 255]), 1, 1);
    whiteTex.colorSpace = THREE.SRGBColorSpace;
    whiteTex.needsUpdate = true;
  }
  return whiteTex;
};

let discTex: THREE.CanvasTexture | null = null;
/** hard-edged contact shadow of the flat look */
export const discTexture = () => {
  if (!discTex) {
    const c = document.createElement("canvas");
    c.width = c.height = 256;
    const g = c.getContext("2d")!;
    g.arc(128, 128, 124, 0, 2 * Math.PI);
    g.fill();
    discTex = new THREE.CanvasTexture(c);
    discTex.anisotropy = 8;
  }
  return discTex;
};

let blobTex: THREE.CanvasTexture | null = null;
/** soft round contact shadow: black with alpha falling off towards the rim */
export const blobTexture = () => {
  if (!blobTex) {
    const c = document.createElement("canvas");
    c.width = c.height = 128;
    const g = c.getContext("2d")!;
    const r = g.createRadialGradient(64, 64, 6, 64, 64, 62);
    r.addColorStop(0, "rgba(0,0,0,1)");
    r.addColorStop(0.6, "rgba(0,0,0,0.65)");
    r.addColorStop(1, "rgba(0,0,0,0)");
    g.fillStyle = r;
    g.fillRect(0, 0, 128, 128);
    blobTex = new THREE.CanvasTexture(c);
  }
  return blobTex;
};
