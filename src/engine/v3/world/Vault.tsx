// The casino's steel vault (location vault) and its film-set copy in a warehouse (vault_replica). Metres, a default
// camera looks toward -Z. The room is the same in both: x -2.6..2.6, z +3 (front) .. -6 (back), ceiling 3.2, steel
// panel walls with rivets, banded cash stacked on shelves along both side walls (it shines), a thick round vault door
// swung open in the back wall at z = VAULT.doorZ (a dim corridor behind it), a CCTV camera in the back-right corner.
//   real vault: the front wall is shut, the gold crown logo lies on the floor at VAULT.logo, one cold lamp over it.
//   replica: no logo and no front wall (the open side faces the film camera on a tripod at REPLICA.camera); the
//   other three walls have plywood bracing on their outside; around it a warehouse (concrete, brick, corrugated
//   walls, trusses, scaffold, flight cases, two work lights with warm shafts, a prop table at REPLICA.table).
// Background motion (global frame): the lamp breathes, cash glints twinkle, LEDs blink, dust motes drift in the shaft.
import * as THREE from "three";
import { Mats, Piece, WorldCtx, box, canvasTexture, rng, rod, shadowed } from "./materials";
import { REPLICA, VAULT } from "./anchors";
import { lightShaft } from "./Vfx";

const HW = 2.6, FRONT = VAULT.front, BACK = -6, CEIL = 3.2;

const steelTex = () =>
  canvasTexture(256, 256, (g) => {
    g.fillStyle = "#77808c";
    g.fillRect(0, 0, 256, 256);
    g.strokeStyle = "#4e5662";
    g.lineWidth = 3;
    g.strokeRect(2, 2, 252, 252);
    g.strokeRect(2, 2, 126, 252);
    g.fillStyle = "#98a2ae";
    for (const [x, y] of [[10, 10], [118, 10], [136, 10], [246, 10], [10, 246], [118, 246], [136, 246], [246, 246], [10, 128], [118, 128], [136, 128], [246, 128]]) {
      g.beginPath();
      g.arc(x, y, 4, 0, Math.PI * 2);
      g.fill();
    }
    const grd = g.createLinearGradient(0, 0, 256, 0);
    grd.addColorStop(0, "rgba(255,255,255,0.12)");
    grd.addColorStop(1, "rgba(0,0,0,0.12)");
    g.fillStyle = grd;
    g.fillRect(0, 0, 256, 256);
  });

const wheelTex = () =>
  canvasTexture(512, 512, (g) => {
    g.fillStyle = "#7d8693";
    g.fillRect(0, 0, 512, 512);
    g.strokeStyle = "#444c58";
    g.lineWidth = 10;
    g.beginPath();
    g.arc(256, 256, 236, 0, Math.PI * 2);
    g.stroke();
    g.lineWidth = 22;
    g.strokeStyle = "#5a636f";
    for (let a = 0; a < 6; a++) {
      g.beginPath();
      g.moveTo(256, 256);
      g.lineTo(256 + Math.cos(a * 1.047 + 0.3) * 200, 256 + Math.sin(a * 1.047 + 0.3) * 200);
      g.stroke();
    }
    g.fillStyle = "#a8b0bc";
    g.beginPath();
    g.arc(256, 256, 56, 0, Math.PI * 2);
    g.fill();
    g.fillStyle = "#e8b83a";
    g.beginPath();
    g.arc(256, 256, 24, 0, Math.PI * 2);
    g.fill();
    g.fillStyle = "#c0c8d2";
    for (let a = 0; a < 16; a++) {
      g.beginPath();
      g.arc(256 + Math.cos(a * 0.3927) * 226, 256 + Math.sin(a * 0.3927) * 226, 9, 0, Math.PI * 2);
      g.fill();
    }
  });

