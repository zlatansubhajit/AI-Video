// Haveli courtyard (voldemort_in_mirzapur): a carpet merchant's old haveli at chai time. Layout in anchors.ts HAVELI.
//   stone-flag courtyard z -2.4..6 · three cusped sandstone arches at z -2.6, behind them a raised veranda with the carved
//   armchair, a brass tea table and piles of rolled carpets · a first-floor gallery with a wooden balustrade, carpets hung
//   over it and green jali shutters · stone stairs on the left wall · home-gym corner on the right · tulsi planter · a low
//   front wall (z 6.1) with an iron gate and a painted board.
// The side and front walls cast no shadow, so the low sun still reaches the courtyard.
// Background motion, all pure functions of ctx.frame and ctx.state.gust: marigold strings, hung carpets, punching bag,
// pigeons on the rail (they flutter up on a gust), the neem behind the wall, clouds.
import * as THREE from "three";
import { Mats, Piece, WorldCtx, box, canvasTexture, instances, merged, rng, rod, rodGeo, shadowed } from "./materials";
import { HAVELI as H } from "./anchors";
import { CARPETS, carpetTexture, rollEndTexture } from "./carpets";
import { buildClouds } from "./Clouds";
import { buildTree, decal } from "./Phulera";
import { lightShaft } from "./Vfx";

const TAU = Math.PI * 2;
const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
type P3 = [number, number, number];
type Inst = { p: P3; r?: P3; s?: P3 };

// ---------------------------------------------------------------- painted textures
/** green-painted wooden jali shutter pair, 256 x 400 */
const jaliTex = () =>
  canvasTexture(256, 400, (g) => {
    const r = rng(8);
    g.fillStyle = "#2c7a52"; g.fillRect(0, 0, 256, 400);
    for (let i = 0; i < 16; i++) { g.fillStyle = r() > 0.5 ? "rgba(150,210,160,0.12)" : "rgba(8,40,24,0.14)"; g.beginPath(); g.ellipse(r() * 256, r() * 400, 20 + r() * 40, 30 + r() * 60, 0, 0, TAU); g.fill(); }
    for (const x0 of [12, 136]) {
      g.fillStyle = "#123a2a"; g.fillRect(x0, 14, 108, 240);
      g.strokeStyle = "#378a5f"; g.lineWidth = 7; // lattice of crossing slats
      g.save(); g.beginPath(); g.rect(x0, 14, 108, 240); g.clip();
      for (let k = -8; k < 16; k++) { g.beginPath(); g.moveTo(x0 + k * 24, 14); g.lineTo(x0 + k * 24 + 240, 254); g.moveTo(x0 + k * 24, 254); g.lineTo(x0 + k * 24 + 240, 14); g.stroke(); }
      g.restore();
      g.strokeStyle = "#1d5c3e"; g.lineWidth = 5; g.strokeRect(x0, 14, 108, 240);
      g.fillStyle = "#256a47"; g.fillRect(x0, 272, 108, 112);
      g.fillStyle = "#33855a"; g.fillRect(x0 + 10, 282, 88, 92);
      g.fillStyle = "rgba(200,240,205,0.25)"; g.fillRect(x0 + 10, 282, 88, 4);
    }
    g.fillStyle = "rgba(6,30,18,0.7)"; g.fillRect(126, 0, 4, 400);
  });

const boardTex = () =>
  canvasTexture(1024, 200, (g) => {
    const r = rng(12);
    g.fillStyle = "#8f1f26"; g.fillRect(0, 0, 1024, 200);
    for (let i = 0; i < 14; i++) { g.fillStyle = r() > 0.5 ? "rgba(255,170,120,0.08)" : "rgba(40,0,10,0.1)"; g.beginPath(); g.ellipse(r() * 1024, r() * 200, 60 + r() * 120, 30 + r() * 50, 0, 0, TAU); g.fill(); }
    g.strokeStyle = "#f0c25a"; g.lineWidth = 8; g.strokeRect(14, 14, 996, 172);
    g.fillStyle = "#f7d986"; g.textAlign = "center"; g.textBaseline = "middle";
    g.font = "700 108px Fredoka, Arial, sans-serif";
    g.fillText("TRIPATHI HAVELI", 512, 106);
  });

/** chalk rangoli on the flags (alpha) */
const rangoliTex = () =>
  canvasTexture(512, 512, (g) => {
    g.translate(256, 256);
    const ring = (n: number, rad: number, s: number, col: string, petal = 1.7) => {
      g.fillStyle = col;
      for (let i = 0; i < n; i++) { g.save(); g.rotate((i / n) * TAU); g.beginPath(); g.ellipse(0, -rad, s, s * petal, 0, 0, TAU); g.fill(); g.restore(); }
    };
    g.globalAlpha = 0.85;
    ring(16, 208, 22, "#f3efe4"); ring(16, 208, 13, "#d9432f"); ring(12, 150, 28, "#f2b53a"); ring(12, 150, 16, "#8c2f6b");
    ring(8, 92, 28, "#f3efe4"); ring(8, 92, 18, "#e2682a"); ring(6, 36, 20, "#2f7f74");
    g.fillStyle = "#f2b53a"; g.beginPath(); g.arc(0, 0, 20, 0, TAU); g.fill();
    g.strokeStyle = "#f3efe4"; g.lineWidth = 5;
    for (const q of [120, 182, 246]) { g.beginPath(); g.arc(0, 0, q, 0, TAU); g.stroke(); }
  });

