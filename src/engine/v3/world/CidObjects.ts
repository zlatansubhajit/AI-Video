// Code-built pieces for the dune_x_cid crossover (all pure functions of the global frame):
// spice_heap (glowing orange-rust mound + practical light), qualis (white boxy MPV driving a path over the dunes and
// skidding to a stop), harvester (rusty spice harvester hurled on a ballistic arc, lands with bounces and a floor crack),
// bunker (riveted steel door in the dune flank: slam shut, kicked in off its hinges), door_fly (the kicked door riding
// a sand geyser up from the crest, peeling away at the apex), worm_chair (the sad worm cut-out on a metal chair).
import * as THREE from "three";
import { Mats, Piece, canvasTexture, rng, shadowed } from "./materials";
import { puffTexture } from "./Hab";
import { duneH, humpH } from "./Desert";
import type { ResolvedObject } from "../episode/resolve";

const clamp01 = (x: number) => Math.min(1, Math.max(0, x));
const smooth = (u: number) => { const x = clamp01(u); return x * x * (3 - 2 * x); };
const back = (u: number, s = 1.45) => { const x = clamp01(u); return 1 + (s + 1) * (x - 1) ** 3 + s * (x - 1) ** 2; };
const groundY = (x: number, z: number) => duneH(x, z) + humpH(x, z);

const add = (parent: THREE.Object3D, geo: THREE.BufferGeometry, mat: THREE.Material, x: number, y: number, z: number) => {
  const m = shadowed(new THREE.Mesh(geo, mat));
  m.position.set(x, y, z);
  parent.add(m);
  return m;
};
const boxM = (parent: THREE.Object3D, mat: THREE.Material, w: number, h: number, d: number, x: number, y: number, z: number) => add(parent, new THREE.BoxGeometry(w, h, d), mat, x, y, z);

/** soft puffs that the caller places each frame */
const puffs = (root: THREE.Object3D, n: number, color: string, seed: number) => {
  const tex = puffTexture(), r = rng(seed);
  return Array.from({ length: n }, () => {
    const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true, depthWrite: false, color, opacity: 0 }));
    root.add(s);
    return { s, a: r() * Math.PI * 2, k: 0.5 + r() * 0.5, ph: r() };
  });
};

// ---------------------------------------------------------------- spice heap
export const buildSpiceHeap = (mats: Mats, o: { width: number; dipAt?: number; pulseAt?: number }): Piece => {
  const root = new THREE.Group();
  const tex = canvasTexture(256, 256, (g) => {
    const r = rng(77);
    g.fillStyle = "#c4501e";
    g.fillRect(0, 0, 256, 256);
    for (let i = 0; i < 2600; i++) {
      g.fillStyle = ["#e07a2c", "#a8401a", "#f09a3e", "#d0602a"][Math.floor(r() * 4)];
      g.fillRect(r() * 256, r() * 256, 1 + r() * 2, 1 + r() * 2);
    }
  });
  const mat = new THREE.MeshStandardMaterial({ map: tex, color: "#ffffff", roughness: 0.95, emissive: "#d2561a", emissiveIntensity: 0.35 });
  const R = o.width / 2;
  const heap = add(root, new THREE.SphereGeometry(R, 40, 16, 0, Math.PI * 2, 0, Math.PI / 2), mat, 0, 0, 0);
  heap.scale.y = 0.5 / R * 0.8;
  const divot = add(root, new THREE.SphereGeometry(0.05, 12, 8), mats.flat("#7a2c10", { roughness: 1 }), R * 0.35, 0.33, R * 0.5);
  divot.scale.y = 0.35;
  const light = new THREE.PointLight("#ff8a3a", 1.2, 4.5, 2);
  light.position.set(0, 0.6, 0.2);
  root.add(light);
  const glow = new THREE.Sprite(new THREE.SpriteMaterial({ map: puffTexture(), color: "#ff9a4a", transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: 0.35 }));
  glow.position.y = 0.25;
  glow.scale.setScalar(o.width * 1.6);
  root.add(glow);
  const sparks = puffs(root, 10, "#ffd28a", 31);
  return {
    root,
    update: (ctx) => {
      const f = ctx.frame;
      const pulse = o.pulseAt === undefined ? 0 : Math.max(0, 1 - Math.abs(f - o.pulseAt) / 10);
      const breathe = 0.5 + 0.5 * Math.sin(f / 17);
      mat.emissiveIntensity = 0.3 + 0.12 * breathe + 0.5 * pulse;
      light.intensity = 1.0 + 0.3 * breathe + 1.5 * pulse;
      (glow.material as THREE.SpriteMaterial).opacity = 0.25 + 0.1 * breathe + 0.35 * pulse;
      divot.visible = o.dipAt !== undefined && f >= o.dipAt;
      sparks.forEach((p, i) => {
        const u = (p.ph + f / 70) % 1;
        p.s.position.set(Math.cos(p.a) * R * 0.7 * p.k, 0.15 + u * 0.7, Math.sin(p.a) * R * 0.5 * p.k);
        p.s.scale.setScalar(0.04 + 0.03 * (i % 3));
        (p.s.material as THREE.SpriteMaterial).opacity = 0.8 * Math.sin(Math.PI * u);
      });
    },
  };
};

