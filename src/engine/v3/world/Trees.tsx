// Broadleaf trees: a trunk and a cluster of soft foliage blobs.
import * as THREE from "three";
import { Mats, Piece, instances, rng } from "./materials";

/** entries: [x, z, height] */
export const buildTrees = (mats: Mats, list: [number, number, number][], seed = 9): Piece => {
  const root = new THREE.Group();
  const r = rng(seed);
  const trunks: Parameters<typeof instances>[2] = [];
  const leaves: Parameters<typeof instances>[2][] = [[], [], []];
  for (const [x, z, h] of list) {
    trunks.push({ p: [x, h * 0.28, z], s: [h * 0.06, h * 0.56, h * 0.06] });
    for (let k = 0; k < 7; k++) {
      const a = r() * 6.28, d = r() * h * 0.25, s = h * (0.17 + r() * 0.1);
      leaves[k % 3].push({ p: [x + Math.cos(a) * d, h * (0.55 + r() * 0.35), z + Math.sin(a) * d], r: [r() * 3, r() * 3, 0], s: [s, s * 0.9, s] });
    }
  }
  root.add(instances(new THREE.CylinderGeometry(0.7, 1, 1, 7), mats.flat("#7a5334"), trunks));
  const ball = new THREE.IcosahedronGeometry(1, 2);
  ["#4f8f34", "#66a83c", "#3f7a2e"].forEach((c, i) => root.add(instances(ball, mats.flat(c, { roughness: 0.95 }), leaves[i])));
  return { root };
};
