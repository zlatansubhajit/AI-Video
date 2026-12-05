// Inside the Mars shelter: a white fabric dome 10 m across on a grey frame (centre at the origin, floor y = 0).
// Layout (default camera looks toward -Z): workbench on the back wall (x 0.7, z -3.5, top 0.9) with a pegboard,
// cot along the back wall left of it, computer desk with three monitors on the left wall (x -3.9), mirror on a
// post by the desk, two raised potato beds on the right (x 2.1 and 3.3, running along z).
// World states: alarm (red lamps, alert screens), screens, steam (0..1), rain (drops from the ceiling), soil.
import * as THREE from "three";
import { Mats, Piece, WorldCtx, box, canvasTexture, rng, rod, shadowed } from "./materials";
import { HAB } from "./anchors";

const R = HAB.radius;

/** soft white puff for steam */
export const puffTexture = () =>
  canvasTexture(128, 128, (g) => {
    const r = g.createRadialGradient(64, 64, 6, 64, 64, 62);
    r.addColorStop(0, "rgba(255,255,255,0.9)");
    r.addColorStop(0.6, "rgba(255,255,255,0.45)");
    r.addColorStop(1, "rgba(255,255,255,0)");
    g.fillStyle = r;
    g.fillRect(0, 0, 128, 128);
  });

/** a calm monitor: dark blue panel with soft green and blue graph lines */
const calmScreen = (seed: number) =>
  canvasTexture(256, 160, (g) => {
    const r = rng(seed);
    g.fillStyle = "#0f2a4a";
    g.fillRect(0, 0, 256, 160);
    g.strokeStyle = "rgba(120,200,255,0.25)";
    g.lineWidth = 1;
    for (let x = 0; x < 256; x += 32) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, 160); g.stroke(); }
    for (let y = 0; y < 160; y += 32) { g.beginPath(); g.moveTo(0, y); g.lineTo(256, y); g.stroke(); }
    g.lineWidth = 4;
    g.strokeStyle = "#5fe08a";
    g.beginPath();
    for (let x = 0; x <= 256; x += 16) g.lineTo(x, 95 + Math.sin(x / 30 + seed) * 22 + (r() - 0.5) * 10);
    g.stroke();
    g.fillStyle = "#4aa8ff";
    for (let i = 0; i < 5; i++) g.fillRect(18 + i * 46, 150 - 30 - r() * 60, 26, 200);
  });

const dome = (mats: Mats) => {
  const root = new THREE.Group();
  const geo = new THREE.SphereGeometry(R, 64, 24, 0, Math.PI * 2, 0, Math.PI / 2);
  const uv = geo.attributes.uv as THREE.BufferAttribute;
  for (let i = 0; i < uv.count; i++) uv.setXY(i, (uv.getX(i) * Math.PI * 2 * R) / 2.2, (uv.getY(i) * Math.PI * R * 0.5) / 2.2);
  const tex = mats.map("tex_hab_canvas");
  const shell = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ map: tex, color: tex ? "#fff8ee" : "#efe6d8", side: THREE.DoubleSide, roughness: 0.95 }));
  shell.receiveShadow = true;
  root.add(shell);
  // frame: four arches (eight ribs), a ring and the crown
  const frame = mats.flat("#6f7480", { roughness: 0.6 });
  for (let k = 0; k < 4; k++) {
    const arch = new THREE.Mesh(new THREE.TorusGeometry(R - 0.06, 0.07, 6, 64, Math.PI), frame);
    arch.rotation.y = (k * Math.PI) / 4;
    root.add(arch);
  }
  const ringY = 2.6;
  const ring = new THREE.Mesh(new THREE.TorusGeometry(Math.sqrt(R * R - ringY * ringY) - 0.06, 0.06, 6, 72), frame);
  ring.rotation.x = Math.PI / 2;
  ring.position.y = ringY;
  root.add(ring);
  const crown = new THREE.Mesh(new THREE.TorusGeometry(0.9, 0.09, 8, 48), frame);
  crown.rotation.x = Math.PI / 2;
  crown.position.y = Math.sqrt(R * R - 0.81) - 0.08;
  root.add(crown);
  // floor
  const floorGeo = new THREE.CircleGeometry(R, 64);
  const fu = floorGeo.attributes.uv as THREE.BufferAttribute;
  for (let i = 0; i < fu.count; i++) fu.setXY(i, (fu.getX(i) * 2 * R) / 1.6, (fu.getY(i) * 2 * R) / 1.6);
  const ftex = mats.map("tex_hab_floor");
  const floor = new THREE.Mesh(floorGeo, new THREE.MeshStandardMaterial({ map: ftex, color: ftex ? "#ffffff" : "#9aa0a8", roughness: 0.8 }));
  floor.rotation.x = -Math.PI / 2;
  floor.receiveShadow = true;
  root.add(floor);
  return root;
};

