// Desert: golden dunes round a flat hard-packed play area (x -5..5, z -3.5..3.5, characters stand at y = 0). Dunes are a
// heightfield (directional sines) rising away from it, painted ripple sand (tex_desert_sand), a far dune silhouette ring
// 90-210 m, blowing sand sheets on the global frame, a few rocks. State: `ripples` (rings travelling to the thumper spot),
// `bulge` (a dune hump rising at BULGE), `shadow` (a huge soft shadow sweeping the play area). All pure functions of the frame.
import * as THREE from "three";
import { Mats, Piece, WorldCtx, rng, canvasTexture } from "./materials";
import { buildBackdrop } from "./Backdrop";
import { puffTexture } from "./Hab";
import { ANCHORS } from "./anchors";

const sm = (a: number, b: number, x: number) => {
  const t = Math.max(0, Math.min(1, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};

/** dune height at (x, z): 0 on the play area, rising and growing with distance */
export const duneH = (x: number, z: number) => {
  const d = Math.hypot(Math.max(0, Math.abs(x) - 5), Math.max(0, Math.abs(z) - 3.5));
  const w = sm(0, 16, d) * (1 + Math.min(d, 120) / 40);
  const s = 1.6 * (1 - Math.abs(Math.sin(x * 0.07 + z * 0.045 + 1.2))) + 1.1 * (1 - Math.abs(Math.sin(x * 0.031 - z * 0.058)))
    + 0.6 * Math.sin(x * 0.17 + z * 0.11) + 0.35 * Math.sin(x * 0.29 - z * 0.23) + 1;
  return w * Math.max(0, s);
};

/** the dune hump that rises behind the play area (state.bulge) */
export const BULGE = { x: 2, z: -6, h: 3.8 };
const HUMP = 8; // half size of the hump patch, metres
const SIGMA = 2.5;
/** height of the fully risen hump (state.bulge 1) at (x, z) */
export const humpH = (x: number, z: number, k = 1) => {
  const d2 = (x - BULGE.x) ** 2 + (z - BULGE.z) ** 2;
  return k * BULGE.h * Math.exp(-d2 / (2 * SIGMA * SIGMA)) * (1 - sm(5.5, HUMP - 0.3, Math.sqrt(d2)));
};

const ground = (mats: Mats) => {
  const g = new THREE.PlaneGeometry(520, 520, 260, 260);
  g.rotateX(-Math.PI / 2);
  const p = g.attributes.position as THREE.BufferAttribute, uv = g.attributes.uv as THREE.BufferAttribute;
  for (let i = 0; i < p.count; i++) {
    p.setY(i, duneH(p.getX(i), p.getZ(i)));
    uv.setXY(i, p.getX(i) / 7, -p.getZ(i) / 7);
  }
  g.computeVertexNormals();
  const tex = mats.map("tex_desert_sand");
  const m = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ map: tex, color: tex ? "#ffffff" : "#c99350", roughness: 0.96 }));
  m.receiveShadow = true;
  return m;
};

