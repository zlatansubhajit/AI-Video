// The speaking mouth, drawn in code from a MouthShape (visemes.ts), so it can take any in-between shape and mood.
import * as THREE from "three";
import type { MouthShape } from "./visemes";

/** canvas size in head radii, and pixels per head radius */
export const MOUTH_W = 1.1, MOUTH_H = 0.8;
/** the slot texture in pixels (the doom mask's slot is 7:1) */
const SLOT_W = 448, SLOT_H = 64; // shortcut: 7:1 is the doom mask only, upgrade: derive from a stored slot height
const PX = 320, LINE = 0.042;
const INK = "#120a10", INSIDE = "#5a1b22", TONGUE = "#e8656d";

const cache = new Map<string, THREE.CanvasTexture>();
const q = (v: number, step: number) => Math.round(v / step) * step;

/** the texture of a shape; its canvas centre is the middle of the mouth */
export const mouthTexture = (shape: MouthShape, slot = false): { id: string; tex: THREE.CanvasTexture } => {
  const w = q(shape.w, 0.03), h = q(shape.h, 0.025), teeth = q(shape.teeth, 0.25), { curve, skew } = shape;
  const id = `mouth${slot ? "-slot" : ""}:${[w, h, teeth, curve, skew].map((v) => v.toFixed(3)).join(",")}`;
  let tex = cache.get(id);
  if (!tex) {
    const c = document.createElement("canvas");
    c.width = Math.round(MOUTH_W * PX);
    c.height = Math.round(MOUTH_H * PX);
    const g = c.getContext("2d")!;
    if (slot) {
      // a mask's mouth slot is a thin hole: dark behind it, an opening band that grows with the jaw, teeth at its edges
      c.width = SLOT_W;
      c.height = SLOT_H;
      g.fillStyle = INK;
      g.fillRect(0, 0, SLOT_W, SLOT_H);
      if (h >= 0.04) {
        const bw = SLOT_W * Math.min(1, w / 0.52), bh = SLOT_H * (0.35 + 0.65 * Math.min(1, h / 0.3)), y = (SLOT_H - bh) / 2;
        g.fillStyle = INSIDE;
        g.fillRect((SLOT_W - bw) / 2, y, bw, bh);
        g.fillStyle = "#ffffff";
        if (teeth > 0.2) g.fillRect((SLOT_W - bw) / 2, y, bw, bh * 0.4);
        if (teeth > 1.2) g.fillRect((SLOT_W - bw) / 2, y + bh * 0.6, bw, bh * 0.4);
      }
      tex = new THREE.CanvasTexture(c);
      tex.colorSpace = THREE.SRGBColorSpace;
      cache.set(id, tex);
      return { id, tex };
    }
    g.scale(PX, PX);
    g.translate(MOUTH_W / 2, MOUTH_H / 2);
    g.lineCap = g.lineJoin = "round";
    g.lineWidth = LINE;
    g.strokeStyle = INK;
    const bend = curve * 1.4, x = w / 2, yl = -bend / 2 + skew / 2, yr = -bend / 2 - skew / 2;
    if (h < 0.04) {
      g.beginPath();
      g.moveTo(-x, yl);
      g.quadraticCurveTo(0, bend, x, yr);
      g.stroke();
    } else {
      // corners, then the upper and the lower lip as curves between them; round mouths bulge both ways
      const round = Math.max(0, 1 - w / 0.5);
      const up = -h * (0.45 + 0.35 * round) + bend * 0.8, low = h * 0.75 + bend * 0.8, cx = x * 0.72;
      const lips = new Path2D();
      lips.moveTo(-x, yl);
      lips.bezierCurveTo(-cx, up * 1.1, cx, up * 1.1, x, yr);
      lips.bezierCurveTo(cx, low * 1.35, -cx, low * 1.35, -x, yl);
      lips.closePath();
      g.save();
      g.clip(lips);
      g.fillStyle = INSIDE;
      g.fillRect(-1, -1, 2, 2);
      const top = up * 0.85, bottom = low, full = bottom - top;
      if (h > 0.18 && teeth < 1.6) {
        g.fillStyle = TONGUE;
        g.beginPath();
        g.ellipse(0, bottom, x * 0.55, full * 0.32, 0, 0, 2 * Math.PI);
        g.fill();
      }
      const upper = Math.min(1, teeth), lower = Math.max(0, teeth - 1);
      const t1 = top + full * (0.26 + 0.28 * lower) * upper, t2 = bottom - full * 0.5 * lower;
      g.fillStyle = "#ffffff";
      if (upper > 0.2) g.fillRect(-1, -1, 2, 1 + t1);
      if (lower > 0.2) g.fillRect(-1, t2, 2, 1);
      if (lower > 0.6) {
        // clenched: the bite line and the gaps between the teeth
        g.lineWidth = LINE * 0.5;
        g.beginPath();
        g.moveTo(-1, (t1 + t2) / 2);
        g.lineTo(1, (t1 + t2) / 2);
        for (let i = -2; i <= 2; i++) {
          g.moveTo((i * w) / 5.5, -1);
          g.lineTo((i * w) / 5.5, 1);
        }
        g.stroke();
        g.lineWidth = LINE;
      }
      g.restore();
      g.stroke(lips);
    }
    tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = 8;
    cache.set(id, tex);
  }
  return { id, tex };
};