const furniture = (mats: Mats) => {
  const root = new THREE.Group();
  const wood = mats.flat("#c58a52");
  const woodDark = mats.flat("#8e5d36");
  const metal = mats.flat("#8d939c", { roughness: 0.5 });
  const B = HAB.bench;
  // workbench
  box(root, wood, 1.7, 0.07, 0.72, B.x, B.top - 0.035, B.z);
  for (const dx of [-0.78, 0.78]) for (const dz of [-0.3, 0.3]) box(root, metal, 0.06, B.top - 0.07, 0.06, B.x + dx, (B.top - 0.07) / 2, B.z + dz);
  box(root, woodDark, 1.6, 0.04, 0.6, B.x, 0.25, B.z);
  // pegboard and tools
  box(root, mats.flat("#d4ad78"), 1.6, 0.8, 0.03, B.x, B.top + 0.65, B.z - 0.36);
  const toolCols = ["#d9482f", "#3a78c8", "#e0b43a", "#a04ac0", "#6a6f78"];
  for (let i = 0; i < 8; i++) {
    const x = B.x - 0.65 + i * 0.185;
    box(root, mats.flat(toolCols[i % toolCols.length]), 0.04, 0.22 + (i % 3) * 0.06, 0.03, x, B.top + 0.62, B.z - 0.33);
  }
  // clutter on the bench (kept to the left half; the right half is the stage for the macro shots)
  box(root, mats.flat("#4a6f9a"), 0.22, 0.12, 0.16, B.x - 0.62, B.top + 0.06, B.z - 0.15);
  box(root, mats.flat("#5e9a5a"), 0.38, 0.01, 0.26, B.x - 0.25, B.top + 0.005, B.z - 0.05);
  // cot along the back wall
  const C = HAB.cot;
  box(root, metal, 1.9, 0.05, 0.78, C.x, 0.4, C.z);
  for (const dx of [-0.88, 0.88]) for (const dz of [-0.34, 0.34]) rod(root, metal, [C.x + dx, 0, C.z + dz], [C.x + dx, 0.4, C.z + dz], 0.025);
  box(root, mats.flat("#e8dcc6"), 1.85, 0.1, 0.72, C.x, 0.47, C.z);
  box(root, mats.flat("#8a5a3a"), 1.2, 0.08, 0.76, C.x + 0.3, 0.55, C.z + 0.01);
  box(root, mats.flat("#f2ece0"), 0.45, 0.12, 0.5, C.x - 0.66, 0.58, C.z);
  // empty food crate
  const F = HAB.crate;
  const crate = mats.flat("#b88a52");
  box(root, crate, 0.55, 0.04, 0.42, F.x, 0.02, F.z);
  box(root, crate, 0.55, 0.34, 0.04, F.x, 0.17, F.z - 0.19);
  box(root, crate, 0.55, 0.34, 0.04, F.x, 0.17, F.z + 0.19);
  box(root, crate, 0.04, 0.34, 0.42, F.x - 0.26, 0.17, F.z);
  box(root, crate, 0.04, 0.34, 0.42, F.x + 0.26, 0.17, F.z);
  // computer desk on the left wall
  const D = HAB.desk;
  box(root, wood, 0.7, 0.06, 1.8, D.x, 0.75, D.z);
  for (const dz of [-0.82, 0.82]) box(root, metal, 0.6, 0.72, 0.05, D.x, 0.36, D.z + dz);
  box(root, mats.flat("#33363c"), 0.18, 0.03, 0.55, D.x + 0.12, 0.79, D.z);
  // office chair
  const chair = mats.flat("#3c4048");
  box(root, chair, 0.48, 0.08, 0.48, D.x + 0.75, 0.5, D.z + 0.2);
  box(root, chair, 0.08, 0.5, 0.46, D.x + 0.98, 0.78, D.z + 0.2);
  rod(root, metal, [D.x + 0.75, 0.05, D.z + 0.2], [D.x + 0.75, 0.46, D.z + 0.2], 0.03);
  // mirror post (the mirror itself is a prop card placed by the shot)
  const M = HAB.mirror;
  rod(root, woodDark, [M.x, 0, M.z], [M.x, 1.3, M.z], 0.035);
  box(root, woodDark, 0.4, 0.04, 0.4, M.x, 0.02, M.z);
  // storage crates on the right near the door
  box(root, mats.flat("#9aa3ae"), 0.7, 0.5, 0.5, 1.0, 0.25, 2.9);
  box(root, mats.flat("#c8b28a"), 0.5, 0.36, 0.4, 0.3, 0.18, 3.3);
  return shadowed(root);
};

