// Grand hotel salon (sold_eiffel_tower_twice): cream walls with gold stripes, white panelling, parquet and a red
// rug, a long table with six chairs, a writing desk under the left window, two chandeliers, drapes, a side table
// with a candlestick phone, white double doors (state.doorsOpen 0..1 bursts them toward the lens) and the Paris
// view with the tower in both windows. state.salonTime 0 morning .. 1 evening .. 2 night drives the window
// colour, the cool shaft and the chandeliers; it eases over then.fade. Chandeliers sway on gusts; the drapes hang still.
import * as THREE from "three";
import { Mats, Piece, WorldCtx, box, canvasTexture, rod, shadowed } from "./materials";
import { SALON } from "./anchors";
import { lightShaft } from "./Vfx";

const { x0, x1, z0, z1, h } = SALON;
const mix = (a: number[], b: number[], k: number) => a.map((v, i) => v + (b[i] - v) * k);
const smooth = (k: number) => Math.max(0, Math.min(1, k)) ** 2 * (3 - 2 * Math.max(0, Math.min(1, k)));

const wallpaper = () =>
  canvasTexture(256, 256, (g) => {
    g.fillStyle = "#e8dcc0";
    g.fillRect(0, 0, 256, 256);
    g.fillStyle = "#c9a85a";
    for (let x = 0; x < 256; x += 64) g.fillRect(x + 30, 0, 4, 256);
    g.fillStyle = "rgba(160,120,60,0.18)";
    for (let x = 0; x < 256; x += 64) for (let y = 16; y < 256; y += 48) g.fillRect(x + 8, y, 10, 14);
  });

const WALL_DIM = 0.48;

const rug = () =>
  canvasTexture(256, 512, (g) => {
    g.fillStyle = "#7a1a1e";
    g.fillRect(0, 0, 256, 512);
    g.strokeStyle = "#d8b25a";
    g.lineWidth = 8;
    g.strokeRect(14, 14, 228, 484);
    g.lineWidth = 3;
    g.strokeRect(34, 34, 188, 444);
  });

