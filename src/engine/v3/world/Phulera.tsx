// Phulera panchayat yard (doom_lands_in_phulera), golden afternoon, a north Indian village. Layout (metres, the default
// camera looks toward -Z, +X is screen right; PHULERA in anchors.ts):
//   dirt road along x at z 0.5..4.5 (two wheel ruts) · packed-earth yard z -5.5..0.5 · wooden table (0,0,-1.4) with three
//   red monobloc chairs · panchayat office z -5.5 (x -5..5) with a veranda slab on two columns and a painted board ·
//   water tank on a four-leg stand (4.5,0,-9), top y 11 · neem (-4.8,0,-2.5) · hand pump (-2.8,0,-0.6) · broken solar
//   streetlight (2.0,0,0.9) · across the road (+Z): wheat and mustard fields, two houses, a peepal at (4.5,0,10).
// Background motion, all pure functions of ctx.frame and ctx.state.gust: tree sway, solar panel swing, bunting, clouds, grass.
import * as THREE from "three";
import { Mats, Piece, WorldCtx, box, boxGeo, canvasTexture, instances, merged, rng, rod, rodGeo, shadowed, sway } from "./materials";
import { PHULERA as P } from "./anchors";
import { buildClouds } from "./Clouds";
import { buildBackdrop } from "./Backdrop";
import { lightShaft } from "./Vfx";

const TAU = Math.PI * 2;
const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
type R = () => number;

// ---------------------------------------------------------------- painted textures

/** soft rectangle alpha (1 inside, smooth falloff over the outer `fx`/`fy` share of each axis) */
const edgeMask = (fx: number, fy: number) =>
  canvasTexture(64, 64, (g) => {
    const im = g.createImageData(64, 64);
    const s = (t: number, f: number) => {
      const k = Math.min(1, Math.min(t, 1 - t) / f);
      return k * k * (3 - 2 * k);
    };
    for (let y = 0; y < 64; y++) for (let x = 0; x < 64; x++) {
      const v = 255 * s(x / 63, fx) * s(y / 63, fy), o = (y * 64 + x) * 4;
      im.data[o] = im.data[o + 1] = im.data[o + 2] = v;
      im.data[o + 3] = 255;
    }
    g.putImageData(im, 0, 0);
  });

/** a soft-edged ground decal: map tiled every `rep` metres, mask on the second uv set */
export const decal = (map: THREE.Texture | null, color: string, w: number, d: number, rep: number, fx: number, fy: number, x: number, y: number, z: number, opacity = 1, order = 0) => {
  const g = new THREE.PlaneGeometry(w, d);
  const uv = g.attributes.uv as THREE.BufferAttribute;
  const a = new Float32Array(uv.count * 2);
  for (let i = 0; i < uv.count; i++) {
    a[i * 2] = uv.getX(i);
    a[i * 2 + 1] = uv.getY(i);
    uv.setXY(i, (uv.getX(i) * w) / rep, (uv.getY(i) * d) / rep);
  }
  g.setAttribute("uv1", new THREE.BufferAttribute(a, 2));
  const alpha = edgeMask(fx, fy);
  alpha.channel = 1;
  const m = new THREE.MeshStandardMaterial({ map, color, roughness: 0.95, metalness: 0, transparent: true, opacity, alphaMap: alpha, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 - order, polygonOffsetUnits: -2 - order });
  const mesh = new THREE.Mesh(g, m);
  mesh.rotation.x = -Math.PI / 2;
  mesh.position.set(x, y, z);
  mesh.receiveShadow = true;
  mesh.renderOrder = -3 + order;
  return mesh;
};

const wrapStroke = (S: number, x: number, y: number, len: number, fn: (x: number, y: number) => void) => {
  for (const ox of [0, -S, S]) for (const oy of [0, -S, S]) {
    const X = x + ox, Y = y + oy;
    if (X > -len && X < S + len && Y > -len && Y < S + len) fn(X, Y);
  }
};

/** a crop field, 512 px = 6 m: rows of blades; `flower` scatters yellow mustard blooms over the green */
const fieldTex = (seed: number, flower: boolean) =>
  canvasTexture(512, 512, (g) => {
    const S = 512, r = rng(seed);
    g.fillStyle = flower ? "#8ea23a" : "#b9a437";
    g.fillRect(0, 0, S, S);
    for (let i = 0; i < 16; i++) { // soft broad blotches
      const x = r() * S, y = r() * S, rad = 70 + r() * 120;
      wrapStroke(S, x, y, rad, (xx, yy) => {
        const gr = g.createRadialGradient(xx, yy, 0, xx, yy, rad);
        const light = r() > 0.5;
        gr.addColorStop(0, light ? "rgba(230,215,110,0.22)" : "rgba(70,100,40,0.2)");
        gr.addColorStop(1, "rgba(0,0,0,0)");
        g.fillStyle = gr;
        g.fillRect(xx - rad, yy - rad, rad * 2, rad * 2);
      });
    }
    for (let k = 0; k < 16; k++) { // crop rows: a dark furrow and a light ridge of ripe stalks
      g.fillStyle = flower ? "rgba(60,80,30,0.16)" : "rgba(70,70,20,0.3)";
      g.fillRect(0, k * 32 + 10, S, 8);
      if (!flower) { g.fillStyle = "rgba(244,220,120,0.28)"; g.fillRect(0, k * 32 + 22, S, 8); }
    }
    const cols = flower ? ["#7e963a", "#98ab40", "#6f8a34"] : ["#c8b64a", "#8f9a38", "#d8c25c", "#b0a640"];
    g.lineCap = "round";
    for (let i = 0; i < 1500; i++) {
      const x = r() * S, y = r() * S, len = 10 + r() * 22;
      g.strokeStyle = cols[i % cols.length];
      g.globalAlpha = 0.6;
      g.lineWidth = 2;
      wrapStroke(S, x, y, len, (xx, yy) => {
        g.beginPath();
        g.moveTo(xx, yy);
        g.lineTo(xx + (r() - 0.5) * 6, yy - len);
        g.stroke();
      });
    }
    g.globalAlpha = 1;
    if (flower) {
      for (let i = 0; i < 2600; i++) {
        const x = r() * S, y = r() * S, rad = 2 + r() * 3;
        g.fillStyle = ["#f1c81c", "#f6d83a", "#e8b516"][i % 3];
        wrapStroke(S, x, y, rad, (xx, yy) => {
          g.beginPath();
          g.ellipse(xx, yy, rad, rad * 0.8, 0, 0, TAU);
          g.fill();
        });
      }
    }
  });