const SPRIG_STEP = 0.26;

const beds = (mats: Mats) => {
  const root = new THREE.Group();
  const side = mats.flat("#9a6a40");
  const trim = mats.flat("#8d939c", { roughness: 0.5 });
  const soilTex = mats.map("tex_tilled_soil");
  const soil = new THREE.MeshStandardMaterial({ map: soilTex, color: "#ffffff", roughness: 0.95 });
  const sprigs: { m: THREE.Mesh; phase: number }[] = [];
  const leaf = mats.cutout("tex_potato_leaf", "#5aa83c");
  const sprigGeo = new THREE.PlaneGeometry(0.22, 0.26);
  sprigGeo.translate(0, 0.12, 0);
  const r = rng(61);
  for (const b of HAB.beds) {
    const len = b.z1 - b.z0, zc = (b.z0 + b.z1) / 2;
    box(root, side, 0.06, b.h, len, b.x - b.w / 2, b.h / 2, zc);
    box(root, side, 0.06, b.h, len, b.x + b.w / 2, b.h / 2, zc);
    box(root, side, b.w, b.h, 0.06, b.x, b.h / 2, b.z0);
    box(root, side, b.w, b.h, 0.06, b.x, b.h / 2, b.z1);
    box(root, trim, b.w + 0.08, 0.04, 0.06, b.x, b.h, b.z0);
    box(root, trim, b.w + 0.08, 0.04, 0.06, b.x, b.h, b.z1);
    const top = new THREE.Mesh(new THREE.PlaneGeometry(b.w - 0.06, len - 0.06), soil);
    const uv = top.geometry.attributes.uv as THREE.BufferAttribute;
    for (let i = 0; i < uv.count; i++) uv.setXY(i, (uv.getX(i) * b.w) / 0.8, (uv.getY(i) * len) / 0.8);
    top.rotation.x = -Math.PI / 2;
    top.position.set(b.x, b.h - 0.03, zc);
    top.receiveShadow = true;
    root.add(top);
    for (const dx of [-0.2, 0.2]) {
      for (let z = b.z0 + 0.2; z < b.z1 - 0.1; z += SPRIG_STEP) {
        for (let k = 0; k < 2; k++) {
          const m = new THREE.Mesh(sprigGeo, leaf);
          m.position.set(b.x + dx + (r() - 0.5) * 0.06, b.h - 0.03, z + (r() - 0.5) * 0.06);
          m.rotation.y = k * Math.PI / 2 + r() * 0.5;
          m.scale.setScalar(0.8 + r() * 0.45);
          m.castShadow = true;
          root.add(m);
          sprigs.push({ m, phase: r() * 6.28 });
        }
      }
    }
  }
  shadowed(root);
  const update = (ctx: WorldCtx) => {
    const t = ctx.frame / 30;
    const wet = ctx.state.soil === "wet";
    soil.color.set(wet ? "#7a6a5e" : ctx.state.soil === "dry" ? "#f0d8b8" : "#ffffff");
    const rain = !!ctx.state.rain;
    for (const s of sprigs) {
      const bob = rain ? 0.07 * Math.max(0, Math.sin(t * 5.3 + s.phase * 3)) : 0;
      s.m.rotation.z = 0.05 * Math.sin(t * 1.3 + s.phase) + bob;
      s.m.rotation.x = -0.03 + 0.03 * Math.sin(t * 0.9 + s.phase * 1.7) - bob * 0.5;
    }
  };
  return { root, update };
};

