// Procedural surface painters (ported from the mromidev texture recipe, MIT): flat colour fields, thin light
// joints, soft per-piece light and shade, no image files. Each replaces a library texture of the same id and keeps
// its layout per tile (same board / course / tile counts) and roughly its mean colour, lifted a little, so the
// tints the sets were tuned with still hold. Painted once per id, on first use.
import * as THREE from "three";
import { canvasTexture, rng } from "./materials";

type R = () => number;
type G = CanvasRenderingContext2D;
const pick = <T,>(r: R, a: T[]) => a[Math.floor(r() * a.length) % a.length];
const U = (r: R, a: number, b: number) => a + (b - a) * r();
const TAU = Math.PI * 2;

/** run fn at x and again one tile over when [x, x + w] crosses an edge (seamless in x) */
const wrapX = (W: number, x: number, w: number, fn: (x: number) => void) => {
  fn(x);
  if (x + w > W) fn(x - W);
  if (x < 0) fn(x + W);
};
const wrap2 = (W: number, H: number, x: number, y: number, rad: number, fn: (x: number, y: number) => void) => {
  for (const ox of [0, -W, W]) for (const oy of [0, -H, H]) {
    const X = x + ox, Y = y + oy;
    if (X + rad > 0 && X - rad < W && Y + rad > 0 && Y - rad < H) fn(X, Y);
  }
};
const rr = (g: G, x: number, y: number, w: number, h: number, k: number) => {
  k = Math.max(0, Math.min(k, w / 2, h / 2));
  g.beginPath();
  g.moveTo(x + k, y);
  g.arcTo(x + w, y, x + w, y + h, k); g.arcTo(x + w, y + h, x, y + h, k);
  g.arcTo(x, y + h, x, y, k); g.arcTo(x, y, x + w, y, k);
  g.closePath();
};
const blotch = (g: G, x: number, y: number, rad: number, sx: number, rgb: string, a: number) => {
  g.save(); g.translate(x, y); g.scale(sx, 1);
  const gr = g.createRadialGradient(0, 0, 0, 0, 0, rad);
  gr.addColorStop(0, `rgba(${rgb},${a})`); gr.addColorStop(1, `rgba(${rgb},0)`);
  g.fillStyle = gr; g.fillRect(-rad, -rad, rad * 2, rad * 2);
  g.restore();
};
const grain = (g: G, r: R, W: number, x: number, y: number, len: number, amp: number, lw: number, col: string) => {
  const n = Math.max(2, Math.round(len / 180));
  const dy = Array.from({ length: n + 1 }, () => (r() - 0.5) * 2 * amp);
  wrapX(W, x, len, (xx) => {
    g.strokeStyle = col; g.lineWidth = lw; g.lineCap = "round";
    g.beginPath(); g.moveTo(xx, y + dy[0]);
    for (let i = 1; i <= n; i++) {
      const x1 = xx + (len * i) / n;
      g.quadraticCurveTo(x1 - len / n / 2, y + (dy[i - 1] + dy[i]) / 2 + (i % 2 ? 0.3 : -0.3) * amp, x1, y + dy[i]);
    }
    g.stroke();
  });
};
const nail = (g: G, x: number, y: number, rad: number, col = "#3a2212") => {
  g.fillStyle = col; g.beginPath(); g.arc(x, y, rad, 0, TAU); g.fill();
  g.fillStyle = "rgba(255,240,215,0.55)"; g.beginPath(); g.arc(x - rad * 0.32, y - rad * 0.32, rad * 0.36, 0, TAU); g.fill();
};

/** boards along x (vertical: along y), `n` per tile; gaps ~4 % of the pitch, sunlit lip, soft shaded lip, one butt
 *  joint per board, rare knots. 2048 px: about 1700 texels/m at the usual 1.2 m tile. */
