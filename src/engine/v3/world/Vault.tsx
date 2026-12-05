// Steel vault under the casino (location vault) and its plywood copy in a warehouse (vault_replica). Metres, a
// default camera looks toward -Z. Room x -2.5..2.5, z +3 (front, open in the copy) .. -4.5, ceiling 3.2; the round
// door (2.4 m) stands open in the back wall at z = VAULT.doorZ; cash shelves on both side walls (x +-2.1) with
// state.shelvesEmpty bare; gold crown logo on the floor at VAULT.logo (real vault only); CCTV camera in the back-right
// corner with a blinking red LED. The copy: plywood, bare floor, no front wall, a warehouse around it with a film
// camera on a tripod (REPLICA.camera), a work light with a warm shaft, a prop table, a smoke machine, cables.
// Background motion (global frame): the cold lamp breathes, the CCTV and tally LEDs blink, dust motes drift.
import * as THREE from "three";
import { Mats, Piece, WorldCtx, box, canvasTexture, rng, rod, shadowed } from "./materials";
import { REPLICA, VAULT } from "./anchors";
import { lightShaft } from "./Vfx";

const HW = 2.5, FRONT = 3, BACK = -4.5, CEIL = 3.2;

const logo = () =>
  canvasTexture(256, 256, (g) => {
    g.clearRect(0, 0, 256, 256);
    g.strokeStyle = "#e8b83a";
    g.lineWidth = 14;
    g.beginPath();
    g.arc(128, 128, 112, 0, Math.PI * 2);
    g.stroke();
    g.fillStyle = "#e8b83a";
    // a crown: base band, five points with balls
    g.fillRect(70, 150, 116, 22);
    g.beginPath();
    g.moveTo(70, 150);
    g.lineTo(62, 96);
    g.lineTo(98, 124);
    g.lineTo(128, 82);
    g.lineTo(158, 124);
    g.lineTo(194, 96);
    g.lineTo(186, 150);
    g.closePath();
    g.fill();
    for (const [x, y] of [[62, 92], [128, 78], [194, 92]]) {
      g.beginPath();
      g.arc(x, y, 8, 0, Math.PI * 2);
      g.fill();
    }
  });

const cashBrick = (g: THREE.Group, mats: Mats, x: number, y: number, z: number, side: number, seed: number) => {
  const r = rng(seed);
  const green = ["#4f8a52", "#5b9a5a", "#487c4c"];
  for (let i = 0; i < 6; i++) {
    const b = box(g, mats.flat(green[Math.floor(r() * 3)], { roughness: 0.8 }), 0.28, 0.1, 0.18, x + side * 0.0, y + 0.05, z - 0.8 + i * 0.3 + (r() - 0.5) * 0.03);
    b.rotation.y = (r() - 0.5) * 0.06;
    box(g, mats.flat("#e8e0c0"), 0.1, 0.101, 0.185, x, y + 0.05, b.position.z);
  }
};