const monitors = (mats: Mats) => {
  const root = new THREE.Group();
  const D = HAB.desk;
  const alertTex = mats.bank.get("tex_screen_alert") ?? null;
  const screens: { calm: THREE.Texture; mat: THREE.MeshBasicMaterial }[] = [];
  const frame = mats.flat("#2b2e34", { roughness: 0.5 });
  [-0.6, 0, 0.6].forEach((dz, i) => {
    const g = new THREE.Group();
    box(g, frame, 0.05, 0.38, 0.58, 0, 0, 0);
    const calm = calmScreen(i * 7 + 3);
    const mat = new THREE.MeshBasicMaterial({ map: calm, toneMapped: false });
    const face = new THREE.Mesh(new THREE.PlaneGeometry(0.52, 0.32), mat);
    face.rotation.y = Math.PI / 2;
    face.position.x = 0.03;
    g.add(face);
    rod(g, frame, [0, -0.19, 0], [0, -0.33, 0], 0.02);
    g.position.set(D.x - 0.12, 1.1 + (i === 1 ? 0.04 : 0), D.z + dz);
    g.rotation.y = -dz * 0.35;
    root.add(g);
    screens.push({ calm, mat });
  });
  const update = (ctx: WorldCtx) => {
    const mode = ctx.state.screens ?? (ctx.state.alarm ? "alert" : "calm");
    const flash = 0.75 + 0.25 * Math.cos((ctx.frame / 15) * Math.PI);
    for (const s of screens) {
      const alert = mode === "alert" && alertTex;
      if (s.mat.map !== (alert ? alertTex : s.calm)) {
        s.mat.map = alert ? alertTex : s.calm;
        s.mat.needsUpdate = true;
      }
      if (mode === "alert") s.mat.color.setScalar(1.3 * flash);
      else if (mode === "amber") s.mat.color.setRGB(1.4, 1.0, 0.45);
      else s.mat.color.setScalar(1.15);
    }
  };
  return { root, update };
};

const lamps = () => {
  const root = new THREE.Group();
  const lampMat = new THREE.MeshBasicMaterial({ color: new THREE.Color(2.2, 2.0, 1.6), toneMapped: false });
  const spots: [number, number][] = [[0, 0], [-2.1, -1.2], [2.1, -1.2], [0, 2.2]];
  for (const [x, z] of spots) {
    const y = Math.sqrt(R * R - x * x - z * z) - 0.12;
    const disc = new THREE.Mesh(new THREE.CircleGeometry(0.28, 24), lampMat);
    disc.rotation.x = Math.PI / 2;
    disc.position.set(x, y, z);
    root.add(disc);
  }
  const key = new THREE.PointLight("#ffe2bd", 20, 14, 1.4); // calibrated on V3WorldTest 7 (WORLD.md indoor light)
  key.position.set(0.3, 3.9, -0.8);
  const alarm = new THREE.PointLight("#ff2a1a", 0, 16, 1.2);
  alarm.position.set(-0.5, 3.6, -1.5);
  root.add(key, alarm);
  const update = (ctx: WorldCtx) => {
    const on = !!ctx.state.alarm;
    const pulse = 0.55 + 0.45 * Math.cos((ctx.frame / 30) * Math.PI * 2);
    alarm.intensity = on ? 55 * pulse : 0;
    key.intensity = on ? 6 : 20;
    if (on) lampMat.color.setRGB(2.6 * pulse + 0.4, 0.25, 0.2);
    else lampMat.color.setRGB(2.2, 2.0, 1.6);
  };
  return { root, update };
};