const planks = (seed: number, n: number, fills: string[], gap: string, vertical = false) => {
  const S = 2048, B = S / n, GAP = 8, r = rng(seed);
  return canvasTexture(S, S, (g) => {
    if (vertical) { g.translate(S, 0); g.rotate(Math.PI / 2); }
    for (let i = 0; i < n; i++) {
      const y = i * B;
      g.save(); g.beginPath(); g.rect(0, y, S, B); g.clip();
      g.fillStyle = pick(r, fills); g.fillRect(0, y, S, B);
      for (let k = 0; k < 5; k++) {
        const x = U(r, 0, S), rad = U(r, 120, 260), light = r() > 0.5;
        wrapX(S, x - rad * 3, rad * 6, (xx) => blotch(g, xx + rad * 3, y + B / 2, rad, 3, light ? "255,236,200" : "120,60,30", light ? 0.1 : 0.08));
      }
      for (let k = 0; k < 9; k++) {
        const light = r() < 0.3;
        grain(g, r, S, U(r, 0, S), y + U(r, 14, B - 14), U(r, 500, 1500), U(r, 2, 6), U(r, 1.5, 3.2), light ? "rgba(255,238,205,0.13)" : "rgba(90,45,20,0.14)");
      }
      if (r() < 0.3) {
        const kx = U(r, 120, S - 120), ky = y + U(r, 60, B - 60), rx = U(r, 12, 22), ry = rx * U(r, 0.45, 0.6);
        g.fillStyle = "rgba(110,55,25,0.3)"; g.beginPath(); g.ellipse(kx, ky, rx, ry, 0, 0, TAU); g.fill();
        g.strokeStyle = "rgba(80,40,18,0.5)"; g.lineWidth = 2.5; g.stroke();
      }
      g.fillStyle = "rgba(255,238,200,0.3)"; g.fillRect(0, y + GAP / 2 + 1, S, 3);
      const sh = g.createLinearGradient(0, y + B - GAP / 2 - 18, 0, y + B - GAP / 2);
      sh.addColorStop(0, "rgba(60,25,10,0)"); sh.addColorStop(1, "rgba(60,25,10,0.24)");
      g.fillStyle = sh; g.fillRect(0, y + B - GAP / 2 - 18, S, 18);
      const jx = U(r, 90, S - 90);
      g.fillStyle = gap; g.fillRect(jx - 3, y, 6, B);
      g.fillStyle = "rgba(255,238,200,0.28)"; g.fillRect(jx + 3, y, 2, B);
      for (const nx of [jx - 24, jx + 24]) for (const f of [0.28, 0.72]) nail(g, nx, y + B * f, 5);
      g.restore();
    }
    for (let i = 0; i <= n; i++) {
      g.globalAlpha = 0.5; g.fillStyle = gap; g.fillRect(0, i * B - GAP / 2 - 1, S, GAP + 2);
      g.globalAlpha = 1; g.fillRect(0, i * B - GAP / 2, S, GAP);
    }
  });
};

/** ashlar courses, `rows` per tile: thin mortar only ~14-20 L* darker, top bevel light, bottom shade, speckles */
const stone = (seed: number, rows: number, cols: string[], mortar: string) => {
  const S = 1024, RH = S / rows, J = 7, r = rng(seed);
  return canvasTexture(S, S, (g) => {
    g.fillStyle = mortar; g.fillRect(0, 0, S, S);
    for (let row = 0; row < rows; row++) {
      const y = row * RH, ws: number[] = [];
      let sum = 0;
      while (sum < S) { const w = U(r, RH * 1.6, RH * 2.8); ws.push(w); sum += w; }
      const k = S / sum; // every course closes exactly on the tile width
      let x = (row % 2) * RH * 1.1 + U(r, 0, 60);
      for (const w0 of ws) {
        const w = w0 * k, col = pick(r, cols), dl = U(r, -1, 1);
        const sp = Array.from({ length: 16 }, () => [r(), r(), U(r, 1, 2.2), r() < 0.6 ? 1 : 0]);
        wrapX(S, x % S, w, (xx) => {
          const X = xx + J / 2, Y = y + J / 2, BW = w - J, BH = RH - J;
          rr(g, X, Y, BW, BH, 5); g.fillStyle = col; g.fill();
          g.fillStyle = dl > 0 ? `rgba(255,252,245,${0.07 * dl})` : `rgba(70,55,45,${-0.06 * dl})`; g.fill();
          g.fillStyle = "rgba(255,252,245,0.22)"; g.fillRect(X + 3, Y, BW - 6, 6);
          g.fillStyle = "rgba(255,252,245,0.10)"; g.fillRect(X, Y + 4, 4, BH - 8);
          g.fillStyle = "rgba(70,55,45,0.14)"; g.fillRect(X + 3, Y + BH - 5, BW - 6, 5);
          for (const [u, v, s, dark] of sp) {
            g.fillStyle = dark ? "rgba(95,82,72,0.38)" : "rgba(255,255,255,0.35)";
            g.beginPath(); g.arc(X + 6 + u * (BW - 12), Y + 8 + v * (BH - 16), s, 0, TAU); g.fill();
          }
        });
        x += w;
      }
    }
  });
};

