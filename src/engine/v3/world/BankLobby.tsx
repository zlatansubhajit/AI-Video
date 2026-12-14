// Bank lobby (1960s New York): marble floor, the teller counter runs away from the camera along x = BANK.counterX
// with brass cages and arched windows on it (customers stand at x < counterX, tellers behind at x > counterX),
// velvet-rope queue, tall windows on the left wall, wall clock and chandeliers. Default camera looks toward -Z.
// Background motion: chandelier glow breathes, the clock's second hand ticks, the ceiling fan turns.
import * as THREE from "three";
import { Mats, Piece, WorldCtx, box, canvasTexture, rod, shadowed } from "./materials";
import { BANK } from "./anchors";

const CEIL = 5.2, BACK = -10, FRONT = 6, LEFT = -4.2, RIGHT = 3.4;

const marble = () =>
  canvasTexture(256, 256, (g) => {
    for (let i = 0; i < 2; i++) for (let j = 0; j < 2; j++) {
      g.fillStyle = (i + j) % 2 ? "#cfc6bb" : "#ece6dc";
      g.fillRect(i * 128, j * 128, 128, 128);
    }
    g.strokeStyle = "rgba(120,110,100,0.25)";
    g.lineWidth = 2;
    for (let k = 0; k < 6; k++) {
      g.beginPath();
      g.moveTo(k * 47, 0);
      g.bezierCurveTo(k * 47 + 40, 80, k * 47 - 30, 170, k * 47 + 20, 256);
      g.stroke();
    }
  });

const clockFace = () =>
  canvasTexture(128, 128, (g) => {
    g.fillStyle = "#f6f0e0";
    g.beginPath();
    g.arc(64, 64, 60, 0, Math.PI * 2);
    g.fill();
    g.fillStyle = "#222";
    for (let h = 0; h < 12; h++) {
      const a = (h / 12) * Math.PI * 2;
      g.fillRect(64 + Math.sin(a) * 50 - 3, 64 - Math.cos(a) * 50 - 3, 6, 6);
    }
  });

const greenLamp = (mats: Mats, parent: THREE.Object3D, x: number, y: number, z: number, bulb: THREE.Material) => {
  const brass = mats.flat("#b88a3a", { roughness: 0.4 });
  rod(parent, brass, [x, y, z], [x, y + 0.32, z], 0.015);
  const shade = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.12, 0.1, 14, 1, true, 0, Math.PI), mats.flat("#1f8a4a", { roughness: 0.35, side: THREE.DoubleSide }));
  shade.rotation.z = Math.PI / 2;
  shade.position.set(x, y + 0.34, z);
  parent.add(shade);
  const b = new THREE.Mesh(new THREE.SphereGeometry(0.035, 8, 6), bulb);
  b.position.set(x, y + 0.31, z);
  parent.add(b);
};