/** steam clouds under the ceiling; their opacity follows state.steam */
const steam = () => {
  const root = new THREE.Group();
  const tex = puffTexture();
  const r = rng(29);
  const puffs = Array.from({ length: 38 }, () => {
    const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true, depthWrite: false, color: "#f4f1ec" }));
    const a = r() * 6.28, d = Math.sqrt(r()) * (R - 1.2);
    const p = { x: Math.cos(a) * d, z: Math.sin(a) * d, y: 1.4 + r() * 2.3, size: 1.6 + r() * 1.8, phase: r() * 6.28 };
    root.add(s);
    return { s, p };
  });
  const update = (ctx: WorldCtx) => {
    const k = ctx.state.steam ?? 0;
    root.visible = k > 0.01;
    if (!root.visible) return;
    const t = ctx.frame / 30;
    for (const { s, p } of puffs) {
      const lift = Math.min(1, k * 1.4);
      s.position.set(p.x + 0.25 * Math.sin(t * 0.3 + p.phase), p.y * (0.55 + 0.45 * lift) + 0.08 * Math.sin(t * 0.5 + p.phase), p.z + 0.2 * Math.cos(t * 0.25 + p.phase));
      s.scale.setScalar(p.size * (0.7 + 0.3 * k));
      s.material.opacity = 0.6 * k;
    }
  };
  return { root, update };
};

/** drops beading on the ceiling and falling onto the room (state.rain) */
const rain = () => {
  const root = new THREE.Group();
  const r = rng(73);
  const N = 220;
  const dropGeo = new THREE.SphereGeometry(0.026, 6, 6);
  dropGeo.scale(1, 2.6, 1);
  const mat = new THREE.MeshStandardMaterial({ color: "#cfe6ff", emissive: "#8ab4e8", emissiveIntensity: 1.1, roughness: 0.1, metalness: 0.1, transparent: true, opacity: 0.95 });
  const falling = new THREE.InstancedMesh(dropGeo, mat, N);
  falling.frustumCulled = false;
  const beadGeo = new THREE.SphereGeometry(0.03, 8, 6);
  const beads = new THREE.InstancedMesh(beadGeo, mat, 160);
  beads.frustumCulled = false;
  const spots = Array.from({ length: N }, () => {
    const a = r() * 6.28, d = Math.sqrt(r()) * (R - 0.8);
    const x = Math.cos(a) * d, z = Math.sin(a) * d;
    return { x, z, top: Math.sqrt(R * R - x * x - z * z) - 0.1, speed: 3.2 + r() * 1.6, offset: r() };
  });
  const m = new THREE.Matrix4();
  for (let i = 0; i < 160; i++) {
    const a = r() * 6.28, el = 0.35 + r() * 1.1;
    m.makeTranslation(Math.cos(a) * Math.cos(el) * (R - 0.05), Math.sin(el) * (R - 0.05), Math.sin(a) * Math.cos(el) * (R - 0.05));
    beads.setMatrixAt(i, m);
  }
  beads.instanceMatrix.needsUpdate = true;
  root.add(falling, beads);
  const update = (ctx: WorldCtx) => {
    root.visible = !!ctx.state.rain;
    if (!root.visible) return;
    const t = ctx.frame / 30;
    spots.forEach((s, i) => {
      const period = s.top / s.speed;
      const u = ((t / period + s.offset) % 1 + 1) % 1;
      m.makeTranslation(s.x, s.top - u * s.top, s.z);
      falling.setMatrixAt(i, m);
    });
    falling.instanceMatrix.needsUpdate = true;
  };
  return { root, update };
};

export const buildHab = (mats: Mats): Piece => {
  const parts: Piece[] = [{ root: dome(mats) }, { root: furniture(mats) }, beds(mats), monitors(mats), lamps(), steam(), rain()];
  const root = new THREE.Group();
  for (const p of parts) root.add(p.root);
  return { root, update: (ctx) => parts.forEach((p) => p.update?.(ctx)) };
};