// ---------------------------------------------------------------- arches
/** outline of a cusped (multifoil) arch opening from the left foot round to the right one; k > 0 = a plain arch that much wider (the trim's outside) */
const archPoints = (cx: number, y0: number, w: number, spring: number, h: number, k = 0) => {
  const pts: THREE.Vector2[] = [new THREE.Vector2(cx - w - k, y0), new THREE.Vector2(cx - w - k, spring)];
  const N = 70;
  for (let i = 0; i <= N; i++) {
    const a = Math.PI * (1 - i / N), f = k ? 1 : 1 - 0.12 * (1 - Math.abs(Math.sin(5 * a)));
    const tip = 0.16 * Math.exp(-(((a - Math.PI / 2) / 0.14) ** 2));
    pts.push(new THREE.Vector2(cx + (w + k) * f * Math.cos(a), spring + (h * f + k * 0.8) * Math.sin(a) + tip));
  }
  pts.push(new THREE.Vector2(cx + w + k, spring), new THREE.Vector2(cx + w + k, y0));
  return pts;
};

/** extruded wall or trim from a shape; UVs in metres / rep */
const slab = (shape: THREE.Shape, depth: number, rep: number, mat: THREE.Material) => {
  const g = new THREE.ExtrudeGeometry(shape, { depth, bevelEnabled: false, curveSegments: 8 });
  const uv = g.attributes.uv as THREE.BufferAttribute;
  for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) / rep, uv.getY(i) / rep);
  return shadowed(new THREE.Mesh(g, mat));
};

const lathe = (prof: number[][], k: number, sides: number, mat: THREE.Material) =>
  shadowed(new THREE.Mesh(new THREE.LatheGeometry(prof.map(([a, b]) => new THREE.Vector2(a * k, b * k)), sides), mat));