/** staggered setts, sand joints, soft top-left light per sett, damp patches (replaces the dark-rim flagstones) */
const cobble = (seed: number) => {
  const S = 1024, N = 24, CH = S / N, J = 5, r = rng(seed);
  const cols = ["#aaa092", "#a09688", "#b4aa9b", "#998f81", "#aea495", "#a39b8f"];
  return canvasTexture(S, S, (g) => {
    g.fillStyle = "#7a6f60"; g.fillRect(0, 0, S, S);
    for (let row = 0; row < N; row++) {
      const y = row * CH, ws: number[] = [];
      let sum = 0;
      while (sum < S) { const w = U(r, 48, 72); ws.push(w); sum += w; }
      const k = S / sum;
      let x = U(r, 0, 60);
      for (const w0 of ws) {
        const w = w0 * k, col = pick(r, cols), dy = U(r, -1.5, 1.5), rad = U(r, 7, 12);
        wrapX(S, x % S, w, (xx) => {
          const X = xx + J / 2, Y = y + J / 2 + dy, W = w - J, H = CH - J;
          rr(g, X, Y, W, H, rad); g.fillStyle = col; g.fill();
          g.save(); rr(g, X, Y, W, H, rad); g.clip();
          const gr = g.createLinearGradient(X, Y, X + W * 0.6, Y + H);
          gr.addColorStop(0, "rgba(255,250,240,0.20)"); gr.addColorStop(0.5, "rgba(255,250,240,0)"); gr.addColorStop(1, "rgba(70,58,45,0.16)");
          g.fillStyle = gr; g.fillRect(X, Y, W, H);
          g.restore();
        });
        x += w;
      }
    }
    for (let i = 0; i < 14; i++) {
      const x = U(r, 0, S), y = U(r, 0, S), rad = U(r, 60, 160);
      wrap2(S, S, x, y, rad * 1.3, (xx, yy) => blotch(g, xx, yy, rad, 1.3, "80,70,55", 0.07));
    }
  });
};

/** roof tiles: no per-tile ink, thin soft joints, the course shadow carries the pattern */
const roof = (seed: number, col: string) => {
  const S = 1024, C = 64, TW = 80, r = rng(seed);
  return canvasTexture(S, S, (g) => {
    g.fillStyle = col; g.fillRect(0, 0, S, S);
    for (let row = 0; row < S / C; row++) {
      const y = row * C, off = (row % 2) * TW / 2 + U(r, -6, 6);
      for (let i = 0; i < Math.ceil(S / TW) + 1; i++) {
        const x = i * TW - off, tone = U(r, -1, 1);
        const fill = tone > 0 ? `rgba(255,240,225,${0.1 * tone})` : `rgba(20,25,35,${-0.1 * tone})`;
        wrapX(S, x, TW, (xx) => {
          g.fillStyle = fill; g.fillRect(xx, y, TW, C);
          const gr = g.createLinearGradient(xx, 0, xx + TW, 0);
          gr.addColorStop(0, "rgba(255,240,225,0.12)"); gr.addColorStop(0.55, "rgba(255,240,225,0)"); gr.addColorStop(1, "rgba(20,25,35,0.10)");
          g.fillStyle = gr; g.fillRect(xx, y, TW, C);
          g.fillStyle = "rgba(20,25,35,0.25)"; g.fillRect(xx, y, 2, C);
        });
      }
      g.fillStyle = "rgba(220,230,245,0.18)"; g.fillRect(0, y + C - 9, S, 3);
      g.fillStyle = "rgba(15,20,30,0.32)"; g.fillRect(0, y + C - 5, S, 5);
    }
    for (let i = 0; i < 18; i++) {
      const x = U(r, 0, S), y = U(r, 0, S), rad = U(r, 40, 120);
      wrap2(S, S, x, y, rad * 1.5, (xx, yy) => blotch(g, xx, yy, rad, 1.5, "70,60,40", 0.08));
    }
  });
};

