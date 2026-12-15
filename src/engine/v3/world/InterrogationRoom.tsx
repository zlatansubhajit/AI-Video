// The CID interrogation room (location interrogation_room, dune_x_cid S05). About 5 x 5 m, metres, a default camera
// looks toward -Z: back wall at z = -2.2 with a dark one-way mirror and a wall clock, a steel door in the left wall,
// a scratched metal table (top 0.76, centre z 0.2) with an empty metal chair pushed aside; the worm's chair is a
// world object (worm_chair). One bare bulb on a cord over the table is the key light: a warm point light and a soft
// cone, swaying on the global frame; the corners stay dark. Painted surfaces, no world ink.
import * as THREE from "three";
import { Mats, Piece, WorldCtx, box, canvasTexture, rng, shadowed } from "./materials";
import { lightShaft } from "./Vfx";

const W = 2.5, BACK = -2.2, FRONT = 3.2, CEIL = 2.8, BULB = new THREE.Vector3(0, 2.3, 0.15);

const wallTex = () =>
  canvasTexture(512, 256, (g) => {
    const r = rng(41);
    g.fillStyle = "#7f8c7a";
    g.fillRect(0, 0, 512, 256);
    g.fillStyle = "#5d6a5c"; // darker lower band (dado)
    g.fillRect(0, 150, 512, 106);
    g.fillStyle = "#4b564a";
    g.fillRect(0, 146, 512, 5);
    for (let i = 0; i < 26; i++) { // stains: soft vertical streaks and blotches
      const x = r() * 512, y = r() * 140, w = 6 + r() * 30;
      const gr = g.createLinearGradient(x, y, x, y + 60 + r() * 80);
      gr.addColorStop(0, "rgba(60,66,52,0.35)");
      gr.addColorStop(1, "rgba(60,66,52,0)");
      g.fillStyle = gr;
      g.fillRect(x, y, w, 140);
    }
  });

const tableTex = () =>
  canvasTexture(256, 256, (g) => {
    const r = rng(8);
    g.fillStyle = "#8f979e";
    g.fillRect(0, 0, 256, 256);
    g.strokeStyle = "rgba(220,225,230,0.35)";
    for (let i = 0; i < 40; i++) { g.beginPath(); const x = r() * 256, y = r() * 256; g.moveTo(x, y); g.lineTo(x + (r() - 0.5) * 60, y + (r() - 0.5) * 20); g.stroke(); }
  });

const clockTex = () =>
  canvasTexture(128, 128, (g) => {
    g.fillStyle = "#f2efe6";
    g.beginPath(); g.arc(64, 64, 60, 0, Math.PI * 2); g.fill();
    g.strokeStyle = "#2a2a2a"; g.lineWidth = 6; g.stroke();
    g.lineWidth = 3;
    for (let i = 0; i < 12; i++) { const a = (i / 12) * Math.PI * 2; g.beginPath(); g.moveTo(64 + Math.cos(a) * 48, 64 + Math.sin(a) * 48); g.lineTo(64 + Math.cos(a) * 55, 64 + Math.sin(a) * 55); g.stroke(); }
  });

