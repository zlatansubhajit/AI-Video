// Magic pieces of the haveli short: the black smoke column a wizard apparates in (swirls, then bursts outward or
// collapses) and the carpet that rolls itself open and hovers. Pure functions of the global frame.
import * as THREE from "three";
import type { ResolvedObject } from "../episode/resolve";
import { Piece, WorldCtx, canvasTexture, rng } from "./materials";
import { CARPETS, carpetTexture, rollEndTexture } from "./carpets";

export const MAGIC_TYPES = ["apparate", "flying_carpet"] as const;

const TAU = Math.PI * 2;
const clamp01 = (x: number) => Math.min(1, Math.max(0, x));
const smooth = (t: number) => { const x = clamp01(t); return x * x * (3 - 2 * x); };
const outCubic = (t: number) => 1 - (1 - clamp01(t)) ** 3;

/** a lumpy smoke puff: overlapping soft discs, lighter on its upper left, so a pile of them reads as rolling smoke */
const smokeTexture = (seed: number) =>
  canvasTexture(128, 128, (g) => {
    const r = rng(seed);
    for (let i = 0; i < 22; i++) {
      const a = r() * TAU, d = 30 * Math.sqrt(r()), x = 64 + Math.cos(a) * d, y = 64 + Math.sin(a) * d, q = 14 + r() * 18;
      const lit = clamp01(0.5 - (x - 64 + (y - 64)) / 110), v = Math.round(120 + 135 * lit);
      const gr = g.createRadialGradient(x, y, 0, x, y, q);
      gr.addColorStop(0, `rgba(${v},${v},${v},0.55)`);
      gr.addColorStop(0.6, `rgba(${v},${v},${v},0.3)`);
      gr.addColorStop(1, `rgba(${v},${v},${v},0)`);
      g.fillStyle = gr;
      g.fillRect(x - q, y - q, q * 2, q * 2);
    }
  });

const buildApparate = (o: ResolvedObject): Piece => {
  const def = o.def as Extract<ResolvedObject["def"], { type: "apparate" }>, fr = o.fr!;
  const root = new THREE.Group();
  const H = def.height ?? 2.3, R = def.r ?? 0.62, N = 84;
  const maps = [smokeTexture(3), smokeTexture(8), smokeTexture(15)];
  const rr = rng(51);
  // most puffs run behind him: the few in front are thin, so the wizard inside still reads
  const puffs = Array.from({ length: N }, (_, i) => {
    const violet = i % 5 === 0;
    const mat = new THREE.SpriteMaterial({ map: maps[i % 3], color: violet ? "#2c1d42" : i % 3 ? "#0b0a0d" : "#17141c", transparent: true, depthWrite: false, fog: false });
    const s = new THREE.Sprite(mat);
    s.renderOrder = 20;
    root.add(s);
    return { s, mat, u: rr(), a: rr() * TAU, q: 0.75 + 0.5 * rr(), out: 0.8 + 1.1 * rr(), up: rr(), spin: rr() - 0.5 };
  });
  const until = fr.until, from = fr.from, burst = fr.burstAt;
  const update = (ctx: WorldCtx) => {
    const f = ctx.frame;
    const live = f >= from && f <= (burst !== undefined ? burst + 34 : until);
    root.visible = live;
    if (!live) return;
    // `full` (already there at `from`) or a column that climbs over 16 frames; without a burst it collapses in the last 9
    const grow = def.full ? 1 : outCubic((f - from + 1) / 16);
    const fall = burst === undefined ? smooth((until - f) / 9) : 1;
    const b = burst === undefined ? 0 : outCubic((f - burst) / 22), fade = burst === undefined ? fall : 1 - smooth((f - burst - 4) / 28);
    const t = f - from;
    for (const p of puffs) {
      const h = (p.u + t * 0.012 * p.q) % 1; // each puff climbs and wraps round
      const twist = p.a + t * 0.17 + h * 5.2;
      const waist = R * (0.42 + 0.75 * Math.abs(h - 0.42) + 0.12 * Math.sin(t * 0.2 + p.a));
      const rad = waist + b * p.out * 1.5;
      const y = (h * H * grow * (0.35 + 0.65 * fall) + 0.12) * (1 - 0.55 * b) + b * p.up * 0.7;
      // a gap round the wizard's flat card: a puff that cut through it would leave a hard edge on his face
      const side = Math.sin(twist) < 0 ? -1 : 1, clear = smooth(Math.abs(Math.sin(twist)) / 0.35);
      p.s.position.set(Math.cos(twist) * rad, y, Math.sin(twist) * rad * 0.8 + side * 0.3);
      p.s.scale.setScalar((0.5 + 0.26 * p.q) * (0.6 + 0.4 * grow) * (1 + 0.9 * b));
      p.mat.rotation = p.spin * t * 0.12;
      const ends = Math.min(1, h / 0.12) * Math.min(1, (1 - h) / 0.14);
      const front = smooth(0.5 + Math.sin(twist) * 1.2);
      p.mat.opacity = (0.95 - 0.55 * front * (1 - b)) * clear * ends * fade * Math.min(1, grow * 1.4);
      p.s.visible = p.mat.opacity > 0.01;
    }
  };
  return { root, update };
};

