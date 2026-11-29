// Bank clearing mailroom: a tall wall of wooden pigeonholes on the back wall (front face at z = MAIL.wallZ),
// one labelled row of city names above the columns, a long sorting table along x, canvas carts, mail sacks
// (one AIR MAIL), a high window on the left wall, hanging lamps. Default camera looks toward -Z.
// Background motion: the hanging lamps sway.
import * as THREE from "three";
import { Mats, Piece, WorldCtx, box, canvasTexture, rng, rod, shadowed } from "./materials";
import { MAIL } from "./anchors";

const W = 12, BACK = MAIL.wallZ - 0.45, FRONT = 5, CEIL = 4.2;
const { cellW: CELL_W, cellH: CELL_H, colsPerCity: COLS_PER_CITY, rows, y0 } = MAIL;

const label = (text: string, w: number, h: number, bg: string, fg: string) =>
  canvasTexture(w, h, (g) => {
    g.fillStyle = bg;
    g.fillRect(0, 0, w, h);
    g.fillStyle = fg;
    g.font = `bold ${Math.round(h * 0.62)}px sans-serif`;
    g.textAlign = "center";
    g.textBaseline = "middle";
    g.fillText(text, w / 2, h / 2 + 2, w * 0.92);
  });

const sack = (mats: Mats, parent: THREE.Object3D, x: number, z: number, s: number, text?: string) => {
  const body = new THREE.Mesh(new THREE.SphereGeometry(0.3 * s, 16, 12), mats.flat("#cdb88e"));
  body.scale.set(1, 1.35, 0.85);
  body.position.set(x, 0.38 * s, z);
  parent.add(body);
  const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.06 * s, 0.12 * s, 0.18 * s, 10), mats.flat("#b9a378"));
  neck.position.set(x, 0.84 * s, z);
  parent.add(neck);
  if (text) {
    const t = new THREE.Mesh(new THREE.PlaneGeometry(0.4 * s, 0.2 * s), new THREE.MeshStandardMaterial({ map: label(text, 256, 128, "#cdb88e", "#1d3f8a"), roughness: 0.9 }));
    t.position.set(x, 0.42 * s, z + 0.255 * s);
    parent.add(t);
  }
};

const cart = (mats: Mats, parent: THREE.Object3D, x: number, z: number) => {
  const g = new THREE.Group();
  const canvas = mats.flat("#d9ccb0");
  box(g, canvas, 0.9, 0.55, 0.6, 0, 0.55, 0);
  box(g, mats.flat("#6a5640"), 0.94, 0.05, 0.64, 0, 0.85, 0);
  for (const [a, b] of [[-0.4, -0.25], [0.4, -0.25], [-0.4, 0.25], [0.4, 0.25]]) rod(g, mats.flat("#3a3a3a"), [a, 0.04, b], [a, 0.3, b], 0.02);
  for (let k = 0; k < 6; k++) box(g, mats.flat(k % 2 ? "#f4efe4" : "#e8dcc4"), 0.22, 0.02, 0.14, -0.25 + (k % 3) * 0.25, 0.86 + Math.floor(k / 3) * 0.02, -0.1 + (k % 2) * 0.15);
  g.position.set(x, 0, z);
  parent.add(g);
};