/** a clump of ripe wheat for crossed cards, pale golds only (instance colours tint it): stems, ears with awns */
const wheatTex = () =>
  canvasTexture(128, 256, (g) => {
    const r = rng(41);
    g.lineCap = "round";
    for (let i = 0; i < 9; i++) {
      const x0 = 14 + (i / 8) * 100 + (r() - 0.5) * 8, lean = (r() - 0.5) * 22, top = 40 + r() * 34, x1 = x0 + lean;
      g.strokeStyle = i % 2 ? "#d9d3a0" : "#c4c58a";
      g.lineWidth = 3.2;
      g.beginPath(); g.moveTo(x0, 256); g.quadraticCurveTo(x0 + lean * 0.2, 150, x1, top + 36); g.stroke();
      // the ear: a row of grains down the stem top, two awns
      for (let k = 0; k < 7; k++) {
        const y = top + k * 7, w = 7 - Math.abs(k - 2.5) * 0.7;
        g.fillStyle = ["#fff4bc", "#f0dd86", "#e6cf72"][k % 3];
        g.beginPath(); g.ellipse(x1 - 3.4, y + 3, w * 0.55, 5.2, -0.35, 0, TAU); g.fill();
        g.beginPath(); g.ellipse(x1 + 3.4, y + 6, w * 0.55, 5.2, 0.35, 0, TAU); g.fill();
      }
      g.strokeStyle = "#f4e6a0"; g.lineWidth = 1.2;
      for (const s of [-1, 1]) { g.beginPath(); g.moveTo(x1, top + 4); g.lineTo(x1 + s * 9, top - 28 - r() * 6); g.stroke(); }
    }
  });

/** an uneven low-poly blob for the far treeline: an icosahedron with seeded radial jitter, so no two outlines are the same smooth dome */
const jaggedBlob = (seed: number) => {
  const g = new THREE.IcosahedronGeometry(1, 2);
  const p = g.attributes.position as THREE.BufferAttribute, v = new THREE.Vector3();
  for (let i = 0; i < p.count; i++) {
    v.fromBufferAttribute(p, i);
    const h = Math.sin(v.x * 12.9898 + v.y * 78.233 + v.z * 37.719 + seed * 4.1) * 43758.5453;
    v.multiplyScalar(0.84 + 0.32 * (h - Math.floor(h)));
    p.setXYZ(i, v.x, v.y, v.z);
  }
  g.computeVertexNormals();
  return g;
};

/** green oil paint, flaking a little (frames, door), 128 px = 1 m */
const greenPaint = () =>
  canvasTexture(128, 128, (g) => {
    const r = rng(5);
    g.fillStyle = "#237a3e";
    g.fillRect(0, 0, 128, 128);
    for (let i = 0; i < 14; i++) {
      const x = r() * 128, y = r() * 128, rad = 14 + r() * 30, gr = g.createRadialGradient(x, y, 0, x, y, rad);
      gr.addColorStop(0, r() > 0.5 ? "rgba(120,190,120,0.18)" : "rgba(10,40,20,0.2)");
      gr.addColorStop(1, "rgba(0,0,0,0)");
      g.fillStyle = gr;
      g.fillRect(x - rad, y - rad, rad * 2, rad * 2);
    }
    for (let i = 0; i < 18; i++) { // chips down to the old wood
      g.fillStyle = "rgba(170,130,80,0.55)";
      g.beginPath();
      g.ellipse(r() * 128, r() * 128, 1 + r() * 2.2, 0.8 + r() * 1.2, r() * 3, 0, TAU);
      g.fill();
    }
  });

const doorTex = () =>
  canvasTexture(256, 512, (g) => {
    const r = rng(9);
    g.fillStyle = "#1f7a3e";
    g.fillRect(0, 0, 256, 512);
    for (let i = 0; i < 18; i++) {
      const x = r() * 256, y = r() * 512, rad = 30 + r() * 60, gr = g.createRadialGradient(x, y, 0, x, y, rad);
      gr.addColorStop(0, r() > 0.5 ? "rgba(130,200,130,0.16)" : "rgba(10,40,20,0.2)");
      gr.addColorStop(1, "rgba(0,0,0,0)");
      g.fillStyle = gr;
      g.fillRect(x - rad, y - rad, rad * 2, rad * 2);
    }
    for (const [x, y, w, h] of [[26, 28, 204, 190], [26, 244, 204, 240]]) { // two raised panels: lit top-left, shaded bottom-right
      g.fillStyle = "rgba(10,40,20,0.28)";
      g.fillRect(x, y, w, h);
      g.fillStyle = "#337a45";
      g.fillRect(x + 5, y + 5, w - 10, h - 10);
      g.fillStyle = "rgba(160,220,160,0.22)";
      g.fillRect(x + 5, y + 5, w - 10, 4);
    }
    g.fillStyle = "rgba(10,40,20,0.35)";
    g.fillRect(124, 0, 4, 512);
    g.fillStyle = "#3a3a3a"; // latch plate and knob
    g.fillRect(212, 250, 14, 36);
    g.fillStyle = "#b5a27a";
    g.beginPath();
    g.arc(219, 268, 7, 0, TAU);
    g.fill();
  });

const signTex = () =>
  canvasTexture(1024, 236, (g) => {
    const r = rng(3);
    g.fillStyle = "#ecd186";
    g.fillRect(0, 0, 1024, 236);
    for (let i = 0; i < 12; i++) {
      const x = r() * 1024, y = r() * 236, rad = 40 + r() * 90, gr = g.createRadialGradient(x, y, 0, x, y, rad);
      gr.addColorStop(0, r() > 0.5 ? "rgba(255,240,180,0.25)" : "rgba(150,110,50,0.2)");
      gr.addColorStop(1, "rgba(0,0,0,0)");
      g.fillStyle = gr;
      g.fillRect(x - rad, y - rad, rad * 2, rad * 2);
    }
    g.strokeStyle = "#7a3b1c";
    g.lineWidth = 9;
    g.strokeRect(14, 14, 996, 208);
    g.fillStyle = "#6a2b16";
    g.textAlign = "center";
    g.textBaseline = "middle";
    g.font = "700 104px Fredoka, Arial, sans-serif";
    g.fillText("GRAM PANCHAYAT", 512, 90);
    g.font = "700 84px Fredoka, Arial, sans-serif";
    g.fillText("PHULERA", 512, 177);
  });

const tankTex = () =>
  canvasTexture(256, 512, (g) => {
    const r = rng(4);
    g.fillStyle = "#fbf4e0";
    g.fillRect(0, 0, 256, 512);
    for (let i = 0; i < 22; i++) { // rain streaks and soft grime
      const x = r() * 256, w = 6 + r() * 22, gr = g.createLinearGradient(0, 0, 0, 512);
      gr.addColorStop(0, "rgba(110,95,60,0)");
      gr.addColorStop(0.2 + r() * 0.4, `rgba(110,95,60,${0.05 + r() * 0.1})`);
      gr.addColorStop(1, "rgba(110,95,60,0)");
      g.fillStyle = gr;
      g.fillRect(x, 0, w, 512);
    }
    for (const y of [90, 250, 410]) { // moulded ribs: shade line under a lit lip
      g.fillStyle = "rgba(120,100,70,0.35)";
      g.fillRect(0, y + 8, 256, 7);
      g.fillStyle = "rgba(255,252,240,0.6)";
      g.fillRect(0, y - 2, 256, 6);
    }
  });

const panelTex = () =>
  canvasTexture(256, 160, (g) => {
    g.fillStyle = "#1d2c58";
    g.fillRect(0, 0, 256, 160);
    g.strokeStyle = "rgba(170,190,225,0.7)";
    g.lineWidth = 1.5;
    for (let x = 0; x <= 256; x += 32) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, 160); g.stroke(); }
    for (let y = 0; y <= 160; y += 32) { g.beginPath(); g.moveTo(0, y); g.lineTo(256, y); g.stroke(); }
    const gr = g.createLinearGradient(0, 0, 256, 160);
    gr.addColorStop(0, "rgba(255,255,255,0.22)");
    gr.addColorStop(0.5, "rgba(255,255,255,0)");
    g.fillStyle = gr;
    g.fillRect(0, 0, 256, 160);
    g.strokeStyle = "rgba(255,255,255,0.4)"; // a long crack
    g.beginPath(); g.moveTo(180, 10); g.lineTo(150, 60); g.lineTo(165, 100); g.lineTo(120, 150); g.stroke();
  });

