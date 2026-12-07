// Eiffel Tower esplanade (sold_eiffel_tower_twice): the near leg on a stone pier with a giant-rivet bolt plate and
// rust patches, the far right leg, the first-platform arch, the tapering shaft, cobbles, lamp posts, chestnut
// trees and a striped-awning café corner (tables TOWER.cafeA / cafeB). A low golden sun sits beside the shaft.
// Background motion: tree leaves sway (Trees), clouds drift, the sun disc breathes on the global frame.
import * as THREE from "three";
import { Mats, Piece, WorldCtx, box, canvasTexture, merged, rng, rod, rodGeo, shadowed } from "./materials";
import { TOWER } from "./anchors";
import { buildGround } from "./Ground";
import { buildTrees } from "./Trees";
import { buildClouds } from "./Clouds";
import { buildBackdrop } from "./Backdrop";
import { buildHills } from "./Hills";

const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);

/** a lattice column: four corner posts, X braces on every face and a ring each segment, tapering base -> top */
const lattice = (a: THREE.Vector3, b: THREE.Vector3, w0: number, w1: number, seg: number, r0: number): THREE.BufferGeometry[] => {
  const geos: THREE.BufferGeometry[] = [];
  const at = (t: number, sx: number, sz: number) => {
    const w = (w0 + (w1 - w0) * t) / 2;
    return a.clone().lerp(b, t).add(V(sx * w, 0, sz * w));
  };
  const corners: [number, number][] = [[-1, -1], [1, -1], [1, 1], [-1, 1]];
  for (let i = 0; i < seg; i++) {
    const t0 = i / seg, t1 = (i + 1) / seg, r = r0 * (1 - 0.6 * t0);
    for (let c = 0; c < 4; c++) {
      const [sx, sz] = corners[c], [nx, nz] = corners[(c + 1) % 4];
      geos.push(rodGeo(at(t0, sx, sz), at(t1, sx, sz), r, 5));
      geos.push(rodGeo(at(t0, sx, sz), at(t0, nx, nz), r * 0.6, 4));
      geos.push(rodGeo(at(t0, sx, sz), at(t1, nx, nz), r * 0.5, 4));
      geos.push(rodGeo(at(t0, nx, nz), at(t1, sx, sz), r * 0.5, 4));
    }
  }
  return geos;
};

const rust = (seed: number) =>
  canvasTexture(256, 256, (g) => {
    g.clearRect(0, 0, 256, 256);
    const r = rng(seed);
    for (let i = 0; i < 26; i++) {
      const x = 128 + (r() - 0.5) * 150, y = 128 + (r() - 0.5) * 150, rad = 14 + r() * 40;
      const gr = g.createRadialGradient(x, y, 0, x, y, rad);
      gr.addColorStop(0, "rgba(168,82,28,0.85)");
      gr.addColorStop(1, "rgba(168,82,28,0)");
      g.fillStyle = gr;
      g.fillRect(0, 0, 256, 256);
    }
  });

const awning = () =>
  canvasTexture(256, 64, (g) => {
    for (let i = 0; i < 8; i++) {
      g.fillStyle = i % 2 ? "#f4efe4" : "#b02a2e";
      g.fillRect(i * 32, 0, 32, 64);
    }
  });

