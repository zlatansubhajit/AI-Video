// FBI office at night: a cramped room, a wooden desk (front edge at z = FBI.deskZ + 0.4) under a green banker's
// lamp, paper stacks and an in-tray, filing cabinets, a cork board of mugshots and red string on the back wall
// (left of centre) and a window with venetian blinds over the lit city (right). Default camera looks toward -Z.
// Background motion: the lamp glow hums.
import * as THREE from "three";
import { Mats, Piece, WorldCtx, box, canvasTexture, rng, rod, shadowed } from "./materials";
import { FBI } from "./anchors";
import { lightShaft } from "./Vfx";

const W = 6, BACK = -2.6, FRONT = 4, CEIL = 3.0;

const city = () =>
  canvasTexture(512, 256, (g) => {
    const grd = g.createLinearGradient(0, 0, 0, 256);
    grd.addColorStop(0, "#0c1638");
    grd.addColorStop(1, "#3a2a5a");
    g.fillStyle = grd;
    g.fillRect(0, 0, 512, 256);
    const r = rng(5);
    for (let x = 0; x < 512; x += 30 + r() * 30) {
      const w = 26 + r() * 40, h = 70 + r() * 150;
      g.fillStyle = r() > 0.5 ? "#141a34" : "#1c2244";
      g.fillRect(x, 256 - h, w, h);
      for (let wy = 256 - h + 8; wy < 250; wy += 12) for (let wx = x + 4; wx < x + w - 6; wx += 9) {
        if (r() < 0.45) {
          g.fillStyle = r() < 0.15 ? "#ff7ad0" : "#ffd88a";
          g.fillRect(wx, wy, 4, 6);
        }
      }
    }
  });

const corkBoard = () =>
  canvasTexture(512, 384, (g) => {
    g.fillStyle = "#b8865a";
    g.fillRect(0, 0, 512, 384);
    const r = rng(11);
    for (let i = 0; i < 900; i++) {
      g.fillStyle = r() > 0.5 ? "rgba(90,50,20,0.25)" : "rgba(240,200,150,0.25)";
      g.fillRect(r() * 512, r() * 384, 3, 3);
    }
    const pins: [number, number][] = [];
    for (let i = 0; i < 9; i++) {
      const x = 30 + (i % 3) * 160 + r() * 40, y = 30 + Math.floor(i / 3) * 115 + r() * 20;
      g.fillStyle = "#f1ece0";
      g.fillRect(x, y, 70, 84);
      g.fillStyle = "#9aa0a8";
      g.fillRect(x + 8, y + 8, 54, 56);
      g.fillStyle = "#e6e0d2";
      g.beginPath();
      g.arc(x + 35, y + 30, 13, 0, Math.PI * 2);
      g.fill();
      g.fillRect(x + 18, y + 46, 34, 18);
      pins.push([x + 35, y + 4]);
    }
    // the fuzzy kid sketch with a big question mark (right column, middle row)
    g.fillStyle = "#fff8e8";
    g.fillRect(352, 150, 90, 100);
    g.strokeStyle = "#333";
    g.lineWidth = 3;
    g.beginPath();
    g.arc(397, 185, 22, 0, Math.PI * 2);
    g.stroke();
    g.beginPath();
    g.arc(397, 190, 10, 0.2, Math.PI - 0.2);
    g.stroke();
    g.strokeStyle = "#d11a1a";
    g.lineWidth = 3;
    for (let i = 0; i < 12; i++) {
      const a = pins[Math.floor(r() * pins.length)], b = pins[Math.floor(r() * pins.length)];
      g.beginPath();
      g.moveTo(a[0], a[1]);
      g.lineTo(b[0], b[1]);
      g.stroke();
    }
    for (const [x, y] of pins) {
      g.fillStyle = "#e02020";
      g.beginPath();
      g.arc(x, y, 6, 0, Math.PI * 2);
      g.fill();
    }
  });

const paperStack = (parent: THREE.Object3D, mats: Mats, x: number, y: number, z: number, h: number, seed: number) => {
  const r = rng(seed);
  for (let k = 0; k < Math.round(h / 0.02); k++) {
    const s = box(parent, mats.flat(k % 3 ? "#efe8d6" : "#d8c08a"), 0.3, 0.02, 0.22, x + (r() - 0.5) * 0.03, y + 0.01 + k * 0.02, z + (r() - 0.5) * 0.03);
    s.rotation.y = (r() - 0.5) * 0.2;
  }
};

