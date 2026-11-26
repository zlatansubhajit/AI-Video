// Rail fences (weathered wood) and white picket fences along a polyline of [x, z] points.
import * as THREE from "three";
import { Mats, Piece, boxGeo, merged, rng } from "./materials";

type Line = [number, number][];

const walk = (line: Line, step: number, each: (x: number, z: number, angle: number, len: number, mid: [number, number]) => void) => {
  for (let i = 0; i + 1 < line.length; i++) {
    const [ax, az] = line[i], [bx, bz] = line[i + 1];
    const L = Math.hypot(bx - ax, bz - az);
    const n = Math.max(1, Math.round(L / step));
    for (let k = 0; k <= n; k++) {
      const t = k / n;
      each(ax + (bx - ax) * t, az + (bz - az) * t, -Math.atan2(bz - az, bx - ax), k < n ? L / n : 0, [ax + (bx - ax) * (t + 0.5 / n), az + (bz - az) * (t + 0.5 / n)]);
    }
  }
};

export const buildRailFence = (mats: Mats, lines: Line[], height = 0.95): Piece => {
  const root = new THREE.Group();
  const wood = mats.textured("tex_wood_planks", "#c8b49a");
  const geos: THREE.BufferGeometry[] = [];
  const r = rng(57);
  for (const line of lines) {
    walk(line, 1.8, (x, z, a, len, mid) => {
      const post = boxGeo(0.12, height + 0.06, 0.12, 1.2);
      post.rotateY(a);
      post.translate(x, (height + 0.06) / 2, z);
      geos.push(post);
      if (len > 0) {
        for (const h of [0.45, 0.82]) {
          const rail = boxGeo(len + 0.06, 0.09, 0.05, 1.2);
          rail.rotateZ((r() - 0.5) * 0.04);
          rail.rotateY(a);
          rail.translate(mid[0], h * height, mid[1]);
          geos.push(rail);
        }
      }
    });
  }
  root.add(merged(geos, wood));
  return { root };
};

export const buildPicketFence = (mats: Mats, lines: Line[], height = 0.8): Piece => {
  const root = new THREE.Group();
  const white = mats.flat("#f4f1ea");
  const geos: THREE.BufferGeometry[] = [];
  for (const line of lines) {
    walk(line, 0.2, (x, z, a, len, mid) => {
      const stake = boxGeo(0.09, height, 0.03);
      stake.rotateY(a);
      stake.translate(x, height / 2, z);
      geos.push(stake);
      const tip = new THREE.ConeGeometry(0.063, 0.1, 4);
      tip.rotateY(a + Math.PI / 4);
      tip.translate(x, height + 0.05, z);
      geos.push(tip.toNonIndexed());
      if (len > 0) {
        for (const h of [0.25, 0.65]) {
          const rail = boxGeo(len + 0.02, 0.07, 0.025);
          rail.rotateY(a);
          rail.translate(mid[0], h * height, mid[1]);
          geos.push(rail);
        }
      }
    });
  }
  root.add(merged(geos.map((g) => (g.index ? g.toNonIndexed() : g)), white));
  return { root };
};