export const buildTowerBase = (mats: Mats): Piece => {
  const root = new THREE.Group();
  const iron = mats.flat("#5a3a2a", { roughness: 0.8, metalness: 0.2 });
  const stone = mats.textured("tex_cobblestone", "#b8aa94");

  // pier of the near leg (front corner TOWER.pier), the bolt plate with giant rivets on its corner
  const pier = new THREE.Group();
  const [px, pz] = [TOWER.pier[0] - 2, TOWER.pier[2] - 2];
  box(pier, stone, 4.4, 0.5, 4.4, px, 0.25, pz, 1.2);
  box(pier, stone, 4, 2.5, 4, px, 1.75, pz, 1.2);
  box(pier, stone, 4.3, 0.25, 4.3, px, 3.05, pz, 1.2);
  const plate = new THREE.Group();
  plate.position.set(...TOWER.bolt);
  plate.rotation.y = -Math.PI / 4;
  box(plate, mats.flat("#4a3226", { roughness: 0.7, metalness: 0.3 }), 1.5, 1.5, 0.12, 0, 0, 0);
  for (const [x, y] of [[-0.55, -0.55], [0.55, -0.55], [-0.55, 0.55], [0.55, 0.55], [0, 0]]) {
    const rv = shadowed(new THREE.Mesh(new THREE.SphereGeometry(0.14, 12, 8), mats.flat("#6a4a38", { roughness: 0.5, metalness: 0.4 })));
    rv.scale.z = 0.7;
    rv.position.set(x, y, 0.09);
    plate.add(rv);
  }
  pier.add(plate);
  root.add(pier);

  // legs: near (left) and far right, both leaning toward the tower axis
  const c = (px + TOWER.pierR[0] - 2) / 2;
  const legTop = (x: number) => V(x + (c - x) * 0.55, 57, TOWER.axisZ + 4);
  const left = V(px, 3.2, pz), right = V(TOWER.pierR[0] - 2, 3.2, pz);
  const lm = merged(lattice(left, legTop(px), 3.4, 1.8, 24, 0.09), iron);
  const rm = merged(lattice(right, legTop(right.x), 3.4, 1.8, 24, 0.09), iron);
  root.add(lm, rm);
  box(root, stone, 4, 3, 4, TOWER.pierR[0] - 2, 1.5, pz, 1.2);
  // first platform and the arch under it, then the tapering shaft to the top
  const deck = new THREE.Group();
  box(deck, iron, 40, 2.2, 14, c, 57.5, TOWER.axisZ, 1.5);
  const arch = new THREE.Mesh(new THREE.TorusGeometry(15, 0.9, 6, 32, Math.PI), iron);
  arch.position.set(c, 44, pz - 2);
  deck.add(shadowed(arch));
  root.add(deck);
  const shaft = merged(lattice(V(c, 58, TOWER.axisZ), V(c, 160, TOWER.axisZ), 12, 0.8, 60, 0.22), iron);
  root.add(shaft);
  for (const y of [117, 150]) box(root, iron, y > 140 ? 4 : 9, 1.4, y > 140 ? 4 : 9, c, y, TOWER.axisZ);

  // rust patches 4-8 m up the near leg (TOWER.rust), on the leg's front face
  const rt = rust(3);
  for (const [dx, y, s] of [[0, 6, 3.2], [0.6, 4.6, 2.2], [-0.5, 7.6, 2.4]]) {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(s, s), new THREE.MeshBasicMaterial({ map: rt, transparent: true, depthWrite: false, toneMapped: false, opacity: 0.8 }));
    m.position.set(TOWER.rust[0] + dx, y, TOWER.rust[2] + 1.4 + (y - 6) * 0.1);
    root.add(m);
  }

  // café kiosk: striped awning on posts behind the tables
  const cafe = new THREE.Group();
  const [kx, , kz] = TOWER.kiosk;
  box(cafe, mats.textured("tex_plaster_white", "#d8cdb8"), 3.2, 2.6, 1.4, kx, 1.3, kz - 0.7, 1.5);
  const aw = new THREE.Mesh(new THREE.BoxGeometry(3.6, 0.08, 1.6), new THREE.MeshStandardMaterial({ map: awning(), roughness: 0.9 }));
  aw.position.set(kx, 2.45, kz + 0.1);
  aw.rotation.x = 0.22;
  cafe.add(shadowed(aw));
  for (const s of [-1, 1]) rod(cafe, mats.flat("#2a2a2a"), [kx + s * 1.7, 0, kz + 0.8], [kx + s * 1.7, 2.4, kz + 0.8], 0.04);
  const table = mats.flat("#f1ece0", { roughness: 0.6 }), wood = mats.flat("#3a2418");
  for (const [tx, tz] of [TOWER.cafeA, TOWER.cafeB]) {
    const top = shadowed(new THREE.Mesh(new THREE.CylinderGeometry(0.4, 0.4, 0.04, 20), table));
    top.position.set(tx, 0.74, tz);
    cafe.add(top);
    rod(cafe, mats.flat("#2a2a2a"), [tx, 0, tz], [tx, 0.74, tz], 0.03);
    for (const a of [0.6, 2.4, 4.4]) {
      const cx = tx + Math.cos(a) * 0.75, cz = tz + Math.sin(a) * 0.75;
      box(cafe, wood, 0.4, 0.04, 0.4, cx, 0.46, cz);
      box(cafe, wood, 0.4, 0.45, 0.04, cx + Math.cos(a) * 0.19, 0.7, cz + Math.sin(a) * 0.19).rotation.y = -a;
      for (const [lx, lz] of [[-0.17, -0.17], [0.17, -0.17], [-0.17, 0.17], [0.17, 0.17]]) rod(cafe, wood, [cx + lx, 0, cz + lz], [cx + lx, 0.46, cz + lz], 0.015, 4);
    }
  }
  root.add(cafe);

  // iron lamp posts along x = -6 and x = 9
  const lampMat = mats.flat("#26303a", { roughness: 0.55, metalness: 0.4 });
  const lampGlow = new THREE.MeshBasicMaterial({ color: new THREE.Color(2.4, 2, 1.2), toneMapped: false });
  for (const [lx, lz] of [[-6, 1], [-6, -8], [9, 1], [9, -8]]) {
    rod(root, lampMat, [lx, 0, lz], [lx, 3.4, lz], 0.07, 8);
    box(root, lampMat, 0.3, 0.12, 0.3, lx, 0.06, lz);
    const g = new THREE.Mesh(new THREE.SphereGeometry(0.2, 12, 8), lampGlow);
    g.position.set(lx, 3.6, lz);
    root.add(g);
  }

  // low golden sun beside the tower's right side
  const sunMat = new THREE.MeshBasicMaterial({ color: new THREE.Color(3, 2.1, 1.0), toneMapped: false, fog: false });
  const sun = new THREE.Mesh(new THREE.CircleGeometry(9, 32), sunMat);
  sun.position.set(c + 36, 26, -230);
  root.add(sun);

  const world = [
    buildGround(mats, { base: "tex_cobblestone", lawns: [{ x: 0, z: -14, rx: 30, rz: 6 }], tufts: 0 }),
    buildTrees(mats, [[-9, -4, 7], [-9, 6, 6.5], [12, -5, 7.5], [-14, -12, 8], [20, -10, 7]], 21),
    buildHills(mats),
    buildClouds(),
    buildBackdrop(mats, "tower_base_backdrop", 230, 70),
  ];
  for (const p of world) root.add(p.root);
  const update = (ctx: WorldCtx) => {
    sun.scale.setScalar(1 + 0.01 * Math.sin(ctx.frame * 0.05));
    for (const p of world) p.update?.(ctx);
  };
  return { root, update };
};