/** a far dune ridge: a sloped ring with a wavy crest, fading to the fog */
const ring = (mats: Mats, r: number, hAmp: number, seed: number, color: string) => {
  const N = 160, pos: number[] = [], idx: number[] = [];
  for (let i = 0; i <= N; i++) {
    const a = (i / N) * Math.PI * 2;
    const h = hAmp * (0.55 + 0.3 * Math.sin(3 * a + seed) + 0.22 * Math.sin(7 * a + 2 * seed) + 0.13 * Math.sin(13 * a + 3 * seed));
    pos.push(Math.sin(a) * (r + h * 2.8), -1.5, -Math.cos(a) * (r + h * 2.8), Math.sin(a) * r, h, -Math.cos(a) * r);
    if (i < N) idx.push(i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 1, i * 2 + 3, i * 2 + 2);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  g.setIndex(idx);
  g.computeVertexNormals();
  return new THREE.Mesh(g, mats.flat(color, { roughness: 1, side: THREE.DoubleSide }));
};

const rocks = (mats: Mats) => {
  const r = rng(61);
  const list: { p: [number, number, number]; s: number }[] = [
    { p: [3.9, 0, 2.3], s: 0.3 }, { p: [-4.3, 0, 1.6], s: 0.38 }, { p: [4.6, 0, -1.8], s: 0.26 }, { p: [-3.4, 0, -2.6], s: 0.22 },
  ];
  for (let i = 0; i < 40; i++) {
    const x = -16 + r() * 32, z = -16 + r() * 20;
    if (Math.abs(x) < 4.5 && Math.abs(z) < 3.2) continue;
    list.push({ p: [x, 0, z], s: 0.12 + r() * r() * 0.6 });
  }
  const m = new THREE.InstancedMesh(new THREE.DodecahedronGeometry(0.5, 0), mats.flat("#a2714d", { roughness: 0.92 }), list.length);
  const mx = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler();
  list.forEach((t, i) => m.setMatrixAt(i, mx.compose(new THREE.Vector3(t.p[0], duneH(t.p[0], t.p[2]) + t.s * 0.18, t.p[2]), q.setFromEuler(e.set(r() * 3, r() * 3, r() * 3)), new THREE.Vector3(t.s, t.s * (0.55 + r() * 0.4), t.s * (0.8 + r() * 0.4)))));
  m.castShadow = true;
  m.receiveShadow = true;
  m.frustumCulled = false;
  return m;
};

/** low sheets of blown sand, drifting to +X on the global frame */
const sandSheets = (): Piece => {
  const root = new THREE.Group();
  const tex = puffTexture(), r = rng(77);
  const sheets = Array.from({ length: 40 }, () => {
    const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true, depthWrite: false, color: "#f0c88a", opacity: 0.2 }));
    root.add(s);
    return { s, x: r() * 80, z: -28 + r() * 36, y: 0.15 + r() * 1.3, size: 2 + r() * 3.5, speed: 2.2 + r() * 2.2 };
  });
  return {
    root,
    update: (ctx) => {
      const t = ctx.frame / 30;
      for (const p of sheets) {
        p.s.position.set((((p.x + p.speed * t) % 80) + 80) % 80 - 40, p.y, p.z);
        p.s.scale.set(p.size * 2.4, p.size * 0.45, 1);
      }
    },
  };
};

/** state.ripples: rings contracting toward the thumper spot, each with a dust puff */
const ripples = (): Piece => {
  const root = new THREE.Group();
  const C = ANCHORS.thumper_spot, tex = puffTexture();
  const geo = new THREE.RingGeometry(0.92, 1, 72);
  const rings = Array.from({ length: 6 }, (_, k) => {
    const light = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ color: "#ffe6b0", transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -3, side: THREE.DoubleSide }));
    const dark = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ color: "#7a4524", transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -3, side: THREE.DoubleSide }));
    for (const m of [light, dark]) { m.rotation.x = -Math.PI / 2; m.position.set(C[0], 0.04, C[2]); m.frustumCulled = false; root.add(m); }
    const puff = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true, depthWrite: false, color: "#efc487" }));
    root.add(puff);
    return { light, dark, puff, k };
  });
  return {
    root,
    update: (ctx) => {
      const f0 = ctx.state.ripples as number | undefined;
      root.visible = f0 !== undefined;
      if (f0 === undefined) return;
      for (const q of rings) {
        const since = ctx.frame - f0 - q.k * 16, age = ((since % 96) + 96) % 96, on = since >= 0 && age < 44;
        q.light.visible = q.dark.visible = q.puff.visible = on;
        if (!on) continue;
        const u = age / 44, rad = 0.4 + 4.1 * (1 - u), a = Math.sin(Math.PI * u) ** 0.8;
        q.light.scale.setScalar(rad); q.dark.scale.setScalar(rad * 0.93);
        (q.light.material as THREE.MeshBasicMaterial).opacity = 0.55 * a;
        (q.dark.material as THREE.MeshBasicMaterial).opacity = 0.38 * a;
        const pa = Math.min(1, age / 30);
        q.puff.visible = age < 30;
        q.puff.position.set(C[0] + Math.cos(q.k * 2.4) * 0.5, 0.15 + age * 0.03, C[2] + Math.sin(q.k * 2.4) * 0.5);
        q.puff.scale.setScalar(0.7 + age * 0.06);
        (q.puff.material as THREE.SpriteMaterial).opacity = 0.4 * (1 - pa);
      }
    },
  };
};

