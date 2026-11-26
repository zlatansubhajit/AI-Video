// Macro set for inserts: a plank table (top at y = 0.75) in a warm, soft room.
import * as THREE from "three";
import { Mats, Piece, box, rng, shadowed } from "./materials";
import { TABLE_Y } from "./anchors";

export const buildTabletop = (mats: Mats): Piece => {
  const root = new THREE.Group();
  box(root, mats.textured("tex_wood_planks", "#d9b08a"), 3.4, 0.09, 1.9, 0, TABLE_Y - 0.045, 0, 1.1);
  for (const x of [-1.55, 1.55]) for (const z of [-0.8, 0.8]) box(root, mats.textured("tex_wood_planks", "#8a6448"), 0.14, TABLE_Y - 0.09, 0.14, x, (TABLE_Y - 0.09) / 2, z, 1.1);
  // floor and back wall
  box(root, mats.textured("tex_wood_planks", "#7a5a44"), 14, 0.1, 10, 0, -0.05, -1, 1.6);
  box(root, mats.textured("tex_plaster_white", "#c89a72"), 14, 6, 0.1, 0, 3, -3.6, 2.2);
  // shelf with jars, kept blurry by the shot's depth of field
  const shelf = mats.textured("tex_wood_planks", "#6e4a30");
  const r = rng(83);
  const colours = ["#c0563a", "#d8a23a", "#5a8a5a", "#4a6f9a", "#e6ddc8"];
  for (const y of [1.25, 2.15]) {
    box(root, shelf, 5.2, 0.07, 0.34, 0, y, -3.38, 1.1);
    for (let x = -2.3; x < 2.4; x += 0.34 + r() * 0.2) {
      const h = 0.18 + r() * 0.3, rad = 0.07 + r() * 0.07;
      const jar = shadowed(new THREE.Mesh(new THREE.CylinderGeometry(rad * 0.85, rad, h, 14), mats.flat(colours[Math.floor(r() * colours.length)], { roughness: 0.4 })));
      jar.position.set(x, y + 0.035 + h / 2, -3.36);
      root.add(jar);
    }
  }
  return { root };
};
