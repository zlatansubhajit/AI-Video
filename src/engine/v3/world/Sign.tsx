// The story sign: a framed plank board on two posts with painted golden western lettering and drips.
import * as THREE from "three";
import { Mats, Piece, WorldCtx, box, boxGeo, canvasTexture, rng, shadowed } from "./materials";

export const SIGN = { w: 1.6, h: 1.0, centerY: 1.02 };

const paintFace = (mats: Mats, text: string) =>
  canvasTexture(1024, 640, (g) => {
    const wood = mats.bank.get("tex_sign_wood_blank")?.image as CanvasImageSource | undefined;
    if (wood) g.drawImage(wood, 0, 0, 1024, 640);
    else {
      g.fillStyle = "#6e4a2c";
      g.fillRect(0, 0, 1024, 640);
    }
    let lines = text.split("\n");
    if (lines.length === 1) {
      const words = text.split(" ");
      const half = Math.ceil(words.length / 2);
      lines = words.length > 1 ? [words.slice(0, half).join(" "), words.slice(half).join(" ")] : words;
    }
    let size = 190;
    do {
      g.font = `400 ${size}px Rye, serif`;
      size -= 4;
    } while ((Math.max(...lines.map((l) => g.measureText(l).width)) > 880 || size * 1.2 * lines.length > 500) && size > 30);
    g.textAlign = "center";
    g.textBaseline = "middle";
    const lh = size * 1.28;
    lines.forEach((l, i) => {
      const y = 330 + (i - (lines.length - 1) / 2) * lh;
      g.lineJoin = "round";
      g.lineWidth = 18;
      g.strokeStyle = "#3a2413";
      g.strokeText(l, 512, y);
      g.lineWidth = 7;
      g.strokeStyle = "#b8860b";
      g.strokeText(l, 512, y);
      g.fillStyle = "#f3c33c";
      g.fillText(l, 512, y);
    });
    // paint drips under the letters
    const r = rng(text.length * 13 + 5);
    const n = 6 + Math.floor(r() * 5);
    g.fillStyle = "#f3c33c";
    for (let i = 0; i < n; i++) {
      const li = Math.floor(r() * lines.length);
      const half = g.measureText(lines[li]).width / 2;
      const x = 512 - half + r() * half * 2;
      const y = 330 + (li - (lines.length - 1) / 2) * lh + size * 0.28;
      const len = 18 + r() * 46, w = 6 + r() * 6;
      g.beginPath();
      g.moveTo(x - w / 2, y);
      g.lineTo(x - w / 3, y + len);
      g.arc(x, y + len, w / 3, Math.PI, 0, true);
      g.lineTo(x + w / 2, y);
      g.fill();
    }
  });

export const buildSign = (mats: Mats, text: string): Piece => {
  const root = new THREE.Group();
  const sway = new THREE.Group(); // pivots at ground level
  root.add(sway);
  const wood = mats.textured("tex_wood_planks", "#9a7250");
  for (const x of [-SIGN.w * 0.38, SIGN.w * 0.38]) box(sway, wood, 0.13, SIGN.centerY + SIGN.h * 0.42, 0.11, x, (SIGN.centerY + SIGN.h * 0.42) / 2, -0.09, 1.2);
  const edge = mats.textured("tex_wood_planks", "#7c5334");
  const face = new THREE.MeshStandardMaterial({ map: paintFace(mats, text), roughness: 0.85 });
  const geo = boxGeo(SIGN.w, SIGN.h, 0.09, 1.2);
  const uv = geo.attributes.uv as THREE.BufferAttribute;
  for (const f of [4, 5]) {
    const base = f * 4;
    const u = [0, 1, 0, 1], v = [1, 1, 0, 0];
    for (let i = 0; i < 4; i++) uv.setXY(base + i, u[i], v[i]);
  }
  const board = shadowed(new THREE.Mesh(geo, [edge, edge, edge, edge, face, edge]));
  board.position.y = SIGN.centerY;
  sway.add(board);
  const update = (ctx: WorldCtx) => {
    sway.rotation.z = ((ctx.state.signShake ?? 0) * Math.PI) / 180;
  };
  return { root, update };
};
