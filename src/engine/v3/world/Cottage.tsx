// White plaster cottage: grey tiled gable roof, round attic window, sash windows that glow at night,
// plank door and a smoking brick chimney. Front faces +Z, origin at the centre of the floor plan.
import * as THREE from "three";
import { Mats, Piece, WorldCtx, box, shadowed } from "./materials";
import { buildSmoke } from "./Smoke";

const W = 8, D = 6, H = 3.0;
const PITCH = (40 * Math.PI) / 180;

/** a framed window lit from inside at night; returns the glass material to drive */
export const buildWindow = (mats: Mats, parent: THREE.Object3D, x: number, y: number, z: number, w = 1.0, h = 1.2) => {
  const glass = new THREE.MeshStandardMaterial({ color: "#7fb4d8", roughness: 0.2, metalness: 0.1, emissive: new THREE.Color("#ffd27a"), emissiveIntensity: 0 });
  const g = shadowed(new THREE.Mesh(new THREE.PlaneGeometry(w, h), glass), false, true);
  g.position.set(x, y, z + 0.012);
  parent.add(g);
  const frame = mats.flat("#f7f3ea");
  for (const [dx, dy, fw, fh] of [[0, h / 2, w + 0.16, 0.09], [0, -h / 2, w + 0.24, 0.12], [-w / 2, 0, 0.09, h], [w / 2, 0, 0.09, h], [0, 0, 0.05, h], [0, 0, w, 0.05]]) {
    box(parent, frame, fw, fh, 0.07, x + dx, y + dy, z + 0.04);
  }
  return glass;
};

const gableGeo = (width: number, rise: number) => {
  const s = new THREE.Shape();
  s.moveTo(-width / 2, 0);
  s.lineTo(width / 2, 0);
  s.lineTo(0, rise);
  s.closePath();
  return new THREE.ShapeGeometry(s);
};

export const buildCottage = (mats: Mats): Piece => {
  const root = new THREE.Group();
  const wall = mats.textured("tex_plaster_white");
  const trim = mats.flat("#8a6a4a");
  box(root, wall, W, H, D, 0, H / 2, 0, 2.5);

  // gable ends front/back, ridge running along X would hide the gables: the ridge runs along Z
  const rise = (W / 2) * Math.tan(PITCH);
  const gable = gableGeo(W, rise);
  const uv = gable.attributes.uv as THREE.BufferAttribute;
  for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) / 2.5, uv.getY(i) / 2.5);
  for (const [z, ry] of [[D / 2, 0], [-D / 2, Math.PI]] as const) {
    const m = shadowed(new THREE.Mesh(gable, wall));
    m.position.set(0, H, z);
    m.rotation.y = ry;
    root.add(m);
  }
  const roof = mats.textured("tex_roof_tiles_grey");
  const slope = W / 2 / Math.cos(PITCH) + 0.45;
  for (const side of [-1, 1]) {
    const half = new THREE.Group();
    half.position.set(0, H + rise + 0.07, 0);
    half.rotation.z = -side * PITCH;
    box(half, roof, slope, 0.14, D + 0.7, (side * slope) / 2, 0, 0, 3.0);
    box(half, trim, slope + 0.04, 0.16, 0.12, (side * slope) / 2, -0.03, D / 2 + 0.38);
    root.add(half);
  }
  box(root, mats.flat("#6c727e"), 0.3, 0.2, D + 0.78, 0, H + rise + 0.1, 0);

  // round attic window
  const attic = new THREE.MeshStandardMaterial({ color: "#7fb4d8", roughness: 0.2, emissive: new THREE.Color("#ffd27a"), emissiveIntensity: 0 });
  const round = new THREE.Mesh(new THREE.CircleGeometry(0.42, 24), attic);
  round.position.set(0, H + rise * 0.38, D / 2 + 0.012);
  root.add(round);
  const ring = shadowed(new THREE.Mesh(new THREE.TorusGeometry(0.43, 0.055, 8, 28), mats.flat("#f7f3ea")));
  ring.position.copy(round.position);
  root.add(ring);
  box(root, mats.flat("#f7f3ea"), 0.84, 0.045, 0.04, 0, round.position.y, D / 2 + 0.035);
  box(root, mats.flat("#f7f3ea"), 0.045, 0.84, 0.04, 0, round.position.y, D / 2 + 0.035);

  const glass = [attic];
  for (const x of [-2.9, -1.6, 1.6, 2.9]) glass.push(buildWindow(mats, root, x, 1.75, D / 2, 0.82, 1.15));

  // door
  box(root, mats.textured("tex_wood_planks", "#c9a27c"), 1.05, 2.15, 0.1, 0, 1.075 + 0.4, D / 2 + 0.03, 1.2);
  box(root, trim, 1.25, 0.12, 0.14, 0, 2.62, D / 2 + 0.05);
  const knob = new THREE.Mesh(new THREE.SphereGeometry(0.045, 10, 8), mats.flat("#d9b45a", { metalness: 0.6, roughness: 0.35 }));
  knob.position.set(0.34, 1.45, D / 2 + 0.11);
  root.add(knob);

  // chimney
  box(root, mats.textured("tex_red_brick"), 0.65, 2.0, 0.65, -2.3, H + rise * 0.62, -0.6, 1.2);
  box(root, mats.flat("#7d6a60"), 0.82, 0.14, 0.82, -2.3, H + rise * 0.62 + 1.05, -0.6);
  const smoke = buildSmoke();
  smoke.root.position.set(-2.3, H + rise * 0.62 + 1.3, -0.6);
  root.add(smoke.root);

  const update = (ctx: WorldCtx) => {
    for (const g of glass) g.emissiveIntensity = ctx.glow;
    smoke.update!(ctx);
  };
  return { root, update };
};
