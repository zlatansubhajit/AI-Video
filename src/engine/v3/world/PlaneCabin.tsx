// First-class cabin of a 1960s airliner: the aisle runs along the z axis (default camera looks down it toward
// -Z), pairs of wide cream seats at x = +-CABIN.seatX every CABIN.pitch metres, round windows on both walls with
// the ocean and clouds far below, a patterned carpet, ceiling lights and a drinks cart.
// Background motion: clouds drift past the windows.
import * as THREE from "three";
import { Mats, Piece, WorldCtx, box, canvasTexture, rng, rod, shadowed } from "./materials";
import { CABIN, COCKPIT } from "./anchors";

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

const dials = () =>
  canvasTexture(512, 192, (g) => {
    g.fillStyle = "#23272e";
    g.fillRect(0, 0, 512, 192);
    const r = rng(23);
    for (let k = 0; k < 14; k++) {
      const x = 36 + (k % 7) * 70, y = 52 + Math.floor(k / 7) * 86;
      g.fillStyle = "#0e1014";
      g.beginPath();
      g.arc(x, y, 28, 0, Math.PI * 2);
      g.fill();
      g.strokeStyle = "#d8dde4";
      g.lineWidth = 3;
      g.stroke();
      g.strokeStyle = k % 4 === 0 ? "#ffb23a" : "#f2f2f2";
      g.beginPath();
      g.moveTo(x, y);
      const a = r() * Math.PI * 2;
      g.lineTo(x + Math.cos(a) * 20, y + Math.sin(a) * 20);
      g.stroke();
    }
    for (let k = 0; k < 30; k++) {
      g.fillStyle = ["#e23a3a", "#3ad06a", "#f2f2f2"][k % 3];
      g.fillRect(10 + k * 16.5, 180, 8, 6);
    }
  });

/** cockpit: captain's seat (COCKPIT.seat) facing screen right toward the instrument panel and a wraparound
 *  windscreen over the ocean (right and back). Background motion: the ocean and clouds slide past. */
export const buildCockpit = (mats: Mats): Piece => {
  const root = new THREE.Group();
  const shell = new THREE.Group();
  const wall = mats.flat("#5b6472", { roughness: 0.8 });
  box(shell, mats.flat("#3a3f48"), 4, 0.1, 4, 0, -0.05, 0);
  box(shell, wall, 4, 0.1, 4, 0, 2.2, 0);
  box(shell, wall, 0.1, 2.2, 4, -1.6, 1.1, 0);
  // windscreen frame: back wall (z = -1.4) and right wall (x = 1.4), glass openings between y 1.1 and 1.95
  for (const [w, h, x, y, z] of [[3, 1.1, 0, 0.55, -1.4], [3, 0.25, 0, 2.08, -1.4], [0.1, 1.1, 1.4, 0.55, -0.1], [0.1, 0.25, 1.4, 2.08, -0.1]] as [number, number, number, number, number][]) {
    if (x === 1.4) box(shell, wall, w, h, 2.6, x, y, z);
    else box(shell, wall, w, h, 0.1, x, y, z);
  }
  for (const x of [-0.6, 0.4, 1.35]) box(shell, mats.flat("#2a2f38"), 0.09, 0.9, 0.12, x, 1.55, -1.4);
  for (const z of [-0.4, 0.6]) box(shell, mats.flat("#2a2f38"), 0.12, 0.9, 0.09, 1.4, 1.55, z);
  box(shell, wall, 0.1, 0.9, 1.0, -1.5, 1.55, -0.9);
  shadowed(shell, false, true);
  root.add(shell);

  // ocean beyond the glass (two big planes, moving texture)
  const view = oceanView();
  view.wrapS = THREE.RepeatWrapping;
  const viewMat = new THREE.MeshBasicMaterial({ map: view, toneMapped: false, color: new THREE.Color(1.1, 1.1, 1.1) });
  const back = new THREE.Mesh(new THREE.PlaneGeometry(9, 5), viewMat);
  back.position.set(0, 1.0, -4.0);
  root.add(back);
  const side = new THREE.Mesh(new THREE.PlaneGeometry(9, 5), viewMat);
  side.position.set(4.0, 1.0, 0);
  side.rotation.y = -Math.PI / 2;
  root.add(side);

  // instrument panel under the windscreen, glare shield, yoke, throttle pedestal
  const panel = new THREE.Mesh(new THREE.PlaneGeometry(2.4, 0.5), new THREE.MeshStandardMaterial({ map: dials(), roughness: 0.6 }));
  panel.position.set(0.15, 0.85, -1.2);
  panel.rotation.x = -0.35;
  root.add(panel);
  box(root, mats.flat("#2b2f36"), 2.6, 0.08, 0.35, 0.15, 1.1, -1.25);
  const side2 = new THREE.Mesh(new THREE.PlaneGeometry(1.6, 0.45), new THREE.MeshStandardMaterial({ map: dials(), roughness: 0.6 }));
  side2.position.set(1.25, 0.85, -0.1);
  side2.rotation.y = -Math.PI / 2;
  side2.rotation.x = -0.3;
  root.add(side2);
  const dark = mats.flat("#1f2228", { roughness: 0.5 });
  rod(root, dark, [0.45, 0.25, -0.75], [0.45, 0.85, -0.55], 0.03);
  box(root, dark, 0.34, 0.06, 0.05, 0.45, 0.88, -0.53);
  box(root, dark, 0.3, 0.7, 0.5, 0.95, 0.35, -0.4);
  for (let k = 0; k < 3; k++) rod(root, mats.flat("#d8d8d8"), [0.86 + k * 0.09, 0.7, -0.4], [0.86 + k * 0.09, 0.86, -0.32], 0.015);

  // captain's seat: high back on the -x side, headrest, armrest
  const leather = mats.flat("#6a4026", { roughness: 0.6 });
  const [sx, , sz] = COCKPIT.seat;
  box(root, mats.flat("#2a2a2a"), 0.3, 0.32, 0.3, sx, 0.16, sz);
  box(root, leather, 0.62, 0.14, 0.6, sx + 0.05, 0.4, sz);
  box(root, leather, 0.14, 0.45, 0.62, sx - 0.3, 0.62, sz);
  // drinks tray on a post in front of the seat (top at COCKPIT.tray[1])
  const [tx, ty, tz] = COCKPIT.tray;
  box(root, mats.flat("#b8bcc4", { roughness: 0.3, metalness: 0.4 }), 0.34, 0.03, 0.26, tx, ty - 0.015, tz);
  rod(root, dark, [tx, 0, tz], [tx, ty - 0.03, tz], 0.025);
  shadowed(root);

  // soft sky light through the glass
  const sky = new THREE.PointLight("#dff0ff", 9, 6, 1.4);
  sky.position.set(0.9, 1.6, -0.6);
  root.add(sky);
  const fill = new THREE.PointLight("#fff0dc", 4, 6, 1.5);
  fill.position.set(-0.8, 1.9, 1.6);
  root.add(fill);

  const update = (ctx: WorldCtx) => {
    view.offset.x = (ctx.frame * 0.0016) % 1;
  };
  return { root, update };
};