/** lawn: flat saturated green, broad soft patches (not fine noise), sparse tufts and flowers */
const grass = (seed: number) => {
  const S = 1024, r = rng(seed);
  return canvasTexture(S, S, (g) => {
    g.fillStyle = "#68a83b"; g.fillRect(0, 0, S, S);
    for (let i = 0; i < 16; i++) {
      const x = U(r, 0, S), y = U(r, 0, S), rad = U(r, 120, 320), light = r() > 0.5;
      wrap2(S, S, x, y, rad * 1.4, (xx, yy) => blotch(g, xx, yy, rad, 1.4, light ? "132,190,74" : "84,144,44", 0.35));
    }
    g.lineWidth = 2; g.lineCap = "round"; g.lineJoin = "round";
    for (let i = 0; i < 1400; i++) {
      const x = U(r, 0, S), y = U(r, 0, S), h = U(r, 7, 16), lean = U(r, -3, 3), light = r() < 0.4;
      wrap2(S, S, x, y, 20, (xx, yy) => {
        g.strokeStyle = light ? "rgba(160,214,94,0.35)" : "rgba(70,128,34,0.45)";
        g.beginPath(); g.moveTo(xx - 3 + lean, yy - h); g.lineTo(xx, yy); g.lineTo(xx + 3 + lean, yy - h * 0.8); g.stroke();
      });
    }
    for (let i = 0; i < 12; i++) {
      const x = U(r, 0, S), y = U(r, 0, S), c = pick(r, ["#f7f3e8", "#f4d24a", "#f3a9bb", "#f7f3e8"]);
      wrap2(S, S, x, y, 8, (xx, yy) => {
        g.fillStyle = c; g.beginPath(); g.arc(xx, yy, 3.5, 0, TAU); g.fill();
        g.fillStyle = "rgba(240,190,60,0.9)"; g.beginPath(); g.arc(xx, yy, 1.3, 0, TAU); g.fill();
      });
    }
  });
};

/** running-bond bricks, 18 courses x 8 bricks per tile, light mortar, a lit top edge per brick */
const brick = (seed: number) => {
  const S = 1024, RH = S / 18, BW = S / 8, r = rng(seed);
  return canvasTexture(S, S, (g) => {
    g.fillStyle = "#d6bfa2"; g.fillRect(0, 0, S, S);
    for (let row = 0; row < 18; row++) for (let i = -1; i < 8; i++) {
      const x = i * BW + (row % 2) * BW / 2, y = row * RH, col = pick(r, ["#b8573c", "#ac4f37", "#c06244", "#a24a34", "#c46b48"]);
      wrapX(S, x, BW, (xx) => {
        g.fillStyle = col; g.fillRect(xx + 3, y + 3, BW - 6, RH - 6);
        g.fillStyle = "rgba(255,235,215,0.16)"; g.fillRect(xx + 3, y + 3, BW - 6, 3);
        g.fillStyle = "rgba(60,25,15,0.14)"; g.fillRect(xx + 3, y + RH - 7, BW - 6, 4);
      });
    }
  });
};

/** lime plaster (facadeHD wall, minus the windows the sets build as geometry): 1024 px = 2.5 m, broad soft
 *  blotches 0.4-1.5 m, faint trowel sweeps, a few hairline cracks, sparse pits. No ink, no hard noise. */
