// First-class cabin of a 1960s airliner: the aisle runs along the z axis (default camera looks down it toward
// -Z), pairs of wide cream seats at x = +-CABIN.seatX every CABIN.pitch metres, round windows on both walls with
// the ocean and clouds far below, a patterned carpet, ceiling lights and a drinks cart.
// Background motion: clouds drift past the windows.
import * as THREE from "three";
import { Mats, Piece, WorldCtx, box, canvasTexture, rng, shadowed } from "./materials";
import { CABIN } from "./anchors";

const R = 2.1, FRONT = 4, BACK = -11;

const oceanView = () =>
  canvasTexture(512, 512, (g) => {
    const grd = g.createLinearGradient(0, 0, 0, 512);
    grd.addColorStop(0, "#8ccaf5");
    grd.addColorStop(0.42, "#d8eefc");
    grd.addColorStop(0.46, "#2f86c8");
    grd.addColorStop(1, "#1d5fa0");
    g.fillStyle = grd;
    g.fillRect(0, 0, 512, 512);
    const r = rng(17);
    g.fillStyle = "rgba(255,255,255,0.9)";
    for (let i = 0; i < 26; i++) {
      const x = r() * 512, y = 250 + r() * 240, s = 14 + r() * 30;
      for (let k = 0; k < 4; k++) {
        g.beginPath();
        g.ellipse(x + k * s * 0.7, y + (k % 2) * 4, s, s * 0.45, 0, 0, Math.PI * 2);
        g.fill();
      }
    }
    g.fillStyle = "rgba(255,255,255,0.35)";
    for (let i = 0; i < 60; i++) g.fillRect(r() * 512, 240 + r() * 272, 10 + r() * 20, 2);
  });

const carpet = () =>
  canvasTexture(128, 128, (g) => {
    g.fillStyle = "#b9a58a";
    g.fillRect(0, 0, 128, 128);
    g.strokeStyle = "#6e5a44";
    g.lineWidth = 6;
    for (const [x, y] of [[32, 32], [96, 96]]) {
      g.strokeRect(x - 22, y - 22, 44, 44);
    }
    g.fillStyle = "#8a6f52";
    for (const [x, y] of [[96, 32], [32, 96]]) g.fillRect(x - 8, y - 8, 16, 16);
  });

const seat = (mats: Mats, parent: THREE.Object3D, x: number, z: number) => {
  const g = new THREE.Group();
  const leather = mats.flat("#efe4cc", { roughness: 0.6 });
  const trim = mats.flat("#c9b896", { roughness: 0.6 });
  box(g, leather, 0.62, 0.16, 0.62, 0, CABIN.seatY - 0.06, 0);
  box(g, trim, 0.62, CABIN.seatY - 0.14, 0.55, 0, (CABIN.seatY - 0.14) / 2, 0);
  const back = box(g, leather, 0.62, 0.95, 0.18, 0, CABIN.seatY + 0.42, -0.34);
  back.rotation.x = -0.12;
  box(g, leather, 0.5, 0.2, 0.16, 0, CABIN.seatY + 0.98, -0.42);
  for (const s of [-1, 1]) box(g, trim, 0.1, 0.22, 0.6, s * 0.36, CABIN.seatY + 0.1, 0);
  const pillow = box(g, mats.flat("#4a6fa0"), 0.3, 0.2, 0.08, 0.05, CABIN.seatY + 0.68, -0.22);
  pillow.rotation.z = 0.2;
  g.position.set(x, 0, z);
  parent.add(g);
};