export const buildInterrogationRoom = (mats: Mats): Piece => {
  const root = new THREE.Group(), shell = new THREE.Group();
  const wt = wallTex();
  wt.wrapS = THREE.RepeatWrapping;
  const wall = new THREE.MeshStandardMaterial({ map: wt, roughness: 0.95 });
  const floor = mats.flat("#4a4c4a", { roughness: 0.95 });
  box(shell, floor, 2 * W, 0.1, FRONT - BACK, 0, -0.05, (FRONT + BACK) / 2);
  box(shell, mats.flat("#3c403c", { roughness: 1 }), 2 * W, 0.1, FRONT - BACK, 0, CEIL + 0.05, (FRONT + BACK) / 2);
  box(shell, wall, 2 * W, CEIL, 0.1, 0, CEIL / 2, BACK);
  for (const s of [-1, 1]) box(shell, wall, 0.1, CEIL, FRONT - BACK, s * W, CEIL / 2, (FRONT + BACK) / 2);
  // one-way mirror: dark glass in a steel frame, slightly glossy
  const steel = mats.flat("#5d636b", { roughness: 0.45, metalness: 0.35 });
  box(shell, steel, 2.3, 1.1, 0.06, 0.2, 1.55, BACK + 0.06);
  box(shell, mats.flat("#14181c", { roughness: 0.08, metalness: 0.6 }), 2.1, 0.92, 0.04, 0.2, 1.55, BACK + 0.1);
  // wall clock
  const clock = new THREE.Mesh(new THREE.CircleGeometry(0.17, 24), new THREE.MeshStandardMaterial({ map: clockTex(), roughness: 0.6 }));
  clock.position.set(-1.6, 2.15, BACK + 0.07);
  shell.add(clock);
  const hand = box(shell, mats.flat("#1a1a1a"), 0.012, 0.12, 0.01, -1.6, 2.2, BACK + 0.09);
  // steel door in the left wall
  box(shell, steel, 0.06, 2.05, 1.0, -W + 0.06, 1.025, -0.9);
  box(shell, mats.flat("#2c3036"), 0.04, 0.3, 0.22, -W + 0.1, 1.55, -0.9);
  // table and the empty chair
  const top = new THREE.MeshStandardMaterial({ map: tableTex(), roughness: 0.5, metalness: 0.25 });
  box(shell, top, 1.4, 0.04, 0.8, 0, 0.74, 0.25);
  for (const x of [-0.65, 0.65]) for (const z of [-0.1, 0.6]) box(shell, steel, 0.04, 0.72, 0.04, x, 0.36, z);
  const chair = new THREE.Group();
  box(chair, steel, 0.46, 0.04, 0.44, 0, 0.46, 0);
  for (const x of [-0.2, 0.2]) for (const z of [-0.19, 0.19]) box(chair, steel, 0.03, 0.46, 0.03, x, 0.23, z);
  box(chair, steel, 0.46, 0.4, 0.03, 0, 0.84, 0.21);
  chair.position.set(1.4, 0, 1.25);
  chair.rotation.y = -0.6;
  shell.add(chair);
  shadowed(shell, true, true);
  root.add(shell);
  // the bare bulb on its cord, swaying from the ceiling
  const swing = new THREE.Group();
  swing.position.set(BULB.x, CEIL, BULB.z);
  root.add(swing);
  const cordLen = CEIL - BULB.y;
  const cord = new THREE.Mesh(new THREE.CylinderGeometry(0.006, 0.006, cordLen, 6), mats.flat("#1a1a1a"));
  cord.position.y = -cordLen / 2;
  swing.add(cord);
  const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.06, 16, 12), new THREE.MeshBasicMaterial({ color: new THREE.Color("#fff1c4").multiplyScalar(3), toneMapped: false }));
  bulb.position.y = -cordLen - 0.05;
  swing.add(bulb);
  const key = new THREE.PointLight("#ffcf8a", 14, 7, 1.6);
  key.position.y = -cordLen - 0.08;
  key.castShadow = true;
  key.shadow.mapSize.set(1024, 1024);
  key.shadow.bias = -0.002;
  swing.add(key);
  const cone = lightShaft(new THREE.Vector3(0, -cordLen - 0.05, 0), new THREE.Vector3(0, -CEIL + 0.02, 0), 0.05, 1.3, "#ffd9a0", 0.16);
  swing.add(cone);
  const fill = new THREE.PointLight("#8a90c8", 1.2, 9, 1.5); // a faint cool fill from the camera side
  fill.position.set(0.5, 1.8, 2.8);
  root.add(fill);
  void hand;
  const update = (ctx: WorldCtx) => {
    const f = ctx.frame;
    swing.rotation.z = 0.05 * Math.sin(f / 26);
    swing.rotation.x = 0.03 * Math.sin(f / 37 + 1);
    key.intensity = 14 * (1 + 0.03 * Math.sin(f * 1.3));
  };
  return { root, update };
};