const plaster = (seed: number) => {
  const S = 1024, M = S / 2.5, r = rng(seed);
  return canvasTexture(S, S, (g) => {
    g.fillStyle = "#eee9de"; g.fillRect(0, 0, S, S);
    for (let i = 0; i < 14; i++) {
      const x = U(r, 0, S), y = U(r, 0, S), rad = U(r, 0.4, 1.5) * M, light = r() > 0.5;
      wrap2(S, S, x, y, rad * 1.5, (xx, yy) => blotch(g, xx, yy, rad, 1.5, light ? "255,255,255" : "120,90,60", light ? 0.07 : 0.05));
    }
    g.lineCap = "round";
    for (let i = 0; i < 70; i++) { // trowel sweeps: shallow arcs, lit top edge
      const x = U(r, 0, S), y = U(r, 0, S), rad = U(r, 0.15, 0.4) * M, a0 = U(r, 0, TAU), da = U(r, 0.6, 1.4);
      const col = r() < 0.5 ? "rgba(255,255,255,0.10)" : "rgba(130,105,80,0.05)", lw = U(r, 6, 14);
      wrap2(S, S, x, y, rad + lw, (xx, yy) => {
        g.strokeStyle = col; g.lineWidth = lw;
        g.beginPath(); g.arc(xx, yy, rad, a0, a0 + da); g.stroke();
      });
    }
    for (let i = 0; i < 3; i++) { // hairline cracks, kept inside the tile
      let x = U(r, 0.15, 0.85) * S, y = U(r, 0.1, 0.6) * S;
      g.strokeStyle = "rgba(120,100,80,0.35)"; g.lineWidth = 1.2; g.beginPath(); g.moveTo(x, y);
      for (let k = 0; k < 5; k++) { x += U(r, -0.08, 0.08) * M; y += U(r, 0.04, 0.12) * M; g.lineTo(x, y); }
      g.stroke();
    }
    for (let i = 0; i < 260; i++) { // pits
      const x = U(r, 0, S), y = U(r, 0, S), s = U(r, 0.8, 2), col = r() < 0.7 ? "rgba(110,90,70,0.22)" : "rgba(255,255,255,0.4)";
      wrap2(S, S, x, y, s, (xx, yy) => { g.fillStyle = col; g.beginPath(); g.arc(xx, yy, s, 0, TAU); g.fill(); });
    }
  });
};

/** small pebble: flat fill, a lit top-left cap, a soft contact shade below (no outline) */
const pebble = (g: G, x: number, y: number, rx: number, col: string) => {
  const ry = rx * 0.7;
  g.fillStyle = "rgba(60,35,15,0.25)"; g.beginPath(); g.ellipse(x + rx * 0.15, y + ry * 0.45, rx * 1.05, ry * 0.8, 0, 0, TAU); g.fill();
  g.fillStyle = col; g.beginPath(); g.ellipse(x, y, rx, ry, 0, 0, TAU); g.fill();
  g.fillStyle = "rgba(255,245,225,0.35)"; g.beginPath(); g.ellipse(x - rx * 0.25, y - ry * 0.3, rx * 0.5, ry * 0.4, 0, 0, TAU); g.fill();
};

/** packed dirt path: 1024 px = 4 m, broad soft patches, faint wheel-worn streaks, sparse pebbles */
const dirt = (seed: number) => {
  const S = 1024, r = rng(seed);
  return canvasTexture(S, S, (g) => {
    g.fillStyle = "#b99363"; g.fillRect(0, 0, S, S);
    for (let i = 0; i < 18; i++) {
      const x = U(r, 0, S), y = U(r, 0, S), rad = U(r, 80, 260), light = r() > 0.5;
      wrap2(S, S, x, y, rad * 1.4, (xx, yy) => blotch(g, xx, yy, rad, 1.4, light ? "236,206,160" : "130,92,55", light ? 0.16 : 0.12));
    }
    for (let i = 0; i < 26; i++) { // worn streaks along x
      const light = r() < 0.5;
      grain(g, r, S, U(r, 0, S), U(r, 0, S), U(r, 200, 600), U(r, 2, 8), U(r, 3, 8), light ? "rgba(240,215,170,0.12)" : "rgba(120,85,50,0.10)");
    }
    for (let i = 0; i < 90; i++) {
      const x = U(r, 0, S), y = U(r, 0, S), rx = U(r, 2.5, 7), col = pick(r, ["#9c8a76", "#b3a28c", "#8c7560", "#c4b49c"]);
      wrap2(S, S, x, y, rx * 1.3, (xx, yy) => pebble(g, xx, yy, rx, col));
    }
  });
};