// ---------------------------------------------------------------- qualis
/** a boxy white MPV, nose toward local +X, wheels on y = 0 */
const qualisBody = (mats: Mats) => {
  const car = new THREE.Group();
  const white = mats.flat("#f2f0ea", { roughness: 0.45 }), glass = mats.flat("#1c2530", { roughness: 0.15, metalness: 0.3 });
  const dark = mats.flat("#26262a", { roughness: 0.8 }), chrome = mats.flat("#c9ccd2", { roughness: 0.3, metalness: 0.5 });
  boxM(car, white, 4.3, 0.75, 1.72, 0, 0.72, 0); // lower body
  boxM(car, white, 3.1, 0.72, 1.62, -0.45, 1.45, 0); // cabin
  boxM(car, glass, 0.06, 0.55, 1.42, 1.08, 1.47, 0).rotation.z = -0.35; // windscreen
  for (const s of [-1, 1]) {
    boxM(car, glass, 2.8, 0.5, 0.04, -0.45, 1.5, s * 0.82); // side windows
    for (const x of [-1.4, 1.35]) {
      const w = add(car, new THREE.CylinderGeometry(0.36, 0.36, 0.26, 20), dark, x, 0.36, s * 0.78);
      w.rotation.x = Math.PI / 2;
      const hub = add(car, new THREE.CylinderGeometry(0.16, 0.16, 0.27, 12), chrome, x, 0.36, s * 0.78);
      hub.rotation.x = Math.PI / 2;
    }
    boxM(car, mats.flat("#fff4c8", { emissive: "#fff0b0", emissiveIntensity: 0.6 }), 0.04, 0.16, 0.34, 2.16, 0.86, s * 0.55); // headlamps
  }
  boxM(car, chrome, 0.08, 0.22, 1.6, 2.17, 0.45, 0); // bumper
  boxM(car, dark, 0.04, 0.24, 0.9, 2.17, 0.72, 0); // grille
  boxM(car, dark, 2.6, 0.06, 1.5, -0.45, 1.84, 0); // roof rack
  return car;
};