export const buildPlaneCabin = (mats: Mats): Piece => {
  const root = new THREE.Group();
  const shell = new THREE.Group();
  const len = FRONT - BACK;
  // fuselage: an open cylinder seen from inside, floor flat at y = 0
  const tube = new THREE.Mesh(new THREE.CylinderGeometry(R, R, len, 40, 1, true), mats.flat("#f2ead8", { roughness: 0.8, side: THREE.BackSide }));
  tube.rotation.x = Math.PI / 2;
  tube.position.set(0, 1.25, (FRONT + BACK) / 2);
  shell.add(tube);
  const ct = carpet();
  ct.wrapS = ct.wrapT = THREE.RepeatWrapping;
  ct.repeat.set(0.8 / 0.6, len / 0.6);
  box(shell, new THREE.MeshStandardMaterial({ map: ct, roughness: 0.95 }), 0.8, 0.02, len, 0, 0.01, (FRONT + BACK) / 2);
  box(shell, mats.flat("#8a7258"), 3.6, 0.02, len, 0, 0, (FRONT + BACK) / 2);
  // wood bulkhead at the far end with a door
  box(shell, mats.textured("tex_wood_planks", "#8a5434"), 4.2, 2.8, 0.1, 0, 1.4, BACK + 0.1, 1.0);
  box(shell, mats.flat("#5a3624"), 0.8, 1.95, 0.04, 0, 0.98, BACK + 0.17);
  // overhead lockers
  for (const s of [-1, 1]) box(shell, mats.flat("#e6dcc4", { roughness: 0.6 }), 0.55, 0.38, len, s * 1.35, 2.45, (FRONT + BACK) / 2);
  shadowed(shell, false, true);
  root.add(shell);

  // round windows with the moving ocean view
  const view = oceanView();
  view.wrapS = THREE.RepeatWrapping;
  const viewMat = new THREE.MeshBasicMaterial({ map: view, toneMapped: false, color: new THREE.Color(1.15, 1.15, 1.15) });
  const rim = mats.flat("#d8ccb2", { roughness: 0.5 });
  for (let z = FRONT - 1.0; z > BACK + 0.5; z -= CABIN.pitch / 2) for (const s of [-1, 1]) {
    const w = new THREE.Mesh(new THREE.CircleGeometry(0.2, 24), viewMat);
    w.scale.y = 1.3;
    w.position.set(s * (R - 0.16), 1.45, z);
    w.rotation.y = -s * Math.PI / 2;
    root.add(w);
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.21, 0.035, 8, 24), rim);
    ring.scale.y = 1.3;
    ring.position.copy(w.position).add(new THREE.Vector3(-s * 0.01, 0, 0));
    ring.rotation.y = -s * Math.PI / 2;
    root.add(ring);
  }

  // seats
  const seats = new THREE.Group();
  for (const z of CABIN.rows) for (const s of [-1, 1]) for (const dx of [-0.34, 0.34]) seat(mats, seats, s * CABIN.seatX + dx, z);
  shadowed(seats);
  root.add(seats);

  // drinks cart
  const cartG = new THREE.Group();
  const chrome = mats.flat("#c8ccd0", { roughness: 0.3, metalness: 0.4 });
  box(cartG, chrome, 0.45, 0.04, 0.7, 0, 0.95, 0);
  box(cartG, chrome, 0.45, 0.04, 0.7, 0, 0.45, 0);
  for (const [a, b] of [[-0.2, -0.32], [0.2, -0.32], [-0.2, 0.32], [0.2, 0.32]]) box(cartG, chrome, 0.03, 0.95, 0.03, a, 0.475, b);
  const bottle = (x: number, z: number, c: string) => {
    const m = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.04, 0.26, 10), mats.flat(c, { roughness: 0.25 }));
    m.position.set(x, 1.1, z);
    cartG.add(m);
  };
  bottle(-0.1, -0.2, "#2e6a3a");
  bottle(0.08, -0.1, "#7a3a1a");
  bottle(-0.05, 0.15, "#2e6a3a");
  cartG.position.set(0, 0, BACK + 0.9);
  shadowed(cartG);
  root.add(cartG);

  // ceiling lights
  const glow = new THREE.MeshBasicMaterial({ color: new THREE.Color(2.2, 2.0, 1.6), toneMapped: false });
  for (let z = FRONT - 1; z > BACK; z -= 1.8) {
    const l = new THREE.Mesh(new THREE.CircleGeometry(0.16, 20), glow);
    l.rotation.x = Math.PI / 2;
    l.position.set(0, 3.2, z);
    root.add(l);
  }
  for (const z of [1.5, -3, -7.5]) {
    const p = new THREE.PointLight("#fff2dc", 10, 7, 1.4);
    p.position.set(0, 2.9, z);
    root.add(p);
  }
  // daylight through the windows
  for (const s of [-1, 1]) {
    const p = new THREE.PointLight("#cfe6ff", 5, 5, 1.5);
    p.position.set(s * 1.6, 1.5, -1);
    root.add(p);
  }

  const update = (ctx: WorldCtx) => {
    view.offset.x = (ctx.frame * 0.0012) % 1;
  };
  return { root, update };
};