/** sun-cracked earth: 1024 px = 4 m, seamless jittered-Voronoi plates (11 per side) on a domain-warped grid so the
 *  cracks wander, crack width varying along each line (2-11 px of dark umber, lit lip), plus soft patches. Every
 *  warp and width term is a sine with whole cycles per tile, so the texture still tiles. */
const crackedEarth = (seed: number) => {
  const S = 1024, N = 11, CS = S / N, r = rng(seed);
  // periodic noise: sum of sines with integer cycles per tile in x and y
  const waves = (n: number, lo: number, hi: number) => Array.from({ length: n }, () => [Math.round(U(r, lo, hi)) * (r() < 0.5 ? -1 : 1), Math.round(U(r, lo, hi)), U(r, 0, TAU)]);
  const per = (ws: number[][], x: number, y: number) => ws.reduce((s, [a, b, ph]) => s + Math.sin((TAU * (a * x + b * y)) / S + ph), 0) / ws.length;
  const wx = waves(3, 2, 5), wy = waves(3, 2, 5), wf = waves(2, 9, 14), ww = waves(3, 5, 10);
  const pts = Array.from({ length: N * N }, (_, i) => [((i % N) + U(r, 0.15, 0.85)) * CS, (Math.floor(i / N) + U(r, 0.15, 0.85)) * CS, U(r, -1, 1), U(r, 0.5, 1.3)]);
  return canvasTexture(S, S, (g) => {
    const img = g.createImageData(S, S), d = img.data;
    const plate = [196, 150, 94], crack = [104, 66, 36];
    for (let y0 = 0; y0 < S; y0++) for (let x0 = 0; x0 < S; x0++) {
      const fine = per(wf, x0, y0) * 4;
      const x = x0 + per(wx, x0, y0) * 22 + fine, y = y0 + per(wy, x0, y0) * 22 - fine;
      const cx = Math.floor(x / CS), cy = Math.floor(y / CS);
      let d1 = 1e9, d2 = 1e9, best = 0;
      for (let j = -2; j <= 2; j++) for (let i = -2; i <= 2; i++) {
        const gx = cx + i, gy = cy + j, k = (((gy % N) + N) % N) * N + (((gx % N) + N) % N);
        // the neighbour's point shifted by whole tiles when the cell index wrapped, so the plates tile
        const px = pts[k][0] + Math.floor(gx / N) * S, py = pts[k][1] + Math.floor(gy / N) * S;
        const dd = Math.hypot(x - px, y - py);
        if (dd < d1) { d2 = d1; d1 = dd; best = k; } else if (dd < d2) d2 = dd;
      }
      const [, , tone, wid] = pts[best];
      const e = (d2 - d1) / 2; // distance to the plate edge
      const w = Math.max(0.6, wid * (0.4 + 2.6 * Math.max(0, per(ww, x0, y0) + 0.35))); // half width, wanders along the crack
      const lit = 1 + 0.05 * tone - 0.04 * Math.min(1, d1 / (CS * 0.8)) + (e < w + 4 && e >= w ? 0.06 : 0); // lit lip
      const kc = 1 - Math.min(1, Math.max(0, (e - w) / 1.5)); // 1 in the crack, soft 1.5 px edge
      const o = (y0 * S + x0) * 4;
      for (let c = 0; c < 3; c++) d[o + c] = plate[c] * lit * (1 - kc) + crack[c] * kc;
      d[o + 3] = 255;
    }
    g.putImageData(img, 0, 0);
    for (let i = 0; i < 16; i++) {
      const x = U(r, 0, S), y = U(r, 0, S), rad = U(r, 100, 280), light = r() > 0.5;
      wrap2(S, S, x, y, rad * 1.4, (xx, yy) => blotch(g, xx, yy, rad, 1.4, light ? "240,210,160" : "120,80,45", light ? 0.1 : 0.1));
    }
  });
};

