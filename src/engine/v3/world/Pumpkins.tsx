// Eight-rib pumpkins (lathe), with a short stem.
import * as THREE from "three";
import { Mats, Piece, instances, rng } from "./materials";

export const pumpkinGeo = () => {
  const pts = Array.from({ length: 13 }, (_, i) => {
    const a = (i / 12) * Math.PI;
    return new THREE.Vector2(Math.max(0.001, Math.sin(a) * (1 + 0.08 * Math.sin(a * 2))), -Math.cos(a) * 0.72 + 0.72 - 0.14 * Math.pow(Math.max(0, -Math.cos(a)), 8));
  });
  const g = new THREE.LatheGeometry(pts, 48);
  const p = g.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), z = p.getZ(i);
    const k = 0.9 + 0.1 * Math.pow(Math.abs(Math.cos(Math.atan2(z, x) * 4)), 0.4);
    p.setXYZ(i, x * k, p.getY(i), z * k);
  }
  g.computeVertexNormals();
  return g;
};

/** list entries: [x, y, z, radius] */
export const buildPumpkins = (mats: Mats, list: [number, number, number, number][]): Piece => {
  const root = new THREE.Group();
  const rand = rng(23);
  const spin = list.map(() => rand() * 6.28);
  root.add(instances(pumpkinGeo(), mats.flat("#e8821e", { roughness: 0.6 }), list.map(([x, y, z, r], i) => ({ p: [x, y, z], r: [0, spin[i], 0], s: [r, r, r] }))));
  const stem = new THREE.CylinderGeometry(0.09, 0.13, 0.38, 6);
  stem.translate(0.02, 0.16, 0);
  root.add(instances(stem, mats.flat("#5f7a2c"), list.map(([x, y, z, r], i) => ({ p: [x, y + r * 1.34, z], r: [0, spin[i], 0.22], s: [r, r, r] }))));
  return { root };
};
