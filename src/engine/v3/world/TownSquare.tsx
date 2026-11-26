// Town square: octagonal gazebo with a green roof, brick shop fronts, triangle bunting, picket fence, lawn.
import * as THREE from "three";
import { Mats, Piece, WorldCtx, box, rng, rod, shadowed } from "./materials";
import { buildWindow } from "./Cottage";
import { buildPicketFence } from "./Fences";
import { buildTrees } from "./Trees";
import { GAZEBO } from "./anchors";

const gazebo = (mats: Mats) => {
  const g = new THREE.Group();
  const white = mats.flat("#f6f3ec");
  const { floor, radius } = GAZEBO;
  const base = shadowed(new THREE.Mesh(new THREE.CylinderGeometry(radius, radius + 0.08, floor, 8), mats.textured("tex_wood_planks", "#e8d8c0")));
  base.position.y = floor / 2;
  base.rotation.y = Math.PI / 8;
  g.add(base);
  for (let k = 0; k < 3; k++) box(g, white, 1.5, (floor * (3 - k)) / 3, 0.24, 0, (floor * (3 - k)) / 6, radius * 0.92 + 0.12 + 0.24 * k);
  const post = (k: number) => {
    const a = (k / 8) * Math.PI * 2 + Math.PI / 8;
    return [Math.sin(a) * (radius - 0.14), Math.cos(a) * (radius - 0.14)] as const;
  };
  for (let k = 0; k < 8; k++) {
    const [x, z] = post(k), [nx, nz] = post((k + 1) % 8);
    rod(g, white, [x, floor, z], [x, floor + 2.55, z], 0.07, 8);
    rod(g, white, [x, floor + 2.5, z], [nx, floor + 2.5, nz], 0.07, 4);
    if (z + nz < 1.5) {
      rod(g, white, [x, floor + 0.85, z], [nx, floor + 0.85, nz], 0.045, 4);
      for (let j = 1; j < 6; j++) {
        const t = j / 6;
        rod(g, white, [x + (nx - x) * t, floor, z + (nz - z) * t], [x + (nx - x) * t, floor + 0.85, z + (nz - z) * t], 0.022, 4);
      }
    }
  }
  const green = mats.flat("#3f8f5a", { flatShading: true });
  const roof = shadowed(new THREE.Mesh(new THREE.ConeGeometry(radius + 0.35, 1.15, 8), green));
  roof.position.y = floor + 3.15;
  roof.rotation.y = Math.PI / 8;
  g.add(roof);
  const knob = shadowed(new THREE.Mesh(new THREE.SphereGeometry(0.14, 12, 10), mats.flat("#e8c04a", { metalness: 0.5, roughness: 0.35 })));
  knob.position.y = floor + 3.85;
  g.add(knob);
  g.position.set(GAZEBO.x, 0, GAZEBO.z);
  return g;
};

const building = (mats: Mats, glass: THREE.MeshStandardMaterial[], w: number, h: number, trim: string) => {
  const g = new THREE.Group();
  const D = 3;
  box(g, mats.textured("tex_red_brick"), w, h, D, 0, h / 2, 0, 1.6);
  const white = mats.flat("#efe9dd");
  box(g, white, w + 0.25, 0.22, D + 0.25, 0, h + 0.1, 0);
  box(g, mats.flat(trim), w + 0.1, 0.5, 0.2, 0, 2.45, D / 2 + 0.05);
  const n = Math.max(2, Math.round(w / 1.6));
  for (let i = 0; i < n; i++) {
    const x = -w / 2 + (w * (i + 0.5)) / n;
    glass.push(buildWindow(mats, g, x, 3.55, D / 2, 0.8, 1.1));
    if (h > 5) glass.push(buildWindow(mats, g, x, 5.15, D / 2, 0.8, 1.0));
  }
  box(g, mats.textured("tex_wood_planks", "#b88a60"), 1.1, 2.1, 0.08, -w * 0.22, 1.05, D / 2 + 0.03, 1.2);
  glass.push(buildWindow(mats, g, w * 0.2, 1.35, D / 2, Math.min(2.0, w * 0.36), 1.4));
  return g;
};

export const buildTownSquare = (mats: Mats): Piece => {
  const root = new THREE.Group();
  root.add(gazebo(mats));
  const glass: THREE.MeshStandardMaterial[] = [];
  const spec: [number, number, number, number, string][] = [[-6.6, -9, 5.2, 5.0, "#3f6f8f"], [0, -10.5, 6.4, 6.2, "#8f3f4a"], [6.8, -9, 5.4, 5.4, "#4a7a4f"]];
  for (const [x, z, w, h, trim] of spec) {
    const b = building(mats, glass, w, h, trim);
    b.position.set(x, 0, z);
    root.add(b);
  }
  root.add(buildPicketFence(mats, [[[-12, 1], [-4.5, 1]], [[4.5, 1], [12, 1]]]).root);
  root.add(buildTrees(mats, [[-11, -6, 5], [11.5, -6, 5.5], [-14, 3, 4.5], [14, 2, 4]]).root);

  // bunting: strings of small flags from the gazebo roof outwards
  const colours = ["#e0463c", "#f2c231", "#3a8fd0", "#ffffff", "#4aa85a"];
  const flagGeo = new THREE.BufferGeometry();
  flagGeo.setAttribute("position", new THREE.Float32BufferAttribute([-0.13, 0, 0, 0.13, 0, 0, 0, -0.28, 0], 3));
  flagGeo.computeVertexNormals();
  const flags: { m: THREE.Mesh; phase: number }[] = [];
  const r = rng(61);
  const strings: [THREE.Vector3, THREE.Vector3][] = [
    [new THREE.Vector3(-1.9, 3.05, -0.4), new THREE.Vector3(-7.5, 4.4, -7.3)],
    [new THREE.Vector3(1.9, 3.05, -0.4), new THREE.Vector3(7.5, 4.6, -7.3)],
    [new THREE.Vector3(-1.9, 3.05, -0.4), new THREE.Vector3(-9, 3.8, 1.2)],
    [new THREE.Vector3(1.9, 3.05, -0.4), new THREE.Vector3(9, 3.8, 1.2)],
  ];
  for (const [a, b] of strings) {
    const n = Math.round(a.distanceTo(b) / 0.34);
    let prev = a.clone();
    for (let i = 1; i <= n; i++) {
      const t = i / n;
      const p = a.clone().lerp(b, t);
      p.y -= 0.6 * Math.sin(Math.PI * t);
      rod(root, mats.flat("#4a3a30"), [prev.x, prev.y, prev.z], [p.x, p.y, p.z], 0.008, 3);
      const m = new THREE.Mesh(flagGeo, mats.flat(colours[i % colours.length], { side: THREE.DoubleSide }));
      m.position.copy(p).lerp(prev, 0.5);
      root.add(m);
      flags.push({ m, phase: r() * 6.28 });
      prev = p;
    }
  }
  const update = (ctx: WorldCtx) => {
    for (const f of flags) f.m.rotation.x = 0.22 * Math.sin(ctx.frame / 9 + f.phase);
    for (const g of glass) g.emissiveIntensity = ctx.glow;
  };
  return { root, update };
};
