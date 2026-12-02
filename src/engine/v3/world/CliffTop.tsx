// Cliff-top picnic (two_cups_both_poisoned): a grassy plateau that ends in a rock cliff at z = CLIFF.edgeZ, a
// valley far below, a checked picnic cloth between two seat boulders, a bigger boulder for a third sitter,
// three stone plinths, a bare rock outcrop near the edge and a lone crooked tree that sways on the global frame.
import * as THREE from "three";
import { Mats, Piece, WorldCtx, box, canvasTexture, instances, rng, rod, shadowed } from "./materials";
import { CLIFF } from "./anchors";
import { buildClouds } from "./Clouds";
import { buildBackdrop } from "./Backdrop";
import { buildHills } from "./Hills";
import { buildTrees } from "./Trees";

const checker = () =>
  canvasTexture(256, 256, (g) => {
    g.fillStyle = "#f4efe4";
    g.fillRect(0, 0, 256, 256);
    g.fillStyle = "rgba(200,40,42,0.9)";
    for (let i = 0; i < 8; i++) {
      g.fillRect(i * 32 + 8, 0, 16, 256);
      g.fillRect(0, i * 32 + 8, 256, 16);
    }
  });

/** rocks read their per-vertex shade, so each shared stone material gets one vertex-coloured twin */
const jittered = new Map<THREE.Material, THREE.Material>();
const withVertexColors = (mat: THREE.Material) => {
  let m = jittered.get(mat);
  if (!m) { m = mat.clone(); (m as THREE.MeshStandardMaterial).vertexColors = true; jittered.set(mat, m); }
  return m;
};

/** lumpy rock: a squashed icosahedron with seeded bumps, sitting on the ground (top at y = h) */
const rock = (mat: THREE.Material, seed: number, w: number, h: number, d: number) => {
  const g = new THREE.IcosahedronGeometry(1, 2);
  const p = g.attributes.position as THREE.BufferAttribute;
  const shade = new Float32Array(p.count * 3);
  // the geometry is not indexed: derive the bump from the vertex position so shared corners stay together
  const bump = (x: number, y: number, z: number) => {
    const s = Math.sin(x * 12.9898 + y * 78.233 + z * 37.719 + seed * 4.13) * 43758.5453;
    return s - Math.floor(s);
  };
  for (let i = 0; i < p.count; i++) {
    const k = 0.85 + bump(Math.round(p.getX(i) * 1e3), Math.round(p.getY(i) * 1e3), Math.round(p.getZ(i) * 1e3)) * 0.3;
    const y = p.getY(i);
    p.setXYZ(i, p.getX(i) * w * k, (y < -0.2 ? -0.2 : y) * h * k, p.getZ(i) * d * k);
    shade.fill(0.88 + 0.24 * bump(Math.round(p.getX(i) * 1e3) + 7, Math.round(p.getY(i) * 1e3), Math.round(p.getZ(i) * 1e3)), i * 3, i * 3 + 3);
  }
  g.setAttribute("color", new THREE.BufferAttribute(shade, 3));
  g.computeVertexNormals();
  const m = shadowed(new THREE.Mesh(g, withVertexColors(mat)));
  m.position.y = h * 0.2;
  const o = new THREE.Group();
  o.add(m);
  // flatten the top a little so a seat reads as a seat
  m.scale.y = 0.85;
  return o;
};

const place = (o: THREE.Object3D, x: number, z: number, ry = 0) => {
  o.position.set(x, 0, z);
  o.rotation.y = ry;
  return o;
};

