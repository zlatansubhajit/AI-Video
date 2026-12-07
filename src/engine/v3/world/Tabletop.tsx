// Macro set for inserts: a plank table (top at y = 0.75) in a warm, soft room. At night the room becomes a
// cheap motel room: flowery wallpaper and a window with a blinking neon VACANCY sign (blink on the global frame).
import * as THREE from "three";
import { Mats, Piece, WorldCtx, box, canvasTexture, rng, shadowed } from "./materials";
import { TABLE_Y } from "./anchors";
import { lightShaft } from "./Vfx";

const wallpaper = () =>
  canvasTexture(256, 256, (g) => {
    g.fillStyle = "#9a8a5a";
    g.fillRect(0, 0, 256, 256);
    g.fillStyle = "#8a7a4c";
    for (let x = 0; x < 256; x += 32) g.fillRect(x, 0, 10, 256);
    for (const [x, y] of [[48, 48], [176, 112], [64, 176], [208, 232], [144, 16]]) {
      g.fillStyle = "#c26a4a";
      for (let k = 0; k < 5; k++) {
        const a = (k / 5) * Math.PI * 2;
        g.beginPath();
        g.arc(x + Math.cos(a) * 9, y + Math.sin(a) * 9, 7, 0, Math.PI * 2);
        g.fill();
      }
      g.fillStyle = "#e8c860";
      g.beginPath();
      g.arc(x, y, 5, 0, Math.PI * 2);
      g.fill();
    }
  });

const neon = () =>
  canvasTexture(512, 128, (g) => {
    g.font = "900 88px sans-serif";
    g.textAlign = "center";
    g.textBaseline = "middle";
    g.shadowColor = "#ff4a7a";
    g.shadowBlur = 24;
    g.fillStyle = "#ff8ab0";
    g.fillText("VACANCY", 256, 66);
  });

export const buildTabletop = (mats: Mats): Piece => {
  const root = new THREE.Group();
  box(root, mats.textured("tex_wood_planks", "#d9b08a"), 3.4, 0.09, 1.9, 0, TABLE_Y - 0.045, 0, 1.1);
  for (const x of [-1.55, 1.55]) for (const z of [-0.8, 0.8]) box(root, mats.textured("tex_wood_planks", "#8a6448"), 0.14, TABLE_Y - 0.09, 0.14, x, (TABLE_Y - 0.09) / 2, z, 1.1);
  // floor and back wall
  box(root, mats.textured("tex_wood_planks", "#7a5a44"), 14, 0.1, 10, 0, -0.05, -1, 1.6);
  box(root, mats.textured("tex_plaster_white", "#c89a72"), 14, 6, 0.1, 0, 3, -3.6, 2.2);
  // shelf with jars, kept blurry by the shot's depth of field (day only)
  const day = new THREE.Group();
  const shelf = mats.textured("tex_wood_planks", "#6e4a30");
  const r = rng(83);
  const colours = ["#c0563a", "#d8a23a", "#5a8a5a", "#4a6f9a", "#e6ddc8"];
  for (const y of [1.25, 2.15]) {
    box(day, shelf, 5.2, 0.07, 0.34, 0, y, -3.38, 1.1);
    for (let x = -2.3; x < 2.4; x += 0.34 + r() * 0.2) {
      const h = 0.18 + r() * 0.3, rad = 0.07 + r() * 0.07;
      const jar = shadowed(new THREE.Mesh(new THREE.CylinderGeometry(rad * 0.85, rad, h, 14), mats.flat(colours[Math.floor(r() * colours.length)], { roughness: 0.4 })));
      jar.position.set(x, y + 0.035 + h / 2, -3.36);
      day.add(jar);
    }
  }
  root.add(day);
  // motel at night: wallpaper, a window onto the dark lot, the neon sign hanging outside
  const motel = new THREE.Group();
  const wp = wallpaper();
  wp.wrapS = wp.wrapT = THREE.RepeatWrapping;
  wp.repeat.set(14 / 0.7, 6 / 0.7);
  const paper = new THREE.Mesh(new THREE.PlaneGeometry(14, 6), new THREE.MeshStandardMaterial({ map: wp, roughness: 0.9 }));
  paper.position.set(0, 3, -3.54);
  paper.receiveShadow = true;
  motel.add(paper);
  const wx = 1.25, wy = 1.75;
  const night = new THREE.Mesh(new THREE.PlaneGeometry(1.4, 1.1), new THREE.MeshBasicMaterial({ color: "#14183a" }));
  night.position.set(wx, wy, -3.53);
  motel.add(night);
  const frame = mats.flat("#e8e0cc");
  for (const [w, h, x, y] of [[1.5, 0.07, 0, 0.55], [1.5, 0.07, 0, -0.55], [0.07, 1.1, -0.72, 0], [0.07, 1.1, 0.72, 0], [0.05, 1.1, 0, 0]]) box(motel, frame, w, h, 0.05, wx + x, wy + y, -3.5);
  const neonMat = new THREE.MeshBasicMaterial({ map: neon(), transparent: true, toneMapped: false, depthWrite: false });
  const sign = new THREE.Mesh(new THREE.PlaneGeometry(1.0, 0.25), neonMat);
  sign.position.set(wx + 0.05, wy + 0.18, -3.52);
  motel.add(sign);
  const glow = new THREE.PointLight("#ff5a90", 2.5, 3, 1.6);
  glow.position.set(wx, wy, -3.0);
  motel.add(glow);
  root.add(motel);

  // roomDay (a cheap rented room abroad): a window behind the table, curtains drawn but for a gap, one shaft
  const room = new THREE.Group();
  box(room, mats.flat("#e8e0cc"), 1.5, 1.2, 0.05, 1.25, 1.75, -3.5);
  box(room, new THREE.MeshBasicMaterial({ color: "#f4e8c8", toneMapped: false }), 0.3, 1.1, 0.02, 1.25, 1.75, -3.47);
  for (const s of [-1, 1]) box(room, mats.flat("#6a3a3a", { roughness: 1 }), 0.62, 1.5, 0.08, 1.25 + s * 0.52, 1.75, -3.4);
  room.add(lightShaft(new THREE.Vector3(1.25, 1.9, -3.4), new THREE.Vector3(0.2, 0.75, -1.4), 0.25, 0.7, "#ffe8b0", 0.35, 4));
  const sunRoom = new THREE.PointLight("#ffe0a8", 6, 5, 1.6);
  sunRoom.position.set(1.0, 1.9, -2.8);
  room.add(sunRoom);
  root.add(room);

  const update = (ctx: WorldCtx) => {
    day.visible = !ctx.night;
    motel.visible = ctx.night;
    room.visible = !!ctx.state.roomDay && !ctx.night;
    // neon: on 50 frames, a double flicker, on again
    const f = ((ctx.frame % 70) + 70) % 70;
    const on = !(f > 50 && f < 54) && !(f > 57 && f < 60);
    neonMat.opacity = on ? 1 : 0.15;
    glow.intensity = on ? 2.5 : 0.3;
  };
  return { root, update };
};