/** state.bulge: a hump of sand rising behind the play area, sand sliding down its flanks */
const bulge = (mats: Mats): Piece => {
  const root = new THREE.Group();
  const n = 56;
  const g = new THREE.PlaneGeometry(HUMP * 2, HUMP * 2, n, n);
  g.rotateX(-Math.PI / 2);
  const p = g.attributes.position as THREE.BufferAttribute, uv = g.attributes.uv as THREE.BufferAttribute;
  for (let i = 0; i < p.count; i++) {
    p.setXYZ(i, p.getX(i) + BULGE.x, 0, p.getZ(i) + BULGE.z);
    uv.setXY(i, p.getX(i) / 7, -p.getZ(i) / 7);
  }
  const tex = mats.map("tex_desert_sand");
  const mesh = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ map: tex, color: tex ? "#ffffff" : "#c99350", roughness: 0.96, polygonOffset: true, polygonOffsetFactor: -2 }));
  mesh.receiveShadow = mesh.castShadow = true;
  mesh.frustumCulled = false;
  root.add(mesh);
  const tex2 = puffTexture(), r = rng(5);
  const grains = Array.from({ length: 36 }, () => {
    const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex2, transparent: true, depthWrite: false, color: "#e0aa66", opacity: 0.8 }));
    root.add(s);
    return { s, a: r() * Math.PI * 2, ph: r(), size: 0.18 + r() * 0.3 };
  });
  const hump = humpH;
  let last = -1;
  return {
    root,
    update: (ctx) => {
      const b = ctx.state.bulge as { from: number; to: number; dur: number; start?: number } | undefined;
      const k = b ? (b.start ?? 0) + (b.to - (b.start ?? 0)) * sm(b.from, b.from + b.dur, ctx.frame) : 0;
      root.visible = k > 0.002;
      if (!root.visible) return;
      if (k !== last) {
        last = k;
        for (let i = 0; i < p.count; i++) p.setY(i, duneH(p.getX(i), p.getZ(i)) + 0.08 + hump(p.getX(i), p.getZ(i), k));
        p.needsUpdate = true;
        g.computeVertexNormals();
      }
      const t = ctx.frame / 30, moving = b ? sm(b.from - 1, b.from + 6, ctx.frame) * (1 - 0.6 * sm(b.from + b.dur, b.from + b.dur + 40, ctx.frame)) : 0;
      for (const q of grains) {
        const u = (q.ph + t * 0.7) % 1, rad = 0.8 + u * 3.6, x = BULGE.x + Math.cos(q.a) * rad, z = BULGE.z + Math.sin(q.a) * rad;
        q.s.position.set(x, duneH(x, z) + 0.08 + hump(x, z, k) + 0.06, z);
        q.s.scale.setScalar(q.size);
        (q.s.material as THREE.SpriteMaterial).opacity = 0.8 * moving * (1 - u);
      }
    },
  };
};

/** state.shadow: a huge soft dark ellipse sweeping across the play area (a worm passing overhead) */
const shadowSweep = (): Piece => {
  const tex = canvasTexture(256, 128, (g) => {
    g.translate(128, 64);
    g.scale(1, 0.5);
    const r = g.createRadialGradient(0, 0, 0, 0, 0, 126);
    r.addColorStop(0, "rgba(46,22,58,0.9)"); r.addColorStop(0.55, "rgba(52,26,64,0.6)"); r.addColorStop(1, "rgba(60,30,70,0)");
    g.fillStyle = r; g.fillRect(-128, -128, 256, 256);
  });
  const mat = new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4 });
  const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), mat);
  m.rotation.x = -Math.PI / 2;
  m.position.y = 0.06;
  m.frustumCulled = false;
  return {
    root: m,
    update: (ctx) => {
      const s = ctx.state.shadow as { from: number; dur: number; x?: [number, number] } | undefined;
      m.visible = !!s && ctx.frame >= s.from;
      if (!s || !m.visible) return;
      const [x0, x1] = s.x ?? [-22, 22], u = Math.min(1, (ctx.frame - s.from) / Math.max(1, s.dur)), e = u * u * (3 - 2 * u);
      const grow = x0 === x1 ? 0.35 + 0.65 * e : 1;
      m.position.x = x0 + (x1 - x0) * e;
      m.position.z = -0.8;
      m.scale.set(30 * grow, 13 * grow, 1);
      mat.opacity = 0.8 * Math.min(1, (ctx.frame - s.from) / 8) * (x0 === x1 ? 1 : 1 - sm(0.85, 1, u));
    },
  };
};

export const buildDesert = (mats: Mats): Piece => {
  const parts: Piece[] = [
    { root: ground(mats) },
    { root: ring(mats, 90, 7, 0.7, "#c58b4c") }, { root: ring(mats, 140, 13, 2.1, "#c99a62") }, { root: ring(mats, 210, 20, 4.3, "#d2a878") },
    { root: rocks(mats) }, sandSheets(), ripples(), bulge(mats), shadowSweep(), buildBackdrop(mats, "desert_backdrop", 260, 96),
  ];
  const root = new THREE.Group();
  for (const p of parts) root.add(p.root);
  return { root, update: (ctx: WorldCtx) => parts.forEach((p) => p.update?.(ctx)) };
};
