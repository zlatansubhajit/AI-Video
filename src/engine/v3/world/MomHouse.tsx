// mom_house (indian_mom_6am): one small Indian flat built in code, three locations. Metres, a default camera looks
// toward -Z (layout in anchors.ts HOUSE). The bedroom plays at being a gym in the dark: bed on the right, treadmill
// buried in laundry at the back left, tall mirror and window on the left wall, clock above the door and a wall
// calendar on the back wall, a phone torch on a stool and a magenta night lamp. Through its door: the hallway (shoe
// rack, family photo, tube light, main door at x -4) and straight across, the kitchen (stove with the pressure
// cooker on a blue flame under the window, tiffins, rotis, chai, a utensil rack; the neighbour's balcony across the
// lane). World state (resolve.ts turns anchors into global frames): clockAt, feetAt, rattleAt, slamAt, doorOpen,
// jiggleAt, whistleAt, calendarAt, dawn, dreamUntil (a real neon-lit gym until then, "the dream gym" below). Background motion on the global frame: the clock's second hand, the ceiling
// fan, the gas flame, the cooker and chai steam, the curtain and the laundry in gusts. Painted surfaces, no world ink.
import * as THREE from "three";
import { Mats, Piece, WorldCtx, box, canvasTexture, rng, rod, shadowed } from "./materials";
import { HOUSE } from "./anchors";
import { lightShaft } from "./Vfx";
import { puffTexture } from "./Hab";

const TAU = Math.PI * 2;
const clamp01 = (x: number) => Math.min(1, Math.max(0, x));
const smooth = (u: number) => { const x = clamp01(u); return x * x * (3 - 2 * x); };
const D = HOUSE.door, CEIL = HOUSE.ceil, FRONT = 4.5, BACK = D.z, HALL = HOUSE.hallZ, KIT = HOUSE.kitchenZ;
const num = (v: unknown) => (typeof v === "number" ? v : undefined);

const tiled = (t: THREE.Texture) => { t.wrapS = t.wrapT = THREE.RepeatWrapping; return t; };

/** distempered plaster: a flat field with broad soft patches, a darker dado below 0.9 m of each repeat */
const plaster = (base: string, dado: string | null, seed: number) =>
  tiled(canvasTexture(256, 256, (g) => {
    const r = rng(seed);
    g.fillStyle = base;
    g.fillRect(0, 0, 256, 256);
    for (let i = 0; i < 40; i++) {
      const x = r() * 256, y = r() * 256, rad = 20 + r() * 60;
      const gr = g.createRadialGradient(x, y, 0, x, y, rad);
      gr.addColorStop(0, r() > 0.5 ? "rgba(255,255,255,0.06)" : "rgba(80,50,30,0.06)");
      gr.addColorStop(1, "rgba(0,0,0,0)");
      g.fillStyle = gr;
      for (const dx of [-256, 0, 256]) for (const dy of [-256, 0, 256]) g.fillRect(x - rad + dx, y - rad + dy, rad * 2, rad * 2);
    }
    if (dado) { g.fillStyle = dado; g.fillRect(0, 0, 256, 2); }
  }));

/** terrazzo: cream field with small grey, rust and black chips (wrapped so it tiles) */
const terrazzo = (base: string, seed: number) =>
  tiled(canvasTexture(256, 256, (g) => {
    const r = rng(seed);
    g.fillStyle = base;
    g.fillRect(0, 0, 256, 256);
    for (let i = 0; i < 900; i++) {
      g.fillStyle = ["rgba(120,110,100,0.55)", "rgba(150,70,50,0.45)", "rgba(40,36,34,0.5)", "rgba(250,245,235,0.6)"][Math.floor(r() * 4)];
      const x = r() * 256, y = r() * 256, s = 1 + r() * 3;
      for (const dx of [-256, 0, 256]) g.fillRect(x + dx, y, s, s * (0.6 + r()));
    }
    g.fillStyle = "rgba(90,80,70,0.35)"; // tile joints every half repeat
    for (const p of [0, 128]) { g.fillRect(p, 0, 1, 256); g.fillRect(0, p, 256, 1); }
  }));

/** glazed white wall tiles with grey joints (kitchen splashback) */
const wallTiles = () =>
  tiled(canvasTexture(128, 128, (g) => {
    g.fillStyle = "#e9ece6";
    g.fillRect(0, 0, 128, 128);
    g.fillStyle = "rgba(255,255,255,0.35)";
    for (const p of [0, 64]) for (const q of [0, 64]) g.fillRect(p + 6, q + 6, 20, 52);
    g.fillStyle = "#b6bcb4";
    for (const p of [0, 64]) { g.fillRect(p, 0, 2, 128); g.fillRect(0, p, 128, 2); }
  }));

const flowered = () =>
  tiled(canvasTexture(256, 256, (g) => {
    const r = rng(19);
    g.fillStyle = "#d9506a";
    g.fillRect(0, 0, 256, 256);
    for (let i = 0; i < 26; i++) {
      const x = r() * 256, y = r() * 256, rad = 9 + r() * 10;
      for (const dx of [-256, 0, 256]) for (const dy of [-256, 0, 256]) {
        g.fillStyle = r() > 0.5 ? "#ffd36a" : "#fff2e0";
        for (let k = 0; k < 5; k++) { const a = (k / 5) * TAU; g.beginPath(); g.arc(x + dx + Math.cos(a) * rad * 0.6, y + dy + Math.sin(a) * rad * 0.6, rad * 0.45, 0, TAU); g.fill(); }
        g.fillStyle = "#7a2a3a";
        g.beginPath(); g.arc(x + dx, y + dy, rad * 0.3, 0, TAU); g.fill();
      }
    }
  }));

const clockFace = () =>
  canvasTexture(256, 256, (g) => {
    g.fillStyle = "#fbf6e8";
    g.beginPath(); g.arc(128, 128, 120, 0, TAU); g.fill();
    g.strokeStyle = "#8a1e1e"; g.lineWidth = 14; g.stroke();
    g.fillStyle = "#222";
    g.font = "bold 34px Arial";
    g.textAlign = "center"; g.textBaseline = "middle";
    for (let i = 1; i <= 12; i++) { const a = (i / 12) * TAU - Math.PI / 2; g.fillText(String(i), 128 + Math.cos(a) * 88, 128 + Math.sin(a) * 88); }
  });

const calendarSheet = () =>
  canvasTexture(256, 360, (g) => {
    const sky = g.createLinearGradient(0, 0, 0, 150);
    sky.addColorStop(0, "#f7a25c"); sky.addColorStop(1, "#fbe0a0");
    g.fillStyle = sky; g.fillRect(0, 0, 256, 150);
    g.fillStyle = "#ffef9a"; g.beginPath(); g.arc(128, 128, 36, Math.PI, 0); g.fill();
    g.fillStyle = "#3e7a4a"; g.beginPath(); g.moveTo(0, 150); g.quadraticCurveTo(80, 100, 150, 140); g.quadraticCurveTo(210, 112, 256, 132); g.lineTo(256, 150); g.fill();
    g.fillStyle = "#fffdf6"; g.fillRect(0, 150, 256, 210);
    g.fillStyle = "#c8c2b4";
    for (let row = 0; row < 5; row++) for (let col = 0; col < 7; col++) g.fillRect(14 + col * 33, 250 + row * 21, 26, 15);
  });