export const buildQualis = (mats: Mats, o: { path: THREE.Vector3[]; from: number; until: number; hopAt?: number; skidAt?: number }): Piece => {
  const root = new THREE.Group(), car = qualisBody(mats);
  root.add(car);
  const trail = puffs(root, 22, "#e4b77a", 5), wave = puffs(root, 16, "#e8c08a", 6);
  const curve = new THREE.CatmullRomCurve3(o.path);
  return {
    root,
    update: (ctx) => {
      const f = ctx.frame, u = clamp01((f - o.from) / Math.max(1, o.until - o.from));
      const e = 1 - (1 - u) ** 2.2; // brakes into the stop
      const p = curve.getPointAt(e), ahead = curve.getPointAt(Math.min(1, e + 0.01)), behind = curve.getPointAt(Math.max(0, e - 0.01));
      const dir = ahead.clone().sub(behind);
      const hop = o.hopAt === undefined ? 0 : Math.max(0, Math.sin((Math.PI * (f - o.hopAt)) / 6)) * ((f - o.hopAt) < 6 && f >= o.hopAt ? 0.5 : 0);
      car.position.set(p.x, groundY(p.x, p.z) + hop, p.z);
      let yaw = Math.atan2(-dir.z, dir.x);
      if (u >= 1) yaw = Math.atan2(-(o.path[o.path.length - 1].z - o.path[o.path.length - 2].z), o.path[o.path.length - 1].x - o.path[o.path.length - 2].x);
      const sk = o.skidAt === undefined ? 0 : f - o.skidAt;
      const skid = sk < 0 ? 0 : sk < 10 ? Math.sin((Math.PI / 2) * (sk / 10)) * 1.08 : Math.max(0, 1 - (sk - 10) / 8) * 0.08 + 1;
      car.rotation.set(0, yaw - (Math.PI / 6) * (sk >= 0 ? (skid > 1 ? 1 + (skid - 1) : skid) * Math.max(0, 1 - Math.max(0, sk - 18) / 12) : 0), 0);
      // a slight nose pitch over the slope
      const g0 = groundY(behind.x, behind.z), g1 = groundY(ahead.x, ahead.z);
      car.rotation.z = Math.atan2(g1 - g0, Math.max(0.01, Math.hypot(ahead.x - behind.x, ahead.z - behind.z))) * 0.8;
      const moving = f >= o.from && f < o.until;
      trail.forEach((t, i) => {
        const age = (i / trail.length) * 0.35;
        const q = curve.getPointAt(Math.max(0, e - age));
        const fade = moving ? 1 - i / trail.length : Math.max(0, 1 - (f - o.until) / 40) * (1 - i / trail.length);
        t.s.position.set(q.x + Math.sin(f / 9 + t.a) * 0.3, groundY(q.x, q.z) + 0.4 + i * 0.05, q.z);
        t.s.scale.setScalar(1.0 + i * 0.12);
        (t.s.material as THREE.SpriteMaterial).opacity = 0.55 * fade * (f >= o.from ? 1 : 0);
      });
      wave.forEach((w) => {
        const v = o.skidAt === undefined ? 2 : (f - o.skidAt) / 24;
        const on = v >= 0 && v < 1;
        w.s.visible = on;
        if (!on) return;
        const r = 0.6 + 2.4 * v * w.k;
        w.s.position.set(p.x + Math.cos(w.a) * r * 0.6 + 0.8, groundY(p.x, p.z) + 0.3 + 1.2 * Math.sin(Math.PI * v) * w.k, p.z + Math.sin(w.a) * r);
        w.s.scale.setScalar(0.8 + 1.4 * v);
        (w.s.material as THREE.SpriteMaterial).opacity = 0.7 * (1 - v);
      });
    },
  };
};

// ---------------------------------------------------------------- harvester
const harvesterBody = (mats: Mats) => {
  const g = new THREE.Group();
  const rust = mats.flat("#b8562a", { roughness: 0.8 }), dent = mats.flat("#8e3e1c", { roughness: 0.9 }), track = mats.flat("#4a4a4e", { roughness: 0.9 });
  const glass = mats.flat("#20262c", { roughness: 0.2 }), rivet = mats.flat("#d9a070", { roughness: 0.6 });
  boxM(g, rust, 3.2, 1.0, 1.5, 0, 0.85, 0);
  boxM(g, rust, 1.1, 0.6, 1.2, -0.9, 1.65, 0);
  boxM(g, glass, 0.04, 0.3, 0.8, -0.34, 1.7, 0);
  for (const s of [-1, 1]) {
    boxM(g, track, 3.3, 0.5, 0.32, 0, 0.25, s * 0.82);
    for (let i = 0; i < 6; i++) add(g, new THREE.SphereGeometry(0.035, 6, 4), rivet, -1.3 + i * 0.52, 1.2, s * 0.76);
    boxM(g, dent, 0.5, 0.3, 0.02, 0.3 - s * 0.6, 0.8, s * 0.76);
  }
  const arm = boxM(g, rust, 1.4, 0.18, 0.3, 1.9, 1.1, 0);
  arm.rotation.z = -0.5;
  boxM(g, track, 0.5, 0.35, 1.1, 2.45, 0.6, 0); // scoop
  return g;
};