// ---------------------------------------------------------------- the set
export const buildHaveli = (mats: Mats): Piece => {
  const root = new THREE.Group();
  const r = rng(77);
  const plaster = (tint: string) => mats.textured("tex_plaster_white", tint);
  // lime-washed cream walls, a faded turquoise room behind the arches, rose sandstone trims: the low sun brings the orange (WORLD.md "the light carries the hue")
  const cream = plaster("#f6ecc9"), upper = plaster("#f8f1d8"), teal = plaster("#86cfc4"), stoneM = plaster("#dcbd98"), stoneD = plaster("#a5806e");
  const wood = mats.textured("tex_wood_planks", "#8a5230"), woodD = mats.textured("tex_wood_planks", "#5d3220"), woodL = mats.textured("tex_wood_planks", "#b0713f");
  const brass = mats.flat("#d9a441", { roughness: 0.35, metalness: 0.55 }), iron = mats.flat("#3a3840", { roughness: 0.5, metalness: 0.5 });
  const steel = mats.flat("#b9bec8", { roughness: 0.35, metalness: 0.6 }), rubber = mats.flat("#26262e", { roughness: 0.8 });
  const cushion = mats.flat("#8e1c28", { roughness: 0.7 }), white = mats.flat("#ffffff", { roughness: 0.95 });
  const maps = CARPETS.map((c, i) => carpetTexture(c, i));
  const carpetMats = maps.map((t) => new THREE.MeshStandardMaterial({ map: t, roughness: 0.95, side: THREE.DoubleSide }));
  const noCast = <T extends THREE.Object3D>(o: T): T => shadowed(o, false, true);
  const contact = (x: number, z: number, w: number, d: number, o = 0.45, y = 0.012) => root.add(decal(null, "#2a1226", w, d, 1, 0.5, 0.5, x, y, z, o, 4));
  const tinted = (geo: THREE.BufferGeometry, list: Inst[], cols: string[], cast = true) => {
    const m = instances(geo, white, list, cast);
    cols.forEach((c, i) => m.setColorAt(i, new THREE.Color(c)));
    if (m.instanceColor) m.instanceColor.needsUpdate = true;
    return m;
  };

  // ---- courtyard floor, the street outside, the chalk rangoli where the Dark Lord lands
  const floor = new THREE.PlaneGeometry(14, 16), fuv = floor.attributes.uv as THREE.BufferAttribute;
  for (let i = 0; i < fuv.count; i++) fuv.setXY(i, (fuv.getX(i) * 14) / 3, (fuv.getY(i) * 16) / 3);
  const ground = new THREE.Mesh(floor, mats.textured("tex_stone_flags", "#f3f0dc"));
  ground.rotation.x = -Math.PI / 2;
  ground.position.z = -0.6;
  ground.receiveShadow = true;
  root.add(ground);
  const eg = new THREE.PlaneGeometry(400, 400), euv = eg.attributes.uv as THREE.BufferAttribute;
  for (let i = 0; i < euv.count; i++) euv.setXY(i, euv.getX(i) * 100, euv.getY(i) * 100);
  const earth = new THREE.Mesh(eg, mats.textured("tex_dirt_path", "#ffe0aa"));
  earth.rotation.x = -Math.PI / 2;
  earth.position.y = -0.04;
  earth.receiveShadow = true;
  root.add(earth);
  const rang = new THREE.Mesh(new THREE.PlaneGeometry(2.1, 2.1), new THREE.MeshStandardMaterial({ map: rangoliTex(), transparent: true, depthWrite: false, roughness: 1, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -3 }));
  rang.rotation.x = -Math.PI / 2;
  rang.position.set(H.apparate[0], 0.008, H.apparate[2]);
  rang.receiveShadow = true;
  root.add(rang);

  // ---- veranda: plinth, steps, back wall, three cusped arches with sandstone trims and columns
  const bldg = new THREE.Group();
  const zA = H.arcadeZ, zB = -5.4, fy = H.floorY, gy = H.galleryY;
  box(bldg, stoneM, 11.4, fy, 3.2, 0, fy / 2, -4.0, 2.5);
  box(bldg, stoneD, 11.4, 0.06, 0.1, 0, fy - 0.03, -2.38, 2.5);
  box(bldg, stoneM, 3.4, 0.15, 0.34, 0, 0.075, -2.2, 2.5);
  box(bldg, teal, 11.4, gy, 0.3, 0, gy / 2, zB - 0.15, 2.5);
  box(bldg, stoneD, 11.2, 0.7, 0.06, 0, fy + 0.35, zB + 0.03, 2.5);
  const wall = new THREE.Shape([new THREE.Vector2(-5.7, 0), new THREE.Vector2(5.7, 0), new THREE.Vector2(5.7, gy), new THREE.Vector2(-5.7, gy)]);
  const bays = [-3.2, 0, 3.2], AW = 1.25, AS = 2.2, AH = 0.85; // arch half width, spring height above the floor line, rise
  for (const cx of bays) wall.holes.push(new THREE.Path(archPoints(cx, fy, AW, AS, AH)));
  const arcade = slab(wall, 0.36, 2.5, cream);
  arcade.position.z = zA - 0.18;
  bldg.add(arcade);
  for (const cx of bays) {
    const ring = new THREE.Shape(archPoints(cx, fy, AW, AS, AH, 0.15));
    ring.holes.push(new THREE.Path(archPoints(cx, fy + 0.001, AW, AS, AH)));
    const trim = slab(ring, 0.1, 1.5, stoneM);
    trim.position.z = zA + 0.16;
    bldg.add(trim);
    for (const s of [-1, 1]) { // carved rosettes in the spandrels
      const ros = shadowed(new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.2, 0.07, 16), stoneM));
      ros.rotation.x = Math.PI / 2;
      ros.position.set(cx + s * 1.2, 3.08, zA + 0.2);
      const hub = shadowed(new THREE.Mesh(new THREE.SphereGeometry(0.07, 10, 8), stoneD));
      hub.position.set(cx + s * 1.2, 3.08, zA + 0.24);
      bldg.add(ros, hub);
    }
  }
  for (const x of [-4.8, -1.6, 1.6, 4.8]) { // columns with lotus bases
    const col = lathe([[0.2, 0], [0.22, 0.12], [0.15, 0.2], [0.19, 0.3], [0.12, 0.42], [0.115, 1.5], [0.15, 1.56], [0.12, 1.62], [0.2, 1.78], [0.21, 1.86]], 1, 16, stoneM);
    col.position.set(x, fy, zA + 0.3);
    bldg.add(col);
    box(bldg, stoneD, 0.5, 0.1, 0.5, x, fy + 0.02, zA + 0.28, 2);
  }
  box(bldg, stoneD, 11.5, 0.1, 0.5, 0, gy - 0.12, zA + 0.08, 2.5); // string course

  // ---- gallery: floor, carved brackets, balustrade, wooden posts, wall with shutters, tiled eave, parapet
  box(bldg, woodD, 11.5, 0.16, 3.1, 0, gy + 0.02, zA - 1.1, 1.6);
  const br: Inst[] = [];
  for (let x = -5.4; x <= 5.5; x += 0.6) br.push({ p: [x, gy - 0.24, zA + 0.36] });
  const bg = new THREE.ExtrudeGeometry(new THREE.Shape([new THREE.Vector2(0, 0), new THREE.Vector2(0.34, 0.26), new THREE.Vector2(0, 0.26)]), { depth: 0.09, bevelEnabled: false });
  bg.rotateY(-Math.PI / 2);
  bldg.add(instances(bg, woodD, br));
  const railZ = zA + 0.42, railY = gy + 0.98;
  box(bldg, wood, 11.4, 0.09, 0.13, 0, railY, railZ, 1.2);
  box(bldg, wood, 11.4, 0.07, 0.1, 0, gy + 0.17, railZ, 1.2);
  const bal = new THREE.LatheGeometry([[0.03, 0], [0.045, 0.06], [0.02, 0.14], [0.05, 0.3], [0.055, 0.38], [0.02, 0.56], [0.04, 0.66], [0.03, 0.76]].map(([a, b]) => new THREE.Vector2(a, b)), 8);
  const bl: Inst[] = [];
  for (let x = -5.55; x <= 5.6; x += 0.17) bl.push({ p: [x, gy + 0.2, railZ] });
  bldg.add(instances(bal, woodL, bl));
  for (const x of [-4.8, -1.6, 1.6, 4.8]) {
    box(bldg, wood, 0.16, 2.5, 0.16, x, gy + 1.3, railZ, 1.2);
    for (const s of [-1, 1]) rod(bldg, wood, [x, gy + 2.0, railZ], [x + s * 0.5, gy + 2.5, railZ], 0.045, 6);
  }
  box(bldg, upper, 11.4, 3.0, 0.25, 0, gy + 1.5, -4.2, 2.5);
  const jm = new THREE.MeshStandardMaterial({ map: jaliTex(), roughness: 0.7 });
  for (const x of [-4.5, -2.9, -0.8, 0.8, 2.9, 4.5]) {
    const sh = shadowed(new THREE.Mesh(new THREE.PlaneGeometry(1.05, 1.64), jm));
    sh.position.set(x, gy + 1.2, -4.06);
    bldg.add(sh);
    box(bldg, stoneM, 1.3, 0.12, 0.14, x, gy + 2.08, -4.05, 1.5);
    for (const s of [-1, 1]) box(bldg, stoneM, 0.11, 1.8, 0.1, x + s * 0.58, gy + 1.2, -4.05, 1.5);
  }
  const eave = box(bldg, mats.textured("tex_roof_tiles_grey", "#d98a62"), 11.9, 0.1, 2.4, 0, gy + 2.78, zA - 0.35, 2);
  eave.rotation.x = 0.2;
  box(bldg, cream, 11.6, 0.9, 0.3, 0, gy + 3.4, -4.1, 2.5);
  for (let x = -5.4; x <= 5.5; x += 0.72) box(bldg, stoneM, 0.4, 0.3, 0.34, x, gy + 3.98, -4.1, 2.5);
  root.add(bldg);

  // ---- carpets hung over the gallery rail (they sway), a big one on the wall behind the armchair, one under it
  const hung: THREE.Mesh[] = [];
  for (const [x, i] of [[-4.3, 0], [-2.9, 2], [-0.85, 1], [0.62, 0], [3.0, 3], [4.3, 2]]) {
    const g = new THREE.PlaneGeometry(0.98, 1.5);
    g.translate(0, -0.75, 0);
    const m = shadowed(new THREE.Mesh(g, carpetMats[i]));
    m.position.set(x, railY + 0.06, railZ + 0.1);
    root.add(m);
    hung.push(m);
  }
  const backCarpet = shadowed(new THREE.Mesh(new THREE.PlaneGeometry(1.9, 2.75), carpetMats[1]));
  backCarpet.position.set(H.chair[0], fy + 1.5, zB + 0.07);
  root.add(backCarpet);
  const underCarpet = new THREE.Mesh(new THREE.PlaneGeometry(1.9, 2.9), carpetMats[0]);
  underCarpet.rotation.set(-Math.PI / 2, 0, Math.PI / 2);
  underCarpet.position.set(H.chair[0], fy + 0.012, -3.45);
  underCarpet.receiveShadow = true;
  root.add(underCarpet);

  // ---- rolled carpets: pyramids beside the chair, loose rolls leaning on the walls, rolls on the gallery; folded piles
  const rollMats = CARPETS.map((c, i) => {
    const side = maps[i].clone();
    side.wrapS = side.wrapT = THREE.RepeatWrapping;
    side.repeat.set(1.6, 1);
    side.needsUpdate = true;
    const end = new THREE.MeshStandardMaterial({ map: rollEndTexture(c), roughness: 0.95 });
    return [new THREE.MeshStandardMaterial({ map: side, roughness: 0.95 }), end, end];
  });
  const roll = (x: number, y: number, z: number, len: number, rad: number, i: number, rot: P3) => {
    const m = shadowed(new THREE.Mesh(new THREE.CylinderGeometry(rad, rad, len, 20), rollMats[i % 4]));
    m.position.set(x, y, z);
    m.rotation.set(...rot);
    root.add(m);
  };
  const R0 = 0.15;
  for (const [cx, , cz] of [H.carpetsL, H.carpetsR]) for (let row = 0; row < 4; row++) for (let k = 0; k < 5 - row; k++) {
    if (row === 3 && cx > 0) continue; // the flying carpet lies here until it takes off (HaveliObjects.tsx)
    roll(cx + (k - (4 - row) / 2) * R0 * 2.02, fy + R0 + row * R0 * 1.74, cz + 0.1 + (r() - 0.5) * 0.16, 1.5, R0, row * 2 + k + (cx > 0 ? 1 : 0), [Math.PI / 2, r() * 6, 0]);
  }
  for (const [x, z, t, i] of [[-3.1, -5.1, 0.1, 2], [-3.45, -5.1, -0.08, 0], [-3.8, -5.12, 0.06, 1], [3.5, -5.1, -0.1, 3], [3.85, -5.1, 0.07, 0], [4.2, -5.12, -0.04, 2]])
    roll(x, fy + 1.0, z, 2.0, 0.13, i, [0.1, 1 + i, t]);
  for (let k = 0; k < 7; k++) roll(-4.9 + k * 1.6, gy + 0.28, zA - 0.5, 1.3, 0.16, k, [0, k, Math.PI / 2]);
  for (let k = 0; k < 4; k++) roll(-4.2 + k * 2.7, gy + 0.56, zA - 0.52, 1.2, 0.14, k + 2, [0, k, Math.PI / 2]);
  for (const [x, z] of [[-4.6, -3.4], [4.6, -3.4]]) for (let k = 0; k < 8; k++) {
    const c = CARPETS[(k + (x > 0 ? 1 : 0)) % 4];
    box(root, mats.flat(k % 2 ? c.field : c.border, { roughness: 0.95 }), 1.25 - (k % 3) * 0.05, 0.1, 0.85, x + (r() - 0.5) * 0.07, fy + 0.05 + k * 0.103, z);
  }

  // ---- the boss's armchair (carved back, scrolled arms, red cushion) and the brass tea table with a kettle
  const ch = new THREE.Group();
  ch.position.set(...H.chair);
  box(ch, woodD, 0.98, 0.14, 0.8, 0, 0.35, -0.16, 1.2);
  box(ch, cushion, 0.82, 0.08, 0.7, 0, 0.45, -0.12);
  const backS = new THREE.Shape([new THREE.Vector2(-0.48, 0), new THREE.Vector2(-0.5, 0.92)]);
  backS.quadraticCurveTo(-0.42, 1.2, -0.2, 1.14); backS.quadraticCurveTo(-0.08, 1.34, 0, 1.4); backS.quadraticCurveTo(0.08, 1.34, 0.2, 1.14); backS.quadraticCurveTo(0.42, 1.2, 0.5, 0.92); backS.lineTo(0.48, 0);
  const cb = slab(backS, 0.1, 1.2, wood);
  cb.position.set(0, 0.35, -0.58);
  ch.add(cb);
  const pad = new THREE.Shape([new THREE.Vector2(-0.36, 0.1), new THREE.Vector2(-0.36, 0.84)]);
  pad.quadraticCurveTo(0, 1.12, 0.36, 0.84); pad.lineTo(0.36, 0.1);
  const pm = slab(pad, 0.05, 1, cushion);
  pm.position.set(0, 0.35, -0.5);
  ch.add(pm);
  for (const [x, y, q] of [[0, 1.6, 0.07], [-0.3, 1.47, 0.05], [0.3, 1.47, 0.05]]) { const b = shadowed(new THREE.Mesh(new THREE.SphereGeometry(q, 12, 10), brass)); b.position.set(x, y, -0.52); ch.add(b); }
  for (const s of [-1, 1]) {
    box(ch, wood, 0.11, 0.08, 0.72, s * 0.5, 0.72, -0.18, 1.2);
    const scroll = shadowed(new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.085, 0.13, 14), woodD));
    scroll.rotation.z = Math.PI / 2;
    scroll.position.set(s * 0.5, 0.7, 0.2);
    ch.add(scroll);
    for (const z of [0.16, -0.5]) box(ch, woodD, 0.1, z > 0 ? 0.7 : 0.4, 0.1, s * 0.46, z > 0 ? 0.35 : 0.2, z, 1.2);
  }
  root.add(ch);
  contact(H.chair[0], H.chair[2] - 0.1, 1.5, 1.3, 0.5, fy + 0.02);
  const [tx, ty, tz] = H.tableTop;
  const top = shadowed(new THREE.Mesh(new THREE.CylinderGeometry(0.27, 0.25, 0.035, 24), brass));
  top.position.set(tx, ty - 0.018, tz);
  root.add(top);
  for (let k = 0; k < 3; k++) { const a = (k / 3) * TAU + 0.5; rod(root, woodD, [tx + Math.cos(a) * 0.17, ty - 0.03, tz + Math.sin(a) * 0.17], [tx - Math.cos(a) * 0.17, fy, tz - Math.sin(a) * 0.17], 0.02, 6); }
  const kettle = lathe([[0, 0], [0.085, 0.005], [0.1, 0.06], [0.085, 0.13], [0.045, 0.16], [0.05, 0.175], [0.012, 0.19], [0.016, 0.21], [0, 0.215]], 1, 18, steel);
  kettle.position.set(tx + 0.1, ty, tz - 0.08);
  root.add(kettle);
  rod(root, steel, [tx + 0.18, ty + 0.06, tz - 0.08], [tx + 0.27, ty + 0.15, tz - 0.08], 0.016, 6);

  // ---- side walls (no cast shadow) with shutters, stone stairs up the left wall to the gallery
  for (const s of [-1, 1]) {
    const side = new THREE.Group();
    const X = s * 5.75;
    box(side, cream, 0.3, 5.2, 8.8, X, 2.6, 1.9, 2.5);
    box(side, stoneD, 0.06, 0.8, 8.7, X - s * 0.17, 0.4, 1.9, 2.5);
    box(side, stoneM, 0.2, 0.1, 8.8, X - s * 0.12, 3.5, 1.9, 2.5);
    box(side, stoneM, 0.44, 0.14, 8.9, X, 5.25, 1.9, 2.5);
    for (const z of s > 0 ? [-0.9, 1.5, 3.9] : [2.4, 4.4]) for (const y of [1.7, 4.35]) {
      const w = new THREE.Mesh(new THREE.PlaneGeometry(0.95, y < 2 ? 1.4 : 1.1), jm);
      w.rotation.y = (-s * Math.PI) / 2;
      w.position.set(X - s * 0.17, y, z);
      side.add(w);
      box(side, stoneM, 0.12, 0.12, 1.25, X - s * 0.16, y + (y < 2 ? 0.78 : 0.63), z, 1.5);
      box(side, stoneM, 0.16, 0.08, 1.2, X - s * 0.16, y - (y < 2 ? 0.75 : 0.6), z, 1.5);
    }
    root.add(noCast(side));
  }
  const stairs = new THREE.Group(), step2 = plaster("#c09a86");
  for (let k = 0; k < 14; k++) box(stairs, k % 2 ? stoneM : step2, 1.05, 0.26 * (k + 1) - 0.02, 0.28, -5.05, (0.26 * (k + 1) - 0.02) / 2, 1.35 - k * 0.28, 2);
  for (let k = 0; k < 5; k++) box(stairs, stoneD, 0.12, 0.9, 0.12, -4.5, 0.26 * (3 * k + 1) + 0.45, 1.35 - k * 0.84, 2);
  rod(stairs, woodD, [-4.5, 1.15, 1.4], [-4.5, 1.15 + 3.25, -2.15], 0.06, 8);
  root.add(stairs);

  // ---- front wall: gate pillars, iron gate, painted board facing the street and the yard
  const front = new THREE.Group(), gz = H.gateZ;
  for (const s of [-1, 1]) {
    box(front, cream, 4.5, 1.9, 0.26, s * 3.65, 0.95, gz, 2.5);
    box(front, stoneM, 4.6, 0.12, 0.4, s * 3.65, 1.95, gz, 2.5);
    box(front, stoneM, 0.42, 2.5, 0.42, s * 1.35, 1.25, gz, 2.5);
    box(front, stoneD, 0.56, 0.12, 0.56, s * 1.35, 2.52, gz, 2.5);
    const ball = new THREE.Mesh(new THREE.SphereGeometry(0.17, 16, 12), stoneM);
    ball.position.set(s * 1.35, 2.74, gz);
    front.add(ball);
    for (let k = 0; k < 8; k++) rod(front, iron, [s * (0.08 + k * 0.145), 0.08, gz], [s * (0.08 + k * 0.145), 1.75 + 0.2 * Math.sin((k / 7) * Math.PI * 0.5), gz], 0.016, 6);
    for (const y of [0.2, 0.95, 1.7]) box(front, iron, 1.1, 0.045, 0.035, s * 0.6, y, gz);
  }
  const boardM = new THREE.MeshStandardMaterial({ map: boardTex(), roughness: 0.8 });
  box(front, woodD, 2.7, 0.58, 0.08, 0, 2.6, gz + 0.02, 1.2);
  for (const s of [-1, 1]) { const b = new THREE.Mesh(new THREE.PlaneGeometry(2.56, 0.5), boardM); b.position.set(0, 2.6, gz + 0.02 + s * 0.045); if (s < 0) b.rotation.y = Math.PI; front.add(b); }
  root.add(noCast(front));

  // ---- gym corner: rubber mats, dumbbell rack, flat bench, barbell on a stand, pull-up bar, punching bag
  const gym = new THREE.Group();
  const [rx, , rz] = H.rack;
  for (let i = 0; i < 3; i++) for (let k = 0; k < 3; k++) box(gym, (i + k) % 2 ? mats.flat("#33323c", { roughness: 0.9 }) : rubber, 1.0, 0.02, 1.0, 2.75 + i, 0.01, -0.5 + k);
  const bells: THREE.BufferGeometry[] = [], grips: THREE.BufferGeometry[] = [];
  for (let sy = 0; sy < 3; sy++) {
    const y = 0.35 + sy * 0.4, z = rz - 0.1 - sy * 0.1;
    box(gym, iron, 1.5, 0.04, 0.34, rx, y - 0.12, z);
    for (let k = 0; k < 4; k++) {
      const x = rx - 0.56 + k * 0.37, q = 0.12 - sy * 0.02;
      for (const s of [-1, 1]) bells.push(rodGeo(V(x, y, z + s * 0.08), V(x, y, z + s * 0.17), q, 14));
      grips.push(rodGeo(V(x, y, z - 0.1), V(x, y, z + 0.1), 0.022, 8));
    }
  }
  gym.add(merged(bells, mats.flat("#2c2d36", { roughness: 0.5, metalness: 0.2 })), merged(grips, steel));
  for (const s of [-1, 1]) rod(gym, iron, [rx + s * 0.76, 0, rz + 0.1], [rx + s * 0.76, 1.35, rz - 0.4], 0.035, 8);
  box(gym, cushion, 0.42, 0.1, 1.3, 2.75, 0.5, -0.35);
  for (const z of [-0.85, 0.15]) box(gym, iron, 0.36, 0.45, 0.06, 2.75, 0.23, z);
  for (const s of [-1, 1]) rod(gym, iron, [2.75 + s * 0.42, 0, -0.95], [2.75 + s * 0.42, 1.2, -0.95], 0.035, 8);
  rod(gym, steel, [2.0, 1.17, -0.95], [3.5, 1.17, -0.95], 0.022, 8);
  for (const s of [-1, 1]) for (const [o, q] of [[0.58, 0.24], [0.65, 0.2]]) rod(gym, mats.flat(q > 0.21 ? "#8e1c28" : "#2c2d36", { roughness: 0.5 }), [2.75 + s * o, 1.17, -0.95], [2.75 + s * (o + 0.06), 1.17, -0.95], q, 20);
  for (const x of [3.75, 5.25]) rod(gym, iron, [x, 0, -1.6], [x, 2.6, -1.6], 0.045, 8);
  rod(gym, steel, [3.7, 2.55, -1.6], [5.3, 2.55, -1.6], 0.03, 8);
  const bag = new THREE.Group();
  bag.position.set(4.5, 2.55, -1.6);
  rod(bag, steel, [0, 0, 0], [0, -0.45, 0], 0.012, 5);
  const bm = shadowed(new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.2, 1.05, 20), mats.flat("#a8242e", { roughness: 0.5 })));
  bm.position.y = -0.98;
  bag.add(bm);
  for (const y of [-0.6, -1.36]) { const b = shadowed(new THREE.Mesh(new THREE.CylinderGeometry(0.205, 0.205, 0.07, 20), rubber)); b.position.y = y; bag.add(b); }
  gym.add(bag);
  root.add(gym);
  contact(rx, rz - 0.1, 2.0, 0.9, 0.5, 0.024);

  // ---- tulsi planter, brass pots, a bowl of marigolds in the foreground
  const [px, , pz] = H.planter;
  const pl = new THREE.Group(), lime = plaster("#f7efe0");
  pl.position.set(px, 0, pz);
  box(pl, stoneM, 0.74, 0.12, 0.74, 0, 0.06, 0, 2);
  box(pl, lime, 0.6, 0.12, 0.6, 0, 0.18, 0, 2);
  box(pl, plaster("#e2672c"), 0.46, 0.44, 0.46, 0, 0.46, 0, 2);
  box(pl, mats.flat("#f6d27a"), 0.2, 0.26, 0.01, 0, 0.46, 0.235);
  box(pl, lime, 0.62, 0.1, 0.62, 0, 0.73, 0, 2);
  const leaf: Inst[] = [], leafC: string[] = [];
  for (let i = 0; i < 150; i++) {
    const a = r() * TAU, h = r(), q = 0.26 * Math.sqrt(r()) * (1.1 - 0.75 * h);
    leaf.push({ p: [Math.cos(a) * q, h * 0.5, Math.sin(a) * q], r: [r() * 3, r() * 6, r() * 3], s: [0.055, 0.02, 0.085] });
    leafC.push(i % 9 === 0 ? "#7a5a86" : ["#4f8a3a", "#6aa446", "#3f7432"][i % 3]);
  }
  const tulsi = new THREE.Group();
  tulsi.position.y = 0.82;
  tulsi.add(tinted(new THREE.SphereGeometry(1, 6, 5), leaf, leafC));
  pl.add(tulsi);
  root.add(pl);
  contact(px, pz, 1.2, 1.1);
  const pot = (x: number, z: number, k: number, y = 0) => {
    const m = lathe([[0, 0], [0.1, 0.01], [0.2, 0.12], [0.22, 0.22], [0.15, 0.34], [0.1, 0.38], [0.16, 0.43], [0.15, 0.45]], k, 24, brass);
    m.position.set(x, y, z);
    root.add(m);
    if (!y) contact(x, z, 0.75 * k, 0.6 * k);
  };
  pot(-1.35, 3.1, 1.1);
  pot(-1.75, 2.75, 0.8);
  pot(1.75, 2.9, 1.25);
  pot(-2.35, -2.95, 0.9, fy);
  const petals: Inst[] = [], petC: string[] = [];
  for (let i = 0; i < 60; i++) { const a = r() * TAU, q = 0.17 * Math.sqrt(r()); petals.push({ p: [1.75 + Math.cos(a) * q, 0.555 + r() * 0.04, 2.9 + Math.sin(a) * q], s: [0.045, 0.035, 0.045] }); petC.push(i % 3 ? "#f39a1c" : "#f7c52a"); }
  root.add(tinted(new THREE.IcosahedronGeometry(1, 1), petals, petC));

  // ---- marigold strings: swags across the arches and long drops at the columns; each swings on its own
  const strings: { g: THREE.Group; ph: number; drop: boolean }[] = [];
  const flowerGeo = new THREE.IcosahedronGeometry(0.048, 1);
  const garland = (at: P3, pts: THREE.Vector3[], drop: boolean) => {
    const g = new THREE.Group();
    g.position.set(...at);
    const list: Inst[] = pts.map((p, i) => ({ p: [p.x, p.y, p.z], r: [i, i * 2, 0], s: [1 + 0.15 * Math.sin(i * 2.3), 0.85, 1] }));
    g.add(tinted(flowerGeo, list, list.map((_, i) => (i % 9 === 8 ? "#4f8a3a" : Math.floor(i / 4) % 2 ? "#f7c22a" : "#f07d18"))));
    root.add(g);
    strings.push({ g, ph: at[0] * 1.3 + strings.length, drop });
  };
  for (const cx of bays) for (const s of [-1, 1])
    garland([cx, 3.36, zA + 0.36], Array.from({ length: 27 }, (_, i) => V(s * 1.27 * (i / 26), -0.36 * Math.sin((Math.PI * i) / 26) - 0.12 * (i / 26), 0)), false);
  for (const x of [-1.6, 1.6]) for (const [dx, n] of [[-0.24, 17], [0.24, 17], [0, 11]]) garland([x + dx, 3.4, zA + 0.5], Array.from({ length: n }, (_, i) => V(0, -i * 0.078, 0)), true);

  // ---- pigeons on the gallery rail: body, neck, head, wings; they jump and flap with each gust
  const birds: { g: THREE.Group; wl: THREE.Mesh; wr: THREE.Mesh; ph: number; y: number }[] = [];
  const grey = mats.flat("#8d93a3"), dark = mats.flat("#5a6076"), neck = mats.flat("#4c8a7c"), beak = mats.flat("#d9a441");
  const wing = new THREE.BoxGeometry(0.15, 0.012, 0.2);
  wing.translate(0, 0, 0.1);
  [-2.2, -1.75, -0.25, 0.05, 1.55, 2.35].forEach((x, k) => {
    const g = new THREE.Group();
    const part = (geo: THREE.BufferGeometry, mat: THREE.Material, px_: number, py: number, rz_ = 0) => { const m = shadowed(new THREE.Mesh(geo, mat)); m.position.set(px_, py, 0); m.rotation.z = rz_; g.add(m); return m; };
    part(new THREE.SphereGeometry(0.085, 12, 8), grey, 0, 0.1, 0.35).scale.set(1.5, 0.95, 0.9);
    part(new THREE.SphereGeometry(0.05, 10, 8), neck, 0.1, 0.16);
    part(new THREE.SphereGeometry(0.042, 10, 8), dark, 0.125, 0.215);
    part(new THREE.ConeGeometry(0.014, 0.05, 6), beak, 0.18, 0.21, -Math.PI / 2);
    part(new THREE.BoxGeometry(0.14, 0.012, 0.06), dark, -0.17, 0.07, 0.2);
    const wl = part(wing, dark, -0.02, 0.13), wr = part(wing, dark, -0.02, 0.13);
    g.position.set(x, railY + 0.045, railZ);
    g.rotation.y = k % 2 ? Math.PI * 0.85 : -0.4;
    root.add(g);
    birds.push({ g, wl, wr, ph: k * 1.9, y: railY + 0.045 });
  });

  // ---- brass lanterns in the side bays, the light shaft onto the armchair
  // practical light under the arches, so the veranda is never a dark hole behind the sunlit yard
  for (const x of [-1.1, 1.1]) {
    const l = new THREE.PointLight("#ffd2a0", 3.4, 7, 1.8);
    l.position.set(x, 3.25, -1.45); // in front of him: faces lit, not the top of the hair
    root.add(l);
  }
  for (const x of [-3.2, 3.2]) {
    rod(root, iron, [x, 3.5, -3.9], [x, 2.75, -3.9], 0.012, 5);
    const b = shadowed(new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.14, 0.3, 8), brass));
    b.position.set(x, 2.6, -3.9);
    root.add(b);
  }
  const shaft = lightShaft(V(-1.5, 3.3, -3.3), V(0.5, 0.35, -5.0), 0.3, 0.75, "#ffd9a0", 0.14, 4);
  root.add(shaft);

  // ---- beyond the walls: a neem, flat-roofed neighbours, a temple spire, clouds
  const neem = buildTree(mats, { h: 8.5, r0: 0.26, lean: [0.3, 0.1], tips: 11, spread: 3.2, blobs: 0, cards: 26, kind: "neem", tint: ["#7aa23c", "#93b84a", "#668f35", "#a3bb55"], blobTint: ["#4f7a2e"], cardSize: 1.35, seed: 7, shade: true });
  neem.root.position.set(8.4, 0, -1.5);
  root.add(neem.root);
  for (let i = 0; i < 26; i++) {
    const a = (i / 26) * TAU + r() * 0.1, d = 20 + r() * 22, w = 5 + r() * 5, h = 4 + r() * 5;
    const b = box(root, plaster(["#e0bf8c", "#d8a878", "#c8d0c0", "#e6cfa6", "#d99a7a"][i % 5]), w, h, w * 0.8, Math.cos(a) * d, h / 2, Math.sin(a) * d - 2, 2.5);
    b.castShadow = false;
    b.rotation.y = r();
  }
  const spire = lathe([[2.2, 0], [2.3, 4], [2.0, 7], [1.2, 10], [0.5, 12], [0.6, 12.4], [0.1, 13.6], [0, 14]], 1, 12, plaster("#f2e2cc"));
  spire.position.set(-16, 0, -22);
  root.add(spire);
  const clouds = buildClouds();
  root.add(clouds.root);

  const update = (ctx: WorldCtx) => {
    const g = ctx.state.gust ?? 0, f = ctx.frame;
    for (const s of strings) {
      s.g.rotation.x = -0.05 * Math.sin(f / 24 + s.ph) - (s.drop ? 0.75 : 0.5) * g + 0.1 * g * Math.sin(f / 2.7 + s.ph);
      s.g.rotation.z = (s.drop ? 0.05 : 0.015) * Math.sin(f / 29 + s.ph * 1.7) + (s.drop ? 0.2 : 0.03) * g;
    }
    hung.forEach((m, i) => { m.rotation.x = -0.2 - 0.02 * (1 + Math.sin(f / 27 + i * 1.6)) - 0.3 * g * (0.7 + 0.3 * Math.sin(f / 4 + i)); });
    for (const b of birds) {
      b.g.position.y = b.y + g * (0.55 + 0.35 * Math.sin(b.ph * 3));
      b.g.rotation.z = -0.15 * Math.max(0, Math.sin(f / 17 + b.ph)) ** 6; // a peck now and then
      const flap = g > 0.06 ? 0.9 * Math.sin(f * 1.5 + b.ph) : -1.15;
      b.wl.rotation.x = -flap;
      b.wr.rotation.x = Math.PI + flap;
    }
    bag.rotation.z = 0.03 * Math.sin(f / 23) + 0.12 * g * Math.sin(f / 6);
    tulsi.rotation.z = 0.02 * Math.sin(f / 19) - 0.12 * g;
    neem.update(ctx);
    clouds.update?.(ctx);
  };
  return { root, update };
};