export const buildCliffTop = (mats: Mats): Piece => {
  const root = new THREE.Group();
  const E = CLIFF.edgeZ;
  // shortcut: boulders stay flat grey (tex_cracked_earth reads as brown mud on them); give them a real stone
  // texture when the library has one
  const stone = mats.flat("#a9a49a", { roughness: 0.95 });
  const stoneDark = mats.flat("#8c877e", { roughness: 0.95 });
  // laid-stone plinths: more surface detail than the flat cartoon cards, so the busts and cards pop forward
  const masonry = mats.textured("tex_cobblestone", "#d8d2c6");
  const cliffFace = mats.textured("tex_cracked_earth", "#9c9588");
  const grass = mats.textured("tex_grass", "#b4d88c");

  // plateau: rock block with a grass top; the front face is the cliff
  box(root, cliffFace, 90, 140, 40, 0, -70, E + 20, 3);
  // relief: flat inside the play radius (feet stay planted), rolling toward the far edges, with worn patches
  const topGeo = new THREE.PlaneGeometry(90, 40, 90, 40);
  const tp = topGeo.attributes.position as THREE.BufferAttribute;
  const tint = new Float32Array(tp.count * 3);
  const smooth = (a: number, b: number, v: number) => { const k = Math.min(1, Math.max(0, (v - a) / (b - a))); return k * k * (3 - 2 * k); };
  for (let i = 0; i < tp.count; i++) {
    const x = tp.getX(i), z = E + 20 - tp.getY(i);
    const ramp = smooth(14, 30, Math.hypot(x - CLIFF.cloth[0], z - CLIFF.cloth[2])) * smooth(E, E + 8, z);
    tp.setZ(i, ramp * 0.35 * (Math.sin(x * 0.21 + 1.3) * Math.cos(z * 0.17) + 0.5 * Math.sin(x * 0.47 + z * 0.31)));
    const worn = 0.5 + 0.5 * Math.sin(x * 0.9 + 2.1) * Math.sin(z * 0.8 - 0.7);
    const k = 0.94 + 0.1 * Math.sin(x * 0.33 + z * 0.41) - 0.12 * worn * worn * (0.4 + ramp);
    tint.set([k * 1.02, k, k * 0.92], i * 3);
  }
  topGeo.setAttribute("color", new THREE.BufferAttribute(tint, 3));
  topGeo.computeVertexNormals();
  const grassVC = (grass as THREE.MeshStandardMaterial).clone();
  grassVC.vertexColors = true;
  const top = new THREE.Mesh(topGeo, grassVC);
  top.rotation.x = -Math.PI / 2;
  top.position.set(0, 0.002, E + 20);
  const uv = top.geometry.attributes.uv as THREE.BufferAttribute;
  for (let i = 0; i < uv.count; i++) uv.setXY(i, (uv.getX(i) * 90) / 2.5, (uv.getY(i) * 40) / 2.5); // one grass repeat per 2.5 m
  top.receiveShadow = true;
  root.add(top);
  // a ragged lip of rocks along the edge breaks the straight line
  const r = rng(5);
  for (let x = -14; x < 14; x += 0.9 + r() * 1.2) root.add(place(rock(r() > 0.5 ? stone : stoneDark, 100 + Math.round(x * 10), 0.5 + r() * 0.6, 0.25 + r() * 0.35, 0.4 + r() * 0.3), x, E + 0.15 + r() * 0.2, r() * 3));
  // patches of bare earth
  for (const [x, z, s] of [[1.6, -2.4, 1.4], [-3.2, -1.2, 1.1], [3.6, 1.8, 1.2]] as const) {
    const m = new THREE.Mesh(new THREE.CircleGeometry(s, 20), mats.textured("tex_dirt_path", "#c8a878"));
    m.rotation.x = -Math.PI / 2;
    m.scale.y = 0.6;
    m.position.set(x, 0.004, z);
    m.receiveShadow = true;
    root.add(m);
  }

  // valley floor far below, under the painted backdrop
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(900, 600), mats.textured("tex_grass", "#7fae5c"));
  floor.rotation.x = -Math.PI / 2;
  floor.position.set(0, -110, E - 300);
  root.add(floor);
  const hills = buildHills(mats);
  hills.root.position.y = -70;
  root.add(hills.root);
  const backdrop = buildBackdrop(mats, "cliff_top_backdrop");
  backdrop.root.position.y = -40;
  root.add(backdrop.root);
  const clouds = buildClouds();
  root.add(clouds.root);

  // picnic cloth
  const cloth = new THREE.Mesh(new THREE.PlaneGeometry(1.0, 0.75), new THREE.MeshStandardMaterial({ map: checker(), roughness: 0.95 }));
  cloth.rotation.x = -Math.PI / 2;
  cloth.position.set(CLIFF.cloth[0], 0.008, CLIFF.cloth[2]);
  cloth.receiveShadow = true;
  root.add(cloth);

  // seats: the sitter stands at the anchor, the boulder sits just behind the card (hip at about 0.47 m)
  const seat = (a: [number, number, number], seed: number, w: number) => root.add(place(rock(stone, seed, w, 0.44, 0.2), a[0], a[2] - 0.17, seed));
  seat(CLIFF.seatLeft, 11, 0.34);
  seat(CLIFF.seatRight, 12, 0.34);
  seat(CLIFF.princessRock, 13, 0.45);

  // plinths
  for (const [x, , z] of CLIFF.plinths) {
    box(root, masonry, 0.38, CLIFF.plinthY, 0.38, x, CLIFF.plinthY / 2, z, 0.8);
    box(root, stoneDark, 0.46, 0.06, 0.46, x, CLIFF.plinthY + 0.03, z, 0.8);
    box(root, stoneDark, 0.46, 0.08, 0.46, x, 0.04, z, 0.8);
  }

  // the empty outcrop the genius points at
  const [ox, , oz] = CLIFF.outcrop;
  for (const [dx, dz, w, h, d, s] of [[0, 0, 0.9, 1.2, 0.7, 21], [0.7, 0.2, 0.6, 0.7, 0.5, 22], [-0.6, 0.3, 0.55, 0.55, 0.5, 23], [0.2, -0.5, 0.7, 0.9, 0.5, 24]] as const)
    root.add(place(rock(dx === 0 ? stoneDark : stone, s, w, h, d), ox + dx, oz + dz, s));

  // lone crooked tree near the edge, swaying
  const tree = new THREE.Group();
  const bark = mats.flat("#6e4a30");
  const pts: [number, number, number][] = [[0, 0, 0], [0.15, 0.9, 0], [-0.1, 1.7, 0.05], [0.35, 2.4, 0], [0.1, 3.0, -0.05]];
  for (let i = 0; i < pts.length - 1; i++) rod(tree, bark, pts[i], pts[i + 1], 0.14 - i * 0.025, 7);
  rod(tree, bark, [-0.1, 1.7, 0.05], [-0.8, 2.3, 0.1], 0.06, 6);
  rod(tree, bark, [0.35, 2.4, 0], [0.95, 2.7, 0], 0.05, 6);
  const leaf = (c: string) => mats.flat(c, { roughness: 0.95 });
  tree.add(instances(new THREE.IcosahedronGeometry(1, 2), leaf("#5a9a3a"), [
    { p: [0.1, 3.1, 0], s: [0.7, 0.5, 0.6] }, { p: [-0.8, 2.4, 0.1], s: [0.5, 0.38, 0.45] }, { p: [0.95, 2.8, 0], s: [0.5, 0.36, 0.45] },
  ]));
  tree.add(instances(new THREE.IcosahedronGeometry(1, 2), leaf("#467e2e"), [{ p: [0.45, 2.6, -0.2], s: [0.45, 0.35, 0.4] }]));
  tree.position.set(...CLIFF.tree);
  root.add(tree);

  // tall trees at the sides of the plateau rise through the top third of wide shots (vertical anchors)
  const tall = buildTrees(mats, [[-5.4, -3.4, 5.2], [-7.4, -1.6, 4.4], [5.9, -2.2, 5.6], [7.0, -0.4, 4.6]], 31);
  root.add(tall.root);

  // foreground for wide shots: small rocks and wildflowers between the picnic and the far camera positions,
  // kept out of the corridor where the close cameras stand (|x| < 2.2 for z < 5.2)
  const fr = rng(41);
  const flowers: Parameters<typeof instances>[2][] = [[], [], []];
  for (let i = 0; i < 46; i++) {
    const x = -7 + fr() * 14, z = 2.2 + fr() * 9;
    if (Math.abs(x) < 2.2 && z < 5.2) continue;
    if (fr() < 0.35) root.add(place(rock(fr() > 0.5 ? stone : stoneDark, 300 + i, 0.12 + fr() * 0.25, 0.08 + fr() * 0.14, 0.12 + fr() * 0.2), x, z, fr() * 3));
    else for (let k = 0; k < 7; k++) {
      const s = 0.03 + fr() * 0.025;
      flowers[k % 3].push({ p: [x + (fr() - 0.5) * 0.7, 0.06 + fr() * 0.05, z + (fr() - 0.5) * 0.5], s: [s, s * 0.8, s] });
    }
  }
  const dot = new THREE.IcosahedronGeometry(1, 1);
  ["#f6e04a", "#f4f1ea", "#d77ac9"].forEach((c, i) => root.add(instances(dot, mats.flat(c, { roughness: 0.9 }), flowers[i], false)));

  // grass tufts, kept off the cloth and the seats
  const tuftGeo = new THREE.PlaneGeometry(0.34, 0.24);
  tuftGeo.translate(0, 0.11, 0);
  const tr = rng(77);
  const tufts: Parameters<typeof instances>[2] = [];
  for (let i = 0; i < 620; i++) {
    // the last 260 thicken the foreground zone seen by wide shots
    const x = i < 360 ? -12 + tr() * 24 : -7 + tr() * 14, z = i < 360 ? E + 0.6 + tr() * 16 : 2 + tr() * 9;
    const near = (a: [number, number, number], r: number) => Math.hypot(x - a[0], z - a[2]) < r;
    if (near(CLIFF.cloth, 1.4) || near(CLIFF.princessRock, 0.8) || near(CLIFF.outcrop, 1.3) || CLIFF.plinths.some((q) => near(q, 0.4))) continue;
    const a = tr() * Math.PI, s = 0.7 + tr() * 0.6;
    for (const d of [0, Math.PI / 2]) tufts.push({ p: [x, 0, z], r: [0, a + d, 0], s: [s, s, s] });
  }
  root.add(instances(tuftGeo, mats.cutout("tex_grass_tuft", "#5f9c36"), tufts, false));

  const update = (ctx: WorldCtx) => {
    const g = ctx.state.gust ?? 0;
    tree.rotation.z = 0.025 * Math.sin(ctx.frame / 38) + 0.01 * Math.sin(ctx.frame / 13) - 0.07 * g + 0.025 * g * Math.sin(ctx.frame / 3.5);
    backdrop.update?.(ctx);
    clouds.update?.(ctx);
  };
  return { root, update };
};