const tuesdayPage = () =>
  canvasTexture(256, 200, (g) => {
    g.fillStyle = "#d42a2a"; g.fillRect(0, 0, 256, 200);
    g.fillStyle = "#fff";
    g.textAlign = "center"; g.textBaseline = "middle";
    g.font = "bold 50px Arial Black, Arial";
    g.fillText("TUESDAY", 128, 60);
    g.font = "bold 92px Arial Black, Arial";
    g.fillText("17", 128, 142);
  });

/** black gym rubber with coloured flecks */
const rubber = () =>
  tiled(canvasTexture(256, 256, (g) => {
    const r = rng(41);
    g.fillStyle = "#2b2c36"; g.fillRect(0, 0, 256, 256);
    for (let i = 0; i < 500; i++) { g.fillStyle = ["#4a4d5e", "#3b3d4b", "#7a3a6a", "#2f6a78"][Math.floor(r() * 4)]; g.fillRect(r() * 254, r() * 254, 2, 2); }
    g.fillStyle = "#17181f"; g.fillRect(0, 0, 256, 3); g.fillRect(0, 0, 3, 256);
  }));

/** neon lettering on a clear background */
const neonSign = (text: string) =>
  canvasTexture(640, 160, (g) => {
    g.font = "bold 92px Arial Black, Arial"; g.textAlign = "center"; g.textBaseline = "middle";
    g.shadowColor = "#ff3fa8"; g.strokeStyle = "#ff5ab8"; g.lineWidth = 9; g.lineJoin = "round";
    for (const b of [34, 16]) { g.shadowBlur = b; g.strokeText(text, 320, 82, 600); }
    g.shadowBlur = 0; g.strokeStyle = "#fff0fa"; g.lineWidth = 3; g.strokeText(text, 320, 82, 600);
  });

/** the striped cotton of a floor mattress */
const ticking = () =>
  tiled(canvasTexture(128, 128, (g) => {
    g.fillStyle = "#f2ead8"; g.fillRect(0, 0, 128, 128);
    g.fillStyle = "#3f68a8"; for (let x = 8; x < 128; x += 32) { g.fillRect(x, 0, 9, 128); g.fillRect(x + 14, 0, 3, 128); }
  }));

const photoFrame = () =>
  canvasTexture(160, 128, (g) => {
    g.fillStyle = "#c9a774"; g.fillRect(0, 0, 160, 128);
    g.fillStyle = "#8a6a44";
    for (const [x, s] of [[48, 1], [80, 1.1], [112, 0.8]] as const) { g.beginPath(); g.arc(x, 52, 13 * s, 0, TAU); g.fill(); g.fillRect(x - 16 * s, 66, 32 * s, 62); }
  });

/** the lane outside the kitchen window: pre-dawn blue to sunrise pink */
const sky = (dawn: boolean) =>
  canvasTexture(64, 256, (g) => {
    const gr = g.createLinearGradient(0, 0, 0, 256);
    if (dawn) { gr.addColorStop(0, "#7fa6e0"); gr.addColorStop(0.55, "#f6b8b0"); gr.addColorStop(1, "#ffd59a"); }
    else { gr.addColorStop(0, "#0e1a3e"); gr.addColorStop(0.6, "#25386e"); gr.addColorStop(1, "#4a5a92"); }
    g.fillStyle = gr; g.fillRect(0, 0, 64, 256);
  });

/** a wall along x at depth z with rectangular openings [x0, x1, y0, y1] */
const wallX = (parent: THREE.Object3D, mat: THREE.Material, x0: number, x1: number, z: number, holes: [number, number, number, number][], t = 0.12) => {
  const xs = [x0, ...holes.flatMap((h) => [h[0], h[1]]), x1];
  for (let i = 0; i < xs.length; i += 2) if (xs[i + 1] - xs[i] > 0.01) box(parent, mat, xs[i + 1] - xs[i], CEIL, t, (xs[i] + xs[i + 1]) / 2, CEIL / 2, z, 1);
  for (const [a, b, y0, y1] of holes) {
    if (y0 > 0.01) box(parent, mat, b - a, y0, t, (a + b) / 2, y0 / 2, z, 1);
    box(parent, mat, b - a, CEIL - y1, t, (a + b) / 2, (CEIL + y1) / 2, z, 1);
  }
};
/** a wall along z at x with openings [z0, z1, y0, y1] */
const wallZ = (parent: THREE.Object3D, mat: THREE.Material, z0: number, z1: number, x: number, holes: [number, number, number, number][], t = 0.12) => {
  const zs = [z0, ...holes.flatMap((h) => [h[0], h[1]]), z1];
  for (let i = 0; i < zs.length; i += 2) if (zs[i + 1] - zs[i] > 0.01) box(parent, mat, t, CEIL, zs[i + 1] - zs[i], x, CEIL / 2, (zs[i] + zs[i + 1]) / 2, 1);
  for (const [a, b, y0, y1] of holes) {
    if (y0 > 0.01) box(parent, mat, t, y0, b - a, x, y0 / 2, (a + b) / 2, 1);
    box(parent, mat, t, CEIL - y1, b - a, x, (CEIL + y1) / 2, (a + b) / 2, 1);
  }
};

const glowMat = (color: string, k = 1) => new THREE.MeshBasicMaterial({ color: new THREE.Color(color).multiplyScalar(k), toneMapped: false });
const sprite = (tex: THREE.Texture, color: string, additive = false) =>
  new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, color, transparent: true, depthWrite: false, opacity: 0, blending: additive ? THREE.AdditiveBlending : THREE.NormalBlending }));

/** door swing in degrees at frame f: open from the start, slammed (6 f, 8 % bounce off the wall), or rattling twice */
export const doorAngle = (f: number, st: Record<string, unknown>) => {
  if (st.doorOpen) return 100;
  const slam = num(st.slamAt);
  if (slam !== undefined && f >= slam) {
    const t = f - slam;
    if (t < 6) return 100 * (t / 6) ** 1.6;
    return 100 - 8 * Math.sin(clamp01((t - 6) / 8) * Math.PI) * Math.exp(-(t - 6) / 12);
  }
  const rat = num(st.rattleAt);
  if (rat !== undefined && f >= rat && f < rat + 14) return 1.6 * Math.abs(Math.sin(((f - rat) / 7) * Math.PI));
  return 0;
};