export const buildHarvester = (mats: Mats, o: { from: THREE.Vector3; to: THREE.Vector3; launchAt: number; landAt: number; scale: number; grow?: number; peak?: number }): Piece => {
  const root = new THREE.Group(), body = harvesterBody(mats);
  body.scale.setScalar(o.scale);
  root.add(body);
  const crack = canvasTexture(256, 256, (g) => {
    g.strokeStyle = "rgba(20,18,16,0.85)";
    g.lineWidth = 4;
    const r = rng(9);
    for (let k = 0; k < 7; k++) {
      g.beginPath();
      g.moveTo(128, 128);
      let x = 128, y = 128;
      const a = (k / 7) * Math.PI * 2;
      for (let s = 0; s < 5; s++) { x += Math.cos(a + (r() - 0.5)) * 22; y += Math.sin(a + (r() - 0.5)) * 22; g.lineTo(x, y); }
      g.stroke();
    }
  });
  const decal = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: crack, transparent: true, depthWrite: false }));
  decal.rotation.x = -Math.PI / 2;
  decal.scale.setScalar(3.2 * o.scale);
  decal.position.set(o.to.x, o.to.y + 0.005, o.to.z);
  root.add(decal);
  return {
    root,
    update: (ctx) => {
      const f = ctx.frame;
      root.visible = f >= o.launchAt;
      if (!root.visible) return;
      const u = clamp01((f - o.launchAt) / Math.max(1, o.landAt - o.launchAt));
      const p = o.from.clone().lerp(o.to, u);
      const peak = o.peak ?? Math.max(1.2, o.from.distanceTo(o.to) * 0.35);
      body.scale.setScalar(o.scale * (o.grow ? 0.15 + 0.85 * smooth((f - o.launchAt) / o.grow) : 1));
      let y = p.y + 4 * peak * u * (1 - u);
      let rot = u < 1 ? u * Math.PI * 1.5 : 0;
      if (u >= 1) {
        const t = f - o.landAt; // two bounces
        y = o.to.y + (t < 8 ? 0.35 * Math.sin((Math.PI * t) / 8) : t < 13 ? 0.1 * Math.sin((Math.PI * (t - 8)) / 5) : 0);
        rot = t < 13 ? 0.06 * Math.sin(t) * (1 - t / 13) : 0;
      }
      body.position.set(p.x, y, p.z);
      body.rotation.set(rot * 0.4, 0.5, rot);
      decal.visible = f >= o.landAt;
    },
  };
};

