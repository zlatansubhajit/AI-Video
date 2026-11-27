// Mission control: a dim blue room 16 m wide, a huge wall screen at the front (z = -8) showing the shelter feed,
// two curved rows of grey consoles on arcs around (0, -8.8) with small glowing screens, chairs and warm desk
// lamps, pipes under the ceiling. Background motion: console screens flicker softly, the feed scan line rolls.
import * as THREE from "three";
import { Mats, Piece, WorldCtx, box, canvasTexture, rng, rod, shadowed } from "./materials";
import { MC } from "./anchors";

const W = 16, BACK = 4, CEIL = 4.4;

const room = (mats: Mats) => {
  const root = new THREE.Group();
  const wall = mats.flat("#2c3a5c", { roughness: 0.9 });
  const floor = mats.flat("#3a4258", { roughness: 0.85 });
  box(root, floor, W, 0.1, BACK - MC.screenZ + 1, 0, -0.05, (BACK + MC.screenZ) / 2);
  box(root, mats.flat("#1e2740"), W, 0.1, BACK - MC.screenZ + 1, 0, CEIL, (BACK + MC.screenZ) / 2);
  box(root, wall, W, CEIL, 0.2, 0, CEIL / 2, MC.screenZ - 0.4);
  box(root, wall, W, CEIL, 0.2, 0, CEIL / 2, BACK);
  for (const s of [-1, 1]) box(root, wall, 0.2, CEIL, BACK - MC.screenZ + 1, s * W / 2, CEIL / 2, (BACK + MC.screenZ) / 2);
  // wall panels
  const panel = mats.flat("#34446a");
  for (let x = -7; x <= 7; x += 2.2) if (Math.abs(x) > 4.2) box(root, panel, 1.9, 2.6, 0.05, x, 1.6, MC.screenZ - 0.28);
  // ceiling pipes
  const pipe = mats.flat("#4a5574", { roughness: 0.6 });
  for (const [x, y] of [[-3, 4.05], [-2.6, 3.9], [2.4, 4.0], [4.5, 3.85]]) rod(root, pipe, [x, y, BACK], [x, y, MC.screenZ], 0.09, 10);
  // exit sign glow
  box(root, new THREE.MeshBasicMaterial({ color: new THREE.Color(0.3, 1.6, 0.6), toneMapped: false }) as unknown as THREE.Material, 0.6, 0.2, 0.04, -6.4, 2.9, MC.screenZ - 0.3);
  return shadowed(root, false, true);
};

const wallScreen = (mats: Mats) => {
  const root = new THREE.Group();
  box(root, mats.flat("#1a2034", { roughness: 0.5 }), 7.4, 3.5, 0.2, 0, 2.35, MC.screenZ - 0.25);
  const feed = mats.bank.get("tex_screen_feed") ?? null;
  const mat = new THREE.MeshBasicMaterial({ map: feed, color: feed ? new THREE.Color(1.25, 1.3, 1.45) : "#3a7ac0", toneMapped: false });
  const face = new THREE.Mesh(new THREE.PlaneGeometry(7.0, 3.15), mat);
  face.position.set(0, 2.35, MC.screenZ - 0.14);
  root.add(face);
  // rolling scan line
  const scan = new THREE.Mesh(new THREE.PlaneGeometry(7.0, 0.08), new THREE.MeshBasicMaterial({ color: "#bfe4ff", transparent: true, opacity: 0.18, toneMapped: false, depthWrite: false }));
  scan.position.z = MC.screenZ - 0.12;
  root.add(scan);
  // soft blue spill on the room
  const spill = new THREE.PointLight("#6aa8ff", 40, 16, 1.3);
  spill.position.set(0, 2.4, MC.screenZ + 1.2);
  root.add(spill);
  const update = (ctx: WorldCtx) => {
    const u = ((ctx.frame / 90) % 1 + 1) % 1;
    scan.position.y = 2.35 + 1.5 - u * 3.0;
  };
  return { root, update };
};