/** `second`: the other bank across the street (green walls, revolving door at the front left) */
export const buildBankLobby = (mats: Mats, second = false): Piece => {
  const root = new THREE.Group();
  const shell = new THREE.Group();
  const floorTex = marble();
  floorTex.wrapS = floorTex.wrapT = THREE.RepeatWrapping;
  floorTex.repeat.set((RIGHT - LEFT) / 1.6, (FRONT - BACK) / 1.6);
  box(shell, new THREE.MeshStandardMaterial({ map: floorTex, roughness: 0.35 }), RIGHT - LEFT, 0.1, FRONT - BACK, (LEFT + RIGHT) / 2, -0.05, (FRONT + BACK) / 2);
  const wall = mats.textured("tex_plaster_white", second ? "#9cc49a" : "#e8d6b8");
  const panel = mats.textured("tex_wood_planks", "#7a4a2c");
  box(shell, mats.flat("#d8c6a4"), RIGHT - LEFT, 0.1, FRONT - BACK, (LEFT + RIGHT) / 2, CEIL, (FRONT + BACK) / 2);
  box(shell, wall, RIGHT - LEFT, CEIL, 0.2, (LEFT + RIGHT) / 2, CEIL / 2, BACK, 2);
  box(shell, wall, 0.2, CEIL, FRONT - BACK, RIGHT, CEIL / 2, (FRONT + BACK) / 2, 2);
  box(shell, wall, 0.2, CEIL, FRONT - BACK, LEFT, CEIL / 2, (FRONT + BACK) / 2, 2);
  // wood wainscot and cornice
  box(shell, panel, RIGHT - LEFT, 1.0, 0.06, (LEFT + RIGHT) / 2, 0.5, BACK + 0.12, 1.2);
  box(shell, panel, 0.06, 1.0, FRONT - BACK, LEFT + 0.12, 0.5, (FRONT + BACK) / 2, 1.2);
  box(shell, mats.flat("#c9b28a"), RIGHT - LEFT, 0.25, 0.3, (LEFT + RIGHT) / 2, CEIL - 0.3, BACK + 0.2);
  // back door
  box(shell, panel, 1.3, 2.4, 0.08, -1.2, 1.2, BACK + 0.12, 1.2);
  // tall windows on the left wall: evening city glow
  const glass = new THREE.MeshBasicMaterial({ color: new THREE.Color(0.75, 0.82, 1.0), toneMapped: false });
  for (let z = -8.5; z <= 4; z += 2.6) {
    const w = new THREE.Mesh(new THREE.PlaneGeometry(1.5, 3.6), glass);
    w.position.set(LEFT + 0.12, 2.6, z);
    w.rotation.y = Math.PI / 2;
    shell.add(w);
    for (const dy of [-0.6, 0.6]) box(shell, mats.flat("#5a3a24"), 0.05, 0.06, 1.5, LEFT + 0.14, 2.6 + dy, z);
    box(shell, mats.flat("#5a3a24"), 0.05, 3.6, 0.06, LEFT + 0.14, 2.6, z);
  }
  shadowed(shell, false, true);
  root.add(shell);

  // teller counter along z with brass cages and arched windows
  const cx = BANK.counterX;
  const counter = new THREE.Group();
  box(counter, panel, 0.7, BANK.counterY - 0.06, FRONT - 1 - BACK, cx + 0.2, (BANK.counterY - 0.06) / 2, (FRONT - 1 + BACK) / 2, 1.2);
  box(counter, mats.flat("#e9e2d4", { roughness: 0.3 }), 0.8, 0.06, FRONT - 1 - BACK, cx + 0.2, BANK.counterY - 0.03, (FRONT - 1 + BACK) / 2);
  const brass = mats.flat("#c49a44", { roughness: 0.35, metalness: 0.2 });
  const top = BANK.counterY + 1.15;
  for (let z = BACK + 0.4; z < FRONT - 1.2; z += 0.12) {
    const gap = BANK.windows.some((wz) => Math.abs(z - wz) < 0.32);
    rod(counter, brass, [cx + 0.05, gap ? BANK.counterY + 0.62 : BANK.counterY, z], [cx + 0.05, top, z], 0.012);
  }
  box(counter, brass, 0.06, 0.08, FRONT - 1 - BACK, cx + 0.05, top, (FRONT - 1 + BACK) / 2);
  box(counter, brass, 0.06, 0.05, FRONT - 1 - BACK, cx + 0.05, BANK.counterY + 0.62, (FRONT - 1 + BACK) / 2);
  const bulb = new THREE.MeshBasicMaterial({ color: new THREE.Color(2.4, 2.0, 1.2), toneMapped: false });
  for (const wz of BANK.windows) {
    // arch over each window
    const arch = new THREE.Mesh(new THREE.TorusGeometry(0.3, 0.025, 6, 16, Math.PI), brass);
    arch.rotation.y = Math.PI / 2;
    arch.position.set(cx + 0.05, BANK.counterY + 0.62, wz);
    counter.add(arch);
    greenLamp(mats, counter, cx + 0.35, BANK.counterY, wz - 0.55, bulb);
  }
  shadowed(counter);
  root.add(counter);

  // velvet-rope queue
  const queue = new THREE.Group();
  const posts: [number, number][] = [[-1.3, 1.6], [-1.3, 0.2], [-1.3, -1.2], [-1.3, -2.6], [-2.3, 1.6], [-2.3, 0.2], [-2.3, -1.2]];
  for (const [x, z] of posts) {
    rod(queue, brass, [x, 0, z], [x, 0.95, z], 0.03, 10);
    const ball = new THREE.Mesh(new THREE.SphereGeometry(0.05, 10, 8), brass);
    ball.position.set(x, 0.98, z);
    queue.add(ball);
  }
  const velvet = mats.flat("#a01c22", { roughness: 0.7 });
  for (let i = 0; i + 1 < 4; i++) rod(queue, velvet, [-1.3, 0.85, posts[i][1]], [-1.3, 0.85, posts[i + 1][1]], 0.022);
  for (let i = 4; i + 1 < 7; i++) rod(queue, velvet, [-2.3, 0.85, posts[i][1]], [-2.3, 0.85, posts[i + 1][1]], 0.022);
  shadowed(queue);
  root.add(queue);

  // wall clock on the back wall and the second hand
  const clock = new THREE.Group();
  const face = new THREE.Mesh(new THREE.CircleGeometry(0.42, 32), new THREE.MeshStandardMaterial({ map: clockFace(), roughness: 0.6 }));
  clock.add(face);
  const rim = new THREE.Mesh(new THREE.TorusGeometry(0.43, 0.04, 8, 32), brass);
  clock.add(rim);
  const hand = (len: number, w: number) => {
    const h = new THREE.Mesh(new THREE.PlaneGeometry(w, len), mats.flat("#1a1a1a"));
    h.geometry.translate(0, len / 2, 0);
    h.position.z = 0.01;
    clock.add(h);
    return h;
  };
  hand(0.22, 0.04).rotation.z = -1.1;
  hand(0.32, 0.03).rotation.z = 0.4;
  const secondHand = hand(0.34, 0.012);
  clock.position.set(1.2, 3.6, BACK + 0.13);
  root.add(clock);

  // chandeliers and a ceiling fan
  const glowMats: THREE.MeshBasicMaterial[] = [];
  for (const z of [-6.5, -1.5, 3]) {
    const ch = new THREE.Group();
    rod(ch, brass, [0, CEIL, 0], [0, CEIL - 1.0, 0], 0.02);
    const m = new THREE.MeshBasicMaterial({ color: new THREE.Color(2.6, 2.1, 1.3), toneMapped: false });
    glowMats.push(m);
    for (let k = 0; k < 6; k++) {
      const a = (k / 6) * Math.PI * 2;
      const g = new THREE.Mesh(new THREE.SphereGeometry(0.09, 10, 8), m);
      g.position.set(Math.cos(a) * 0.38, CEIL - 1.05, Math.sin(a) * 0.38);
      ch.add(g);
    }
    const l = new THREE.PointLight("#ffd29a", 10, 9, 1.4); // calibrated on V3WorldTest 6
    l.position.set(0, CEIL - 1.3, 0);
    ch.add(l);
    ch.position.set(-0.6, 0, z);
    root.add(ch);
  }
  const fan = new THREE.Group();
  for (let k = 0; k < 4; k++) {
    const blade = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.02, 0.16), mats.flat("#5a3a24"));
    blade.geometry.translate(0.6, 0, 0);
    blade.rotation.y = (k / 4) * Math.PI * 2;
    fan.add(blade);
  }
  fan.position.set(-1.8, CEIL - 0.5, 0.8);
  rod(root, brass, [-1.8, CEIL, 0.8], [-1.8, CEIL - 0.5, 0.8], 0.02);
  root.add(fan);

  // revolving door (second bank): four glass wings in a brass drum, turning on the global frame
  const door = new THREE.Group();
  if (second) {
    const drum = new THREE.Mesh(new THREE.CylinderGeometry(1.05, 1.05, 2.5, 32, 1, true, Math.PI * 0.15, Math.PI * 0.7), mats.flat("#c49a44", { roughness: 0.35, side: THREE.DoubleSide }));
    drum.position.y = 1.25;
    door.add(drum);
    const drum2 = drum.clone();
    drum2.rotation.y = Math.PI;
    door.add(drum2);
    box(door, brass, 2.2, 0.15, 2.2, 0, 2.55, 0);
    const glassMat = new THREE.MeshStandardMaterial({ color: "#cfe6f0", transparent: true, opacity: 0.35, roughness: 0.1 });
    for (let k = 0; k < 4; k++) {
      const wing = new THREE.Group();
      box(wing, glassMat, 1.0, 2.3, 0.03, 0.5, 1.2, 0);
      box(wing, brass, 0.04, 2.3, 0.05, 1.0, 1.2, 0);
      wing.rotation.y = (k * Math.PI) / 2;
      door.add(wing);
    }
    door.position.set(...BANK.door);
    door.rotation.y = Math.PI / 2;
    root.add(door);
  }

  const update = (ctx: WorldCtx) => {
    if (second) door.children.slice(3).forEach((w, k) => (w.rotation.y = (k * Math.PI) / 2 + ctx.frame * 0.025));
    secondHand.rotation.z = -Math.floor(ctx.frame / 30) * ((Math.PI * 2) / 60);
    fan.rotation.y = ctx.frame * 0.05;
    glowMats.forEach((m, i) => m.color.setRGB(2.6, 2.1, 1.3).multiplyScalar(1 + 0.04 * Math.sin(ctx.frame / 23 + i)));
  };
  return { root, update };
};