const logo = () =>
  canvasTexture(256, 256, (g) => {
    g.clearRect(0, 0, 256, 256);
    g.strokeStyle = "#e8b83a";
    g.lineWidth = 14;
    g.beginPath();
    g.arc(128, 128, 112, 0, Math.PI * 2);
    g.stroke();
    g.fillStyle = "#e8b83a";
    g.fillRect(70, 150, 116, 22);
    g.beginPath();
    g.moveTo(70, 150); g.lineTo(62, 96); g.lineTo(98, 124); g.lineTo(128, 82); g.lineTo(158, 124); g.lineTo(194, 96); g.lineTo(186, 150);
    g.closePath();
    g.fill();
    for (const [x, y] of [[62, 92], [128, 78], [194, 92]]) {
      g.beginPath();
      g.arc(x, y, 8, 0, Math.PI * 2);
      g.fill();
    }
  });

const ply = () =>
  canvasTexture(128, 128, (g) => {
    g.fillStyle = "#c79a5c";
    g.fillRect(0, 0, 128, 128);
    const r = rng(3);
    for (let i = 0; i < 40; i++) {
      g.strokeStyle = `rgba(120,80,40,${0.15 + r() * 0.2})`;
      g.beginPath();
      g.moveTo(0, r() * 128);
      g.bezierCurveTo(40, r() * 128, 80, r() * 128, 128, r() * 128);
      g.stroke();
    }
  });

