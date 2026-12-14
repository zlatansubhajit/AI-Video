// Inside the grey getaway van at night (location getaway_van). Metres, a default camera looks toward -Z: two
// benches at x = +-VAN.benchX (seat height 0.45) along z, gear bags on the floor, a warm dome lamp at (0, 1.5, -0.6),
// rear doors at z = VAN.rearZ with two windows; through them across the street the casino front: neon sign, lit glass
// doors and the billionaire holding the door at (0.4, 0, -24). Background motion (global frame): the dome lamp hums,
// the casino neon flickers across the street, a passing car's headlight sweep (state.headlights).
import * as THREE from "three";
import { Mats, Piece, WorldCtx, box, canvasTexture, shadowed } from "./materials";
import { VAN } from "./anchors";

const HW = 0.85, FRONT = 2.4, CEIL = 1.9;

const casinoFront = () =>
  canvasTexture(512, 256, (g) => {
    g.fillStyle = "#0a0c20";
    g.fillRect(0, 0, 512, 256);
    g.fillStyle = "#2a1a3a";
    g.fillRect(40, 70, 432, 186);
    g.fillStyle = "#ffe2a8";
    g.fillRect(190, 130, 132, 126); // the lit glass doors
    g.fillStyle = "#14101c";
    g.fillRect(254, 130, 4, 126);
    g.fillStyle = "#ffe2a8";
    for (let i = 0; i < 6; i++) g.fillRect(60 + i * 62, 90, 30, 24);
    g.font = "bold 46px Georgia, serif";
    g.textAlign = "center";
    g.shadowColor = "#ff3ba6";
    g.shadowBlur = 24;
    g.fillStyle = "#ffd1f0";
    g.fillText("CASINO", 256, 62);
    g.shadowBlur = 10;
    g.fillText("CASINO", 256, 62);
  });

export const buildGetawayVan = (mats: Mats): Piece => {
  const root = new THREE.Group();
  const shell = new THREE.Group();
  const panel = mats.flat("#5a5f68", { roughness: 0.8 });
  box(shell, mats.flat("#26282e", { roughness: 0.9 }), 2 * HW, 0.08, FRONT - VAN.rearZ, 0, -0.04, (FRONT + VAN.rearZ) / 2);
  box(shell, mats.flat("#6a6f78"), 2 * HW, 0.08, FRONT - VAN.rearZ, 0, CEIL, (FRONT + VAN.rearZ) / 2);
  for (const s of [-1, 1]) box(shell, panel, 0.1, CEIL, FRONT - VAN.rearZ, s * HW, CEIL / 2, (FRONT + VAN.rearZ) / 2);
  box(shell, panel, 2 * HW, CEIL, 0.1, 0, CEIL / 2, FRONT);
  // rear doors with two windows: frame pieces around two openings
  const rz = VAN.rearZ;
  box(shell, panel, 2 * HW, 0.55, 0.1, 0, 0.275, rz);
  box(shell, panel, 2 * HW, 0.25, 0.1, 0, CEIL - 0.125, rz);
  for (const x of [-HW + 0.06, 0, HW - 0.06]) box(shell, panel, 0.12, CEIL, 0.12, x, CEIL / 2, rz);
  // benches
  const seat = mats.flat("#2a2d34", { roughness: 0.9 });
  for (const s of [-1, 1]) {
    box(shell, seat, 0.5, 0.1, 3.4, s * VAN.benchX, 0.4, 0.2);
    box(shell, panel, 0.5, 0.35, 3.4, s * VAN.benchX, 0.18, 0.2);
    box(shell, seat, 0.08, 0.5, 3.4, s * (HW - 0.12), 0.8, 0.2);
  }
  shadowed(shell, false, true);
  root.add(shell);
  // across the street: the casino front seen through the windows (an unlit plane so it glows), a dark road
  const far = new THREE.Mesh(new THREE.PlaneGeometry(26, 13), new THREE.MeshBasicMaterial({ map: casinoFront(), toneMapped: false }));
  far.position.set(0.4, 5.5, -26);
  root.add(far);
  box(root, mats.flat("#14141a"), 40, 0.1, 40, 0, -0.12, -22);
  box(root, mats.flat("#3a3340"), 40, 0.08, 6, 0, -0.06, -26);
  // dome lamp (warm), neon pink wash from the windows, headlight sweep
  const dome = new THREE.PointLight("#ffbe78", 28, 7, 1.4); // bright warm dome: the cast glows amber under it
  dome.position.set(0, 1.5, -0.6);
  root.add(dome);
  const domeMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 0.03, 14), new THREE.MeshBasicMaterial({ color: new THREE.Color("#ffe0b0").multiplyScalar(2.4), toneMapped: false }));
  domeMesh.position.set(0, 1.84, -0.6);
  root.add(domeMesh);
  const pink = new THREE.PointLight("#ff4aa8", 3.5, 5, 1.5);
  pink.position.set(0, 1.2, rz - 0.3);
  root.add(pink);
  const head = new THREE.PointLight("#fff6dc", 0, 9, 1.4);
  root.add(head);
  // the cash in the open bags glows green from state.cashGlowFrom (the bags are prop cards in the aisle)
  const cash = new THREE.PointLight("#4dff7a", 0, 3.2, 1.5);
  cash.position.set(0, 0.55, 0.95); // in front of both bag cards (they face the lens), so their cash lights up too
  root.add(cash);
  const update = (ctx: WorldCtx) => {
    const f = ctx.frame;
    dome.intensity = 28 * (1 + 0.03 * Math.sin(f * 0.9));
    const g0 = ctx.state.cashGlowFrom;
    cash.intensity = g0 !== undefined && f >= g0 ? 6 * Math.min(1, (f - g0) / 10) * (1 + 0.08 * Math.sin(f * 0.4)) : 0;
    pink.intensity = 3.5 * (1 + 0.18 * Math.sin(f * 0.31) * (Math.sin(f * 0.07) > 0.6 ? 1 : 0.3));
    const h = ctx.state.headlightAt;
    const d = h === undefined ? -1 : f - h;
    head.intensity = d >= 0 && d < 30 ? 30 * Math.sin((d / 30) * Math.PI) : 0;
    head.position.set(-2.4 + (d / 30) * 4.8, 1.4, -0.5);
  };
  return { root, update };
};