// ---------------------------------------------------------------- bunker
/** steel door in a concrete frame, local front toward +Z (turn the root to face +X); hinge on local -X */
export const buildBunker = (mats: Mats, o: { openAt?: number; slamAt?: number; kickAt?: number; open: boolean }): Piece => {
  const root = new THREE.Group();
  // warm light grey steel: a cool mid grey reads navy under the golden presets' violet fill
  const concrete = mats.flat("#b8ad98", { roughness: 0.95 }), steel = mats.flat("#a8a49c", { roughness: 0.5, metalness: 0.2, emissive: "#3a3630" });
  const rivet = mats.flat("#a5aab2", { roughness: 0.35, metalness: 0.5 });
  const W = 1.1, H = 1.95;
  boxM(root, concrete, 0.3, H + 0.35, 0.5, -W / 2 - 0.15, (H + 0.35) / 2, 0);
  boxM(root, concrete, 0.3, H + 0.35, 0.5, W / 2 + 0.15, (H + 0.35) / 2, 0);
  boxM(root, concrete, W + 0.9, 0.4, 0.6, 0, H + 0.2, 0);
  const stripe = canvasTexture(256, 32, (g) => { for (let i = 0; i < 16; i++) { g.fillStyle = i % 2 ? "#1d1d1d" : "#f2c21b"; g.beginPath(); g.moveTo(i * 20, 32); g.lineTo(i * 20 + 16, 0); g.lineTo(i * 20 + 36, 0); g.lineTo(i * 20 + 20, 32); g.fill(); } });
  const lintel = new THREE.Mesh(new THREE.PlaneGeometry(W + 0.8, 0.16), new THREE.MeshStandardMaterial({ map: stripe, roughness: 0.8 }));
  lintel.position.set(0, H + 0.22, 0.305);
  root.add(lintel);
  boxM(root, mats.flat("#3d4046", { roughness: 0.7 }), 0.3, 0.16, 0.04, W / 2 + 0.55, H - 0.2, 0.26); // vent
  const hole = boxM(root, mats.flat("#08070a", { roughness: 1 }), W, H, 0.02, 0, H / 2, -0.2);
  hole.castShadow = false;
  // sand drift on top
  const drift = add(root, new THREE.SphereGeometry(1, 20, 8, 0, Math.PI * 2, 0, Math.PI / 2), mats.flat("#d9a862", { roughness: 1 }), 0, H + 0.38, 0);
  drift.scale.set(1.1, 0.25, 0.45);
  const hinge = new THREE.Group();
  hinge.position.set(-W / 2, 0, 0.06);
  root.add(hinge);
  const door = new THREE.Group();
  hinge.add(door);
  boxM(door, steel, W, H, 0.08, W / 2, H / 2, 0);
  for (const y of [0.15, H / 2, H - 0.15]) for (let i = 0; i < 5; i++) add(door, new THREE.SphereGeometry(0.022, 6, 4), rivet, 0.12 + i * 0.21, y, 0.045);
  boxM(door, rivet, 0.08, 0.25, 0.06, W - 0.14, H / 2, 0.07); // handle
  return {
    root,
    update: (ctx) => {
      const f = ctx.frame;
      // swing: open = -100 deg (outward), shut = 0
      let ang = o.open ? -1.75 : 0;
      if (o.openAt !== undefined && f >= o.openAt) ang = -1.75 * back((f - o.openAt) / 6, 0.6);
      if (o.slamAt !== undefined && f >= o.slamAt) ang = -1.75 * (1 - back((f - o.slamAt) / 6, 0.6));
      hinge.rotation.y = ang;
      door.position.set(0, 0, 0);
      door.rotation.set(0, 0, 0);
      if (o.kickAt !== undefined && f >= o.kickAt) {
        const t = clamp01((f - o.kickAt) / 8);
        door.position.set(0.1 * t, 0.15 * Math.sin(Math.PI * t), -3.0 * t);
        door.rotation.set(-0.6 * t, 0, 0.25 * t);
        door.visible = t < 1;
      } else door.visible = true;
    },
  };
};