const barkTex = () =>
  canvasTexture(128, 256, (g) => {
    const r = rng(6);
    g.fillStyle = "#7a5c46";
    g.fillRect(0, 0, 128, 256);
    for (let i = 0; i < 46; i++) {
      const x = r() * 128, w = 2 + r() * 5;
      g.fillStyle = r() > 0.4 ? "rgba(50,32,22,0.55)" : "rgba(160,125,95,0.35)";
      g.fillRect(x, r() * 256, w, 40 + r() * 140);
    }
  });

/** a sprig for leaf cards, greys only (instance colours give the greens) */
const sprigTex = (kind: "neem" | "peepal") =>
  canvasTexture(256, 256, (g) => {
    g.clearRect(0, 0, 256, 256);
    const grey = ["#ffffff", "#e6e6e6", "#cdcdcd"];
    if (kind === "neem") {
      g.strokeStyle = "#cfcfcf";
      g.lineWidth = 5;
      g.lineCap = "round";
      g.beginPath(); g.moveTo(128, 252); g.quadraticCurveTo(142, 130, 126, 14); g.stroke();
      for (let i = 0; i < 10; i++) {
        const t = i / 9, y = 236 - t * 212, x = 128 + 11 * Math.sin(t * 3.1), L = 46 - 24 * t;
        for (const side of [-1, 1]) {
          g.save();
          g.translate(x, y);
          g.rotate(side * 0.95);
          g.fillStyle = grey[(i + (side > 0 ? 1 : 0)) % 3];
          g.beginPath(); g.ellipse(0, -L / 2, 7 + 3 * (1 - t), L / 2, 0, 0, TAU); g.fill();
          g.restore();
        }
      }
    } else {
      for (let i = 0; i < 6; i++) {
        const a = (i / 6) * TAU + 0.3, d = 66;
        g.save();
        g.translate(128 + Math.cos(a) * d, 128 + Math.sin(a) * d);
        g.rotate(a + Math.PI / 2);
        g.fillStyle = grey[i % 3];
        g.beginPath(); g.moveTo(0, -52); g.quadraticCurveTo(38, -18, 0, 36); g.quadraticCurveTo(-38, -18, 0, -52); g.fill();
        g.fillStyle = "rgba(0,0,0,0.12)"; g.fillRect(-1.5, -40, 3, 74);
        g.restore();
      }
    }
  });

// ---------------------------------------------------------------- small builders

const scatter = (r: R, n: number, x0: number, x1: number, z0: number, z1: number, ok: (x: number, z: number) => boolean) => {
  const out: [number, number][] = [];
  for (let t = 0; out.length < n && t < n * 40; t++) {
    const x = x0 + (x1 - x0) * r(), z = z0 + (z1 - z0) * r();
    if (ok(x, z)) out.push([x, z]);
  }
  return out;
};

/** crossed grass cards (tuft material sways on the global frame), one colour per instance */
const tufts = (mat: THREE.Material, pts: [number, number][], r: R, scale: [number, number], colors: string[]) => {
  const geo = new THREE.PlaneGeometry(0.34, 0.24);
  geo.translate(0, 0.11, 0);
  const list = pts.flatMap(([x, z]) => {
    const a = r() * Math.PI, s = scale[0] + r() * (scale[1] - scale[0]);
    return [0, Math.PI / 2].map((d) => ({ p: [x, 0, z] as [number, number, number], r: [0, a + d, 0] as [number, number, number], s: [s, s, s] as [number, number, number] }));
  });
  const m = instances(geo, mat, list, false);
  list.forEach((_, i) => m.setColorAt(i, new THREE.Color(colors[i % colors.length])));
  if (m.instanceColor) m.instanceColor.needsUpdate = true;
  return m;
};

type TreeOpts = { h: number; r0: number; lean: [number, number]; tips: number; spread: number; blobs: number; cards: number; kind: "neem" | "peepal"; tint: string[]; blobTint: string[]; cardSize: number; seed: number; /** cards darker low and inside, lit on top (no blobs behind them) */ shade?: boolean };

/** a tree pivoting at its foot; the crown group pivots at the fork, so the crown flutters on its own */
export const buildTree = (mats: Mats, o: TreeOpts) => {
  const r = rng(o.seed);
  const root = new THREE.Group();
  const bk = barkTex();
  bk.wrapS = bk.wrapT = THREE.RepeatWrapping;
  bk.repeat.set(2, 3);
  const bark = new THREE.MeshStandardMaterial({ map: bk, roughness: 1 });
  const fy = o.h * 0.45, [lx, lz] = o.lean;
  const geos: THREE.BufferGeometry[] = [];
  const pts = [V(0, 0, 0), V(lx * 0.3, fy * 0.4, lz * 0.3), V(lx * 0.75, fy * 0.8, lz * 0.75), V(lx, fy, lz)];
  for (let i = 0; i < 3; i++) geos.push(rodGeo(pts[i], pts[i + 1], o.r0 * (1 - i * 0.18), 8, o.r0 * (1 - (i + 1) * 0.18)));
  geos.push(rodGeo(V(0, -0.1, 0), V(0, 0.2, 0), o.r0 * 1.5, 8, o.r0 * 1.1)); // root flare
  const crown = new THREE.Group();
  crown.position.set(lx, fy, lz);
  const cardList: { p: [number, number, number]; r: [number, number, number]; s: [number, number, number] }[] = [];
  const cardTint: (string | THREE.Color)[] = [];
  const blobList: { p: [number, number, number]; s: [number, number, number] }[][] = o.blobTint.map(() => []);
  const cgeos: THREE.BufferGeometry[] = [];
  for (let i = 0; i < o.tips; i++) {
    const a = (i / o.tips) * TAU + r() * 0.6, reach = o.spread * (0.55 + 0.45 * r());
    const top = (o.h - fy) * (0.3 + 0.7 * r());
    const e = V(Math.cos(a) * reach, top, Math.sin(a) * reach), s0 = V(0, -(0.1 + r() * 0.15) * (o.h - fy), 0).setY(r() * 0.3 * (o.h - fy) - 0.2);
    cgeos.push(rodGeo(s0, e, o.r0 * 0.28, 6, o.r0 * 0.08));
    for (const t of [0.55, 1]) {
      const c = s0.clone().lerp(e, t), rad = o.cardSize * (t === 1 ? 1.05 : 0.8);
      for (let k = 0; k < o.cards; k++) {
        const d = V(r() * 2 - 1, r() * 1.4 - 0.5, r() * 2 - 1).normalize().multiplyScalar(rad * (0.4 + 0.6 * r()));
        const ls = o.cardSize * (0.8 + 0.7 * r());
        cardList.push({ p: [c.x + d.x, c.y + d.y, c.z + d.z], r: [r() * TAU, r() * TAU, r() * TAU], s: [ls, ls, ls] });
        if (o.shade) {
          // light on top and on the outside of each cluster, shade below and inside
          const hy = Math.min(1, Math.max(0, (c.y + d.y + 0.4) / (o.h - fy + 0.8))), out = Math.min(1, Math.hypot(c.x + d.x, c.z + d.z) / o.spread);
          const col = new THREE.Color(o.tint[k % o.tint.length]).multiplyScalar(0.52 + 0.5 * hy + 0.22 * out);
          cardTint.push(col.lerp(new THREE.Color("#e4e87a"), 0.28 * hy * hy * (0.4 + 0.6 * out)));
        } else cardTint.push(o.tint[k % o.tint.length]);
      }
    }
  }
  for (let i = 0; i < o.blobs; i++) {
    const a = r() * TAU, d = r() * o.spread * 0.7, s = o.cardSize * (0.9 + r() * 0.7);
    blobList[i % blobList.length].push({ p: [Math.cos(a) * d, (o.h - fy) * (0.25 + 0.6 * r()), Math.sin(a) * d], s: [s, s * 0.7, s] });
  }
  crown.add(merged(cgeos, bark));
  const cards = instances(new THREE.PlaneGeometry(1, 1), new THREE.MeshStandardMaterial({ map: sprigTex(o.kind), alphaTest: 0.5, alphaToCoverage: true, side: THREE.DoubleSide, roughness: 0.95 }), cardList);
  cardTint.forEach((c, i) => cards.setColorAt(i, new THREE.Color(c)));
  if (cards.instanceColor) cards.instanceColor.needsUpdate = true;
  crown.add(cards);
  o.blobTint.forEach((c, i) => { if (blobList[i].length) crown.add(instances(new THREE.IcosahedronGeometry(1, 1), mats.flat(c, { roughness: 1 }), blobList[i])); });
  root.add(merged(geos, bark), crown);
  const ph = o.seed * 1.7;
  const update = (ctx: WorldCtx) => {
    const g = ctx.state.gust ?? 0, f = ctx.frame;
    root.rotation.z = 0.012 * Math.sin(f / 41 + ph) + 0.006 * Math.sin(f / 17 + ph) - 0.045 * g + 0.015 * g * Math.sin(f / 3.3);
    root.rotation.x = 0.006 * Math.sin(f / 53 + ph);
    crown.rotation.z = 0.02 * Math.sin(f / 23 + ph) + 0.03 * g * Math.sin(f / 4.1 + ph);
    crown.rotation.x = 0.015 * Math.sin(f / 29 + ph * 2);
  };
  return { root, update };
};

