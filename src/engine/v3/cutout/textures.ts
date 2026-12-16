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

// ---------------- relight (CharacterDef.relight): normal maps from the art's own silhouette ----------------
// Drawn parts carry no depth, so their form is inferred: the silhouette is inflated into a rounded bevel (height
// from the distance to the edge, a quarter circle `bevel` px wide), and the slope of that height is the normal.
// Inside the bevel the part is flat (faces the lens); toward the outline it rolls away, so a lamp on the left lights
// the left cheek and shoulder and the far edge falls into shade. Computed once per texture, on a copy at most 384 px.

/** squared 1D distance transform (Felzenszwalb & Huttenlocher), in place over f[0..n) with stride s */
const dt1 = (f: Float32Array, o: number, s: number, n: number, d: Float32Array, v: Int32Array, z: Float32Array) => {
  let k = 0;
  v[0] = 0; z[0] = -1e20; z[1] = 1e20;
  for (let q = 1; q < n; q++) {
    let x = ((f[o + q * s] + q * q) - (f[o + v[k] * s] + v[k] * v[k])) / (2 * q - 2 * v[k]);
    while (x <= z[k]) { k--; x = ((f[o + q * s] + q * q) - (f[o + v[k] * s] + v[k] * v[k])) / (2 * q - 2 * v[k]); }
    k++; v[k] = q; z[k] = x; z[k + 1] = 1e20;
  }
  k = 0;
  for (let q = 0; q < n; q++) {
    while (z[k + 1] < q) k++;
    d[q] = (q - v[k]) * (q - v[k]) + f[o + v[k] * s];
  }
  for (let q = 0; q < n; q++) f[o + q * s] = d[q];
};

/** Euclidean distance (px) from every opaque pixel to the nearest transparent one; 0 outside */
export const edgeDistance = (alpha: Float32Array, w: number, h: number) => {
  const f = new Float32Array(w * h);
  for (let i = 0; i < w * h; i++) f[i] = alpha[i] > 0.5 ? 1e10 : 0;
  const n = Math.max(w, h), d = new Float32Array(n), v = new Int32Array(n), z = new Float32Array(n + 1);
  for (let x = 0; x < w; x++) dt1(f, x, w, h, d, v, z);
  for (let y = 0; y < h; y++) dt1(f, y * w, 1, w, d, v, z);
  for (let i = 0; i < w * h; i++) f[i] = Math.sqrt(f[i]);
  return f;
};

/** box blur, radius r, two passes each way (about a Gaussian) */
const blur = (a: Float32Array, w: number, h: number, r: number) => {
  if (r < 1) return a;
  const t = new Float32Array(a.length);
  for (let pass = 0; pass < 2; pass++) {
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      let s = 0, c = 0;
      for (let k = -r; k <= r; k++) { const xx = x + k; if (xx >= 0 && xx < w) { s += a[y * w + xx]; c++; } }
      t[y * w + x] = s / c;
    }
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      let s = 0, c = 0;
      for (let k = -r; k <= r; k++) { const yy = y + k; if (yy >= 0 && yy < h) { s += t[yy * w + x]; c++; } }
      a[y * w + x] = s / c;
    }
  }
  return a;
};

/** tangent-space normals (RGBA bytes, top row first) of an inflated silhouette; bevel in px of this image */
export const inflateNormals = (alpha: Float32Array, w: number, h: number, bevel: number) => {
  const d = edgeDistance(alpha, w, h);
  const ht = new Float32Array(w * h);
  for (let i = 0; i < w * h; i++) {
    if (d[i] <= 0) continue;
    const t = Math.min(d[i] / bevel, 1);                     // 0 at the outline, 1 on the flat top
    ht[i] = bevel * Math.sqrt(1 - (1 - t) * (1 - t));        // quarter circle: steep at the edge, level inside
  }
  blur(ht, w, h, Math.max(1, Math.round(bevel * 0.18)));    // smooths the distance field's medial-axis creases (they read as blotches)
  const out = new Uint8Array(w * h * 4);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const i = y * w + x;
    let nx = 0, ny = 0, nz = 1;
    if (alpha[i] > 0.02) {
      const l = ht[y * w + Math.max(x - 1, 0)], r = ht[y * w + Math.min(x + 1, w - 1)];
      const u = ht[Math.max(y - 1, 0) * w + x], b = ht[Math.min(y + 1, h - 1) * w + x];
      nx = -(r - l) / 2; ny = (b - u) / 2;                    // image rows run down, tangent +y runs up: -dh/dy_up = (b - u) / 2
      const m = Math.hypot(nx, ny, 1);
      nx /= m; ny /= m; nz = 1 / m;
    }
    out[i * 4] = Math.round((nx * 0.5 + 0.5) * 255);
    out[i * 4 + 1] = Math.round((ny * 0.5 + 0.5) * 255);
    out[i * 4 + 2] = Math.round((nz * 0.5 + 0.5) * 255);
    out[i * 4 + 3] = 255;
  }
  return out;
};

const normalCache = new Map<string, THREE.Texture>();
/** the normal map of a part's art (cached per texture and bevel); bevelFrac = bevel as a share of the image width */
export const normalMapOf = (tex: THREE.Texture, bevelFrac: number): THREE.Texture => {
  const key = tex.uuid + ":" + bevelFrac.toFixed(3);
  const hit = normalCache.get(key);
  if (hit) return hit;
  const img = tex.image as HTMLImageElement | HTMLCanvasElement;
  const iw = (img as HTMLImageElement).naturalWidth || img.width, ih = (img as HTMLImageElement).naturalHeight || img.height;
  const k = Math.min(1, 384 / Math.max(iw, ih));
  const w = Math.max(2, Math.round(iw * k)), h = Math.max(2, Math.round(ih * k));
  const c = document.createElement("canvas");
  c.width = w; c.height = h;
  const g = c.getContext("2d", { willReadFrequently: true })!;
  g.drawImage(img, 0, 0, w, h);
  const px = g.getImageData(0, 0, w, h).data;
  const alpha = new Float32Array(w * h);
  for (let i = 0; i < w * h; i++) alpha[i] = px[i * 4 + 3] / 255;
  const data = inflateNormals(alpha, w, h, Math.max(2, bevelFrac * w));
  c.width = w; // reuse the canvas as the texture image (keeps three's default flipY like the colour map)
  const id = g.createImageData(w, h);
  id.data.set(data);
  g.putImageData(id, 0, 0);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.NoColorSpace;
  t.generateMipmaps = true;
  t.minFilter = THREE.LinearMipmapLinearFilter;
  t.magFilter = THREE.LinearFilter;
  normalCache.set(key, t);
  return t;
};

let flatN: THREE.DataTexture | null = null;
/** 1 x 1 normal map (1, 1, 1): with material.normalScale = (nx / nz, ny / nz) a small sprite (an eye, the mouth, a
 *  moustache) takes one fixed normal, the head dome's normal where it sits */
export const flatNormal = () => {
  if (!flatN) {
    flatN = new THREE.DataTexture(new Uint8Array([255, 255, 255, 255]), 1, 1);
    flatN.colorSpace = THREE.NoColorSpace;
    flatN.needsUpdate = true;
  }
  return flatN;
};