export const buildFbiOffice = (mats: Mats): Piece => {
  const root = new THREE.Group();
  const shell = new THREE.Group();
  const wall = mats.textured("tex_plaster_white", "#8a8f7a");
  box(shell, mats.textured("tex_wood_planks", "#6a4a32"), W, 0.1, FRONT - BACK, 0, -0.05, (FRONT + BACK) / 2, 1.2);
  box(shell, mats.flat("#4a4c44"), W, 0.1, FRONT - BACK, 0, CEIL, (FRONT + BACK) / 2);
  box(shell, wall, W, CEIL, 0.2, 0, CEIL / 2, BACK, 2);
  for (const s of [-1, 1]) box(shell, wall, 0.2, CEIL, FRONT - BACK, (s * W) / 2, CEIL / 2, (FRONT + BACK) / 2, 2);
  // window with blinds over the city
  const wx = FBI.windowX, wy = 1.75, ww = 1.7, wh = 1.3;
  const tex = city();
  const view = new THREE.Mesh(new THREE.PlaneGeometry(ww, wh), new THREE.MeshBasicMaterial({ map: tex, toneMapped: false }));
  view.position.set(wx, wy, BACK + 0.11);
  shell.add(view);
  const frame = mats.flat("#3a2a1e");
  box(shell, frame, ww + 0.12, 0.06, 0.08, wx, wy + wh / 2, BACK + 0.14);
  box(shell, frame, ww + 0.12, 0.08, 0.16, wx, wy - wh / 2, BACK + 0.16);
  for (const s of [-1, 1]) box(shell, frame, 0.06, wh, 0.08, wx + (s * ww) / 2, wy, BACK + 0.14);
  const slat = mats.flat("#c9c2a8", { roughness: 0.6 });
  for (let y = wy - wh / 2 + 0.1; y < wy + wh / 2; y += 0.085) {
    const b = box(shell, slat, ww, 0.012, 0.045, wx, y, BACK + 0.2);
    b.rotation.x = 0.7;
  }
  // cork board
  const cork = new THREE.Mesh(new THREE.PlaneGeometry(1.6, 1.2), new THREE.MeshStandardMaterial({ map: corkBoard(), roughness: 0.95 }));
  cork.position.set(FBI.board[0], FBI.board[1], BACK + 0.12);
  shell.add(cork);
  box(shell, frame, 1.7, 1.3, 0.03, FBI.board[0], FBI.board[1], BACK + 0.105);
  shadowed(shell, false, true);
  root.add(shell);

  // desk with paper stacks, in-tray, phone and the green lamp
  const desk = new THREE.Group();
  const wood = mats.textured("tex_wood_planks", "#8a5434");
  const dz = FBI.deskZ, dy = FBI.deskY;
  box(desk, wood, 1.8, 0.06, 0.8, 0, dy - 0.03, dz, 1.1);
  box(desk, wood, 0.5, dy - 0.06, 0.74, -0.62, (dy - 0.06) / 2, dz, 1.1);
  box(desk, wood, 0.5, dy - 0.06, 0.74, 0.62, (dy - 0.06) / 2, dz, 1.1);
  box(desk, wood, 0.76, 0.5, 0.04, 0, dy - 0.3, dz + 0.35, 1.1);
  paperStack(desk, mats, -0.62, dy, dz - 0.05, 0.3, 3);
  paperStack(desk, mats, -0.3, dy, dz + 0.12, 0.12, 7);
  box(desk, mats.flat("#6a6a6a", { roughness: 0.5 }), 0.36, 0.08, 0.26, 0.45, dy + 0.04, dz - 0.15);
  paperStack(desk, mats, 0.45, dy + 0.02, dz - 0.15, 0.1, 9);
  const phone = box(desk, mats.flat("#141414", { roughness: 0.4 }), 0.22, 0.08, 0.18, 0.72, dy + 0.04, dz + 0.15);
  const brass = mats.flat("#b88a3a", { roughness: 0.4 });
  rod(desk, brass, [-0.15, dy, dz - 0.2], [-0.15, dy + 0.38, dz - 0.2], 0.015);
  const shade = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.14, 0.12, 14, 1, true, 0, Math.PI), mats.flat("#1f8a4a", { roughness: 0.35, side: THREE.DoubleSide }));
  shade.rotation.z = Math.PI / 2;
  shade.position.set(-0.15, dy + 0.4, dz - 0.2);
  desk.add(shade);
  const bulbMat = new THREE.MeshBasicMaterial({ color: new THREE.Color(3, 2.6, 1.6), toneMapped: false });
  const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.04, 8, 6), bulbMat);
  bulb.position.set(-0.15, dy + 0.37, dz - 0.2);
  desk.add(bulb);
  const lamp = new THREE.PointLight("#ffe0a0", 9, 4, 1.5);
  lamp.position.set(-0.15, dy + 0.3, dz - 0.05);
  desk.add(lamp);
  shadowed(desk);
  root.add(desk);

  // filing cabinets and a chair
  const steel = mats.flat("#6c7064", { roughness: 0.55 });
  for (const x of [-2.55, 2.55]) {
    box(root, steel, 0.5, 1.35, 0.6, x, 0.675, BACK + 0.45);
    for (let k = 0; k < 4; k++) box(root, mats.flat("#c8c0a0"), 0.12, 0.03, 0.02, x, 0.3 + k * 0.32, BACK + 0.76);
  }
  paperStack(root, mats, -2.55, 1.35, BACK + 0.45, 0.24, 13);
  box(root, mats.flat("#3a2418"), 0.5, 0.06, 0.5, 0.15, 0.48, dz - 0.75);
  box(root, mats.flat("#3a2418"), 0.5, 0.6, 0.06, 0.15, 0.8, dz - 1.0);

  // a cool moonlit fill from the window
  const moon = new THREE.PointLight("#8aa0ff", 4, 5, 1.6);
  moon.position.set(wx, wy, BACK + 0.6);
  root.add(moon);
  // and its beam through the blinds, slanting down into the room (WORLD.md "Light shafts")
  const beam = lightShaft(new THREE.Vector3(wx, wy, BACK + 0.25), new THREE.Vector3(wx - 0.35, 0, BACK + 1.3), ww * 0.62, ww * 0.8, "#8aa0ff", 0.35, 4);
  beam.rotateY(Math.PI / 4);
  root.add(beam);

  const update = (ctx: WorldCtx) => {
    phone.visible = !ctx.state.period; // 1920s: the modern desk phone goes
    bulbMat.color.setRGB(3, 2.6, 1.6).multiplyScalar(1 + 0.03 * Math.sin(ctx.frame * 0.9));
    lamp.intensity = 9 * (1 + 0.03 * Math.sin(ctx.frame * 0.9));
  };
  return { root, update };
};
