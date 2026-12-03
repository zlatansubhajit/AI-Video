// Walled city and the plain outside it (stopping_150000_soldiers_with_a_lute); city_wall and city_plain are ONE
// set framed from two sides. Metres, default camera looks toward -Z:
//   wall along x (-30..30) at z = CITY.wallZ, 6 m high, 3 m deep, walkway at y 6, crenellated parapet on the -z
//   (plain) edge, low rail on the +z edge. Gate 4 m wide x 4.5 m high at x 0 (leaves swing inward with
//   state.gateOpen 0..1). A two-tier red-pillar gate tower stands on the walkway at x 0 (roof ridge y 11.5).
//   Inside (z > -4.5): 6 m cobbled street, timber houses at x +-5.5, lanterns, a well, two empty stalls.
//   Outside (z < -7.5): dusty plain, dirt road, dry tufts, open to the gradient sky and clouds (the army is ShotDef.army).
import * as THREE from "three";
import { Mats, Piece, WorldCtx, box, canvasTexture, instances, rng, shadowed } from "./materials";
import { buildClouds } from "./Clouds";
import { buildHills } from "./Hills";
import { CITY } from "./anchors";

/** horizontal plane with UVs in repeats of `rep` metres */
const ground = (mat: THREE.Material, w: number, d: number, x: number, z: number, rep: number, y = 0) => {
  const g = new THREE.PlaneGeometry(w, d);
  const uv = g.attributes.uv as THREE.BufferAttribute;
  for (let i = 0; i < uv.count; i++) uv.setXY(i, (uv.getX(i) * w) / rep, (uv.getY(i) * d) / rep);
  const m = new THREE.Mesh(g, mat);
  m.rotation.x = -Math.PI / 2;
  m.position.set(x, y, z);
  m.receiveShadow = true;
  return m;
};

/** a slab tilted about z (one side of a gable roof) */
const slab = (parent: THREE.Object3D, mat: THREE.Material, w: number, d: number, x: number, y: number, z: number, rz: number) => {
  const g = new THREE.Group();
  box(g, mat, w, 0.14, d, 0, 0, 0, 1.5);
  g.position.set(x, y, z);
  g.rotation.z = rz;
  parent.add(g);
};