/** rolls open along +x from the pile at `at`, then rises to `to` and hovers, rippling, its tassels swinging */
const buildFlyingCarpet = (o: ResolvedObject): Piece => {
  const def = o.def as Extract<ResolvedObject["def"], { type: "flying_carpet" }>, fr = o.fr!;
  const root = new THREE.Group(), pose = new THREE.Group();
  root.add(pose);
  const L = def.length ?? 2.1, W = L * 0.62, SX = 48, SY = 6, c = CARPETS[0];
  const map = carpetTexture(c, 0);
  map.center.set(0.5, 0.5);
  map.rotation = Math.PI / 2; // the long side runs along x
  const geo = new THREE.PlaneGeometry(1, 1, SX, SY);
  const mat = new THREE.MeshStandardMaterial({ map, roughness: 0.95, side: THREE.DoubleSide });
  const sheet = new THREE.Mesh(geo, mat);
  sheet.castShadow = sheet.receiveShadow = true;
  sheet.frustumCulled = false;
  const end = new THREE.MeshStandardMaterial({ map: rollEndTexture(c), roughness: 0.95 });
  const roll = new THREE.Mesh(new THREE.CylinderGeometry(1, 1, W, 22), [mat, end, end]);
  roll.rotation.x = Math.PI / 2;
  roll.castShadow = true;
  pose.add(sheet, roll);
  const tasselMat = new THREE.MeshStandardMaterial({ color: "#efd9a6", roughness: 0.95 });
  const tassels = Array.from({ length: 14 }, (_, i) => {
    const g = new THREE.CylinderGeometry(0.014, 0.026, 0.15, 6);
    g.translate(0, -0.075, 0);
    const m = new THREE.Mesh(g, tasselMat);
    m.castShadow = true;
    pose.add(m);
    return { m, end: i < 7 ? 0 : 1, v: ((i % 7) / 6 - 0.5) * 0.96 };
  });
  const a = new THREE.Vector3(0, 0, 0), b = new THREE.Vector3(o.to![0] - o.at[0], o.to![1] - o.at[1], o.to![2] - o.at[2]);
  const pos = geo.attributes.position as THREE.BufferAttribute, uv = geo.attributes.uv as THREE.BufferAttribute;

  const update = (ctx: WorldCtx) => {
    const f = ctx.frame, gust = ctx.state.gust ?? 0;
    const open = smooth((f - fr.openAt) / 16), rise = outCubic((f - fr.riseAt) / 40), up = smooth((f - fr.riseAt) / 14);
    const len = L * open;
    const wave = (x: number, y: number) => (0.022 + 0.05 * up + 0.05 * gust) * open * Math.sin(x * 4.6 - f * 0.16 + y * 0.8) + 0.02 * up * Math.sin(x * 2.1 + f * 0.09);
    for (let i = 0; i < pos.count; i++) {
      const u = (i % (SX + 1)) / SX, v = Math.floor(i / (SX + 1)) / SY - 0.5, x = u * len;
      pos.setXYZ(i, x - (L / 2) * up, wave(x, v * W), v * W);
      uv.setXY(i, u * open, v + 0.5);
    }
    pos.needsUpdate = uv.needsUpdate = true;
    geo.computeVertexNormals();
    const rest = Math.sqrt(Math.max(0, 1 - open)) * 0.15; // what is still rolled up
    roll.visible = rest > 0.012;
    roll.scale.set(rest, 1, rest);
    roll.position.set(len - (L / 2) * up, rest, 0);
    roll.rotation.z = -len / 0.12;
    for (const t of tassels) {
      const x = t.end * len;
      t.m.visible = t.end === 0 ? open > 0.02 : open > 0.97;
      t.m.position.set(x - (L / 2) * up, wave(x, t.v * W), t.v * W);
      t.m.rotation.z = (t.end ? 1 : -1) * (1.35 - 0.95 * up) + 0.22 * Math.sin(f * 0.14 + t.v * 5) * up + 0.5 * gust * Math.sin(f * 0.5 + t.v * 4);
    }
    pose.position.lerpVectors(a, b, rise);
    pose.position.y += 0.35 * Math.sin(Math.PI * rise) + 0.05 * up * Math.sin(f / 19);
    // tipped toward the lens, so the pattern shows; a slow bank while it hovers
    pose.rotation.set(0.5 * up, 0.28 * up + 0.05 * Math.sin(f / 37), 0.05 * up * Math.sin(f / 23));
  };
  return { root, update };
};

export const buildMagicObject = (o: ResolvedObject): Piece => (o.def.type === "apparate" ? buildApparate(o) : buildFlyingCarpet(o));