const consoleScreen = (seed: number) =>
  canvasTexture(128, 96, (g) => {
    const r = rng(seed);
    g.fillStyle = "#123a66";
    g.fillRect(0, 0, 128, 96);
    g.fillStyle = "#7cd0ff";
    for (let i = 0; i < 7; i++) g.fillRect(10, 10 + i * 11, 30 + r() * 80, 5);
  });

const consoles = (mats: Mats) => {
  const root = new THREE.Group();
  const body = mats.flat("#a9b0bc", { roughness: 0.7 });
  const top = mats.flat("#c9ced6", { roughness: 0.6 });
  const chairMat = mats.flat("#3a3f4c");
  const lampBody = mats.flat("#c86a2a", { roughness: 0.5 });
  const bulb = new THREE.MeshBasicMaterial({ color: new THREE.Color(3, 2.1, 1.0), toneMapped: false });
  const screens: THREE.MeshBasicMaterial[] = [];
  const lights: THREE.PointLight[] = [];
  const r = rng(19);
  MC.rows.forEach((radius, row) => {
    const span = row === 0 ? 0.62 : 0.5;
    const n = row === 0 ? 4 : 5;
    for (let i = 0; i < n; i++) {
      const a = -span + (2 * span * i) / (n - 1);
      const x = Math.sin(a) * radius, z = MC.center + Math.cos(a) * radius;
      const g = new THREE.Group();
      box(g, body, 1.9, 0.95, 0.75, 0, 0.475, 0);
      box(g, top, 2.0, 0.06, 0.95, 0, 0.98, 0.08);
      box(g, body, 1.9, 0.35, 0.18, 0, 1.18, -0.3);
      // small monitor (faces the screen side)
      const mon = new THREE.Group();
      box(mon, mats.flat("#2b2e34"), 0.55, 0.4, 0.06, 0, 0, 0);
      const sm = new THREE.MeshBasicMaterial({ map: consoleScreen(row * 10 + i), toneMapped: false });
      const face = new THREE.Mesh(new THREE.PlaneGeometry(0.5, 0.34), sm);
      face.position.z = 0.035;
      mon.add(face);
      mon.position.set(-0.45, 1.3, -0.15);
      g.add(mon);
      screens.push(sm);
      // desk lamp on every other console
      if ((i + row) % 2 === 0) {
        rod(g, lampBody, [0.7, 1.0, 0.1], [0.62, 1.32, -0.05], 0.015);
        const shade = new THREE.Mesh(new THREE.ConeGeometry(0.1, 0.14, 12, 1, true), lampBody);
        shade.position.set(0.62, 1.32, -0.05);
        shade.rotation.x = 0.4;
        g.add(shade);
        const b = new THREE.Mesh(new THREE.SphereGeometry(0.045, 10, 8), bulb);
        b.position.set(0.62, 1.27, -0.04);
        g.add(b);
        if (lights.length < 4) {
          const l = new THREE.PointLight("#ffb05a", 4, 3.2, 1.6);
          l.position.set(0.62, 1.2, 0.0);
          g.add(l);
          lights.push(l);
        }
      }
      // chair behind (camera side)
      box(g, chairMat, 0.5, 0.08, 0.5, (r() - 0.5) * 0.6, 0.5, 0.75);
      box(g, chairMat, 0.48, 0.55, 0.08, (r() - 0.5) * 0.2, 0.82, 1.02);
      g.position.set(x, 0, z);
      g.rotation.y = a;
      root.add(g);
    }
  });
  shadowed(root);
  const update = (ctx: WorldCtx) => {
    const t = ctx.frame / 30;
    screens.forEach((m, i) => m.color.setScalar(1.0 + 0.12 * Math.sin(t * (2.1 + i * 0.37) + i)));
  };
  return { root, update };
};

export const buildMissionControl = (mats: Mats): Piece => {
  const parts: Piece[] = [{ root: room(mats) }, wallScreen(mats), consoles(mats)];
  const root = new THREE.Group();
  for (const p of parts) root.add(p.root);
  return { root, update: (ctx) => parts.forEach((p) => p.update?.(ctx)) };
};