export const buildMailroom = (mats: Mats): Piece => {
  const root = new THREE.Group();
  const shell = new THREE.Group();
  const wall = mats.textured("tex_plaster_white", "#b8a88a");
  box(shell, mats.textured("tex_wood_planks", "#7a6048"), W, 0.1, FRONT - BACK, 0, -0.05, (FRONT + BACK) / 2, 1.4);
  box(shell, mats.flat("#5a5048"), W, 0.1, FRONT - BACK, 0, CEIL, (FRONT + BACK) / 2);
  box(shell, wall, W, CEIL, 0.2, 0, CEIL / 2, BACK, 2);
  for (const s of [-1, 1]) box(shell, wall, 0.2, CEIL, FRONT - BACK, (s * W) / 2, CEIL / 2, (FRONT + BACK) / 2, 2);
  // high window on the left wall (sky)
  const sky = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 1.3), new THREE.MeshBasicMaterial({ color: new THREE.Color(0.9, 1.05, 1.35), toneMapped: false }));
  sky.rotation.y = Math.PI / 2;
  sky.position.set(-W / 2 + 0.11, 3.0, -0.6);
  shell.add(sky);
  for (const dz of [-0.65, 0, 0.65]) box(shell, mats.flat("#4a3a2a"), 0.05, 1.3, 0.05, -W / 2 + 0.13, 3.0, -0.6 + dz);
  shadowed(shell, false, true);
  root.add(shell);

  // pigeonhole wall
  const holes = new THREE.Group();
  const wood = mats.textured("tex_wood_planks", "#a8784a");
  const cols = MAIL.cities.length * COLS_PER_CITY;
  const x0 = -(cols * CELL_W) / 2;

  const z = MAIL.wallZ;
  box(holes, mats.flat("#3e2a1a"), cols * CELL_W, rows * CELL_H, 0.04, 0, y0 + (rows * CELL_H) / 2, z - 0.4);
  for (let c = 0; c <= cols; c++) box(holes, wood, 0.025, rows * CELL_H, 0.4, x0 + c * CELL_W, y0 + (rows * CELL_H) / 2, z - 0.2, 1.2);
  for (let r = 0; r <= rows; r++) box(holes, wood, cols * CELL_W, 0.025, 0.4, 0, y0 + r * CELL_H, z - 0.2, 1.2);
  // letters in most cells
  const r = rng(31);
  const paper = [mats.flat("#f4efe4"), mats.flat("#e6dcc6"), mats.flat("#dfe8f0")];
  for (let c = 0; c < cols; c++) for (let rr = 0; rr < rows; rr++) {
    if (r() < 0.3) continue;
    const n = 1 + Math.floor(r() * 4);
    for (let k = 0; k < n; k++) {
      const l = box(holes, paper[Math.floor(r() * 3)], CELL_W * 0.8, 0.02, 0.26, x0 + (c + 0.5) * CELL_W, y0 + rr * CELL_H + 0.025 + k * 0.022, z - 0.2);
      l.rotation.y = (r() - 0.5) * 0.15;
    }
  }
  // city labels over each group of columns
  MAIL.cities.forEach((name, i) => {
    const w = COLS_PER_CITY * CELL_W - 0.04;
    const t = new THREE.Mesh(new THREE.PlaneGeometry(w, 0.2), new THREE.MeshStandardMaterial({ map: label(name, 512, 72, "#2a1c10", "#f1d58a"), roughness: 0.8 }));
    t.position.set(x0 + (i + 0.5) * COLS_PER_CITY * CELL_W, y0 + rows * CELL_H + 0.13, z + 0.01);
    holes.add(t);
  });
  box(holes, wood, cols * CELL_W + 0.1, 0.06, 0.45, 0, y0 + rows * CELL_H + 0.27, z - 0.2);
  shadowed(holes);
  root.add(holes);

  // sorting table with letter stacks and a stamp
  const table = new THREE.Group();
  const tw = mats.textured("tex_wood_planks", "#9a6a40");
  box(table, tw, 4.2, 0.07, 1.0, MAIL.table[0], MAIL.table[1] - 0.035, MAIL.table[2], 1.1);
  for (const dx of [-1.95, 1.95]) for (const dz of [-0.4, 0.4]) box(table, tw, 0.1, MAIL.table[1] - 0.07, 0.1, MAIL.table[0] + dx, (MAIL.table[1] - 0.07) / 2, MAIL.table[2] + dz, 1.1);
  for (let k = 0; k < 7; k++) {
    const h = 0.04 + r() * 0.12;
    box(table, paper[k % 3], 0.24, h, 0.16, MAIL.table[0] - 1.6 + k * 0.5 + r() * 0.1, MAIL.table[1] + h / 2, MAIL.table[2] + (r() - 0.5) * 0.5);
  }
  shadowed(table);
  root.add(table);

  // carts and sacks
  const props = new THREE.Group();
  cart(mats, props, -3.6, 0.4);
  cart(mats, props, 3.7, -0.8);
  sack(mats, props, MAIL.airSack[0], MAIL.airSack[2], 1.1, "AIR MAIL");
  sack(mats, props, MAIL.airSack[0] - 0.55, MAIL.airSack[2] - 0.35, 1.0, "U.S. MAIL");
  sack(mats, props, -4.6, -1.6, 1.0);
  sack(mats, props, -4.1, -1.9, 0.9, "U.S. MAIL");
  shadowed(props);
  root.add(props);

  // hanging lamps (swing on the global frame)
  const lamps: THREE.Group[] = [];
  const shadeMat = mats.flat("#2a3a2a", { roughness: 0.5, side: THREE.DoubleSide });
  const bulb = new THREE.MeshBasicMaterial({ color: new THREE.Color(3, 2.4, 1.4), toneMapped: false });
  for (const [x, zz] of [[-2.4, -0.4], [0, -0.6], [2.4, -0.4], [0, 2.2]] as [number, number][]) {
    const g = new THREE.Group();
    rod(g, mats.flat("#222"), [0, 0, 0], [0, -1.3, 0], 0.01);
    const shade = new THREE.Mesh(new THREE.ConeGeometry(0.3, 0.22, 18, 1, true), shadeMat);
    shade.position.y = -1.38;
    g.add(shade);
    const b = new THREE.Mesh(new THREE.SphereGeometry(0.07, 10, 8), bulb);
    b.position.y = -1.48;
    g.add(b);
    const l = new THREE.PointLight("#ffd69a", 8, 6, 1.5);
    l.position.y = -1.6;
    g.add(l);
    g.position.set(x, CEIL, zz);
    root.add(g);
    lamps.push(g);
  }

  const update = (ctx: WorldCtx) => {
    lamps.forEach((g, i) => {
      g.rotation.z = 0.035 * Math.sin(ctx.frame / 41 + i * 1.7);
      g.rotation.x = 0.02 * Math.sin(ctx.frame / 53 + i);
    });
  };
  return { root, update };
};

