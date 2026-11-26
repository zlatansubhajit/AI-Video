// Red barn with a gambrel roof, white trim and one window that glows at night.
import * as THREE from "three";
import { Mats, Piece, WorldCtx, box, rod, shadowed } from "./materials";
import { buildWindow } from "./Cottage";

export const buildBarn = (mats: Mats): Piece => {
  const root = new THREE.Group();
  const red = mats.textured("tex_barn_boards_red");
  const white = mats.flat("#f1ece2");
  const W = 7, D = 5, H = 3.2;
  box(root, red, W, H, D, 0, H / 2, 0, 2.2);
  const s = new THREE.Shape();
  const pts: [number, number][] = [[-W / 2, 0], [-W * 0.36, 1.5], [0, 2.35], [W * 0.36, 1.5], [W / 2, 0]];
  s.moveTo(...pts[0]);
  for (const p of pts.slice(1)) s.lineTo(...p);
  const gable = new THREE.ShapeGeometry(s);
  const uv = gable.attributes.uv as THREE.BufferAttribute;
  for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) / 2.2, uv.getY(i) / 2.2);
  const front = shadowed(new THREE.Mesh(gable, red));
  front.position.set(0, H, D / 2);
  root.add(front);
  const roof = mats.textured("tex_roof_tiles_grey", "#8d7f86");
  for (let i = 0; i + 1 < pts.length; i++) {
    const [ax, ay] = pts[i], [bx, by] = pts[i + 1];
    const len = Math.hypot(bx - ax, by - ay);
    const slab = box(root, roof, len + 0.18, 0.12, D + 0.5, (ax + bx) / 2, H + (ay + by) / 2 + 0.07, 0, 3);
    slab.rotation.z = Math.atan2(by - ay, bx - ax);
    rod(root, white, [ax, H + ay, D / 2 + 0.24], [bx, H + by, D / 2 + 0.24], 0.07, 4);
  }
  // door with a white X
  box(root, mats.textured("tex_barn_boards_red", "#c99"), 2.4, 2.4, 0.06, 0, 1.2, D / 2 + 0.02, 2.2);
  for (const [a, b] of [[[-1.2, 0], [1.2, 2.4]], [[1.2, 0], [-1.2, 2.4]], [[-1.2, 2.4], [1.2, 2.4]], [[-1.2, 0], [-1.2, 2.4]], [[1.2, 0], [1.2, 2.4]], [[0, 0], [0, 2.4]]] as const) {
    rod(root, white, [a[0], a[1], D / 2 + 0.08], [b[0], b[1], D / 2 + 0.08], 0.05, 4);
  }
  for (const x of [-W / 2, W / 2]) box(root, white, 0.14, H, 0.14, x, H / 2, D / 2);
  const glass = [buildWindow(mats, root, 0, H + 0.9, D / 2, 0.9, 0.9), buildWindow(mats, root, 2.4, 1.6, D / 2, 0.8, 0.9)];
  const update = (ctx: WorldCtx) => {
    for (const g of glass) g.emissiveIntensity = ctx.glow;
  };
  return { root, update };
};
