// Sunflowers with broad leaves; heads face roughly +Z and sway gently on the global frame.
import * as THREE from "three";
import { Mats, Piece, WorldCtx, rng, shadowed } from "./materials";

export const buildSunflowers = (mats: Mats, spots: [number, number][], seed = 3): Piece => {
  const root = new THREE.Group();
  const stem = mats.flat("#4f8a2e");
  const leaf = mats.cutout("tex_leaf", "#4d9633");
  const face = mats.cutout("tex_sunflower_head", "#f6c420");
  const back = mats.flat("#5a7a28", { side: THREE.DoubleSide });
  const rand = rng(seed);
  const leafGeo = new THREE.PlaneGeometry(0.34, 0.4);
  leafGeo.translate(0, 0.19, 0);
  const headGeo = new THREE.PlaneGeometry(0.5, 0.5);
  const plants: { g: THREE.Group; phase: number }[] = [];
  for (const [x, z] of spots) {
    const g = new THREE.Group();
    const h = 1.0 + rand() * 0.55;
    g.position.set(x + (rand() - 0.5) * 0.18, 0, z + (rand() - 0.5) * 0.18);
    const s = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.032, h, 6), stem);
    s.position.y = h / 2;
    g.add(s);
    for (let k = 0; k < 4; k++) {
      const l = new THREE.Mesh(leafGeo, leaf);
      l.position.y = h * (0.2 + 0.16 * k);
      l.rotation.set(-0.35, rand() * 6.28, (k % 2 ? 1 : -1) * 1.05);
      g.add(l);
    }
    const head = new THREE.Group();
    head.position.set(0, h + 0.04, 0.05);
    head.rotation.set(-0.12 - rand() * 0.2, (rand() - 0.5) * 0.7, rand() * 6.28);
    const f = new THREE.Mesh(headGeo, face);
    const b = new THREE.Mesh(new THREE.CircleGeometry(0.13, 12), back);
    b.position.z = -0.012;
    head.add(f, b);
    const size = 0.8 + rand() * 0.4;
    head.scale.setScalar(size);
    g.add(head);
    shadowed(g);
    plants.push({ g, phase: rand() * 6.28 });
    root.add(g);
  }
  const update = (ctx: WorldCtx) => {
    for (const p of plants) p.g.rotation.z = 0.035 * Math.sin(ctx.frame / 22 + p.phase);
  };
  return { root, update };
};

/** evenly spaced spots along a segment */
export const rowSpots = (ax: number, az: number, bx: number, bz: number, step = 0.45): [number, number][] => {
  const n = Math.max(1, Math.round(Math.hypot(bx - ax, bz - az) / step));
  return Array.from({ length: n + 1 }, (_, i) => [ax + ((bx - ax) * i) / n, az + ((bz - az) * i) / n]);
};