export const buildHotelSalon = (mats: Mats): Piece => {
  const root = new THREE.Group();
  const wall = new THREE.MeshStandardMaterial({ map: wallpaper(), roughness: 0.95 });
  wall.map!.wrapS = wall.map!.wrapT = THREE.RepeatWrapping;
  wall.map!.repeat.set(5, 2);
  wall.color.setRGB(WALL_DIM * 1.08, WALL_DIM * 0.95, WALL_DIM * 1.12); // paper dimmed hard: the shared fill and ambient would otherwise wash it flat
  const white = mats.flat("#efe9dc", { roughness: 0.7 });
  const paint = mats.flat("#7a666a", { roughness: 0.7 }); // wainscot and ceiling, dimmed
  const gold = mats.flat("#c9a14a", { roughness: 0.4, metalness: 0.5 });
  const wood = mats.textured("tex_wood_planks", "#8a5a38");

  const shell = new THREE.Group();
  box(shell, mats.textured("tex_wood_planks", "#b07a4a"), x1 - x0, 0.1, z1 - z0, 0, -0.05, (z0 + z1) / 2, 1.0);
  box(shell, paint, x1 - x0, 0.1, z1 - z0, 0, h, (z0 + z1) / 2);
  box(shell, wall, x1 - x0, h, 0.2, 0, h / 2, z0 - 0.1);
  for (const s of [-1, 1]) box(shell, wall, 0.2, h, z1 - z0, s * (x1 + 0.1) * (s < 0 ? -x0 / x1 : 1), h / 2, (z0 + z1) / 2);
  // panelling (wainscot) and crown moulding
  for (const s of [-1, 1]) box(shell, paint, 0.08, 1.1, z1 - z0, s * (x1 - 0.04), 0.55, (z0 + z1) / 2);
  box(shell, paint, x1 - x0, 1.1, 0.08, 0, 0.55, z0 + 0.04);
  box(shell, paint, x1 - x0, 0.2, 0.12, 0, h - 0.1, z0 + 0.06);
  const r = new THREE.Mesh(new THREE.PlaneGeometry(3, 6.2), new THREE.MeshStandardMaterial({ map: rug(), roughness: 1 }));
  r.rotation.x = -Math.PI / 2;
  r.position.set(SALON.tableX, 0.012, -1.5);
  r.receiveShadow = true;
  shell.add(r);

  // windows with the Paris view (the backdrop texture), tinted per time of day
  const view = mats.bank.get("hotel_salon_backdrop");
  const viewMat = new THREE.MeshBasicMaterial({ map: view ?? null, color: "#ffffff", toneMapped: false });
  const ww = 1.7, wh = 2.6, wy = 1.9;
  for (const wx of [SALON.winL, SALON.winR]) {
    const v = new THREE.Mesh(new THREE.PlaneGeometry(ww, wh), viewMat);
    v.position.set(wx, wy, z0 + 0.02);
    shell.add(v);
    for (const s of [-1, 1]) box(shell, white, 0.1, wh + 0.1, 0.12, wx + (s * ww) / 2, wy, z0 + 0.08);
    box(shell, white, ww + 0.2, 0.1, 0.12, wx, wy + wh / 2, z0 + 0.08);
    box(shell, white, ww + 0.3, 0.12, 0.3, wx, wy - wh / 2, z0 + 0.14);
    box(shell, white, 0.05, wh, 0.06, wx, wy, z0 + 0.06);
  }
  shadowed(shell, false, true);
  root.add(shell);

  // drapes beside each window: hanging still
  const drapeMat = mats.flat("#7a1a2a", { roughness: 0.95, side: THREE.DoubleSide });
  const drapes: THREE.Mesh[] = [];
  for (const wx of [SALON.winL, SALON.winR]) for (const s of [-1, 1]) {
    const g = new THREE.PlaneGeometry(0.55, 3.4, 4, 8);
    g.translate(0, -1.7, 0);
    const d = new THREE.Mesh(g, drapeMat);
    d.position.set(wx + s * (ww / 2 + 0.3), 3.5, z0 + 0.3);
    shell.add(d);
    drapes.push(d);
  }

  // doors: two leaves hinged at the outer edges, open toward the lens with state.doorsOpen
  const doorMat = mats.flat("#f4efe6", { roughness: 0.6 });
  const leaves: THREE.Group[] = [];
  const dw = 0.9, dh = 2.7;
  for (const s of [-1, 1]) {
    const hinge = new THREE.Group();
    hinge.position.set(SALON.doorX + s * dw, 0, z0 + 0.1);
    const leaf = new THREE.Group();
    box(leaf, doorMat, dw, dh, 0.08, -s * dw / 2, dh / 2, 0);
    box(leaf, gold, 0.06, 0.1, 0.12, -s * (dw - 0.1), 1.1, 0.04);
    for (const y of [0.9, 1.9]) box(leaf, white, dw - 0.3, 0.7, 0.03, -s * dw / 2, y, 0.05);
    hinge.add(leaf);
    shadowed(hinge);
    root.add(hinge);
    leaves.push(hinge);
  }
  box(root, mats.flat("#06060a"), dw * 2 + 0.2, dh + 0.1, 0.05, SALON.doorX, dh / 2, z0 + 0.03); // dark corridor behind
  const burstFlash = new THREE.PointLight("#9ab0ff", 0, 7, 1.5);
  burstFlash.position.set(SALON.doorX, 1.6, z0 + 1);
  root.add(burstFlash);

  // long table, six chairs, writing desk, side table with the candlestick phone
  const table = new THREE.Group();
  box(table, wood, 1.3, 0.07, SALON.tableZ1 - SALON.tableZ0, SALON.tableX, SALON.tableY - 0.035, (SALON.tableZ0 + SALON.tableZ1) / 2, 1.0);
  for (const [lx, lz] of [[-0.55, -3.4], [0.55, -3.4], [-0.55, 0.4], [0.55, 0.4]]) box(table, wood, 0.1, SALON.tableY - 0.07, 0.1, SALON.tableX + lx, (SALON.tableY - 0.07) / 2, lz);
  const seat = mats.flat("#6a1a24", { roughness: 0.9 });
  // chairs right under the seated hips (anchors salon_seat_*), backs on the outer side
  const chair = (x: number, z: number, f: number, along: "x" | "z", backH = 0.55) => {
    const [cx, cz] = along === "x" ? [x - f * 0.12, z] : [x, z - f * 0.12];
    box(table, seat, 0.45, 0.08, 0.5, cx, 0.46, cz);
    if (along === "x") box(table, wood, 0.06, backH, 0.5, x - f * 0.36, 0.5 + backH / 2, z);
    else box(table, seat, 0.5, backH, 0.07, x, 0.5 + backH / 2, z - f * 0.36);
    for (const [lx, lz] of [[-0.2, -0.22], [0.2, -0.22], [-0.2, 0.22], [0.2, 0.22]]) rod(table, wood, [cx + lx, 0, cz + lz], [cx + lx, 0.46, cz + lz], 0.025, 4);
  };
  for (const sx of [SALON.seatL, SALON.seatR]) for (const z of [-2.8, -1.5, -0.2]) chair(sx, z, sx < SALON.tableX ? 1 : -1, "x");
  // writing desk facing the room, its high-backed chair behind it (he sits behind the desk, facing the lens)
  box(table, wood, 1.3, 0.06, 1.0, SALON.deskX, 0.76, SALON.deskZ, 1.0);
  for (const sx of [-1, 1]) box(table, wood, 0.08, 0.72, 0.9, SALON.deskX + sx * 0.6, 0.36, SALON.deskZ);
  box(table, wood, 1.12, 0.6, 0.04, SALON.deskX, 0.42, SALON.deskZ + 0.46); // modesty panel toward the room
  chair(SALON.deskX, SALON.deskSeatZ, 1, "z", 0.85);
  box(table, wood, 0.45, 0.06, 0.45, 3.8, 0.72, -2.6, 1.0);
  rod(table, wood, [3.8, 0, -2.6], [3.8, 0.72, -2.6], 0.04);
  shadowed(table);
  root.add(table);

  const haloMat = new THREE.MeshBasicMaterial({
    map: canvasTexture(128, 128, (g) => {
      const gr = g.createRadialGradient(64, 64, 0, 64, 64, 64);
      gr.addColorStop(0, "rgba(255,207,143,0.95)");
      gr.addColorStop(0.45, "rgba(255,190,110,0.32)");
      gr.addColorStop(1, "rgba(255,180,100,0)");
      g.fillStyle = gr;
      g.fillRect(0, 0, 128, 128);
    }),
    transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false,
  });
  // chandeliers (y 3.4, z -2.6 and -0.6): brass ring, crystal drops, one warm light each
  const chands: { g: THREE.Group; light: THREE.PointLight; bulb: THREE.MeshBasicMaterial; ph: number }[] = [];
  for (const [i, cz] of [-2.6, -0.6].entries()) {
    const g = new THREE.Group();
    g.position.set(SALON.tableX, h - 0.9, cz);
    rod(g, gold, [0, 0.9, 0], [0, 0, 0], 0.02);
    const ring = shadowed(new THREE.Mesh(new THREE.TorusGeometry(0.45, 0.03, 8, 24), gold));
    ring.rotation.x = Math.PI / 2;
    g.add(ring);
    const bulb = new THREE.MeshBasicMaterial({ color: new THREE.Color(3, 2.4, 1.4), toneMapped: false });
    for (let k = 0; k < 8; k++) {
      const a = (k / 8) * Math.PI * 2;
      const b = new THREE.Mesh(new THREE.SphereGeometry(0.05, 8, 6), bulb);
      b.position.set(Math.cos(a) * 0.45, 0.1, Math.sin(a) * 0.45);
      g.add(b);
      const d = new THREE.Mesh(new THREE.OctahedronGeometry(0.045), mats.flat("#e8f0ff", { roughness: 0.2, metalness: 0.1 }));
      d.position.set(Math.cos(a) * 0.45, -0.12, Math.sin(a) * 0.45);
      g.add(d);
    }
    const light = new THREE.PointLight("#ffd9a0", 0, 6.5, 2);
    light.position.set(0, -0.1, 0);
    g.add(light);
    // warm hotspot on the ceiling above the fixture
    const spot = new THREE.Mesh(new THREE.PlaneGeometry(2.2, 2.2), haloMat);
    spot.rotation.x = Math.PI / 2;
    spot.position.set(SALON.tableX, h - 0.07, cz);
    root.add(spot);
    root.add(g);
    chands.push({ g, light, bulb, ph: i * 1.7 });
  }

  // practicals: a green banker's lamp on the desk and brass wall sconces, always on (stronger after dusk)
  const glowMat = new THREE.MeshBasicMaterial({ color: new THREE.Color(3, 2.3, 1.3), toneMapped: false });
  const practicals: { light: THREE.PointLight; base: number }[] = [];
  const lamp = new THREE.Group();
  lamp.position.set(SALON.deskX - 0.45, 0.79, SALON.deskZ - 0.25);
  box(lamp, gold, 0.16, 0.03, 0.12, 0, 0.015, 0);
  rod(lamp, gold, [0, 0, 0], [0, 0.32, 0], 0.012);
  const shade = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.12, 0.1, 16, 1, true, 0, Math.PI * 2), mats.flat("#1f6a3a", { roughness: 0.35, side: THREE.DoubleSide }));
  shade.position.set(0, 0.34, 0);
  lamp.add(shade);
  const bulbL = new THREE.Mesh(new THREE.SphereGeometry(0.035, 8, 6), glowMat);
  bulbL.position.set(0, 0.31, 0);
  lamp.add(bulbL);
  const lampLight = new THREE.PointLight("#ffc988", 0, 3.5, 1.5);
  lampLight.position.set(0, 0.25, 0.1);
  lamp.add(lampLight);
  root.add(lamp);
  practicals.push({ light: lampLight, base: 9 });
  const sconce = (x: number, z: number, rotY: number) => {
    const g = new THREE.Group();
    g.position.set(x, 2.35, z);
    g.rotation.y = rotY;
    box(g, gold, 0.16, 0.3, 0.03, 0, 0, 0);
    for (const s of [-1, 1]) {
      rod(g, gold, [0, -0.05, 0], [s * 0.12, 0.02, 0.12], 0.01, 4);
      const b = new THREE.Mesh(new THREE.SphereGeometry(0.045, 8, 6), glowMat);
      b.position.set(s * 0.12, 0.08, 0.12);
      g.add(b);
    }
    const l = new THREE.PointLight("#ffcf8f", 0, 2.8, 2);
    l.position.set(0, 0.05, 0.4);
    // soft additive halo on the wall behind the fixture
    const halo = new THREE.Mesh(new THREE.PlaneGeometry(1.2, 2.4), haloMat);
    halo.position.set(0, 0.05, 0.03);
    g.add(halo);
    g.add(l);
    root.add(g);
    practicals.push({ light: l, base: 14 });
  };
  sconce(-1.0, z0 + 0.05, 0);
  sconce(1.8, z0 + 0.05, 0);
  sconce(-3.9, z0 + 0.05, 0);
  sconce(x0 + 0.05, -1.2, Math.PI / 2);
  sconce(x1 - 0.05, -1.2, -Math.PI / 2);

  // the cool morning shaft through the left window onto the desk
  const shaft = lightShaft(new THREE.Vector3(SALON.winL, 3.0, z0 + 0.3), new THREE.Vector3(SALON.winL + 0.9, 0, z0 + 2.2), 0.55, 1.1, "#dfe8ff", 0.5, 4);
  root.add(shaft);
  const sun = new THREE.PointLight("#bcd4ff", 0, 6, 1.5);
  sun.position.set(SALON.winL, 2.4, z0 + 0.8);
  root.add(sun);

  const day = [1, 1, 1], eve = [1.0, 0.55, 0.3], night = [0.12, 0.16, 0.34];
  const update = (ctx: WorldCtx) => {
    const t = Math.max(0, Math.min(2, ctx.state.salonTime ?? 0));
    const c = t < 1 ? mix(day, eve, t) : mix(eve, night, t - 1);
    viewMat.color.setRGB(c[0], c[1], c[2]);
    const lamp = 0.35 + 0.65 * smooth((t - 0.2) / 0.8);
    for (const p of practicals) p.light.intensity = p.base * (0.75 + 0.25 * Math.min(1, t));
    const gust = ctx.state.gust ?? 0;
    for (const ch of chands) {
      ch.light.intensity = 32 * lamp;
      ch.bulb.color.setRGB(3, 2.4, 1.4).multiplyScalar(0.25 + 0.75 * lamp);
      ch.g.rotation.z = (0.015 + 0.09 * gust) * Math.sin(ctx.frame * 0.22 + ch.ph);
      ch.g.rotation.x = (0.01 + 0.06 * gust) * Math.sin(ctx.frame * 0.17 + ch.ph);
    }
    const morning = 1 - Math.min(1, t * 1.6);
    sun.intensity = 9 * morning;
    shaft.visible = morning > 0.02;
    (shaft.material as THREE.Material).opacity = morning;
    (shaft.material as THREE.Material).transparent = true;
    // drapes stay still: billowing swung them through the window frames and sconces (user review)
    const open = smooth(ctx.state.doorsOpen ?? 0);
    leaves[0].rotation.y = -open * 1.9; // leaf extends +x from its hinge: negative y-rotation swings it toward +z (the lens)
    leaves[1].rotation.y = open * 1.9;
    burstFlash.intensity = 40 * Math.max(0, (ctx.state.doorsOpen ?? 0) - 0.05) * (1 - (ctx.state.doorsOpen ?? 0));
  };
  return { root, update };
};