const buildChair = (mats: Mats, x: number, z: number, yaw: number) => {
  const red = mats.flat("#d2301d", { roughness: 0.42 });
  const slot = mats.flat("#4a0c0a", { roughness: 0.5 });
  const g = new THREE.Group();
  box(g, red, 0.5, 0.04, 0.46, 0, 0.45, -0.07); // seat 0.47 high, front edge 0.16 ahead of the sitter
  box(g, red, 0.5, 0.06, 0.04, 0, 0.43, 0.15);
  // seen from behind, the back and armrests would cut through the flat card sitting there: they hide (update below)
  const rear = new THREE.Group();
  rear.name = "rear";
  g.add(rear);
  const back = new THREE.Group();
  back.position.set(0, 0.5, -0.31);
  back.rotation.x = -0.13;
  box(back, red, 0.46, 0.5, 0.035, 0, 0.25, 0);
  box(back, red, 0.5, 0.05, 0.05, 0, 0.5, 0);
  for (const sx of [-0.12, 0, 0.12]) box(back, slot, 0.035, 0.3, 0.012, sx, 0.26, 0.02);
  rear.add(back);
  for (const s of [-1, 1]) {
    box(rear, red, 0.05, 0.04, 0.42, s * 0.265, 0.67, -0.08);
    box(rear, red, 0.04, 0.2, 0.04, s * 0.265, 0.565, 0.06);
    rod(g, red, [s * 0.22, 0.44, 0.12], [s * 0.26, 0, 0.2], 0.022, 6);
    rod(g, red, [s * 0.22, 0.44, -0.26], [s * 0.26, 0, -0.34], 0.022, 6);
    rod(rear, red, [s * 0.265, 0.67, -0.28], [s * 0.24, 0.5, -0.3], 0.02, 5);
  }
  g.position.set(x, 0, z);
  g.rotation.y = yaw;
  return g;
};

// ---------------------------------------------------------------- the set