/** the kicked door riding the sand geyser: up from `at` to `apex` (ease out), then peeling away to `away` with a spin */
export const buildDoorFly = (mats: Mats, o: { at: THREE.Vector3; apex: THREE.Vector3; away: THREE.Vector3; launchAt: number; apexAt: number; until: number }): Piece => {
  const root = new THREE.Group(), door = new THREE.Group();
  root.add(door);
  boxM(door, mats.flat("#a8a49c", { roughness: 0.5, metalness: 0.2, emissive: "#3a3630" }), 1.1, 0.08, 1.95, 0, 0, 0);
  const geyser = puffs(root, 26, "#e3b06a", 12);
  return {
    root,
    update: (ctx) => {
      const f = ctx.frame;
      door.visible = f >= o.launchAt && f < o.until;
      let p: THREE.Vector3;
      if (f < o.apexAt) {
        const u = clamp01((f - o.launchAt) / Math.max(1, o.apexAt - o.launchAt));
        p = o.at.clone().lerp(o.apex, 1 - (1 - u) ** 2);
        door.rotation.set(0.15 * Math.sin(f / 3), 0, 0.1 * Math.sin(f / 4));
      } else {
        const u = clamp01((f - o.apexAt) / Math.max(1, o.until - o.apexAt));
        p = o.apex.clone().lerp(o.away, u * u);
        door.rotation.set(u * 5, u * 2, u * 3);
      }
      // the door rides just under the rider's feet
      door.position.set(p.x, p.y - 0.15, p.z);
      geyser.forEach((g) => {
        const v = (f - o.launchAt) / 30;
        const on = v >= 0 && v < 1;
        g.s.visible = on;
        if (!on) return;
        const h = 6 * g.k * Math.sin(Math.PI * Math.min(1, v * 1.3) * 0.5) * (1 - 0.4 * v);
        g.s.position.set(o.at.x + Math.cos(g.a) * 0.5 * (1 + 2 * v), o.at.y + h * (0.3 + 0.7 * g.ph), o.at.z + Math.sin(g.a) * 0.5 * (1 + 2 * v));
        g.s.scale.setScalar(1.2 + 2.2 * v * g.k);
        (g.s.material as THREE.SpriteMaterial).opacity = 0.85 * (1 - v);
      });
    },
  };
};

// ---------------------------------------------------------------- the sad worm on a chair
export const buildWormChair = (mats: Mats, o: { height: number; sniffAt: number[]; hurlAt: number[]; spitFrom?: number; spitUntil?: number; emptyFrom?: number }): Piece => {
  const root = new THREE.Group();
  const metal = mats.flat("#7d8289", { roughness: 0.5, metalness: 0.3 });
  const seatY = 0.47;
  boxM(root, metal, 0.5, 0.04, 0.48, 0, seatY, 0);
  for (const x of [-0.22, 0.22]) for (const z of [-0.21, 0.21]) add(root, new THREE.CylinderGeometry(0.015, 0.015, seatY, 6), metal, x, seatY / 2, z);
  boxM(root, metal, 0.5, 0.42, 0.03, 0, seatY + 0.38, -0.23);
  const tex = mats.bank.get("prop_worm_chair_sad") ?? null, spitTex = mats.bank.get("prop_worm_chair_spit") ?? tex, emptyTex = mats.bank.get("prop_worm_chair_empty") ?? tex;
  const aspect = tex ? (tex.image as { width: number; height: number }).width / (tex.image as { width: number; height: number }).height : 1;
  const card = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshStandardMaterial({ map: tex, color: tex ? "#ffffff" : "#c9a070", transparent: true, alphaTest: 0.05, side: THREE.DoubleSide, roughness: 0.9 }));
  const pivot = new THREE.Group();
  pivot.position.set(0, seatY + 0.02, 0.02);
  root.add(pivot);
  pivot.add(card);
  card.scale.set(o.height * aspect, o.height, 1);
  card.position.y = o.height / 2;
  return {
    root,
    update: (ctx) => {
      const f = ctx.frame;
      // face the camera about Y only
      const wp = root.getWorldPosition(new THREE.Vector3());
      pivot.rotation.y = Math.atan2(ctx.camera.position.x - wp.x, ctx.camera.position.z - wp.z);
      let sx = 1, sy = 1, rz = 0.02 * Math.sin(f / 23), dy = 0;
      for (const s of o.sniffAt) { const t = f - s; if (t >= 0 && t < 4) { dy += 0.012 * Math.sin(Math.PI * t / 2); rz += 0.02 * (t % 2 ? 1 : -1); } }
      for (const h of o.hurlAt) {
        const t = f - h;
        if (t < 0 || t >= 14) continue;
        const u = t / 14; // sway back, squash, lunge forward, settle
        if (u < 0.35) { const k = smooth(u / 0.35); sx = 1 + 0.1 * k; sy = 1 - 0.1 * k; rz -= 0.12 * k; }
        else if (u < 0.6) { const k = smooth((u - 0.35) / 0.25); sx = 1.1 - 0.2 * k; sy = 0.9 + 0.2 * k; rz += -0.12 + 0.3 * k; }
        else { const k = smooth((u - 0.6) / 0.4); sx = 0.9 + 0.1 * k; sy = 1.1 - 0.1 * k; rz += 0.18 * (1 - k); }
      }
      // spitting: the mouth-open art, lunged toward the table (bigger, lower, tipped toward the mouth side)
      const spit = o.spitFrom !== undefined && f >= o.spitFrom && f < (o.spitUntil ?? o.spitFrom + 30);
      const empty = !spit && o.emptyFrom !== undefined && f >= o.emptyFrom;
      const mat = card.material as THREE.MeshStandardMaterial, want = spit ? spitTex : empty ? emptyTex : tex;
      if (want && mat.map !== want) { mat.map = want; mat.needsUpdate = true; }
      if (spit) { const k = smooth((f - o.spitFrom!) / 4); sx *= 1 + 0.08 * k; sy *= 1 + 0.05 * k; rz += 0.1 * k; dy -= 0.04 * k; }
      card.scale.set(o.height * aspect * sx, o.height * sy, 1);
      card.position.y = (o.height * sy) / 2 + dy;
      card.rotation.z = rz;
    },
  };
};

