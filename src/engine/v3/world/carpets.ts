// Hand-knotted carpets painted in code: the flat pattern (2:3) and the spiral end of a rolled one.
import { canvasTexture, rng } from "./materials";

const TAU = Math.PI * 2;
export type CarpetColors = { field: string; border: string; gold: string; dark: string };
export const CARPETS: CarpetColors[] = [
  { field: "#a3222c", border: "#1f2f66", gold: "#e9b44a", dark: "#5c0f1c" },
  { field: "#24397a", border: "#8e1f2b", gold: "#f0c768", dark: "#141f48" },
  { field: "#d9822b", border: "#7c1c2c", gold: "#f7dc98", dark: "#8a3f14" },
  { field: "#1f6b5c", border: "#8f2433", gold: "#ecc15c", dark: "#0f3a34" },
];

/** 512 x 768: fringe, a border of rosettes, a field with a medallion, corner pieces and small flowers */
export const carpetTexture = (c: CarpetColors, seed = 1) =>
  canvasTexture(512, 768, (g) => {
    const W = 512, H = 768, r = rng(90 + seed), cream = "#f3e6c8";
    const diamond = (w: number, h: number, col: string) => {
      g.fillStyle = col;
      g.beginPath(); g.moveTo(W / 2, H / 2 - h); g.lineTo(W / 2 + w, H / 2); g.lineTo(W / 2, H / 2 + h); g.lineTo(W / 2 - w, H / 2); g.closePath(); g.fill();
    };
    const flower = (x: number, y: number, s: number, col: string, mid: string) => {
      g.fillStyle = col;
      for (let i = 0; i < 6; i++) { g.beginPath(); g.arc(x + Math.cos((i / 6) * TAU) * s * 0.6, y + Math.sin((i / 6) * TAU) * s * 0.6, s * 0.42, 0, TAU); g.fill(); }
      g.fillStyle = mid; g.beginPath(); g.arc(x, y, s * 0.34, 0, TAU); g.fill();
    };
    g.fillStyle = "#efe2c4"; g.fillRect(0, 0, W, H); // fringe ends
    g.strokeStyle = "rgba(120,90,50,0.5)"; g.lineWidth = 2;
    for (let x = 4; x < W; x += 8) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, 16); g.moveTo(x, H - 16); g.lineTo(x, H); g.stroke(); }
    g.fillStyle = c.dark; g.fillRect(0, 16, W, H - 32);
    g.fillStyle = c.border; g.fillRect(10, 26, W - 20, H - 52);
    g.strokeStyle = c.gold; g.lineWidth = 5;
    for (const [a, b] of [[18, 34], [84, 100]]) g.strokeRect(a, b, W - 2 * a, H - 2 * b);
    for (let i = 0; i < 9; i++) for (const y of [67, H - 67]) flower(51 + i * 51.25, y, 17, i % 2 ? c.gold : cream, c.field);
    for (let i = 1; i < 12; i++) for (const x of [51, W - 51]) flower(x, 67 + i * 52.8, 17, i % 2 ? cream : c.gold, c.field);
    g.fillStyle = c.field; g.fillRect(90, 106, W - 180, H - 212);
    for (let i = 0; i < 48; i++) { // small flowers in the field
      const x = 112 + (i % 6) * 58 + (Math.floor(i / 6) % 2) * 28, y = 134 + Math.floor(i / 6) * 70;
      if (x < W - 104 && y < H - 120) flower(x, y, 8, i % 3 ? c.gold : cream, c.dark);
    }
    for (const [x, y, sx, sy] of [[90, 106, 1, 1], [W - 90, 106, -1, 1], [90, H - 106, 1, -1], [W - 90, H - 106, -1, -1]]) {
      g.fillStyle = c.border; g.beginPath(); g.moveTo(x, y); g.lineTo(x + sx * 96, y); g.quadraticCurveTo(x + sx * 34, y + sy * 34, x, y + sy * 130); g.closePath(); g.fill();
      g.strokeStyle = c.gold; g.lineWidth = 4; g.stroke();
    }
    diamond(138, 214, c.gold); diamond(128, 200, c.border); diamond(92, 146, c.gold); diamond(84, 134, c.dark);
    flower(W / 2, H / 2, 44, c.gold, c.field);
    for (const s of [-1, 1]) { flower(W / 2, H / 2 + s * 92, 18, cream, c.field); flower(W / 2 + s * 58, H / 2, 16, cream, c.field); }
    g.globalAlpha = 0.05; // knots: faint rows
    for (let y = 0; y < H; y += 4) { g.fillStyle = y % 8 ? "#000" : "#fff"; g.fillRect(0, y, W, 2); }
    for (let i = 0; i < 30; i++) { g.fillStyle = r() > 0.5 ? "#fff" : "#000"; g.beginPath(); g.ellipse(r() * W, r() * H, 30 + r() * 60, 20 + r() * 50, 0, 0, TAU); g.fill(); }
    g.globalAlpha = 1;
  });

/** the end of a rolled carpet: a spiral of pile and backing */
export const rollEndTexture = (c: CarpetColors) =>
  canvasTexture(128, 128, (g) => {
    g.fillStyle = c.dark; g.fillRect(0, 0, 128, 128);
    const spiral = (w: number, col: string, off: number) => {
      g.strokeStyle = col; g.lineWidth = w; g.beginPath();
      for (let a = 0; a < TAU * 4.6; a += 0.12) { const q = 4 + off + a * 2.05; g.lineTo(64 + Math.cos(a) * q, 64 + Math.sin(a) * q); }
      g.stroke();
    };
    spiral(8, c.field, 0);
    spiral(2.6, "#eadbb6", 5);
  });