export const buildVault = (mats: Mats, replica = false): Piece => {
  const root = new THREE.Group();
  const shell = new THREE.Group();
  const sTex = steelTex();
  sTex.wrapS = sTex.wrapT = THREE.RepeatWrapping;
  sTex.repeat.set(0.5, 0.5);
  const steelWall = new THREE.MeshStandardMaterial({ map: sTex, roughness: 0.5, metalness: 0.3 });
  const floorM = mats.flat("#2a2d34", { roughness: 0.4, metalness: 0.2 });
  const len = FRONT - BACK;
  box(shell, floorM, 2 * HW, 0.1, len, 0, -0.05, (FRONT + BACK) / 2);
  box(shell, steelWall, 2 * HW, 0.2, len, 0, CEIL + 0.1, (FRONT + BACK) / 2);
  for (const s of [-1, 1]) box(shell, steelWall, 0.2, CEIL, len, s * (HW + 0.1), CEIL / 2, (FRONT + BACK) / 2);
  // back wall with a round opening (radius 1.2, centre y 1.25): four blocks around it
  const r0 = 1.2, cy = 1.25, bz = VAULT.doorZ - 0.2;
  const sideW = HW - r0;
  box(shell, steelWall, sideW, CEIL, 0.5, -(r0 + sideW / 2), CEIL / 2, bz);
  box(shell, steelWall, sideW, CEIL, 0.5, r0 + sideW / 2, CEIL / 2, bz);
  box(shell, steelWall, 2 * r0, CEIL - cy - r0 + 0.01, 0.5, 0, CEIL - (CEIL - cy - r0) / 2, bz);
  box(shell, steelWall, 2 * r0, cy - r0 + 0.01, 0.5, 0, (cy - r0) / 2, bz);
  // the thick rim round the opening and the corridor behind it
  const rim = new THREE.Mesh(new THREE.TorusGeometry(r0 + 0.06, 0.15, 12, 40), mats.flat("#8c929c", { roughness: 0.3, metalness: 0.6 }));
  rim.position.set(0, cy, bz + 0.26);
  shell.add(rim);
  const cor = new THREE.Group();
  const corM = mats.flat("#2a303a", { roughness: 0.6, metalness: 0.3 });
  box(cor, corM, 2 * HW, 0.2, 6, 0, CEIL + 0.1 - 0.4, bz - 3.2);
  box(cor, floorM, 2 * HW, 0.1, 6, 0, -0.05, bz - 3.2);
  for (const s of [-1, 1]) box(cor, corM, 0.2, CEIL - 0.4, 6, s * (HW + 0.1), (CEIL - 0.4) / 2, bz - 3.2);
  box(cor, corM, 2 * HW, CEIL, 0.2, 0, CEIL / 2, bz - 6.2);
  shell.add(cor);
  // the door slab swung open on its right-hand hinge: a thick disc, spoked wheel on the face that shows
  const hingeX = r0 + 0.25;
  const door = new THREE.Group();
  const slab = new THREE.Mesh(new THREE.CylinderGeometry(r0 + 0.02, r0 + 0.02, 0.5, 36), [mats.flat("#6f7782", { roughness: 0.35, metalness: 0.6 }), new THREE.MeshStandardMaterial({ map: wheelTex(), roughness: 0.4, metalness: 0.5 }), mats.flat("#4a525e", { roughness: 0.5, metalness: 0.4 })]);
  slab.rotation.x = Math.PI / 2;
  slab.position.set(-hingeX, cy, 0);
  door.add(slab);
  const hingeBar = box(door, mats.flat("#4a525e", { roughness: 0.4, metalness: 0.5 }), 0.2, 2.6, 0.3, 0, cy, 0);
  void hingeBar;
  door.position.set(hingeX, 0, bz + 0.45);
  door.rotation.y = -1.1;
  shell.add(door);
  if (!replica) box(shell, steelWall, 2 * HW, CEIL, 0.2, 0, CEIL / 2, FRONT + 0.1);
  shadowed(shell, false, true);
  root.add(shell);

  // cash shelves along both side walls: five levels, deep stacks of banded bricks (a green/gold shine)
  const steel = mats.flat("#5a606a", { roughness: 0.5, metalness: 0.3 });
  const shelves = new THREE.Group();
  const full = new THREE.Group();
  const greens = ["#4f9a58", "#5bb064", "#44894e"];
  const band = mats.flat("#e8e0c0");
  const brickGeo = new THREE.BoxGeometry(0.26, 0.11, 0.2);
  for (const side of [-1, 1]) {
    for (let lv = 0; lv < 5; lv++) {
      const y = 0.4 + lv * 0.52;
      box(shelves, steel, 0.55, 0.04, 8.2, side * 2.25, y, -1.5);
      for (let i = 0; i < 20; i++) {
        const r = rng(lv * 31 + i * 7 + (side > 0 ? 5 : 0));
        for (let j = 0; j < 2; j++) {
          const b = new THREE.Mesh(brickGeo, mats.flat(greens[Math.floor(r() * 3)], { roughness: 0.55 }));
          b.position.set(side * (2.12 + j * 0.27 * 0.9 - 0.05), y + 0.075, -5.4 + i * 0.39);
          b.rotation.y = (r() - 0.5) * 0.05;
          b.castShadow = true;
          full.add(b);
          const bd = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.112, 0.205), band);
          bd.position.copy(b.position);
          full.add(bd);
        }
      }
    }
    for (const z of [-5.6, -1.5, 2.4]) box(shelves, steel, 0.06, 2.7, 0.06, side * 2.0, 1.35, z);
  }
  shadowed(shelves);
  root.add(shelves, full);
  const paperBand = box(root, band, 0.2, 0.01, 0.07, 2.2, 0.93, -1.1);
  paperBand.visible = false;
  // cash glints: little four-point stars that twinkle on the stacks
  const glints: THREE.Sprite[] = [];
  const star = canvasTexture(64, 64, (g) => {
    const gr = g.createRadialGradient(32, 32, 1, 32, 32, 30);
    gr.addColorStop(0, "rgba(255,255,230,1)");
    gr.addColorStop(0.2, "rgba(255,230,140,0.7)");
    gr.addColorStop(1, "rgba(255,220,100,0)");
    g.fillStyle = gr;
    g.fillRect(0, 0, 64, 64);
    g.fillStyle = "rgba(255,255,230,0.9)";
    g.fillRect(30, 2, 4, 60);
    g.fillRect(2, 30, 60, 4);
  });
  const gr = rng(9);
  for (let i = 0; i < 24; i++) {
    const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: star, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: 0 }));
    const side = i % 2 ? 1 : -1;
    sp.position.set(side * 1.95, 0.5 + gr() * 2.3, -5 + gr() * 7.5);
    sp.scale.setScalar(0.1 + gr() * 0.08);
    root.add(sp);
    glints.push(sp);
  }
  root.add(Object.assign(new THREE.Group(), {}));

  // the cold lamp over the floor, the logo and its cone (real vault); a work lamp in the replica
  const lampPos = new THREE.Vector3(VAULT.logo[0], CEIL - 0.1, VAULT.logo[2]);
  const lamp = new THREE.PointLight(replica ? "#ffe0b0" : "#cfe6ff", 18, 10, 1.4);
  lamp.position.set(lampPos.x, lampPos.y - 0.5, lampPos.z + 0.6);
  root.add(lamp);
  const fill = new THREE.PointLight("#ffe9c0", 7, 9, 1.4);
  fill.position.set(0, 2.5, -4);
  root.add(fill);
  box(root, mats.flat("#d0d4dc"), 0.6, 0.06, 0.24, lampPos.x, CEIL - 0.1, lampPos.z, 0);
  if (!replica) {
    const decal = new THREE.Mesh(new THREE.PlaneGeometry(2.2, 2.2), new THREE.MeshStandardMaterial({ map: logo(), transparent: true, roughness: 0.3, metalness: 0.6 }));
    decal.rotation.x = -Math.PI / 2;
    decal.position.set(VAULT.logo[0], 0.006, VAULT.logo[2]);
    root.add(decal);
    root.add(lightShaft(lampPos, new THREE.Vector3(VAULT.logo[0], 0.02, VAULT.logo[2]), 0.14, 1.2, "#cfe6ff", 0.14, 32));
  }
  // red emergency lamp in the corridor behind the door
  const emerg = new THREE.PointLight("#ff3a2a", 3, 6, 1.5);
  emerg.position.set(0, 2.4, bz - 3);
  root.add(emerg);

  // CCTV camera in the back-right corner, red LED
  const cam = new THREE.Group();
  box(cam, mats.flat("#2a2c30"), 0.34, 0.2, 0.2, 0, 0, 0);
  const led = new THREE.MeshBasicMaterial({ color: "#ff2a1a", toneMapped: false });
  const ledMesh = new THREE.Mesh(new THREE.SphereGeometry(0.04, 8, 6), led);
  ledMesh.position.set(-0.12, 0.03, 0.11);
  cam.add(ledMesh);
  cam.position.set(...VAULT.cctv);
  cam.lookAt(-0.5, 0.3, 1);
  root.add(cam);

  let tally: THREE.MeshBasicMaterial | null = null;
  const moteBase: number[] = [];
  let motes: THREE.Points | null = null;
  if (replica) {
    // plywood bracing on the outside of the three closed walls
    const plyMat = new THREE.MeshStandardMaterial({ map: ply(), roughness: 0.9 });
    const bracing = new THREE.Group();
    box(bracing, plyMat, 0.12, CEIL + 0.5, len + 0.4, -HW - 0.26, (CEIL + 0.5) / 2, (FRONT + BACK) / 2);
    box(bracing, plyMat, 0.12, CEIL + 0.5, len + 0.4, HW + 0.26, (CEIL + 0.5) / 2, (FRONT + BACK) / 2);
    box(bracing, plyMat, 2 * HW + 0.8, CEIL + 0.5, 0.12, 0, (CEIL + 0.5) / 2, BACK - 0.56);
    const stud = mats.flat("#b08850");
    for (let z = BACK; z <= FRONT; z += 1.5) for (const s of [-1, 1]) box(bracing, stud, 0.1, CEIL + 0.5, 0.1, s * (HW + 0.36), (CEIL + 0.5) / 2, z);
    // one raking brace, on the right: a left one crossed the prop table and whoever stands behind it
    rod(bracing, stud, [HW + 0.4, 0, FRONT + 0.2], [HW + 1.6, 2.4, FRONT + 2.4], 0.05);
    root.add(shadowedGroup(bracing));
    // the warehouse: concrete floor, corrugated walls, a brick wall, trusses
    const wh = new THREE.Group();
    const conc = mats.flat("#6a6c70", { roughness: 0.95 });
    box(wh, conc, 36, 0.1, 36, 0, -0.12, 0);
    const corrug = mats.flat("#555a66", { roughness: 0.6, metalness: 0.3 });
    box(wh, corrug, 36, 9, 0.4, 0, 4.5, -16);
    box(wh, corrug, 0.4, 9, 36, 16, 4.5, 0);
    box(wh, mats.textured("tex_red_brick", "#7a4a3a"), 0.4, 9, 36, -16, 4.5, 0);
    box(wh, corrug, 36, 9, 0.4, 0, 4.5, 16);
    box(wh, mats.flat("#3a3d46"), 36, 0.4, 36, 0, 9, 0);
    const truss = mats.flat("#2a2c34", { roughness: 0.6, metalness: 0.4 });
    for (let x = -14; x <= 14; x += 4.5) {
      box(wh, truss, 0.25, 0.4, 34, x, 8.4, 0);
      rod(wh, truss, [x, 8.4, -14], [x, 6.6, -2], 0.07);
      rod(wh, truss, [x, 8.4, 14], [x, 6.6, 2], 0.07);
    }
    const pole = mats.flat("#8a8e96", { roughness: 0.4, metalness: 0.5 });
    // scaffold tower and flight cases
    for (const [x, z] of [[5.6, -3], [7.2, -3], [5.6, -1.4], [7.2, -1.4]]) rod(wh, pole, [x, 0, z], [x, 4.8, z], 0.04);
    for (let y = 1; y <= 4; y++) for (const z of [-3, -1.4]) rod(wh, pole, [5.6, y, z], [7.2, y, z], 0.03);
    for (const [x, z, w, h] of [[-6.4, 6.4, 1.2, 0.8], [6.6, 4.2, 1.4, 0.9], [7.6, 5.6, 1.0, 0.7], [-7.4, 2.6, 1.3, 1.0]]) {
      box(wh, mats.flat("#2a2c32", { roughness: 0.5 }), w, h, 0.8, x, h / 2, z);
      box(wh, mats.flat("#9aa0aa", { metalness: 0.5, roughness: 0.4 }), w + 0.04, 0.05, 0.84, x, h * 0.55, z);
    }
    const cable = mats.flat("#111", { roughness: 0.6 });
    for (let i = 0; i < 5; i++) rod(wh, cable, [-1 + i * 0.8, 0.02, FRONT + 0.8], [-3 + i * 1.6, 0.02, FRONT + 4.6], 0.016);
    // film camera on a tripod pointing into the vault, red tally light
    const [fx, , fz] = REPLICA.camera;
    for (const a of [0.3, 2.4, 4.5]) rod(wh, pole, [fx, 1.3, fz], [fx + Math.cos(a) * 0.55, 0, fz + Math.sin(a) * 0.55], 0.02);
    box(wh, mats.flat("#16171a", { roughness: 0.5 }), 0.42, 0.3, 0.64, fx, 1.5, fz);
    box(wh, mats.flat("#2a2c30"), 0.22, 0.22, 0.34, fx, 1.7, fz + 0.3);
    const lens = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.13, 0.24, 12), mats.flat("#0a0a0c", { roughness: 0.2 }));
    lens.rotation.x = Math.PI / 2;
    lens.position.set(fx, 1.5, fz - 0.45);
    wh.add(lens);
    tally = new THREE.MeshBasicMaterial({ color: "#ff2a1a", toneMapped: false });
    const tl = new THREE.Mesh(new THREE.SphereGeometry(0.03, 8, 6), tally);
    tl.position.set(fx + 0.14, 1.66, fz - 0.12);
    wh.add(tl);
    // prop table, smoke machine
    const [px, , pz] = REPLICA.table;
    box(wh, mats.textured("tex_wood_planks", "#8a6a4a"), 1.7, 0.06, 0.9, px, 0.9, pz, 1.1);
    for (const sx of [-0.75, 0.75]) for (const sz of [-0.36, 0.36]) rod(wh, pole, [px + sx, 0, pz + sz], [px + sx, 0.9, pz + sz], 0.025);
    box(wh, mats.flat("#2a2c30", { roughness: 0.5 }), 0.6, 0.34, 0.34, 3.4, 0.17, 6.2);
    // two work lights on stands with warm shafts into the vault's open side
    for (const [lx, lz, ty] of [[-3.6, 5.8, 0.4], [4.2, 5.2, 0.4]] as [number, number, number][]) {
      rod(wh, pole, [lx, 0, lz], [lx, 2.7, lz], 0.03);
      box(wh, mats.flat("#2a2c30"), 0.6, 0.4, 0.2, lx, 2.85, lz);
      box(wh, new THREE.MeshBasicMaterial({ color: new THREE.Color("#ffe2a8").multiplyScalar(1.6), toneMapped: false }), 0.5, 0.3, 0.02, lx, 2.85, lz - 0.12);
      const wl = new THREE.PointLight("#ffd9a0", 16, 12, 1.3);
      wl.position.set(lx, 2.7, lz - 0.6);
      wh.add(wl);
      wh.add(lightShaft(new THREE.Vector3(lx, 2.85, lz - 0.2), new THREE.Vector3(lx * 0.2, ty, 2.0), 0.2, 1.7, "#ffd9a0", 0.26, 4));
    }
    shadowed(wh, false, true);
    root.add(wh);
    motes = new THREE.Points(new THREE.BufferGeometry(), new THREE.PointsMaterial({ color: "#fff2c8", size: 0.03, transparent: true, opacity: 0.6, depthWrite: false }));
    const n = 90, r = rng(31);
    for (let i = 0; i < n; i++) moteBase.push(-3 + r() * 6, 0.4 + r() * 2.6, 2 + r() * 3.5, r() * 6.28);
    motes.geometry.setAttribute("position", new THREE.BufferAttribute(new Float32Array(n * 3), 3));
    motes.frustumCulled = false;
    root.add(motes);
  }

  const update = (ctx: WorldCtx) => {
    const f = ctx.frame;
    const empty = !!ctx.state.shelvesEmpty;
    full.visible = !empty || replica;
    paperBand.visible = empty && !replica;
    lamp.intensity = (replica ? 20 : 18 * (ctx.state.lampDim ? 0.55 : 1)) * (1 + 0.025 * Math.sin(f * 0.7));
    led.color.set("#ff2a1a").multiplyScalar(Math.floor(f / 15) % 2 === 0 ? 1.8 : 0.15);
    if (tally) tally.color.set("#ff2a1a").multiplyScalar(f >= (ctx.state.tallyFrom ?? 0) && Math.floor(f / 20) % 2 === 0 ? 1.8 : 0.2);
    emerg.intensity = 3 * (0.7 + 0.3 * Math.sin(f * 0.2));
    glints.forEach((g, i) => {
      const on = full.visible;
      const ph = (f * 0.045 + i * 0.83) % 1;
      (g.material as THREE.SpriteMaterial).opacity = on ? Math.max(0, Math.sin(ph * Math.PI)) ** 6 : 0;
    });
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

const shadowedGroup = <T extends THREE.Object3D>(g: T): T => shadowed(g, true, true);
