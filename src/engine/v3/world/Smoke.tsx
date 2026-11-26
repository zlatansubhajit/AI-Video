// Chimney smoke: a puff every 18 frames, rising 0.5 m/s, growing 0.3 -> 1.2 m and fading over 90 frames.
import * as THREE from "three";
import { Piece, WorldCtx, rng } from "./materials";

export const buildSmoke = (): Piece => {
  const root = new THREE.Group();
  const geo = new THREE.IcosahedronGeometry(0.5, 2);
  const puffs = Array.from({ length: 6 }, () => {
    const m = new THREE.Mesh(geo, new THREE.MeshLambertMaterial({ color: "#f4f2ee", emissive: "#8c8a88", transparent: true, depthWrite: false }));
    root.add(m);
    return m;
  });
  const update = (ctx: WorldCtx) => {
    const newest = Math.floor(ctx.frame / 18);
    puffs.forEach((m, i) => {
      const born = newest - i;
      const age = ctx.frame - born * 18;
      const u = age / 90;
      m.visible = u < 1;
      if (!m.visible) return;
      const r = rng(born + 1000);
      const drift = (age / 30) * 0.22;
      m.position.set(drift + (r() - 0.5) * 0.15 + Math.sin(age / 17 + born) * 0.07, (age / 30) * 0.5, (r() - 0.5) * 0.12);
      const s = 0.3 + 0.9 * u;
      m.scale.setScalar(s);
      const mat = m.material as THREE.MeshLambertMaterial;
      mat.opacity = 0.75 * Math.min(1, age / 8) * (1 - u);
      mat.emissive.setScalar(ctx.night ? 0.02 : 0.25);
    });
  };
  return { root, update };
};