export const buildPhulera = (mats: Mats): Piece => {
  const root = new THREE.Group();
  const r = rng(61);
  const dirt = mats.map("tex_dirt_path");
  const plasterMat = (tint: string) => mats.textured("tex_plaster_white", tint);
  const wall = plasterMat("#fff2b0"), dado = plasterMat("#9a7442"), concrete = plasterMat("#f0e8d6"), cream = plasterMat("#e9d8a4");
  const gp = greenPaint();
  gp.wrapS = gp.wrapT = THREE.RepeatWrapping;
  const green = new THREE.MeshStandardMaterial({ map: gp, roughness: 0.7 });
  const iron = mats.flat("#4e4b4a", { roughness: 0.55, metalness: 0.5 });
  const rustIron = mats.flat("#74402a", { roughness: 0.55, metalness: 0.45 });

  // ---- ground: dry earth everywhere, a paler packed yard, the road with two wheel ruts, crop fields
  const gg = new THREE.PlaneGeometry(900, 900);
  const guv = gg.attributes.uv as THREE.BufferAttribute;
  for (let i = 0; i < guv.count; i++) guv.setXY(i, (guv.getX(i) * 900) / 4, (guv.getY(i) * 900) / 4);
  const ground = new THREE.Mesh(gg, new THREE.MeshStandardMaterial({ map: dirt, color: "#ffe0aa", roughness: 0.95 }));
  ground.rotation.x = -Math.PI / 2;
  ground.receiveShadow = true;
  root.add(ground);
  root.add(decal(dirt, "#ffd9a2", 20, 6.6, 4, 0.14, 0.2, 0, 0.004, -2.4, 1, 0));
  root.add(decal(dirt, "#f2c284", 84, 4.1, 4, 0.06, 0.2, 0, 0.006, 2.5, 1, 1));
  for (const [x, z, w, d, o] of [[0, 1.75, 84, 0.5, 0.5], [0, 3.25, 84, 0.5, 0.5], [-14, 2.2, 30, 0.9, 0.18], [18, 2.8, 36, 0.9, 0.16]]) root.add(decal(null, "#7a5030", w, d, 1, 0.08, 0.45, x, 0.008, z, o, 2));
  const wheat = fieldTex(31, false), mustard = fieldTex(32, true);
  for (const t of [wheat, mustard]) t.wrapS = t.wrapT = THREE.RepeatWrapping;
  const inField = (x: number, z: number) => z > 6.6 || z < -13 || (Math.abs(x) > 10 && z < 0);
  const patch = (x: number, z: number, w: number, d: number, k: number) => root.add(decal((k % 3 === 0 ? mustard : wheat), k % 3 === 0 ? "#f4e8b8" : "#ffffff", w, d, 6, 1.8 / w, 1.8 / d, x, 0.012, z, 1, 3));
  for (let j = 0; j < 5; j++) for (let i = -4; i <= 4; i++) patch(i * 26, 17.5 + 22 * j, 26, 22, i * 7 + j * 13 + 100);
  for (let j = 0; j < 4; j++) for (let i = -4; i <= 4; i++) patch(i * 26, -24.5 - 22 * j, 26, 22, i * 5 + j * 11 + 50);
  for (const s of [-1, 1]) for (let i = 0; i < 3; i++) patch(s * (23 + 26 * i), -6.5, 26, 13, i * 3 + (s > 0 ? 1 : 2));

  // contact shadows (soft violet-dark blobs) under the furniture, tank legs, pump and streetlight foot
  const contact = (x: number, z: number, w: number, d: number, o = 0.5) => root.add(decal(null, "#2a1226", w, d, 1, 0.5, 0.5, x, 0.01, z, o, 4));
  for (const c of [P.chairSachiv, P.chairPradhan, P.chairVikas]) contact(c[0], c[2] - 0.05, 0.75, 0.75);
  contact(P.table[0], P.table[2], 1.25, 0.9, 0.45);
  contact(P.pump[0], P.pump[2], 1.3, 1.3);
  contact(P.streetlight[0], P.streetlight[2], 0.9, 0.9);
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) contact(P.tank[0] + sx * 1.4, P.tank[2] + sz * 1.4, 1.1, 1.1, 0.6);
  contact(P.neem[0] + 0.35, P.neem[2] + 0.1, 1.2, 1.2);

  // ---- ground cover: pebbles, dry tufts on the road verges and in the yard, green tufts at the road edge, wheat cards
  const tuftMat = mats.cutout("tex_grass_tuft", "#8fa64a"), deadMat = mats.cutout("tex_dead_grass_tuft", "#e2d6b4");
  const keepYard = (x: number, z: number) => !(Math.abs(x) < 2.6 && z > -4.2 && z < 0.2);
  root.add(tufts(deadMat, scatter(r, 170, -18, 18, -5, 8, (x, z) => keepYard(x, z) && !(z > 0.9 && z < 4.1)), r, [0.8, 1.5], ["#e2d6b4", "#d3c08c", "#e9dcc0"]));
  const verge = scatter(r, 150, -30, 30, -0.3, 0.9, () => true).concat(scatter(r, 170, -30, 30, 4.1, 6.4, () => true));
  root.add(tufts(tuftMat, verge, r, [0.9, 1.6], ["#8fa64a", "#a3b455", "#7f9a42", "#b6b45c"]));
  root.add(tufts(tuftMat, scatter(r, 240, -45, 45, 6.6, 8.2, (x, z) => !(x > -3 && x < 1 && z < 7.5) || true), r, [1.4, 2.4], ["#c0b04e", "#a3a548", "#d1bd5c"]));
  const near = (x: number, z: number) => !((z < 0 && Math.abs(x) < 10) || (z > 1.2 && z < 4.1) || (z > 0.2 && z < 1.2 && x > -3));
  root.add(tufts(tuftMat, scatter(r, 1700, -45, 45, 7.8, 46, near).concat(scatter(r, 500, -45, 45, -46, -13, near), scatter(r, 450, 10, 45, -13, 0, () => true), scatter(r, 450, -45, -10, -13, 0, () => true)).filter(([x, z]) => inField(x, z) && !(z > 6.6 && z < 26) && Math.hypot(x - 8, z - 16) > 3 && Math.hypot(x + 7, z - 13) > 3 && Math.hypot(x - 4.5, z - 10) > 1.5), r, [2.3, 3.4], ["#ffffb4", "#f6ffa0", "#fff0a0", "#ffe890"]));
  // ripe wheat from the road verge outward: dense jittered rows of crossed stalk cards, tallest at the near edge, thinning with distance;
  // the mustard patches (flowers in the field texture) stay open
  const wheatGeo = new THREE.PlaneGeometry(0.5, 1);
  wheatGeo.translate(0, 0.5, 0);
  const wheatMat = new THREE.MeshStandardMaterial({ map: wheatTex(), alphaTest: 0.5, alphaToCoverage: true, side: THREE.DoubleSide, roughness: 0.95 });
  sway(wheatMat);
  const mustardAt = (x: number, z: number) => (Math.round(x / 26) * 7 + Math.floor((z - 6.5) / 22) * 13 + 100) % 3 === 0;
  const wheatAt: { p: [number, number, number]; r: [number, number, number]; s: [number, number, number] }[] = [];
  const wheatCol: string[] = [];
  const rows = (z0: number, z1: number, dz: number, x0: number, x1: number, dx: number, h: [number, number]) => {
    for (let z = z0; z < z1; z += dz) for (let x = x0; x < x1; x += dx) {
      const px = x + (r() - 0.5) * dx * 0.9, pz = z + (r() - 0.5) * dz * 0.7;
      if (pz < 8.2 && Math.abs(px - 0.5) < 4.5) continue; // the road cameras stand here
      if (mustardAt(px, pz) || Math.hypot(px - 8, pz - 16) < 3.2 || Math.hypot(px + 7, pz - 13) < 3.2 || Math.hypot(px - 4.5, pz - 10) < 1.6) continue;
      const hh = h[0] + r() * (h[1] - h[0]), a = r() * Math.PI;
      for (const d of [0, Math.PI / 2]) wheatAt.push({ p: [px, 0, pz], r: [0, a + d, 0], s: [hh * 0.8, hh, hh * 0.8] });
      const col = ["#e6b83e", "#d8a836", "#c8b040", "#bcb840", "#dcbc4a"][(wheatCol.length >> 1) % 5];
      wheatCol.push(col, col);
    }
  };
  rows(6.9, 13, 0.34, -32, 32, 0.3, [1.0, 1.3]);
  rows(13, 22, 0.55, -40, 40, 0.5, [0.9, 1.15]);
  rows(22, 44, 1.0, -48, 48, 0.9, [0.8, 1.0]);
  const wheat3d = instances(wheatGeo, wheatMat, wheatAt, false);
  wheatCol.forEach((c, i) => wheat3d.setColorAt(i, new THREE.Color(c)));
  if (wheat3d.instanceColor) wheat3d.instanceColor.needsUpdate = true;
  root.add(wheat3d);
  const pebGeo = new THREE.IcosahedronGeometry(1, 0);
  const pebList = scatter(r, 320, -20, 20, -5.2, 7.5, keepYard).map(([x, z]) => {
    const s = 0.025 + r() * 0.055;
    return { p: [x, s * 0.3, z] as [number, number, number], r: [r() * 3, r() * 3, r() * 3] as [number, number, number], s: [s, s * 0.6, s] as [number, number, number] };
  });
  const peb = instances(pebGeo, mats.flat("#a58f77", { roughness: 1 }), pebList, false);
  pebList.forEach((_, i) => peb.setColorAt(i, new THREE.Color(["#a58f77", "#8d7a66", "#b9a58c", "#7a6a5c"][i % 4])));
  if (peb.instanceColor) peb.instanceColor.needsUpdate = true;
  root.add(peb);

  // ---- panchayat office: plaster walls, dado band, flat roof with parapet, veranda slab on two columns
  const office = new THREE.Group();
  const W = 3.6, zf = P.officeZ;
  box(office, wall, 10, W, 2, 0, W / 2, zf - 1, 2.5);
  for (const sx of [-1, 1]) box(office, dado, 4.45, 0.95, 0.05, sx * 2.775, 0.475, zf + 0.0, 2.5); // dado either side of the door
  box(office, concrete, 10.1, 0.08, 0.1, 0, 0.97, zf + 0.0, 2.5); // its lit cap
  box(office, concrete, 10.2, 0.12, 0.18, 0, 0.04, zf + 0.04, 2.5); // plinth
  box(office, concrete, 10, 0.1, 2, 0, W + 0.05, zf - 1, 2.5);
  const pz = [zf + 0.1, zf - 1.9], pt = 0.22;
  for (const z of pz) box(office, wall, 10.3, 0.35, pt, 0, W + 0.22, z, 2.5);
  for (const s of [-1, 1]) box(office, wall, pt, 0.35, 2, s * 5.04, W + 0.22, zf - 1, 2.5);
  box(office, concrete, 10.5, 0.07, 0.34, 0, W + 0.42, zf + 0.1, 2.5);
  box(office, concrete, 10.5, 0.07, 0.34, 0, W + 0.42, zf - 1.9, 2.5);
  for (const s of [-1, 1]) box(office, concrete, 0.34, 0.07, 2.3, s * 5.04, W + 0.42, zf - 1, 2.5);

  // door (green, two panels) and its frame
  const dm = new THREE.MeshStandardMaterial({ map: doorTex(), roughness: 0.75 });
  const door = shadowed(new THREE.Mesh(new THREE.PlaneGeometry(1.1, 2.15), dm));
  door.position.set(0, 1.075, zf + 0.012);
  office.add(door);
  box(office, green, 1.38, 0.14, 0.16, 0, 2.22, zf + 0.03, 1);
  for (const s of [-1, 1]) box(office, green, 0.14, 2.2, 0.16, s * 0.62, 1.1, zf + 0.03, 1);
  box(office, concrete, 1.5, 0.1, 0.5, 0, 0.05, zf + 0.22, 2.5);
  // windows: dark room behind green bars and frame, concrete sill and lintel
  for (const sx of [-2.2, 2.2]) {
    box(office, mats.flat("#0c0810", { roughness: 0.9 }), 0.95, 1.1, 0.02, sx, 1.65, zf + 0.005);
    for (let k = 0; k < 5; k++) box(office, green, 0.03, 1.1, 0.03, sx - 0.36 + k * 0.18, 1.65, zf + 0.04, 1);
    box(office, green, 0.95, 0.04, 0.03, sx, 1.65, zf + 0.04, 1);
    box(office, green, 1.13, 0.09, 0.12, sx, 2.24, zf + 0.04, 1);
    box(office, green, 1.13, 0.09, 0.12, sx, 1.1, zf + 0.04, 1);
    for (const s of [-1, 1]) box(office, green, 0.09, 1.2, 0.12, sx + s * 0.52, 1.67, zf + 0.04, 1);
    box(office, concrete, 1.35, 0.07, 0.22, sx, 1.03, zf + 0.1, 2.5);
    box(office, concrete, 1.3, 0.07, 0.14, sx, 2.32, zf + 0.06, 2.5);
  }
  // painted board over the door
  box(office, mats.textured("tex_wood_planks", "#7a4a2a"), 2.78, 0.64, 0.06, 0, 3.34, zf + 0.03, 1.2);
  const face = shadowed(new THREE.Mesh(new THREE.PlaneGeometry(2.62, 0.54), new THREE.MeshStandardMaterial({ map: signTex(), roughness: 0.85 })));
  face.position.set(0, 3.34, zf + 0.065);
  office.add(face);
  // veranda: raised floor, steps, slab (bottom y 2.62) on two columns
  box(office, concrete, 8.6, 0.22, 1.5, 0, 0.11, zf + 0.75, 2.5);
  box(office, concrete, 2.4, 0.11, 0.35, 0, 0.055, zf + 1.67, 2.5);
  box(office, concrete, 8.6, 0.12, 1.3, 0, 2.68, zf + 0.65, 2.5);
  for (const s of [-1, 1]) {
    box(office, cream, 0.3, 2.62, 0.3, s * 3.2, 1.31, -4.35, 2.5);
    box(office, concrete, 0.42, 0.14, 0.42, s * 3.2, 0.29, -4.35, 2.5);
    box(office, concrete, 0.4, 0.1, 0.4, s * 3.2, 2.57, -4.35, 2.5);
  }
  // soft shade on the wall under the veranda slab (the slab shadows it, the sun is low)
  const aoTex = canvasTexture(8, 64, (g) => {
    const gr = g.createLinearGradient(0, 0, 0, 64);
    gr.addColorStop(0, "rgba(34,12,36,0.85)");
    gr.addColorStop(1, "rgba(34,12,36,0)");
    g.fillStyle = gr;
    g.fillRect(0, 0, 8, 64);
  });
  const ao = new THREE.Mesh(new THREE.PlaneGeometry(8.4, 0.7), new THREE.MeshBasicMaterial({ map: aoTex, transparent: true, depthWrite: false, toneMapped: false }));
  ao.position.set(0, 2.27, zf + 0.075);
  ao.renderOrder = 2;
  office.add(ao);
  root.add(office);
  root.add(lightShaft(V(-2.5, 2.62, -4.1), V(-2.1, 0.25, -5.3), 0.12, 0.42, "#ffd8a0", 0.25, 4));
  // marigold bunting along the veranda, swaying on the global frame
  const bunting = new THREE.Group();
  bunting.position.set(0, 2.55, -4.22);
  const tri = new THREE.ShapeGeometry(new THREE.Shape([new THREE.Vector2(-0.07, 0), new THREE.Vector2(0.07, 0), new THREE.Vector2(0, -0.2)]));
  const flags: Parameters<typeof instances>[2] = [];
  const NB = 22;
  for (let i = 0; i < NB; i++) {
    const t = i / (NB - 1), x = -3.2 + 6.4 * t;
    flags.push({ p: [x, -0.1 * Math.sin(t * Math.PI) - 0.01, 0], r: [0, 0, 0.05 * Math.cos(t * 9)], s: [1.1, 1.1, 1.1] });
  }
  const fl = instances(tri, new THREE.MeshStandardMaterial({ side: THREE.DoubleSide, roughness: 0.9 }), flags, false);
  flags.forEach((_, i) => fl.setColorAt(i, new THREE.Color(["#f08a1e", "#f4b81c", "#e8641a", "#f6cf3a"][i % 4])));
  if (fl.instanceColor) fl.instanceColor.needsUpdate = true;
  bunting.add(fl);
  const cord: THREE.BufferGeometry[] = [];
  for (let i = 0; i < 12; i++) {
    const t0 = i / 12, t1 = (i + 1) / 12;
    cord.push(rodGeo(V(-3.2 + 6.4 * t0, -0.1 * Math.sin(t0 * Math.PI) + 0.1, 0), V(-3.2 + 6.4 * t1, -0.1 * Math.sin(t1 * Math.PI) + 0.1, 0), 0.008, 4));
  }
  bunting.add(merged(cord, mats.flat("#6a4a2a")));
  root.add(bunting);

  // ---- table and three red plastic chairs
  const table = new THREE.Group();
  const [tx, , tz] = P.table, [tw, td] = P.tableSize;
  const wood = mats.textured("tex_wood_planks", "#b88a58");
  box(table, wood, tw, 0.045, td, tx, 0.7275, tz, 1.2);
  box(table, wood, tw - 0.1, 0.07, 0.03, tx, 0.67, tz + td / 2 - 0.06, 1.2);
  box(table, wood, tw - 0.1, 0.07, 0.03, tx, 0.67, tz - td / 2 + 0.06, 1.2);
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) box(table, wood, 0.055, 0.7, 0.055, tx + sx * (tw / 2 - 0.06), 0.35, tz + sz * (td / 2 - 0.06), 1.2);
  root.add(table);
  const chairs = ([[P.chairSachiv, 0], [P.chairPradhan, 0.55], [P.chairVikas, -0.55]] as const).map(([p, yaw]) => buildChair(mats, p[0], p[2], yaw));
  root.add(...chairs);

  // ---- water tank on a four-leg concrete stand (tank_top y 11)
  const [wx, , wz] = P.tank, L = 1.4;
  const stand = plasterMat("#d9cfba");
  const tankG = new THREE.Group();
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
    box(tankG, stand, 0.32, 7.7, 0.32, wx + sx * L, 3.85, wz + sz * L, 2.5);
    box(tankG, stand, 0.6, 0.3, 0.6, wx + sx * L, 0.15, wz + sz * L, 2.5);
  }
  const brace = (a: [number, number, number], b: [number, number, number]) => rod(tankG, stand, a, b, 0.07, 6);
  for (const y of [2.6, 5.2]) {
    for (const sz of [-1, 1]) box(tankG, stand, 2 * L, 0.2, 0.2, wx, y, wz + sz * L, 2.5);
    for (const sx of [-1, 1]) box(tankG, stand, 0.2, 0.2, 2 * L, wx + sx * L, y, wz, 2.5);
  }
  for (const [y0, y1] of [[0.3, 2.6], [2.6, 5.2], [5.2, 7.7]]) {
    for (const sz of [-1, 1]) { brace([wx - L, y0, wz + sz * L], [wx + L, y1, wz + sz * L]); brace([wx + L, y0, wz + sz * L], [wx - L, y1, wz + sz * L]); }
    for (const sx of [-1, 1]) { brace([wx + sx * L, y0, wz - L], [wx + sx * L, y1, wz + L]); brace([wx + sx * L, y0, wz + L], [wx + sx * L, y1, wz - L]); }
  }
  box(tankG, stand, 3.8, 0.3, 3.8, wx, 7.85, wz, 2.5);
  box(tankG, stand, 3.9, 0.08, 3.9, wx, 8.02, wz, 2.5);
  const tt = tankTex();
  tt.wrapS = tt.wrapT = THREE.RepeatWrapping;
  const cap = new THREE.MeshStandardMaterial({ color: "#e8e0cb", roughness: 0.6 });
  const body = shadowed(new THREE.Mesh(new THREE.CylinderGeometry(1.5, 1.5, 2.65, 40), [new THREE.MeshStandardMaterial({ map: tt, roughness: 0.6 }), cap, cap]));
  body.position.set(wx, 9.35, wz);
  tankG.add(body);
  const lid = shadowed(new THREE.Mesh(new THREE.CylinderGeometry(0.8, 1.3, 0.3, 32), cap));
  lid.position.set(wx, 10.82, wz);
  tankG.add(lid);
  tankG.add(shadowed(new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 0.12, 16), cap)).translateX(wx).translateY(11.0 - 0.06).translateZ(wz));
  const lad: THREE.BufferGeometry[] = [];
  for (const sx of [-0.2, 0.2]) lad.push(rodGeo(V(wx + sx, 0.2, wz + L + 0.22), V(wx + sx, 8.6, wz + L + 0.22), 0.03, 5));
  for (let y = 0.4; y < 8.5; y += 0.32) lad.push(rodGeo(V(wx - 0.2, y, wz + L + 0.22), V(wx + 0.2, y, wz + L + 0.22), 0.02, 4));
  tankG.add(merged(lad, iron));
  tankG.add(shadowed(new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 7.8, 6), iron)).translateX(wx + 1.58).translateY(4.1).translateZ(wz)); // feed pipe down the side
  root.add(tankG);

  // ---- neem and peepal
  const neem = buildTree(mats, { h: 6, r0: 0.2, lean: [0.35, 0.1], tips: 11, spread: 2.6, blobs: 0, cards: 30, kind: "neem", tint: ["#7aa23c", "#93b84a", "#668f35", "#a3bb55"], blobTint: ["#4f7a2e", "#5b8634"], cardSize: 1.2, seed: 7, shade: true });
  neem.root.position.set(...P.neem);
  const peepal = buildTree(mats, { h: 8.5, r0: 0.32, lean: [0.2, 0], tips: 10, spread: 3.8, blobs: 12, cards: 14, kind: "peepal", tint: ["#6a9a38", "#7fae44", "#5a8a32"], blobTint: ["#4a7a2c", "#58862f", "#3f6f28"], cardSize: 1.3, seed: 19 });
  peepal.root.position.set(...P.peepal);
  root.add(neem.root, peepal.root);

  // ---- old iron hand pump on a concrete apron
  const pump = new THREE.Group();
  const [px, , pz0] = P.pump;
  box(pump, concrete, 0.9, 0.1, 0.9, px, 0.05, pz0, 2.5);
  box(pump, concrete, 0.5, 0.2, 0.5, px, 0.2, pz0, 2.5);
  const pm = (a: [number, number, number], b: [number, number, number], rr: number, s = 10) => rod(pump, rustIron, a, b, rr, s);
  pm([px, 0.3, pz0], [px, 0.78, pz0], 0.085);
  pm([px, 0.78, pz0], [px, 1.0, pz0], 0.06);
  box(pump, rustIron, 0.14, 0.2, 0.3, px, 1.02, pz0);
  pm([px, 0.74, pz0], [px + 0.3, 0.68, pz0], 0.03, 6);
  pm([px, 1.05, pz0], [px - 0.1, 1.2, pz0], 0.03, 6);
  pm([px - 0.1, 1.2, pz0], [px - 0.62, 1.05, pz0], 0.022, 6);
  const knob = shadowed(new THREE.Mesh(new THREE.SphereGeometry(0.045, 10, 8), rustIron));
  knob.position.set(px - 0.64, 1.04, pz0);
  pump.add(knob);
  root.add(pump);

  // ---- broken solar streetlight: leaning pole, dead lamp, panel hanging by one bracket (swings in the wind)
  const sl = new THREE.Group();
  sl.position.set(...P.streetlight);
  box(sl, concrete, 0.5, 0.35, 0.5, 0, 0.175, 0, 2.5);
  sl.add(merged([rodGeo(V(0, 0.3, 0), V(0.24, 5, 0), 0.06, 8, 0.035)], iron));
  rod(sl, iron, [0.24, 5, 0], [-0.1, 5.2, 0], 0.03, 6);
  rod(sl, iron, [-0.1, 5.2, 0], [-0.6, 5.1, 0], 0.028, 6);
  const head = new THREE.Group();
  head.position.set(-0.7, 5.08, 0);
  head.rotation.z = 0.12;
  box(head, mats.flat("#3c3f47", { roughness: 0.5, metalness: 0.4 }), 0.55, 0.09, 0.22, 0, 0, 0);
  box(head, mats.flat("#59606a", { roughness: 0.3 }), 0.42, 0.02, 0.16, 0, -0.055, 0);
  sl.add(head);
  const hinge = new THREE.Group();
  hinge.position.set(0.2, 4.55, 0);
  const fm = mats.flat("#6f7684", { roughness: 0.5, metalness: 0.4 });
  const pm2 = new THREE.MeshStandardMaterial({ map: panelTex(), roughness: 0.35, metalness: 0.2 });
  const panel = shadowed(new THREE.Mesh(new THREE.BoxGeometry(1.0, 0.045, 0.65), [fm, fm, pm2, fm, fm, fm]));
  panel.position.set(0.52, 0, 0);
  hinge.add(panel);
  rod(hinge, iron, [0, 0.04, 0], [0.1, 0.02, 0], 0.025, 5);
  sl.add(hinge);
  rod(sl, iron, [0.18, 4.58, 0], [0.3, 4.4, 0], 0.025, 5);
  root.add(sl);

  // ---- dressing: matka and a stack of bricks
  const matka = shadowed(new THREE.Mesh(new THREE.LatheGeometry([[0, 0], [0.09, 0.01], [0.15, 0.07], [0.19, 0.19], [0.18, 0.31], [0.12, 0.39], [0.11, 0.45], [0.14, 0.48], [0.14, 0.5]].map(([x, y]) => new THREE.Vector2(x, y)), 18), mats.flat("#b5603a", { roughness: 0.8 })));
  matka.position.set(-3.7, 0.22, -4.75);
  root.add(matka);
  const brickM = mats.textured("tex_red_brick", "#d79a76");
  for (let row = 0; row < 5; row++) for (let k = 0; k < 3; k++) box(root, brickM, 0.24, 0.075, 0.115, 4.85 + (row % 2 ? 0.06 : 0) + (k - 1) * 0.25, 0.04 + row * 0.077, -4.9 + (row % 2 ? 0.01 : 0), 0.5);

  // ---- across the road: low boundary of mud-brick, two houses
  const mud = mats.textured("tex_cracked_earth", "#c99c6a");
  const bg: THREE.BufferGeometry[] = [];
  for (const [a, b] of [[-42, -3.4], [6.2, 42]]) {
    for (let x = a; x < b; x += 0.9) {
      if (r() < 0.07) continue; // a gap where a section fell
      const h = 0.26 + r() * 0.16;
      bg.push(boxGeo(0.88, h, 0.34, 1.5).translate(x + 0.45, h / 2, 6.8 + (r() - 0.5) * 0.06));
    }
  }
  root.add(merged(bg, mud));
  const house = (x: number, z: number, w: number, d: number, h: number, tint: string, gable: boolean) => {
    const g = new THREE.Group();
    const m = plasterMat(tint);
    box(g, m, w, h, d, 0, h / 2, 0, 2.5);
    box(g, dado, w + 0.04, 0.6, d + 0.04, 0, 0.3, 0, 2.5);
    box(g, concrete, w + 0.2, 0.1, d + 0.2, 0, 0.05, 0, 2.5);
    box(g, mats.textured("tex_wood_planks", "#5a3a24"), 0.95, 1.85, 0.08, w * 0.2, 0.95, -d / 2 - 0.02, 1.2);
    box(g, mats.flat("#0c0810"), 0.7, 0.6, 0.02, -w * 0.25, 1.5, -d / 2 - 0.01);
    box(g, green, 0.82, 0.07, 0.07, -w * 0.25, 1.85, -d / 2 - 0.03, 1);
    if (gable) {
      const tile = mats.textured("tex_roof_tiles_grey", "#d58a62");
      for (const s of [-1, 1]) {
        const rf = box(g, tile, w * 0.62 + 0.5, 0.1, d + 0.7, s * w * 0.25, h + w * 0.13, 0, 2);
        rf.rotation.z = s * 0.52;
      }
    } else {
      box(g, concrete, w, 0.12, d, 0, h + 0.06, 0, 2.5);
      for (const sz of [-1, 1]) box(g, m, w + 0.1, 0.3, 0.16, 0, h + 0.27, sz * (d / 2 - 0.08), 2.5);
      for (const sx of [-1, 1]) box(g, m, 0.16, 0.3, d, sx * (w / 2 - 0.08), h + 0.27, 0, 2.5);
    }
    g.position.set(x, 0, z);
    return g;
  };
  root.add(house(P.houses[0][0], P.houses[0][2], 5.2, 4.2, 2.8, "#e0bf8c", false), house(P.houses[1][0], P.houses[1][2], 4.6, 4, 2.6, "#d8b48a", true));

  // ---- horizon rig: low treeline ring (the scene fog blends it), clouds, the painted village backdrop all round
  // clumps of 3-6 ragged blobs at different heights, a few tall thin trees and gaps between clumps: a broken skyline
  const ringBlobs: { p: [number, number, number]; s: [number, number, number]; r: [number, number, number] }[][] = [[], [], []];
  const ringCols: string[][] = [[], [], []];
  for (let i = 0; i < 52; i++) {
    const a = r() * TAU, d = 100 + r() * 60, n = 3 + Math.floor(r() * 4);
    for (let k = 0; k < n; k++) {
      const off = (k - n / 2) * (3 + r() * 4) + (r() - 0.5) * 3, tall = r() < 0.22;
      const s = tall ? 1.8 + r() * 1.4 : 2.2 + r() * 4.2, y = tall ? s * (1.5 + r() * 0.8) : s * (0.45 + r() * 0.9);
      const cx = Math.cos(a) * d - Math.sin(a) * off, cz = Math.sin(a) * d + Math.cos(a) * off, v = (i * 7 + k) % 3;
      ringBlobs[v].push({ p: [cx, y * 0.45, cz], s: [s, y, s], r: [r() * 0.4, r() * TAU, r() * 0.4] });
      ringCols[v].push(["#76904a", "#6a8442", "#869a52", "#5f7a3c", "#8ea05a"][(i + k * 2) % 5]);
    }
  }
  const ringMat = mats.flat("#76904a", { roughness: 1, flatShading: true });
  ringBlobs.forEach((list, v) => {
    const ring = instances(jaggedBlob(v + 3), ringMat, list, false);
    ringCols[v].forEach((c, i) => ring.setColorAt(i, new THREE.Color(c)));
    if (ring.instanceColor) ring.instanceColor.needsUpdate = true;
    root.add(ring);
  });
  const clouds = buildClouds(), backdrop = buildBackdrop(mats, "phulera_backdrop", 230, 44);
  root.add(clouds.root, backdrop.root);

  const update = (ctx: WorldCtx) => {
    const g = ctx.state.gust ?? 0, f = ctx.frame;
    neem.update(ctx);
    peepal.update(ctx);
    const cam = ctx.camera.position;
    for (const c of chairs) {
      const front = (cam.x - c.position.x) * Math.sin(c.rotation.y) + (cam.z - c.position.z) * Math.cos(c.rotation.y);
      c.getObjectByName("rear")!.visible = front > 0;
    }
    hinge.rotation.z = -0.9 + 0.035 * Math.sin(f / 21) + 0.02 * Math.sin(f / 8.3) + 0.3 * g * Math.sin(f / 3.7) - 0.12 * g;
    bunting.rotation.x = 0.03 * Math.sin(f / 26) + 0.05 * g * Math.sin(f / 5);
    clouds.update?.(ctx);
    backdrop.update?.(ctx);
  };
  return { root, update };
};
