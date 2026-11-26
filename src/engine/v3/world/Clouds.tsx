// Big soft cumulus clouds: white on top, grey-blue underneath, drifting 0.15 m/s on the global frame.
import * as THREE from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { Piece, WorldCtx, rng } from "./materials";

const SPAN = 440;

const cloudGeo = (seed: number) => {
  const r = rng(seed);
  const parts: THREE.BufferGeometry[] = [];
  const n = 7 + Math.floor(r() * 5);
  for (let i = 0; i < n; i++) {
    const t = (i / (n - 1)) * 2 - 1;
    const s = (1 - Math.abs(t) * 0.55) * (4.5 + r() * 3);
    const g = new THREE.IcosahedronGeometry(s, 3);
    g.translate(t * 13 + (r() - 0.5) * 3, s * 0.45 + (r() - 0.5) * 1.5, (r() - 0.5) * 5);
    parts.push(g);
  }
  const g = mergeGeometries(parts)!;
  const p = g.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i < p.count; i++) if (p.getY(i) < 0) p.setY(i, p.getY(i) * 0.25);
  const col = new Float32Array(p.count * 3);
  const lo = new THREE.Color("#b9c9e6"), hi = new THREE.Color("#ffffff"), c = new THREE.Color();
  for (let i = 0; i < p.count; i++) {
    c.copy(lo).lerp(hi, Math.min(1, Math.max(0, (p.getY(i) + 0.5) / 6)));
    col.set([c.r, c.g, c.b], i * 3);
  }
  g.setAttribute("color", new THREE.BufferAttribute(col, 3));
  return g;
};

export const buildClouds = (): Piece => {
  const root = new THREE.Group();
  const mat = new THREE.MeshBasicMaterial({ vertexColors: true, fog: false });
  const r = rng(137);
  const clouds = Array.from({ length: 12 }, (_, i) => {
    const m = new THREE.Mesh(cloudGeo(200 + i), mat);
    const x = -SPAN / 2 + ((i + r() * 0.6) / 12) * SPAN;
    const z = i % 4 === 3 ? 150 + r() * 70 : -120 - r() * 130;
    const y = 24 + r() * 34;
    const s = 0.7 + r() * 0.8;
    m.scale.setScalar(s);
    m.frustumCulled = false;
    root.add(m);
    return { m, x, y, z };
  });
  const tint = new THREE.Color();
  const update = (ctx: WorldCtx) => {
    for (const c of clouds) {
      const x = ((((c.x + (0.15 * ctx.frame) / 30 + SPAN / 2) % SPAN) + SPAN) % SPAN) - SPAN / 2;
      c.m.position.set(x, c.y, c.z);
    }
    mat.color.copy(tint.set(ctx.cloud)).multiplyScalar(ctx.night ? 1 : 1.04);
  };
  return { root, update };
};
