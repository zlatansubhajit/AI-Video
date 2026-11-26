// Porch deck in front of the cottage: posts, railings, three steps, rocking chair, table with a cash box,
// shovel rack with a painted price board, pumpkins. Origin at the middle of the wall it leans on.
import * as THREE from "three";
import { Mats, Piece, WorldCtx, box, canvasTexture, rod, shadowed } from "./materials";
import { buildPumpkins } from "./Pumpkins";
import { CHAIR, DECK_Y } from "./anchors";

const W = 6.4, D = 2.5;

const priceBoard = (text: string) =>
  canvasTexture(512, 300, (g) => {
    g.fillStyle = "#e9d9b0";
    g.fillRect(0, 0, 512, 300);
    g.strokeStyle = "#6b4426";
    g.lineWidth = 22;
    g.strokeRect(11, 11, 490, 278);
    g.fillStyle = "#4a2c18";
    g.textAlign = "center";
    g.textBaseline = "middle";
    const lines = text.split("\n");
    lines.forEach((l, i) => {
      let size = 96;
      do {
        g.font = `400 ${size}px Rye, serif`;
        size -= 4;
      } while (g.measureText(l).width > 440 && size > 24);
      g.fillText(l, 256, 150 + (i - (lines.length - 1) / 2) * 108);
    });
  });

export const buildPorch = (mats: Mats, priceText = "SHOVELS\n$2"): Piece => {
  const root = new THREE.Group();
  const planks = mats.textured("tex_wood_planks");
  const white = mats.flat("#f4efe4");
  const dark = mats.flat("#6e4a2c");
  box(root, planks, W, 0.12, D, 0, DECK_Y - 0.06, D / 2, 1.6);
  box(root, dark, W, DECK_Y - 0.12, 0.08, 0, (DECK_Y - 0.12) / 2, D - 0.05);
  for (let k = 0; k < 3; k++) box(root, planks, 1.3, (DECK_Y * (3 - k)) / 4, 0.28, 0.55, (DECK_Y * (3 - k)) / 8, D + 0.14 + 0.28 * k, 1.6);
  for (const x of [-W / 2 + 0.1, -1.8, 1.35, W / 2 - 0.1]) box(root, white, 0.13, 2.45, 0.13, x, DECK_Y + 1.22, D - 0.1);
  // roof over the porch
  const roof = box(root, mats.textured("tex_roof_tiles_grey"), W + 0.4, 0.1, D + 0.35, 0, DECK_Y + 2.72, D / 2, 3.0);
  roof.rotation.x = 0.13;
  box(root, white, W + 0.3, 0.14, 0.14, 0, DECK_Y + 2.5, D - 0.1);
  // side rails
  for (const x of [-W / 2 + 0.1, W / 2 - 0.1]) {
    box(root, white, 0.08, 0.08, D - 0.2, x, DECK_Y + 0.9, D / 2 - 0.05);
    for (let k = 0; k < 7; k++) box(root, white, 0.045, 0.86, 0.045, x, DECK_Y + 0.45, 0.25 + k * 0.33);
  }

  // rocking chair, side-on, facing +x; pivots with the sitter
  const chair = new THREE.Group();
  chair.position.set(CHAIR.x, DECK_Y, CHAIR.z - 0.32);
  const wood = mats.flat("#a5683a", { roughness: 0.7 });
  const seatY = 0.43;
  box(chair, wood, 0.56, 0.06, 0.5, 0.06, seatY, 0);
  for (const z of [-0.22, 0.22]) {
    rod(chair, wood, [-0.2, seatY, z], [-0.38, 1.22, z], 0.03);
    rod(chair, wood, [-0.2, seatY, z], [-0.24, 0.07, z], 0.028);
    rod(chair, wood, [0.28, seatY, z], [0.3, 0.07, z], 0.028);
    rod(chair, wood, [-0.27, 0.74, z], [0.28, 0.66, z], 0.025);
    rod(chair, wood, [0.28, seatY, z], [0.28, 0.66, z], 0.02);
    const rocker = shadowed(new THREE.Mesh(new THREE.TorusGeometry(1.0, 0.028, 6, 24, 0.86), wood));
    rocker.rotation.z = -Math.PI / 2 - 0.43;
    rocker.position.set(0.02, 1.02, z);
    chair.add(rocker);
  }
  for (const y of [0.72, 0.9, 1.08]) box(chair, wood, 0.04, 0.07, 0.46, -0.2 - (y - seatY) * 0.22, y, 0);
  root.add(chair);

  // table + cash box
  const tx = CHAIR.x + 0.9;
  box(root, wood, 0.62, 0.06, 0.55, tx, DECK_Y + 0.55, 1.2);
  rod(root, wood, [tx, DECK_Y, 1.2], [tx, DECK_Y + 0.53, 1.2], 0.05);
  const green = mats.flat("#3f7a4a", { roughness: 0.55, metalness: 0.2 });
  box(root, green, 0.3, 0.12, 0.22, tx, DECK_Y + 0.64, 1.2);
  const lid = box(root, green, 0.3, 0.025, 0.22, tx, DECK_Y + 0.8, 1.07);
  lid.rotation.x = -1.15;
  const gold = mats.flat("#f2c436", { metalness: 0.6, roughness: 0.35 });
  for (let k = 0; k < 6; k++) {
    const c = shadowed(new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.014, 14), gold));
    c.position.set(tx - 0.09 + 0.036 * k, DECK_Y + 0.71 + (k % 2) * 0.008, 1.2 + (k % 3) * 0.03 - 0.03);
    root.add(c);
  }

  // shovel rack with a price board
  const rx = 0.85;
  box(root, dark, 1.3, 0.08, 0.12, rx, DECK_Y + 0.95, 0.35);
  for (const dx of [-0.6, 0.6]) box(root, dark, 0.08, 1.0, 0.1, rx + dx, DECK_Y + 0.5, 0.35);
  const steel = mats.flat("#a8b2be", { metalness: 0.5, roughness: 0.45 });
  for (let k = 0; k < 4; k++) {
    const x = rx - 0.42 + 0.28 * k;
    rod(root, mats.flat("#b0763e"), [x, DECK_Y + 0.26, 0.55], [x, DECK_Y + 1.22, 0.34], 0.022);
    const blade = box(root, steel, 0.17, 0.26, 0.025, x, DECK_Y + 0.15, 0.57);
    blade.rotation.x = -0.2;
  }
  const sign = shadowed(new THREE.Mesh(new THREE.PlaneGeometry(1.0, 0.59), new THREE.MeshStandardMaterial({ map: priceBoard(priceText), roughness: 0.9 })));
  sign.position.set(rx, DECK_Y + 1.62, 0.2);
  root.add(sign);

  root.add(buildPumpkins(mats, [[-2.75, DECK_Y, 2.0, 0.23], [-2.45, DECK_Y, 2.2, 0.15], [2.8, 0, 3.0, 0.3], [3.2, 0, 2.7, 0.2]]).root);

  const update = (ctx: WorldCtx) => {
    chair.rotation.z = ctx.state.chairRock ?? 0.02 * Math.sin(ctx.frame / 40);
  };
  return { root, update };
};