/** tilled soil: 1024 px = 3 m, wavy furrow bands along x, rounded clods with lit tops, a few pale stones */
const tilledSoil = (seed: number) => {
  const S = 1024, r = rng(seed), F = 8, FH = S / F;
  return canvasTexture(S, S, (g) => {
    g.fillStyle = "#653922"; g.fillRect(0, 0, S, S);
    for (let f = 0; f < F; f++) { // ridge (lit) over furrow (shade), wavy
      const y = f * FH, ph = U(r, 0, TAU);
      for (let x = 0; x < S; x += 8) {
        const wob = Math.sin((x / S) * TAU * 2 + ph) * 10;
        const gr = g.createLinearGradient(0, y + wob, 0, y + FH + wob);
        gr.addColorStop(0, "rgba(40,18,8,0.32)"); gr.addColorStop(0.35, "rgba(150,95,60,0.18)"); gr.addColorStop(0.6, "rgba(150,95,60,0.05)"); gr.addColorStop(1, "rgba(40,18,8,0.32)");
        g.fillStyle = gr; g.fillRect(x, y + wob, 8, FH);
        if (y + wob < 0) g.fillRect(x, y + wob + S, 8, FH); // wrap a band that pokes over the top or bottom edge
        if (y + wob + FH > S) g.fillRect(x, y + wob - S, 8, FH);
      }
    }
    for (let i = 0; i < 520; i++) {
      const x = U(r, 0, S), y = U(r, 0, S), rx = U(r, 5, 16), col = pick(r, ["#6e4128", "#5e3520", "#77482c", "#683c24"]);
      wrap2(S, S, x, y, rx * 1.3, (xx, yy) => {
        g.fillStyle = "rgba(30,12,5,0.3)"; g.beginPath(); g.ellipse(xx + rx * 0.2, yy + rx * 0.35, rx, rx * 0.6, 0, 0, TAU); g.fill();
        g.fillStyle = col; g.beginPath(); g.ellipse(xx, yy, rx, rx * 0.7, 0, 0, TAU); g.fill();
        g.fillStyle = "rgba(190,130,90,0.28)"; g.beginPath(); g.ellipse(xx - rx * 0.2, yy - rx * 0.25, rx * 0.55, rx * 0.35, 0, 0, TAU); g.fill();
      });
    }
    for (let i = 0; i < 30; i++) {
      const x = U(r, 0, S), y = U(r, 0, S), rx = U(r, 3, 7), col = pick(r, ["#a8978a", "#8f7f72"]);
      wrap2(S, S, x, y, rx * 1.3, (xx, yy) => pebble(g, xx, yy, rx, col));
    }
  });
};

/** golden desert sand: ochre field, fine wind ripples (light crest over a shade line), soft darker patches, grain */
const desertSand = (seed: number) => {
  const r = rng(seed), S = 512;
  return canvasTexture(S, S, (g) => {
    const gr = g.createLinearGradient(0, 0, S, S);
    gr.addColorStop(0, "#d9a35f"); gr.addColorStop(0.5, "#c8914f"); gr.addColorStop(1, "#d3994f");
    g.fillStyle = gr; g.fillRect(0, 0, S, S);
    for (let i = 0; i < 26; i++) blotch(g, U(r, 0, S), U(r, 0, S), U(r, 60, 150), U(r, 1, 2.4), pick(r, ["185,129,63", "226,176,110"]), 0.22);
    const N = 22; // wavy parallel ripples; whole periods per tile so it tiles
    for (let k = 0; k < N; k++) {
      const y0 = (k + 0.5) * (S / N), ph = U(r, 0, TAU), amp = U(r, 3, 7);
      for (const [dy, col, w] of [[0, "rgba(255,226,170,0.34)", 1.6], [2.4, "rgba(120,70,36,0.3)", 1.3]] as [number, string, number][]) {
        g.beginPath();
        for (let x = 0; x <= S; x += 8) {
          const y = y0 + dy + Math.sin((x / S) * TAU * 3 + ph) * amp + Math.sin((x / S) * TAU * 7 + ph * 2) * 1.4;
          if (x) g.lineTo(x, y); else g.moveTo(x, y);
        }
        g.strokeStyle = col; g.lineWidth = w; g.stroke();
      }
    }
    for (let i = 0; i < 2600; i++) {
      g.fillStyle = r() < 0.5 ? "rgba(255,232,180,0.16)" : "rgba(110,64,30,0.14)";
      g.fillRect(U(r, 0, S), U(r, 0, S), 1.5, 1.5);
    }
  });
};