export const buildCityWall = (mats: Mats): Piece => {
  const root = new THREE.Group();
  const Z = CITY.wallZ;
  // the wall also glows a little by itself, so its shadow side never goes navy under the dramatic presets
  const glow = (m: THREE.MeshStandardMaterial, c: string, k: number) => { const g = m.clone(); g.emissive = new THREE.Color(c); g.emissiveMap = m.map; g.emissiveIntensity = k; return g; };
  const stone = glow(mats.textured("tex_city_wall_stone", "#e6dccd"), "#9a7456", 0.55);
  const stoneDark = mats.flat("#8d8478", { roughness: 0.95 });
  const lacquer = glow(mats.textured("tex_red_lacquer", "#ffffff"), "#8a2a1c", 0.5);
  const wood = glow(mats.textured("tex_wood_planks", "#9a7048"), "#6a4228", 0.4);
  const plaster = glow(mats.textured("tex_plaster_white", "#f0e6d2"), "#8a6a50", 0.45);
  const roofTiles = mats.textured("tex_roof_tiles_grey", "#8d93a3");
  // tower roofs: the grey tile texture, no coloured emissive (the old violet glow read as magenta trim)
  const roofFlat = mats.textured("tex_roof_tiles_grey", "#7c8290");
  const iron = mats.flat("#2a2826", { roughness: 0.6 });

  // ---- wall, lintel over the gate, parapet and inner rail
  box(root, stone, 28, 6, 3, -16, 3, Z, 2);
  box(root, stone, 28, 6, 3, 16, 3, Z, 2);
  box(root, stone, 4.6, 1.5, 3, 0, 5.25, Z, 2);
  box(root, stoneDark, 28, 0.45, 0.16, -16, 6.22, Z + 1.4);
  box(root, stoneDark, 28, 0.45, 0.16, 16, 6.22, Z + 1.4);
  const merlons: Parameters<typeof instances>[2] = [];
  for (let x = -29.4; x <= 29.4; x += 1.4) if (Math.abs(x) > 3.3) merlons.push({ p: [x, 6.4, Z - 1.3], s: [0.85, 0.8, 0.42] });
  root.add(instances(new THREE.BoxGeometry(1, 1, 1), stone, merlons));
  // caps on the merlons, a cornice under the walkway and a plinth at the foot: the wall is never a bare box
  root.add(instances(new THREE.BoxGeometry(1, 1, 1), stoneDark, merlons.map((m) => ({ p: [m.p[0], 6.84, m.p[2]], s: [0.98, 0.1, 0.54] }))));
  for (const s of [-1, 1]) {
    box(root, stoneDark, 28, 0.22, 3.36, s * 16, 5.86, Z);
    box(root, stoneDark, 28, 0.55, 3.5, s * 16, 0.27, Z, 2);
  }
  // gate frame
  for (const s of [-1, 1]) box(root, lacquer, 0.34, 4.6, 0.5, s * 2.17, 2.3, Z, 1);
  box(root, lacquer, 4.7, 0.34, 0.5, 0, 4.57, Z, 1);

  // ---- gate leaves: hinge groups, swing inward (toward +z) with state.gateOpen
  const leaves: THREE.Group[] = [];
  for (const s of [-1, 1]) {
    const hinge = new THREE.Group();
    hinge.position.set(s * 2, 0, Z);
    box(hinge, wood, 2, 4.4, 0.24, -s * 1, 2.2, 0, 1.5);
    const studs: Parameters<typeof instances>[2] = [];
    for (let i = 0; i < 4; i++) for (let j = 0; j < 7; j++) studs.push({ p: [-s * (0.28 + i * 0.48), 0.4 + j * 0.62, 0.13], s: [0.07, 0.07, 0.05] });
    hinge.add(instances(new THREE.SphereGeometry(1, 6, 4), iron, studs, false));
    for (const y of [1.0, 3.4]) box(hinge, iron, 2, 0.12, 0.28, -s * 1, y, 0);
    root.add(hinge);
    leaves.push(hinge);
  }

  // ---- gate tower on the walkway: two tiers, red pillars, grey hipped roofs, ridge y 11.5
  const tower = new THREE.Group();
  tower.position.set(0, 6, Z);
  box(tower, stoneDark, 6.4, 0.3, 4.6, 0, 0.15, 0);
  for (const [px, pz] of [[-2.6, -1.9], [2.6, -1.9], [-2.6, 1.9], [2.6, 1.9]]) box(tower, lacquer, 0.4, 2.9, 0.4, px, 1.75, pz, 1);
  box(tower, plaster, 5.2, 2.5, 0.2, 0, 1.55, -1.9);
  box(tower, plaster, 0.2, 2.5, 3.8, -2.6, 1.55, 0);
  box(tower, plaster, 0.2, 2.5, 3.8, 2.6, 1.55, 0);
  box(tower, lacquer, 6.2, 0.3, 4.5, 0, 3.3, 0, 1);
  const roof = (r: number, h: number, y: number, sz: number) => {
    const m = shadowed(new THREE.Mesh(new THREE.ConeGeometry(r, h, 4, 1), roofFlat));
    m.rotation.y = Math.PI / 4;
    m.scale.z = sz;
    m.position.y = y;
    tower.add(m);
  };
  roof(4.9, 1.2, 3.8, 0.78);
  box(tower, stoneDark, 4.4, 0.25, 3.3, 0, 4.2, 0);
  for (const [px, pz] of [[-1.8, -1.2], [1.8, -1.2], [-1.8, 1.2], [1.8, 1.2]]) box(tower, lacquer, 0.32, 1.15, 0.32, px, 4.9, pz, 1);
  box(tower, plaster, 3.6, 1.0, 0.16, 0, 4.9, -1.2);
  box(tower, lacquer, 4.2, 0.26, 3.1, 0, 5.55, 0, 1);
  roof(3.7, 1.1, 6.2, 0.78);
  root.add(tower);

  // ---- the general's seat on the walkway: a low bench behind him (hip height), a red mat, a tiny tea table
  const [sx0, sy0, sz0] = CITY.wallSeat;
  box(root, wood, 0.9, 0.46, 0.34, sx0, sy0 + 0.23, sz0 - 0.2, 1);
  box(root, mats.flat("#a8322c"), 1.7, 0.03, 1.3, sx0 + 0.3, sy0 + 0.015, sz0 + 0.1);
  box(root, wood, 0.55, 0.36, 0.42, sx0 + 1.1, sy0 + 0.18, sz0 + 0.1, 1);

  // ---- street, inner ground, plain, road
  const cobble = mats.textured("tex_cobblestone", "#ffffff");
  root.add(ground(cobble, 6, 36, 0, Z + 1.5 + 18, 2.5, 0.006));
  root.add(ground(mats.textured("tex_dirt_path", "#c9a876"), 70, 40, 0, Z + 1.5 + 18, 4, 0));
  root.add(ground(mats.textured("tex_cracked_earth", "#f0e6c4"), 500, 420, 0, Z - 1.5 - 210, 4, 0));
  // the road: a soft-edged strip (alpha falls off over its outer quarter) with two darker wheel ruts, never a
  // hard rectangle on the plain (WORLD.md)
  const feather = (tint: string, w: number, x: number, y: number, a: number) => {
    const alpha = canvasTexture(64, 4, (g) => {
      const gr = g.createLinearGradient(0, 0, 64, 0);
      for (const [s, v] of [[0, 0], [0.25, a], [0.75, a], [1, 0]] as const) gr.addColorStop(s, `rgb(${v * 255},${v * 255},${v * 255})`);
      g.fillStyle = gr;
      g.fillRect(0, 0, 64, 4);
    });
    alpha.repeat.set(3 / w, 1);
    const m = mats.textured("tex_dirt_path", tint).clone();
    Object.assign(m, { alphaMap: alpha, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -1 });
    root.add(ground(m, w, 130, x, Z - 1.5 - 65, 3, y));
  };
  feather("#d2a86a", 6.4, 0, 0.008, 1);
  for (const s of [-1, 1]) feather("#8e6a42", 0.55, s * 0.8, 0.01, 0.6);
  // a distant ring of dry hills, hazed into the horizon (the plain never ends in a hard line)
  const hills = buildHills(mats, { tones: ["#c9a874", "#b8986a", "#a89a86"], far: 3.2, haze: 0.55 });
  root.add(hills.root);

  // ---- houses: plaster ground floor, timber upper floor, gabled tile roof, red lanterns under the eaves
  const lanterns: THREE.Mesh[] = [];
  const lamp = mats.flat("#d4281f", { roughness: 0.5, emissive: new THREE.Color("#ff5a20"), emissiveIntensity: 0.45 });
  const house = (x: number, z: number, w: number, d: number, side: 1 | -1) => {
    const g = new THREE.Group();
    g.position.set(x, 0, z);
    box(g, plaster, w, 3, d, 0, 1.5, 0, 2);
    box(g, wood, w + 0.3, 2.6, d + 0.3, 0, 4.3, 0, 2);
    box(g, lacquer, 0.2, 3, 0.2, -side * (w / 2), 1.5, 0, 1);
    for (const dz of [-d / 2 + 0.2, d / 2 - 0.2]) box(g, lacquer, w + 0.4, 0.22, 0.22, 0, 3.05, dz, 1);
    const half = (w + 1.2) / 2, a = 0.5, len = half / Math.cos(a);
    slab(g, roofTiles, len, d + 0.9, -half / 2, 5.95 + 0.25, 0, -a);
    slab(g, roofTiles, len, d + 0.9, half / 2, 5.95 + 0.25, 0, a);
    box(g, lacquer, 0.2, 0.2, d + 0.9, 0, 6.5, 0, 1);
    // door and window facing the street
    box(g, lacquer, 0.1, 2.2, 1.1, -side * (w / 2 + 0.05), 1.1, 0, 1);
    for (const dz of [-d / 2 + 1.1, d / 2 - 1.1]) box(g, iron, 0.1, 0.9, 0.9, -side * (w / 2 + 0.17), 4.3, dz);
    for (const dz of [-d / 2 + 0.8, d / 2 - 0.8]) {
      const l = shadowed(new THREE.Mesh(new THREE.SphereGeometry(0.22, 10, 8), lamp));
      l.scale.set(1, 1.25, 1);
      l.position.set(-side * (w / 2 + 0.35), 3.0, dz);
      g.add(l);
      lanterns.push(l);
      const glow = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex, blending: THREE.AdditiveBlending, depthWrite: false, transparent: true }));
      glow.position.copy(l.position);
      glow.scale.setScalar(1.3);
      g.add(glow);
      glows.push(glow);
    }
    // one warm pool per house front (between its two lanterns): six lights, not twelve
    const pool = new THREE.PointLight("#ffa060", 6, 7, 2);
    pool.position.set(-side * (w / 2 + 0.6), 2.8, 0);
    g.add(pool);
    pools.push(pool);
    root.add(g);
  };
  const glowTex = canvasTexture(64, 64, (g) => {
    const gr = g.createRadialGradient(32, 32, 2, 32, 32, 32);
    gr.addColorStop(0, "rgba(255,190,120,1)");
    gr.addColorStop(1, "rgba(255,120,40,0)");
    g.fillStyle = gr;
    g.fillRect(0, 0, 64, 64);
  });
  const pools: THREE.PointLight[] = [], glows: THREE.Sprite[] = [];
  for (const z of [0.5, 6.5, 12.5]) {
    house(5.6, z, 4.4, 5.2, 1);
    house(-5.6, z, 4.4, 5.2, -1);
  }

  // ---- well and two empty market stalls
  const [wx, , wz] = CITY.well;
  const ring = shadowed(new THREE.Mesh(new THREE.CylinderGeometry(0.7, 0.78, 0.8, 16), stone));
  ring.position.set(wx, 0.4, wz);
  root.add(ring);
  const water = new THREE.Mesh(new THREE.CircleGeometry(0.55, 16), mats.flat("#2b4a6a"));
  water.rotation.x = -Math.PI / 2;
  water.position.set(wx, 0.7, wz);
  root.add(water);
  for (const s of [-1, 1]) box(root, wood, 0.12, 1.6, 0.12, wx + s * 0.65, 1.55, wz, 1);
  slab(root, roofTiles, 0.9, 1.1, wx - 0.4, 2.45, wz, 0.45);
  slab(root, roofTiles, 0.9, 1.1, wx + 0.4, 2.45, wz, -0.45);
  for (const [sx, sz, s] of [[-2.5, 9, 1], [2.5, 11, -1]] as const) {
    box(root, wood, 1.7, 0.1, 0.8, sx, 0.9, sz, 1);
    box(root, wood, 1.6, 0.8, 0.7, sx, 0.4, sz, 1);
    for (const px of [-0.8, 0.8]) box(root, wood, 0.08, 2.0, 0.08, sx + px, 1.0, sz - 0.3 * s, 1);
    slab(root, mats.flat(s > 0 ? "#b8382f" : "#d8c9a0"), 1.9, 1.0, sx, 2.05, sz - 0.3 * s, 0.1 * s);
  }

  // ---- plain dressing: dry tufts, stones, a few boulders (foreground for low shots)
  const r = rng(9);
  const tuft = new THREE.PlaneGeometry(0.34, 0.26);
  tuft.translate(0, 0.12, 0);
  const tufts: Parameters<typeof instances>[2] = [];
  for (let i = 0; i < 700; i++) {
    const x = (r() - 0.5) * 90, z = Z - 2.5 - r() * 70;
    if (Math.abs(x) < 2.3) continue;
    const a = r() * Math.PI, s = 0.8 + r() * 0.8;
    for (const d of [0, Math.PI / 2]) tufts.push({ p: [x, 0, z], r: [0, a + d, 0], s: [s, s, s] });
  }
  // denser tufts along both road shoulders
  for (let i = 0; i < 90; i++) {
    const x = (r() < 0.5 ? -1 : 1) * (2.2 + r() * 1.4), z = Z - 2.5 - r() * 70;
    const a = r() * Math.PI, s = 0.7 + r() * 0.7;
    for (const d of [0, Math.PI / 2]) tufts.push({ p: [x, 0, z], r: [0, a + d, 0], s: [s, s, s] });
  }
  root.add(instances(tuft, mats.cutout("tex_dead_grass_tuft", "#b09a52"), tufts, false));
  const pebbles: Parameters<typeof instances>[2] = [];
  for (let i = 0; i < 160; i++) {
    const s = 0.04 + r() * 0.1;
    pebbles.push({ p: [(r() - 0.5) * 30, s * 0.4, Z - 3 - r() * 45], s: [s, s * 0.6, s] });
  }
  root.add(instances(new THREE.IcosahedronGeometry(1, 0), mats.flat("#9a8a72", { roughness: 1 }), pebbles));

  const clouds = buildClouds();
  root.add(clouds.root);

  const update = (ctx: WorldCtx) => {
    const open = Math.max(0, Math.min(1, ctx.state.gateOpen ?? 0)) * 1.5;
    leaves[0].rotation.y = -open;
    leaves[1].rotation.y = open;
    lanterns.forEach((l, i) => { l.rotation.z = 0.05 * Math.sin(ctx.frame / 30 + i * 1.7); });
    clouds.update?.(ctx);
    hills.update?.(ctx);
    // lanterns are real lights: a warm pool on the walls and street, stronger as the light fades
    for (const p of pools) p.intensity = 6 + 10 * ctx.glow;
    for (const g of glows) (g.material as THREE.SpriteMaterial).opacity = 0.25 + 0.2 * Math.min(1, ctx.glow);
  };
  return { root, update };
};