/** a piece built in world coordinates: undo the Stage's placement at `at` */
const worldSpace = (p: Piece, at: number[]): Piece => { p.root.position.set(-at[0], -at[1], -at[2]); return p; };

export const CID_TYPES = ["spice_heap", "qualis", "harvester", "bunker", "door_fly", "worm_chair"] as const;

export const buildCidObject = (mats: Mats, r: ResolvedObject): Piece | null => {
  const d = r.def as unknown as Record<string, unknown>, fr = r.fr ?? {}, list = (k: string) => Object.keys(fr).filter((x) => x.startsWith(k)).map((x) => fr[x]);
  const v = (p: number[]) => new THREE.Vector3(p[0], p[1], p[2]);
  switch (r.def.type) {
    case "spice_heap": return buildSpiceHeap(mats, { width: (d.width as number) ?? 1.3, dipAt: fr.dipAt, pulseAt: fr.pulseAt });
    case "qualis": return worldSpace(buildQualis(mats, { path: (r.path ?? [r.at]).map((p) => v([p[0], 0, p[2]])), from: fr.from, until: fr.until, hopAt: fr.hopAt, skidAt: fr.skidAt }), r.at);
    case "harvester": return buildHarvester(mats, { from: v([0, 0, 0]), to: v((r.to ?? r.at).map((x, i) => x - r.at[i])), launchAt: fr.launchAt, landAt: fr.landAt, scale: (d.scale as number) ?? 1, grow: d.grow as number | undefined, peak: d.peak as number | undefined });
    case "door_fly": return worldSpace(buildDoorFly(mats, { at: v(r.at), apex: v(r.path?.[1] ?? r.at), away: v(r.path?.[2] ?? r.at), launchAt: fr.launchAt, apexAt: fr.apexAt, until: fr.until }), r.at);
    case "bunker": { const p = buildBunker(mats, { openAt: fr.openAt, slamAt: fr.slamAt, kickAt: fr.kickAt, open: !!d.open }); p.root.rotation.y = (((d.turn as number) ?? 0) * Math.PI) / 180; return p; }
    case "worm_chair": return buildWormChair(mats, { height: (d.height as number) ?? 1.6, sniffAt: list("sniffAt"), hurlAt: list("hurlAt"), spitFrom: fr.spitFrom, spitUntil: fr.spitUntil, emptyFrom: fr.emptyFrom });
  }
  return null;
};