const PAINTERS: Record<string, () => THREE.Texture> = {
  tex_desert_sand: () => desertSand(23),
  tex_wood_planks: () => planks(11, 9, ["#c99150", "#c08848", "#d29a58", "#bb8444", "#cc9454"], "#5a2a0e"),
  tex_barn_boards_red: () => planks(12, 10, ["#a63e31", "#9c382c", "#ae4536", "#a23b2e"], "#4a1610", true),
  tex_city_wall_stone: () => stone(13, 9, ["#c9b89f", "#bfae95", "#d1c1a8", "#b8a68c"], "#958670"),
  tex_stone_flags: () => stone(24, 4, ["#cdb594", "#c3a985", "#d7c1a0", "#bda17b", "#cab08b"], "#9c8060"),
  tex_cobblestone: () => cobble(14),
  tex_roof_tiles_grey: () => roof(15, "#6e7680"),
  tex_grass: () => grass(16),
  tex_red_brick: () => brick(17),
  tex_plaster_white: () => plaster(18),
  tex_dirt_path: () => dirt(19),
  tex_cracked_earth: () => crackedEarth(20),
  tex_tilled_soil: () => tilledSoil(21),
  tex_red_lacquer: () => lacquer(22),
};

/** red lacquered wood (gate trim, pillars): a red field, long soft light and shade streaks and faint grain along the
 *  wood (drawn along x, then turned upright), three small worn patches down to pale wood. Mean about the old image's
 *  (136, 49, 32), lifted a little. */
const lacquer = (seed: number) => {
  const S = 1024, r = rng(seed);
  return canvasTexture(S, S, (g) => {
    g.translate(S, 0); g.rotate(Math.PI / 2);
    g.fillStyle = "#93351f"; g.fillRect(0, 0, S, S);
    for (let i = 0; i < 20; i++) {
      const x = U(r, 0, S), y = U(r, 0, S), rad = U(r, 50, 140), light = r() > 0.5;
      wrap2(S, S, x, y, rad * 4, (xx, yy) => blotch(g, xx, yy, rad, 4, light ? "236,120,82" : "70,20,12", light ? 0.13 : 0.15));
    }
    for (let i = 0; i < 70; i++) {
      const light = r() < 0.35;
      grain(g, r, S, U(r, 0, S), U(r, 8, S - 8), U(r, 200, 700), U(r, 1, 4), U(r, 1, 2.4), light ? "rgba(240,140,100,0.16)" : "rgba(70,18,10,0.2)");
    }
    for (let i = 0; i < 3; i++) {
      const x = U(r, 0, S), y = U(r, 30, S - 30), rx = U(r, 30, 70), ry = U(r, 10, 22), a = U(r, -0.08, 0.08);
      wrapX(S, x - rx, rx * 2, (xx) => {
        g.save(); g.translate(xx + rx, y); g.rotate(a);
        g.beginPath(); g.ellipse(0, 0, rx, ry, 0, 0, TAU);
        g.fillStyle = "#b67c56"; g.fill();
        g.strokeStyle = "rgba(90,40,20,0.45)"; g.lineWidth = 2; g.stroke();
        g.fillStyle = "rgba(255,235,200,0.3)"; g.fillRect(-rx * 0.6, -ry * 0.35, rx * 1.2, 1.5);
        g.restore();
      });
    }
  });
};

const cache = new Map<string, THREE.Texture>();
/** the painted texture for a library id, or undefined when the id has no painter */
export const painted = (id: string) => {
  if (!PAINTERS[id]) return undefined;
  let t = cache.get(id);
  if (!t) cache.set(id, (t = PAINTERS[id]()));
  return t;
};