export const buildVault = (mats: Mats, replica = false): Piece => {
  const root = new THREE.Group();
  const shell = new THREE.Group();
  const metal = replica ? mats.textured("tex_wood_planks", "#a88c66") : mats.flat("#6c727c", { roughness: 0.45, metalness: 0.35 });
  const floorM = replica ? mats.flat("#6a6c6e") : mats.flat("#2a2d34", { roughness: 0.5 });
  box(shell, floorM, 2 * HW, 0.1, FRONT - BACK, 0, -0.05, (FRONT + BACK) / 2);
  box(shell, metal, 2 * HW, 0.15, FRONT - BACK, 0, CEIL, (FRONT + BACK) / 2);
  box(shell, metal, 0.2, CEIL, FRONT - BACK, -HW - 0.1, CEIL / 2, (FRONT + BACK) / 2);
  box(shell, metal, 0.2, CEIL, FRONT - BACK, HW + 0.1, CEIL / 2, (FRONT + BACK) / 2);
  // back wall with the round door's opening
  box(shell, metal, 0.9, CEIL, 0.3, -HW + 0.45, CEIL / 2, VAULT.doorZ);
  box(shell, metal, 0.9, CEIL, 0.3, HW - 0.45, CEIL / 2, VAULT.doorZ);
  box(shell, metal, 2 * HW, 0.4, 0.3, 0, CEIL - 0.2, VAULT.doorZ);
  box(shell, metal, 2 * HW, CEIL, 0.2, 0, CEIL / 2, BACK);
  // the round door standing open at the opening, edge-on (the thick steel rim)
  const rim = new THREE.Mesh(new THREE.TorusGeometry(1.15, 0.16, 10, 36), replica ? mats.flat("#9a7a52", { roughness: 0.8 }) : mats.flat("#8c929c", { roughness: 0.3, metalness: 0.6 }));
  rim.position.set(0, 1.2, VAULT.doorZ + 0.18);
  shell.add(rim);
  const slab = new THREE.Mesh(new THREE.CylinderGeometry(1.1, 1.1, 0.4, 28), replica ? mats.flat("#b09468") : mats.flat("#7a808a", { roughness: 0.35, metalness: 0.55 }));
  slab.rotation.z = Math.PI / 2;
  slab.rotation.y = 0.0;
  slab.position.set(-2.3, 1.2, VAULT.doorZ + 0.9);
  slab.rotation.set(0, Math.PI / 2, Math.PI / 2);
  shell.add(slab);
  if (!replica) box(shell, metal, 2 * HW, CEIL, 0.2, 0, CEIL / 2, FRONT + 0.1); // the copy's front is open
  shadowed(shell, false, true);
  root.add(shell);

  // cash shelves along both side walls: five levels of banded bricks; bare steel when state.shelvesEmpty
  const shelves = new THREE.Group();
  const full = new THREE.Group();
  const steel = mats.flat("#5a606a", { roughness: 0.5, metalness: 0.3 });
  for (const side of [-1, 1]) {
    for (let lv = 0; lv < 5; lv++) {
      const y = 0.4 + lv * 0.5;
      box(shelves, steel, 0.5, 0.04, 3.6, side * 2.2, y, -1.4);
      for (let c = 0; c < 4; c++) cashBrick(full, mats, side * 2.2, y + 0.02, -0.55 - c * 0.85 + 1.1, side, lv * 13 + c * 5 + (side > 0 ? 3 : 0));
    }
    for (const z of [-3.2, 0.4]) box(shelves, steel, 0.05, 2.5, 0.05, side * 2.2 - side * 0.22, 1.25, z);
  }
  shadowed(shelves);
  shadowed(full);
  root.add(shelves, full);
  // a lone paper band on the second shelf (state.shelvesEmpty)
  const band = box(root, mats.flat("#e8e0c0"), 0.2, 0.01, 0.07, 2.2, 0.93, -1.1);
  band.visible = false;

  // the one cold lamp over the floor logo, its cone
  const lampPos = new THREE.Vector3(VAULT.logo[0], CEIL - 0.1, VAULT.logo[2] + 0.2);
  const lamp = new THREE.PointLight(replica ? "#ffd9a0" : "#cfe6ff", 16, 8, 1.4);
  lamp.position.set(lampPos.x, lampPos.y - 0.4, lampPos.z + 0.4);
  root.add(lamp);
  box(root, mats.flat("#d0d4dc"), 0.5, 0.06, 0.2, lampPos.x, CEIL - 0.1, lampPos.z, 0);
  if (!replica) {
    const decal = new THREE.Mesh(new THREE.PlaneGeometry(1.8, 1.8), new THREE.MeshStandardMaterial({ map: logo(), transparent: true, roughness: 0.35, metalness: 0.6 }));
    decal.rotation.x = -Math.PI / 2;
    decal.position.set(VAULT.logo[0], 0.006, VAULT.logo[2]);
    root.add(decal);
    root.add(lightShaft(lampPos, new THREE.Vector3(VAULT.logo[0], 0.02, VAULT.logo[2]), 0.12, 1.0, "#cfe6ff", 0.12, 32));
  }

  // CCTV camera in the back-right corner with its red LED
  const cam = new THREE.Group();
  box(cam, mats.flat("#2a2c30"), 0.3, 0.18, 0.18, 0, 0, 0);
  const led = new THREE.MeshBasicMaterial({ color: "#ff2a1a", toneMapped: false });
  const ledMesh = new THREE.Mesh(new THREE.SphereGeometry(0.035, 8, 6), led);
  ledMesh.position.set(-0.1, 0.02, 0.1);
  cam.add(ledMesh);
  cam.position.set(...VAULT.cctv);
  cam.lookAt(0, 0.5, 1);
  root.add(cam);

  let tally: THREE.MeshBasicMaterial | null = null;
  const motes: THREE.Points | null = replica ? new THREE.Points(new THREE.BufferGeometry(), new THREE.PointsMaterial({ color: "#fff2c8", size: 0.03, transparent: true, opacity: 0.6, depthWrite: false })) : null;
  const moteBase: number[] = [];
  if (replica) {
    // warehouse around the copy
    const wh = new THREE.Group();
    box(wh, mats.flat("#6a6a6e", { roughness: 0.95 }), 16, 0.1, 18, 0, -0.1, 0);
    box(wh, mats.flat("#3a3a40"), 16, 7, 0.3, 0, 3.5, -8);
    box(wh, mats.flat("#3a3a40"), 0.3, 7, 18, -8, 3.5, 0);
    box(wh, mats.flat("#3a3a40"), 0.3, 7, 18, 8, 3.5, 0);
    box(wh, mats.flat("#3a3a40"), 16, 0.3, 18, 0, 7, 0);
    // scaffold poles and cables
    const pole = mats.flat("#8a8e96", { roughness: 0.4, metalness: 0.5 });
    for (const [x, z] of [[-3.4, 2.2], [-3.4, -2], [3.8, 0.4], [3.8, -3]]) {
      rod(wh, pole, [x, 0, z], [x, 4.6, z], 0.035);
      rod(wh, pole, [x, 2.2, z], [x + (x > 0 ? -1 : 1), 2.2, z], 0.025);
    }
    const cable = mats.flat("#111", { roughness: 0.6 });
    for (let i = 0; i < 4; i++) rod(wh, cable, [-1 + i * 0.7, 0.02, 3.2], [-2.6 + i * 1.3, 0.02, 5.4], 0.015);
    // film camera on a tripod, red tally light
    const [fx, , fz] = REPLICA.camera;
    for (const a of [0, 2.1, 4.2]) rod(wh, pole, [fx, 1.3, fz], [fx + Math.cos(a) * 0.5, 0, fz + Math.sin(a) * 0.5], 0.02);
    box(wh, mats.flat("#16171a", { roughness: 0.5 }), 0.38, 0.28, 0.6, fx, 1.45, fz - 0.1);
    box(wh, mats.flat("#16171a"), 0.2, 0.2, 0.3, fx, 1.62, fz + 0.3);
    const lens = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.12, 0.2, 12), mats.flat("#0a0a0c", { roughness: 0.2 }));
    lens.rotation.x = Math.PI / 2;
    lens.position.set(fx, 1.45, fz - 0.5);
    wh.add(lens);
    tally = new THREE.MeshBasicMaterial({ color: "#ff2a1a", toneMapped: false });
    const tl = new THREE.Mesh(new THREE.SphereGeometry(0.025, 8, 6), tally);
    tl.position.set(fx + 0.12, 1.62, fz - 0.15);
    wh.add(tl);
    // prop table, smoke machine
    const [px, , pz] = REPLICA.table;
    box(wh, mats.textured("tex_wood_planks", "#8a6a4a"), 1.5, 0.05, 0.8, px, 0.9, pz, 1.1);
    for (const sx of [-0.65, 0.65]) for (const sz of [-0.32, 0.32]) rod(wh, pole, [px + sx, 0, pz + sz], [px + sx, 0.9, pz + sz], 0.025);
    box(wh, mats.flat("#2a2c30", { roughness: 0.5 }), 0.5, 0.3, 0.3, 2.2, 0.15, 2.2);
    // work light on a stand with a warm shaft down into the copy
    rod(wh, pole, [-2.6, 0, 3.6], [-2.6, 2.7, 3.6], 0.03);
    box(wh, mats.flat("#2a2c30"), 0.5, 0.35, 0.2, -2.6, 2.8, 3.6);
    box(wh, new THREE.MeshBasicMaterial({ color: new THREE.Color("#ffe2a8").multiplyScalar(1.5), toneMapped: false }), 0.4, 0.25, 0.02, -2.6, 2.8, 3.46);
    const work = new THREE.PointLight("#ffd9a0", 18, 10, 1.3);
    work.position.set(-2.5, 2.7, 3.1);
    wh.add(work);
    wh.add(lightShaft(new THREE.Vector3(-2.6, 2.8, 3.4), new THREE.Vector3(-0.3, 0.1, 0.4), 0.2, 1.5, "#ffd9a0", 0.3, 4));
    shadowed(wh, false, true);
    root.add(wh);
    // dust motes in the shaft: positions drift with the global frame
    const n = 70, r = rng(31);
    for (let i = 0; i < n; i++) moteBase.push(-2.5 + r() * 2.2, 0.3 + r() * 2.4, 0.6 + r() * 2.8, r() * 6.28);
    motes!.geometry.setAttribute("position", new THREE.BufferAttribute(new Float32Array(n * 3), 3));
    motes!.frustumCulled = false;
    root.add(motes!);
  }

  const update = (ctx: WorldCtx) => {
    const f = ctx.frame;
    const empty = !!ctx.state.shelvesEmpty;
    full.visible = !empty || replica;
    band.visible = empty && !replica;
    lamp.intensity = (replica ? 16 : 16 * (ctx.state.lampDim ? 0.55 : 1)) * (1 + 0.025 * Math.sin(f * 0.7));
    led.color.set("#ff2a1a").multiplyScalar(Math.floor(f / 15) % 2 === 0 ? 1.8 : 0.15);
    if (tally) tally.color.set("#ff2a1a").multiplyScalar(f >= (ctx.state.tallyFrom ?? 0) && Math.floor(f / 20) % 2 === 0 ? 1.8 : 0.2);
    if (motes) {
      const p = motes.geometry.getAttribute("position") as THREE.BufferAttribute;
      for (let i = 0; i < p.count; i++) {
        const b = i * 4;
        p.setXYZ(i, moteBase[b] + 0.15 * Math.sin(f * 0.02 + moteBase[b + 3]), moteBase[b + 1] + 0.12 * Math.sin(f * 0.017 + moteBase[b + 3] * 2), moteBase[b + 2] + 0.1 * Math.cos(f * 0.015 + moteBase[b + 3]));
      }
      p.needsUpdate = true;
    }
  };
  return { root, update };
};