export const buildMomHouse = (mats: Mats): Piece => {
  const root = new THREE.Group();
  const shell = new THREE.Group();
  root.add(shell);
  const wallBed = new THREE.MeshStandardMaterial({ map: plaster("#e6c3a0", null, 3), roughness: 0.95 });
  const wallHall = new THREE.MeshStandardMaterial({ map: plaster("#c9d6b0", null, 5), roughness: 0.95 });
  const wallKit = new THREE.MeshStandardMaterial({ map: plaster("#efe2a8", null, 7), roughness: 0.95 });
  const floorBed = new THREE.MeshStandardMaterial({ map: terrazzo("#d8cdb8", 11), roughness: 0.6 });
  const floorKit = new THREE.MeshStandardMaterial({ map: terrazzo("#b86a4a", 13), roughness: 0.55 });
  const ceiling = mats.flat("#ece6da");
  const wood = mats.textured("tex_wood_planks", "#9a6238");
  const darkWood = mats.textured("tex_wood_planks", "#5a3620");
  const steel = mats.flat("#c9ced4", { roughness: 0.28, metalness: 0.65 });
  const skirting = mats.flat("#7a5a40");

  // ---- floors and ceilings
  box(shell, floorBed, 4, 0.1, FRONT - BACK, 0, -0.05, (FRONT + BACK) / 2, 1);
  box(shell, floorBed, 8, 0.1, BACK - HALL, 0, -0.05, (BACK + HALL) / 2, 1);
  box(shell, floorKit, 3.2, 0.1, HALL - KIT, 1, -0.05, (HALL + KIT) / 2, 0.8);
  box(shell, ceiling, 4.2, 0.1, FRONT - BACK, 0, CEIL + 0.05, (FRONT + BACK) / 2);
  box(shell, ceiling, 8.2, 0.1, BACK - HALL, 0, CEIL + 0.05, (BACK + HALL) / 2);
  box(shell, ceiling, 3.4, 0.1, HALL - KIT, 1, CEIL + 0.05, (HALL + KIT) / 2);

  // ---- walls: bedroom side walls (window on the left), the shared bedroom/hallway wall with the door, hallway ends,
  // the hallway/kitchen wall with the kitchen doorway, kitchen walls (window over the stove counter, right of it)
  const dx0 = D.x - D.w / 2, dx1 = D.x + D.w / 2;
  // the opening is 1 cm wider than the frame's inside, so the wall's cut edge hides in the frame (on the same plane the two flicker)
  const doorway: [number, number, number, number] = [dx0 - 0.01, dx1 + 0.01, 0, D.h + 0.01];
  wallZ(shell, wallBed, BACK, FRONT, -2.06, [[-2.65, -1.75, 0.9, 2.0]]);
  wallZ(shell, wallBed, BACK, FRONT, 2.06, []);
  wallX(shell, wallBed, -2, 2, BACK + 0.06, [doorway], 0.01);
  wallX(shell, wallHall, -4, 4, BACK - 0.06, [doorway], 0.11);
  wallZ(shell, wallHall, HALL, BACK, -4.05, []);
  wallZ(shell, wallHall, HALL, BACK, 4.05, []);
  wallX(shell, wallHall, -4, 4, HALL, [doorway]);
  wallX(shell, wallKit, -0.6, 2.6, KIT - 0.06, [[1.45, 2.35, 1.15, 2.05]]);
  wallZ(shell, wallKit, KIT, HALL, -0.66, []);
  wallZ(shell, wallKit, KIT, HALL, 2.66, []);
  // splashback tiles behind the counter
  const tiles = new THREE.MeshStandardMaterial({ map: wallTiles(), roughness: 0.35 });
  box(shell, tiles, 1.85, 0.3, 0.01, 0.38, 1.0, KIT + 0.005, 0.25);
  box(shell, tiles, 0.01, 0.3, 2.0, 2.595, 1.0, -5.6, 0.25);
  // skirting and door frames
  for (const [w, x, z] of [[4, 0, BACK + 0.08], [8, 0, BACK - 0.13]] as const) box(shell, skirting, w, 0.09, 0.02, x, 0.045, z);
  for (const z of [BACK, HALL]) {
    for (const x of [dx0 - 0.04, dx1 + 0.04]) box(shell, darkWood, 0.08, D.h, 0.26, x, D.h / 2, z, 1);
    box(shell, darkWood, D.w + 0.16, 0.08, 0.26, D.x, D.h + 0.04, z, 1);
  }
  shadowed(shell, false, true);

  // ---- bedroom window (left wall) with a pre-dawn view and a curtain
  const winView = new THREE.Mesh(new THREE.PlaneGeometry(1.0, 1.2), new THREE.MeshBasicMaterial({ map: sky(false), toneMapped: false }));
  winView.position.set(-2.3, 1.45, -2.2);
  winView.rotation.y = Math.PI / 2;
  root.add(winView);
  for (const z of [-2.65, -1.75]) box(root, darkWood, 0.14, 1.18, 0.06, -2.0, 1.45, z);
  for (const y of [0.9, 2.0]) box(root, darkWood, 0.16, 0.06, 0.96, -1.99, y, -2.2);
  rod(root, steel, [-1.9, 2.15, -2.85], [-1.9, 2.15, -1.3], 0.012);
  const curtain = new THREE.Mesh(new THREE.PlaneGeometry(0.62, 1.55, 6, 8), mats.flat("#3e6a8a", { side: THREE.DoubleSide, roughness: 0.95 }));
  const curtainPivot = new THREE.Group();
  curtainPivot.position.set(-1.88, 2.14, -1.6);
  curtain.position.set(0, -0.78, 0);
  curtain.rotation.y = Math.PI / 2;
  curtainPivot.add(shadowed(curtain));
  root.add(curtainPivot);

  // ---- mirror (left wall): wood frame, a glass sheen, no reflection
  box(root, darkWood, 0.05, 1.78, 0.7, -1.99, 1.08, -0.6);
  const glass = new THREE.Mesh(new THREE.PlaneGeometry(0.6, 1.66), new THREE.MeshStandardMaterial({ color: "#7d97ad", roughness: 0.12, metalness: 0.5 }));
  glass.position.set(-1.96, 1.08, -0.6);
  glass.rotation.y = Math.PI / 2;
  root.add(glass);
  const sheen = new THREE.Mesh(new THREE.PlaneGeometry(0.12, 1.9), new THREE.MeshBasicMaterial({ color: "#ffffff", transparent: true, opacity: 0.18, depthWrite: false }));
  sheen.position.set(-1.955, 1.08, -0.55);
  sheen.rotation.set(0, Math.PI / 2, 0.5);
  root.add(sheen);

  // ---- bed: frame, mattress, a blanket that reads dark (a padded "bench") at night, flowered with pillows and a teddy in the light
  const bed = new THREE.Group();
  const bx0 = 0.6, bx1 = 2.0, bz0 = -1.0, bz1 = 1.0, by = HOUSE.bedY;
  box(bed, wood, bx1 - bx0, 0.3, bz1 - bz0, (bx0 + bx1) / 2, 0.15, (bz0 + bz1) / 2, 1);
  box(bed, darkWood, bx1 - bx0 + 0.06, 0.62, 0.08, (bx0 + bx1) / 2, 0.31, bz0 - 0.04, 1); // low divan headboard: keeps the door in view
  box(bed, mats.flat("#e8e2d4"), bx1 - bx0 - 0.04, 0.14, bz1 - bz0 - 0.04, (bx0 + bx1) / 2, 0.37, (bz0 + bz1) / 2);
  const blanketDay = new THREE.MeshStandardMaterial({ map: flowered(), roughness: 0.95 });
  blanketDay.map!.repeat.set(1.5, 2);
  const blanketNight = mats.flat("#232a44", { roughness: 0.95 });
  const blanket = box(bed, blanketDay, bx1 - bx0 + 0.04, 0.05, 1.6, (bx0 + bx1) / 2, by - 0.005, bz1 - 0.8 + 0.02);
  const dressing = new THREE.Group();
  for (const x of [0.95, 1.65]) {
    const p = new THREE.Mesh(new THREE.SphereGeometry(0.2, 16, 10), mats.flat("#f6efe0"));
    p.scale.set(1.3, 0.38, 0.75);
    p.position.set(x, by + 0.06, bz0 + 0.25);
    dressing.add(p);
  }
  const teddyMat = mats.flat("#b07a48");
  const teddy = new THREE.Group();
  const tb = new THREE.Mesh(new THREE.SphereGeometry(0.11, 14, 10), teddyMat); tb.position.y = 0.1; teddy.add(tb);
  const th = new THREE.Mesh(new THREE.SphereGeometry(0.08, 14, 10), teddyMat); th.position.y = 0.26; teddy.add(th);
  for (const s of [-1, 1]) { const e = new THREE.Mesh(new THREE.SphereGeometry(0.03, 8, 6), teddyMat); e.position.set(s * 0.06, 0.33, 0); teddy.add(e); }
  teddy.position.set(1.75, by, bz0 + 0.65);
  teddy.rotation.y = -0.5;
  dressing.add(teddy);
  bed.add(dressing);
  shadowed(bed);
  root.add(bed);

  // bedside table and the magenta night lamp
  const bits = new THREE.Group(); // small bedroom things the dream gym hides
  root.add(bits);
  box(bits, wood, 0.42, 0.52, 0.4, 1.78, 0.26, -1.4, 1);
  const lampBulb = new THREE.Mesh(new THREE.SphereGeometry(0.07, 14, 10), glowMat("#ff5ac0", 2.2));
  lampBulb.position.set(1.78, 0.62, -1.4);
  bits.add(lampBulb);
  const nightLamp = new THREE.PointLight("#ff4fb8", 3, 3.6, 1.6);
  nightLamp.position.set(1.7, 0.78, -1.15);
  root.add(nightLamp);

  // ---- stool with the phone torch, a rolled yoga mat
  box(bits, wood, 0.34, 0.04, 0.34, -0.6, 0.45, 0.4);
  for (const [x, z] of [[-0.74, 0.26], [-0.46, 0.26], [-0.74, 0.54], [-0.46, 0.54]]) rod(bits, darkWood, [x, 0, z], [x, 0.44, z], 0.02);
  const phone = box(bits, mats.flat("#15161a", { roughness: 0.3 }), 0.08, 0.15, 0.012, -0.6, 0.545, 0.4);
  phone.rotation.set(-0.5, -0.7, 0);
  const torchDot = new THREE.Mesh(new THREE.SphereGeometry(0.014, 8, 6), glowMat("#ffffff", 3));
  torchDot.position.set(-0.62, 0.58, 0.37);
  bits.add(torchDot);
  const torchFrom = new THREE.Vector3(-0.62, 0.58, 0.37), torchTo = new THREE.Vector3(-1.3, 1.25, -0.5);
  const torchCone = lightShaft(torchFrom, torchTo, 0.02, 0.42, "#dfe8ff", 0.22, 32);
  bits.add(torchCone);
  const torch = new THREE.SpotLight("#e8eeff", 7, 4.5, 0.5, 0.8, 1.4);
  torch.position.copy(torchFrom);
  torch.target.position.copy(torchTo);
  root.add(torch, torch.target);
  const mat = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, 0.62, 16), mats.flat("#5aa07a"));
  mat.rotation.z = Math.PI / 2;
  mat.position.set(-0.15, 0.07, 0.95);
  bits.add(shadowed(mat));

  // ---- treadmill buried in laundry
  const tm = new THREE.Group();
  const tx = -1.3;
  box(tm, mats.flat("#2b2d33", { roughness: 0.6 }), 0.72, 0.16, 1.6, tx, 0.08, -2.15);
  box(tm, mats.flat("#16171b"), 0.56, 0.02, 1.4, tx, 0.17, -2.1);
  for (const s of [-1, 1]) rod(tm, mats.flat("#3a3c44", { roughness: 0.5 }), [tx + s * 0.33, 0.1, -2.85], [tx + s * 0.33, 1.25, -2.7], 0.03);
  box(tm, mats.flat("#3a3c44"), 0.74, 0.18, 0.2, tx, 1.3, -2.72);
  for (const s of [-1, 1]) rod(tm, mats.flat("#555963"), [tx + s * 0.33, 1.02, -2.72], [tx + s * 0.33, 1.02, -2.2], 0.022);
  shadowed(tm);
  root.add(tm);
  const cloth = (color: string, w: number, h: number, x: number, y: number, z: number, ry: number, rz = 0) => {
    const pivot = new THREE.Group();
    pivot.position.set(x, y, z);
    pivot.rotation.set(0, ry, rz);
    const m = shadowed(new THREE.Mesh(new THREE.PlaneGeometry(w, h, 2, 4), mats.flat(color, { side: THREE.DoubleSide, roughness: 0.95 })));
    m.position.y = -h / 2;
    pivot.add(m);
    root.add(pivot);
    return pivot;
  };
  const laundry = [
    cloth("#e8742c", 0.5, 0.95, tx - 0.34, 1.04, -2.45, Math.PI / 2), // saree, over the left rail to the floor
    cloth("#f2b23a", 0.45, 0.8, tx - 0.31, 1.04, -2.3, Math.PI / 2, 0.08),
    cloth("#2f5fa8", 0.62, 0.6, tx, 1.39, -2.62, 0), // kurta over the console
    cloth("#f4f0e6", 0.36, 0.55, tx + 0.34, 1.04, -2.4, -Math.PI / 2), // towel
    cloth("#c43a4a", 0.1, 0.22, tx + 0.34, 1.04, -2.6, -Math.PI / 2), // socks
    cloth("#3b3b3b", 0.1, 0.24, tx + 0.34, 1.04, -2.75, -Math.PI / 2),
  ];

  // ---- the dream gym (state dreamUntil): rubber floor, a padded bench where the bed is, LED tubes, a neon sign, a
  // dumbbell rack, bumper plates, a lit treadmill console and two ceiling spots. Low on the right: the door stays in view
  const gym = new THREE.Group();
  root.add(gym);
  const black = mats.flat("#1d1e26", { roughness: 0.5 }), iron = mats.flat("#8b909c", { roughness: 0.35, metalness: 0.5 });
  const rubberMat = new THREE.MeshStandardMaterial({ map: rubber(), roughness: 0.85 });
  box(gym, rubberMat, 3.98, 0.012, FRONT - BACK - 0.4, 0, 0.006, (FRONT + BACK) / 2 + 0.2, 1);
  box(gym, black, 1.25, 0.09, 0.34, 0.95, 0.42, 1.12);
  box(gym, mats.flat("#e0245e"), 1.27, 0.022, 0.36, 0.95, 0.385, 1.12);
  for (const x of [0.55, 1.4]) { box(gym, iron, 0.05, 0.37, 0.05, x, 0.19, 1.12); box(gym, iron, 0.06, 0.04, 0.46, x, 0.03, 1.12); }
  const led = (w: number, h: number, d: number, x: number, y: number, z: number, color: string) => {
    const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), glowMat(color, 1.8));
    m.position.set(x, y, z);
    gym.add(m);
  };
  led(0.03, 0.03, 7, -1.97, 2.62, 0.7, "#35d6ff");
  led(0.03, 0.03, 7, 1.97, 2.62, 0.7, "#ff3fa8");
  for (const [x, c] of [[-1.96, "#35d6ff"], [1.96, "#ff3fa8"]] as const) led(0.03, 2.6, 0.03, x, 1.32, BACK + 0.1, c);
  for (const x of [dx0 - 0.11, dx1 + 0.11]) led(0.035, D.h + 0.16, 0.035, x, (D.h + 0.16) / 2, BACK + 0.15, "#ff3fa8"); // round the door
  led(D.w + 0.25, 0.035, 0.035, D.x, D.h + 0.16, BACK + 0.15, "#ff3fa8");
  for (const z of [-0.97, -0.23]) led(0.02, 1.8, 0.02, -1.95, 1.08, z, "#dff4ff"); // the gym mirror's light bars
  const sign = new THREE.Mesh(new THREE.PlaneGeometry(1.7, 0.425), new THREE.MeshBasicMaterial({ map: neonSign("NO DAYS OFF"), transparent: true, depthWrite: false, toneMapped: false }));
  sign.position.set(-0.75, 2.28, BACK + 0.09);
  gym.add(sign);
  const hex = new THREE.CylinderGeometry(0.075, 0.075, 0.1, 6);
  hex.rotateZ(Math.PI / 2);
  for (const [k, y] of [0.32, 0.66].entries()) {
    box(gym, iron, 0.36, 0.03, 1.7, 1.78, y - 0.09, -1.15);
    for (let i = 0; i < 6; i++) {
      const z = -1.9 + i * 0.3;
      rod(gym, iron, [1.66, y, z], [1.9, y, z], 0.018);
      for (const x of [1.66, 1.9]) { const m = shadowed(new THREE.Mesh(hex, k ? black : mats.flat("#3a3d4a"))); m.position.set(x, y, z); gym.add(m); }
    }
  }
  for (const z of [-1.98, -0.32]) box(gym, iron, 0.36, 0.6, 0.04, 1.78, 0.3, z);
  for (const [i, c] of ["#d8263a", "#2f6fe0", "#f2b51d"].entries()) { // bumper plates leaning on the back wall
    const plate = new THREE.Group();
    const tyre = shadowed(new THREE.Mesh(new THREE.CylinderGeometry(0.23, 0.23, 0.05, 32), mats.flat(c, { roughness: 0.5 })));
    const hubCap = shadowed(new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, 0.056, 20), iron));
    plate.add(tyre, hubCap);
    plate.rotation.x = Math.PI / 2 - 0.22;
    plate.position.set(-0.62 + i * 0.36, 0.23, BACK + 0.2 + i * 0.03);
    gym.add(plate);
  }
  const consoleGlow = new THREE.Mesh(new THREE.PlaneGeometry(0.56, 0.11), glowMat("#35d6ff", 1.3));
  consoleGlow.position.set(tx, 1.31, -2.615);
  gym.add(consoleGlow);
  const spotFrom = new THREE.Vector3(-0.75, CEIL - 0.04, 0.35), spotTo = new THREE.Vector3(-1.0, 0.9, -0.5);
  gym.add(lightShaft(spotFrom, new THREE.Vector3(-1.0, 0, -0.65), 0.05, 0.62, "#dfe8ff", 0.16, 32));
  gym.add(lightShaft(new THREE.Vector3(0.95, CEIL - 0.04, 0.9), new THREE.Vector3(0.8, 0, 1.05), 0.05, 0.62, "#ff9ad0", 0.13, 32));
  // the truth it hides: a cotton mattress on the floor beside the bed, a pillow under each head
  const nap = new THREE.Group();
  root.add(nap);
  const tickMat = new THREE.MeshStandardMaterial({ map: ticking(), roughness: 0.95 });
  box(nap, tickMat, 2.2, 0.1, 0.74, -0.12, 0.05, 1.58, 0.5);
  for (const [x, y, z] of [[0.68, 0.13, 1.5], [1.52, by + 0.06, 0.2]]) {
    const p = new THREE.Mesh(new THREE.SphereGeometry(0.2, 16, 10), mats.flat("#f6efe0"));
    p.scale.set(1.35, 0.42, 0.95);
    p.position.set(x, y, z);
    nap.add(p);
  }
  shadowed(nap);

  // ---- back wall: the clock above the door, the calendar
  const [cx, cy, cz] = HOUSE.clock;
  const face = new THREE.Mesh(new THREE.CircleGeometry(0.17, 40), new THREE.MeshStandardMaterial({ map: clockFace(), roughness: 0.6 }));
  face.position.set(cx, cy, cz);
  root.add(face);
  const rim = new THREE.Mesh(new THREE.TorusGeometry(0.17, 0.018, 8, 40), mats.flat("#5a2a1a"));
  rim.position.set(cx, cy, cz + 0.005);
  root.add(rim);
  const hand = (len: number, w: number, color: string, dz: number) => {
    const g = new THREE.Group();
    g.position.set(cx, cy, cz + dz);
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, len), new THREE.MeshBasicMaterial({ color }));
    m.position.y = len / 2 - 0.02;
    g.add(m);
    root.add(g);
    return g;
  };
  const hourHand = hand(0.09, 0.018, "#1c1c1c", 0.008), minHand = hand(0.14, 0.012, "#1c1c1c", 0.01), secHand = hand(0.15, 0.004, "#c42020", 0.012);
  const [kx, ky, kz] = HOUSE.calendar;
  box(root, mats.flat("#6a4a2a"), 0.46, 0.66, 0.012, kx, ky, kz - 0.012);
  const sheet = new THREE.Mesh(new THREE.PlaneGeometry(0.44, 0.62), new THREE.MeshStandardMaterial({ map: calendarSheet(), roughness: 0.8 }));
  sheet.position.set(kx, ky, kz);
  root.add(sheet);
  const pageTex = tuesdayPage();
  const pagePivot = new THREE.Group();
  pagePivot.position.set(kx, ky + 0.02, kz + 0.006);
  const page = new THREE.Mesh(new THREE.PlaneGeometry(0.36, 0.28), new THREE.MeshStandardMaterial({ map: pageTex, roughness: 0.8, side: THREE.DoubleSide }));
  page.position.y = -0.14;
  pagePivot.add(page);
  root.add(pagePivot);

  // ---- the bedroom door, the warm strip under it, feet shadows, the shaft when it opens
  const doorPivot = new THREE.Group();
  doorPivot.position.set(dx1, 0, BACK + 0.04);
  const doorMat = mats.textured("tex_wood_planks", "#8a5a34");
  box(doorPivot, doorMat, D.w - 0.02, D.h - 0.02, 0.04, -(D.w - 0.02) / 2, D.h / 2, 0, 1);
  for (const y of [0.55, 1.45]) box(doorPivot, mats.flat("#6e4628"), D.w - 0.22, 0.6, 0.012, -(D.w - 0.02) / 2, y, 0.026);
  box(doorPivot, mats.flat("#c9a24a", { metalness: 0.6, roughness: 0.3 }), 0.03, 0.12, 0.05, -D.w + 0.12, 1.0, 0.04);
  shadowed(doorPivot);
  root.add(doorPivot);
  const stripMat = new THREE.MeshBasicMaterial({ color: "#ffb860", transparent: true, opacity: 0.6, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false });
  const strip = new THREE.Mesh(new THREE.PlaneGeometry(D.w - 0.05, 0.32), stripMat);
  strip.rotation.x = -Math.PI / 2;
  strip.position.set(D.x, 0.004, BACK + 0.2);
  root.add(strip);
  const feetMat = new THREE.MeshBasicMaterial({ color: "#000000", transparent: true, opacity: 0, depthWrite: false });
  const feet = [0, 1].map(() => { const m = new THREE.Mesh(new THREE.CircleGeometry(0.07, 16), feetMat); m.rotation.x = -Math.PI / 2; m.scale.set(1, 1.6, 1); root.add(m); return m; });
  const stripLight = new THREE.PointLight("#ffb860", 0.6, 1.6, 2);
  stripLight.position.set(D.x, 0.05, BACK + 0.25);
  root.add(stripLight);
  const shaft = lightShaft(new THREE.Vector3(D.x, 1.9, BACK - 0.3), new THREE.Vector3(D.x - 0.25, 0, BACK + 2.4), 0.55, 1.1, "#ffcf8a", 0.3, 4);
  root.add(shaft);
  const shaftK = (shaft.material as THREE.ShaderMaterial).uniforms.uK;

  // ---- ceiling fan
  const fan = new THREE.Group();
  fan.position.set(0, CEIL - 0.35, -0.8);
  rod(root, mats.flat("#e8e4dc"), [0, CEIL, -0.8], [0, CEIL - 0.33, -0.8], 0.02);
  const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.11, 0.1, 16), mats.flat("#e8e4dc"));
  fan.add(hub);
  for (let i = 0; i < 3; i++) {
    const blade = box(fan, mats.flat("#d9d3c6"), 0.55, 0.012, 0.11, 0, -0.02, 0);
    blade.geometry.translate(0.33, 0, 0);
    blade.rotation.y = (i / 3) * TAU;
  }
  root.add(fan);

  // ---- hallway: tube light, shoe rack, family photo with a tassel garland, main door, doormat
  const tube = (x: number, y: number, z: number, len: number, ry = 0) => {
    const m = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, len, 10), glowMat("#fff6e0", 2.2));
    m.rotation.z = Math.PI / 2;
    m.rotation.y = ry;
    m.position.set(x, y, z);
    root.add(m);
    box(root, mats.flat("#e8e4dc"), len + 0.06, 0.04, 0.06, x, y + 0.04, z);
    return m;
  };
  tube(0.2, 2.55, HALL + 0.1, 1.2);
  const hallLight = new THREE.PointLight("#ffdcae", 7, 7, 1.4);
  hallLight.position.set(0.2, 2.35, -3.75);
  root.add(hallLight);
  const rack = new THREE.Group();
  const rx = HOUSE.rackX, rz = BACK - 0.11 - 0.16;
  for (const y of [0.06, 0.32, 0.58]) box(rack, wood, 0.74, 0.03, 0.3, rx, y, rz, 1);
  for (const s of [-1, 1]) box(rack, darkWood, 0.03, 0.62, 0.3, rx + s * 0.37, 0.31, rz, 1);
  shadowed(rack);
  root.add(rack);
  const photo = new THREE.Mesh(new THREE.PlaneGeometry(0.42, 0.34), new THREE.MeshStandardMaterial({ map: photoFrame(), roughness: 0.7 }));
  photo.position.set(-1.6, 1.6, BACK - 0.128);
  photo.rotation.y = Math.PI;
  root.add(photo);
  box(root, darkWood, 0.5, 0.42, 0.02, -1.6, 1.6, BACK - 0.115);
  const tassel = new THREE.Group();
  tassel.position.set(-1.6, 1.82, BACK - 0.14);
  for (let i = 0; i < 9; i++) {
    const a = (i / 8) * Math.PI;
    const b = new THREE.Mesh(new THREE.SphereGeometry(0.022, 8, 6), mats.flat(i % 2 ? "#f6a21a" : "#f2f0e8"));
    b.position.set(-Math.cos(a) * 0.24, -Math.sin(a) * 0.22, 0);
    tassel.add(b);
  }
  root.add(tassel);
  box(root, mats.textured("tex_wood_planks", "#6a3a22"), 0.06, 2.1, 1.0, -3.98, 1.05, -3.7, 1);
  box(root, mats.flat("#7a3a30"), 0.5, 0.012, 0.8, -3.6, 0.006, -3.7);

  // ---- kitchen: counter under the window, stove, the pressure cooker on a blue flame, tiffins, rotis, chai, utensils
  const kit = new THREE.Group();
  const granite = mats.flat("#26262a", { roughness: 0.3 });
  const cy0 = HOUSE.counterY;
  box(kit, granite, 3.0, 0.04, 0.62, 1.0, cy0 - 0.02, KIT + 0.31);
  box(kit, mats.flat("#d8d0c0"), 3.0, cy0 - 0.04, 0.56, 1.0, (cy0 - 0.04) / 2, KIT + 0.3);
  box(kit, granite, 0.62, 0.04, 1.9, 2.28, cy0 - 0.02, -5.65);
  box(kit, mats.flat("#d8d0c0"), 0.56, cy0 - 0.04, 1.9, 2.3, (cy0 - 0.04) / 2, -5.65);
  const [sx, , sz] = HOUSE.stove;
  box(kit, mats.flat("#1a1a1c", { roughness: 0.4, metalness: 0.3 }), 0.68, 0.08, 0.36, sx + 0.17, cy0 + 0.04, sz);
  for (const x of [sx, sx + 0.34]) { const b = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.07, 0.025, 16), mats.flat("#3a3a3a")); b.position.set(x, cy0 + 0.09, sz); kit.add(b); }
  const cookerY = cy0 + 0.1;
  const cooker = new THREE.Group();
  cooker.position.set(sx, cookerY, sz);
  const body = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.12, 0.2, 28), steel); body.position.y = 0.1; cooker.add(body);
  const lid = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.135, 0.04, 28), steel); lid.position.y = 0.215; cooker.add(lid);
  const knob = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.03, 10), steel); knob.position.y = 0.25; cooker.add(knob);
  box(cooker, mats.flat("#141414"), 0.26, 0.03, 0.04, 0.24, 0.22, 0);
  box(cooker, mats.flat("#141414"), 0.2, 0.025, 0.035, -0.2, 0.15, 0);
  const weight = new THREE.Group();
  weight.position.y = 0.265;
  const wt = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.026, 0.045, 12), mats.flat("#2a2a2a", { metalness: 0.5, roughness: 0.4 })); wt.position.y = 0.022; weight.add(wt);
  const wk = new THREE.Mesh(new THREE.SphereGeometry(0.014, 8, 6), mats.flat("#2a2a2a")); wk.position.y = 0.05; weight.add(wk);
  cooker.add(weight);
  kit.add(cooker);
  const puff = puffTexture();
  const flames = Array.from({ length: 12 }, (_, i) => {
    const s = sprite(puff, "#3f74ff", true);
    const a = (i / 12) * TAU;
    s.position.set(sx + Math.cos(a) * 0.14, cy0 + 0.1, sz + Math.sin(a) * 0.14);
    kit.add(s);
    return { s, a };
  });
  // three stacked tiffins, a covered roti box, the chai cup, a laundry pile, bucket and mop
  for (const [x, z] of [[1.55, -6.78], [1.78, -6.62], [1.42, -6.55]] as const) for (let k = 0; k < 3; k++) {
    const t = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.075, 0.075, 20), steel);
    t.position.set(x, cy0 + 0.04 + k * 0.08, z);
    kit.add(t);
  }
  const casserole = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.11, 0.12, 20), mats.flat("#c23a2a", { roughness: 0.4 }));
  casserole.position.set(0.25, cy0 + 0.06, KIT + 0.3);
  kit.add(casserole);
  const cup = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.028, 0.08, 14), mats.flat("#f4f0e8", { roughness: 0.4 }));
  const cupAt = new THREE.Vector3(sx - 0.42, cy0 + 0.04, sz + 0.12);
  cup.position.copy(cupAt);
  kit.add(cup);
  for (let k = 0; k < 4; k++) box(kit, mats.flat(["#e8d6b0", "#9ac0e0", "#f0a0b0", "#ffffff"][k]), 0.4, 0.05, 0.3, 0.0, 0.42 + k * 0.05, -4.9);
  box(kit, darkWood, 0.44, 0.4, 0.34, 0.0, 0.2, -4.9, 1);
  const bucket = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.12, 0.3, 18), mats.flat("#2a7ad0", { roughness: 0.5 }));
  bucket.position.set(2.25, 0.15, -4.75);
  kit.add(bucket);
  rod(kit, mats.flat("#c0b090"), [2.3, 0.1, -4.8], [2.45, 1.3, -4.55], 0.015);
  // the utensil rack on the wall left of the window
  rod(kit, steel, [-0.4, 1.7, KIT + 0.05], [1.2, 1.7, KIT + 0.05], 0.012);
  for (let i = 0; i < 6; i++) {
    const x = -0.3 + i * 0.27;
    const plate = new THREE.Mesh(new THREE.CylinderGeometry(0.11 - (i % 2) * 0.03, 0.11 - (i % 2) * 0.03, 0.01, 24), mats.flat("#6e747c", { roughness: 0.5, metalness: 0.3 }));
    plate.rotation.x = Math.PI / 2;
    plate.position.set(x, 1.55, KIT + 0.06);
    kit.add(plate);
  }
  const kTube = tube(1.0, 2.5, KIT + 0.08, 1.0);
  const kitLight = new THREE.PointLight("#f4efe0", 7, 5, 1.4);
  kitLight.position.set(1.0, 2.2, -5.6);
  kit.add(kitLight);
  shadowed(kit);
  root.add(kit);
  // steam: a steady wisp from the cooker and the chai, puffs on each jiggle, the whistle's jet toward the lens
  const wisps = Array.from({ length: 10 }, (_, i) => ({ s: sprite(puff, "#ffffff"), i }));
  for (const w of wisps) root.add(w.s);
  const jet = Array.from({ length: 18 }, (_, i) => ({ s: sprite(puff, "#ffffff"), i }));
  for (const j of jet) root.add(j.s);

  // ---- the lane outside the kitchen window: sky, the neighbour's building and balcony with a potted tulsi
  const skyNight = sky(false), skyDawn = sky(true);
  const laneNight = new THREE.Mesh(new THREE.PlaneGeometry(14, 9), new THREE.MeshBasicMaterial({ map: skyNight, toneMapped: false }));
  laneNight.position.set(1.9, 3.5, -14);
  const laneDawn = new THREE.Mesh(new THREE.PlaneGeometry(14, 9), new THREE.MeshBasicMaterial({ map: skyDawn, toneMapped: false, transparent: true, opacity: 0 }));
  laneDawn.position.set(1.9, 3.5, -13.95);
  root.add(laneNight, laneDawn);
  const nb = new THREE.Group();
  box(nb, mats.textured("tex_plaster_white", "#9a8a9a"), 8, 7, 0.3, 2.2, 2.0, -11.7, 2);
  const [bx, byy, bz] = HOUSE.balcony;
  box(nb, mats.flat("#8a8090"), 2.2, 0.12, 1.1, bx, byy - 0.06, bz - 0.05);
  for (let i = 0; i <= 10; i++) rod(nb, mats.flat("#3a3a44"), [bx - 1.05 + i * 0.21, byy, bz + 0.48], [bx - 1.05 + i * 0.21, byy + 0.95, bz + 0.48], 0.012);
  box(nb, mats.flat("#3a3a44"), 2.2, 0.04, 0.04, bx, byy + 0.95, bz + 0.48);
  const pot = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.12, 0.3, 14), mats.flat("#b05a30")); pot.position.set(bx + 0.8, byy + 0.15, bz + 0.25); nb.add(pot);
  const tulsi = new THREE.Mesh(new THREE.SphereGeometry(0.2, 10, 8), mats.flat("#3e7a3a")); tulsi.position.set(bx + 0.8, byy + 0.45, bz + 0.25); tulsi.scale.y = 1.3; nb.add(tulsi);
  const nbWin = new THREE.Mesh(new THREE.PlaneGeometry(0.8, 1.2), glowMat("#ffd98a", 0.9));
  nbWin.position.set(bx - 2.2, byy + 0.9, -11.54);
  nb.add(nbWin);
  shadowed(nb, false, true);
  root.add(nb);

  const update = (ctx: WorldCtx) => {
    const f = ctx.frame, st = ctx.state as Record<string, unknown>, night = ctx.night, gust = ctx.state.gust ?? 0;
    const camZ = ctx.camera.position.z;
    // door, strip, feet, shaft and hallway light
    const ang = doorAngle(f, st), open = clamp01(ang / 90);
    doorPivot.rotation.y = (ang * Math.PI) / 180;
    const rat = num(st.rattleAt), flare = rat !== undefined && f >= rat && f < rat + 18 ? 1 - (f - rat) / 18 : 0;
    strip.visible = open < 0.25;
    stripMat.opacity = (0.8 + 0.7 * flare) * (1 - open * 4);
    stripLight.intensity = 0.6 + 1.6 * flare;
    const fa = num(st.feetAt), fu = fa !== undefined ? (f - fa) / 20 : -1;
    feetMat.opacity = fu >= 0 && fu <= 1 ? 0.55 * Math.sin(fu * Math.PI) : 0;
    feet.forEach((m, i) => {
      const step = Math.floor(clamp01(fu) * 6);
      m.position.set(D.x - D.w / 2 + 0.1 + clamp01(fu - i * 0.08) * (D.w - 0.2), 0.006, BACK + 0.06 + ((step + i) % 2) * 0.05);
    });
    // the shaft is air in the doorway: seen from across the room, faded out for a camera near the door (it would band a face)
    const near = clamp01((Math.hypot(ctx.camera.position.x - D.x, ctx.camera.position.z - BACK) - 2.6) / 1.2);
    shaft.visible = open > 0.05 && near > 0;
    shaftK.value = 0.3 * open * near;
    const hallOn = open > 0.05 || camZ < BACK;
    hallLight.intensity = hallOn ? 7 * (camZ < BACK ? 1 : open) : 0;
    // kitchen tube light (on since 5), flickering twice on the whistle; off for the bedroom while the door is shut
    const wh = num(st.whistleAt);
    const flick = wh !== undefined && ((f - wh >= 1 && f - wh < 3) || (f - wh >= 5 && f - wh < 7));
    kitLight.intensity = hallOn ? (flick ? 1.5 : 7) : 0;
    (kTube.material as THREE.MeshBasicMaterial).color.setScalar(flick ? 0.6 : 2.2);
    // bedroom practicals: stronger as the "gym spots" at night
    nightLamp.intensity = night ? 3 : 0.8;
    torch.intensity = night ? 7 : 1.5;
    // the dream gym, or the real room behind it (dreamUntil set): the bed is a bed in any light
    const du = num(st.dreamUntil), dream = du !== undefined && f < du;
    gym.visible = dream;
    nap.visible = du !== undefined && !dream;
    for (const o of [bed, bits, curtainPivot, ...laundry]) o.visible = !dream;
    wallBed.color.set(dream ? "#8a8ebc" : "#ffffff");
    torch.position.copy(dream ? spotFrom : torchFrom);
    torch.target.position.copy(dream ? spotTo : torchTo);
    if (dream) { torch.intensity = 16; nightLamp.intensity = 5; }
    nightLamp.color.set(dream ? "#ffa6d6" : "#ff4fb8");
    nightLamp.position.set(...((dream ? [1.3, 1.55, 1.9] : [1.7, 0.78, -1.15]) as [number, number, number]));
    (torchCone.material as THREE.ShaderMaterial).uniforms.uK.value = night ? 0.22 : 0.04;
    // bed: a dark padded "bench" at night, a flowered bed with pillows and a teddy in the light
    const bench = night && du === undefined;
    blanket.material = bench ? blanketNight : blanketDay;
    dressing.visible = !bench;
    // clock: 5:59 with the second hand ticking each second; at clockAt the minute hand clicks to 12 (2 f, 1 deg bounce)
    const ck = num(st.clockAt);
    const t = ck !== undefined ? f - ck : -1;
    const minDeg = t < 0 ? 354 : t < 2 ? 354 + 6 * (t / 2) : 360 + (t < 6 ? Math.sin(((t - 2) / 4) * Math.PI) : 0);
    minHand.rotation.z = (-minDeg * Math.PI) / 180;
    hourHand.rotation.z = (-(t < 0 ? 179.5 : 180) * Math.PI) / 180;
    secHand.rotation.z = (-Math.floor(f / 30) * 6 * Math.PI) / 180;
    // calendar page lifts in the draught and settles over 24 f
    const ca = num(st.calendarAt), cu = ca !== undefined ? (f - ca) / 24 : -1;
    pagePivot.rotation.x = cu >= 0 && cu <= 1 ? -0.55 * Math.sin(cu * Math.PI) * (1 - cu * 0.5) : 0;
    // fan, curtain, laundry, tassel
    fan.rotation.y = f * 0.13;
    curtainPivot.rotation.x = 0.03 * Math.sin(f / 50) + 0.18 * gust * Math.sin(f / 4);
    laundry.forEach((p, i) => { p.rotation.x = gust * 0.35 * Math.sin(f / 3.5 + i * 1.3) + 0.02 * Math.sin(f / 40 + i); });
    tassel.rotation.x = gust * 0.4 * Math.sin(f / 3 + 1);
    // gas flame flicker
    flames.forEach(({ s, a }, i) => {
      const k = 0.75 + 0.25 * Math.sin(f * 0.9 + i * 2.1) * Math.sin(f * 0.37 + i);
      s.material.opacity = 0.7 * k;
      s.scale.setScalar(0.024 + 0.014 * k);
      s.position.y = cy0 + 0.1 + 0.006 * Math.sin(f * 1.3 + a);
    });
    // cooker weight jiggle x3 (8 f apart), each with a small puff; the whistle's jet for 30 f
    const jg = num(st.jiggleAt);
    let rock = 0, puffK = 0, puffAge = 0;
    if (jg !== undefined) for (let k = 0; k < 3; k++) {
      const u = f - jg - k * 8;
      if (u >= 0 && u < 6) { rock = 0.28 * Math.sin((u / 6) * TAU) * (1 - u / 6); }
      if (u >= 0 && u < 14) { puffK = 1 - u / 14; puffAge = u; }
    }
    const wu = wh !== undefined ? f - wh : -1;
    if (wu >= 0 && wu < 30) rock = 0.2 * Math.sin(wu * 1.7);
    weight.rotation.z = rock;
    const top = new THREE.Vector3(sx, cookerY + 0.32, sz);
    wisps.forEach(({ s, i }) => {
      const life = 50, age = (f + i * 5) % life, u = age / life;
      const isChai = i >= 6;
      const from = isChai ? cupAt.clone().setY(cupAt.y + 0.06) : top;
      s.position.set(from.x + 0.04 * Math.sin(f / 13 + i), from.y + u * (isChai ? 0.25 : 0.45), from.z);
      s.scale.setScalar((isChai ? 0.05 : 0.08) + u * (isChai ? 0.08 : 0.16));
      s.material.opacity = 0.22 * Math.sin(u * Math.PI) * (isChai ? 0.7 : 1);
      if (!isChai && puffK > 0 && i < 3) { s.position.set(top.x, top.y + puffAge * 0.008 + i * 0.03, top.z + 0.02 * i); s.scale.setScalar(0.07 + puffAge * 0.008); s.material.opacity = 0.55 * puffK; }
    });
    jet.forEach(({ s, i }) => {
      const age = wu - i * 1.5;
      if (wu < 0 || wu >= 30 || age < 0 || age > 16) { s.material.opacity = 0; return; }
      const u = age / 16;
      s.position.set(top.x + 0.05 * Math.sin(i * 2.3) * u, top.y + 0.05 + u * 0.55, top.z + u * 0.35);
      s.scale.setScalar(0.05 + u * 0.3);
      s.material.opacity = 0.85 * (1 - u) * smooth(age / 2) * (1 - clamp01((wu - 24) / 6));
    });
    // dawn outside the kitchen window
    const dawn = num(st.dawn) ?? 0;
    (laneDawn.material as THREE.MeshBasicMaterial).opacity = dawn;
    nbWin.visible = dawn < 0.5;
  };
  return { root, update };
};
