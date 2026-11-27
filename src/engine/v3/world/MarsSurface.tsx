// Mars surface: a flat rusty plain with the white shelter dome (airlock tube to +X), a rover and a row of solar
// panels on the left, a big impact crater far right, a dry cracked riverbed winding from the right foreground away
// to the left horizon, scattered rocks, and the painted mesa backdrop. Background motion: low dust drifting.
import * as THREE from "three";
import { Mats, Piece, WorldCtx, box, rng, rod, shadowed } from "./materials";
import { buildBackdrop } from "./Backdrop";
import { puffTexture } from "./Hab";
import { MARS } from "./anchors";

/** centre line of the dry riverbed, [x, z] */
export const RIVER: [number, number][] = [[70, 16], [34, 13], [8, 9.5], [-4, 5], [-12, -4], [-20, -24], [-32, -60], [-48, -120], [-60, -200]];
const RIVER_W = 4.6;

const ground = (mats: Mats) => {
  const g = new THREE.PlaneGeometry(900, 900);
  const uv = g.attributes.uv as THREE.BufferAttribute;
  for (let i = 0; i < uv.count; i++) uv.setXY(i, (uv.getX(i) * 900) / 7, (uv.getY(i) * 900) / 7);
  const tex = mats.map("tex_mars_regolith");
  const m = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ map: tex, color: tex ? "#ffffff" : "#b4532e", roughness: 0.95 }));
  m.rotation.x = -Math.PI / 2;
  m.receiveShadow = true;
  return m;
};

const riverbed = (mats: Mats) => {
  const curve = new THREE.CatmullRomCurve3(RIVER.map(([x, z]) => new THREE.Vector3(x, 0, z)), false, "centripetal");
  const n = 260;
  const len = curve.getLength();
  const pos: number[] = [], uvs: number[] = [], idx: number[] = [];
  for (let i = 0; i <= n; i++) {
    const u = i / n;
    const p = curve.getPointAt(u), t = curve.getTangentAt(u);
    const side = new THREE.Vector3(-t.z, 0, t.x).normalize();
    const w = RIVER_W * (1 + 0.18 * Math.sin(u * 37));
    for (const s of [-1, 1]) {
      pos.push(p.x + side.x * s * w / 2, 0.02, p.z + side.z * s * w / 2);
      uvs.push(((s + 1) / 2) * w / 3.2, (u * len) / 3.2);
    }
    if (i < n) idx.push(i * 2, i * 2 + 2, i * 2 + 1, i * 2 + 1, i * 2 + 2, i * 2 + 3);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute("uv", new THREE.Float32BufferAttribute(uvs, 2));
  g.setIndex(idx);
  g.computeVertexNormals();
  const tex = mats.map("tex_mars_cracked");
  const bed = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ map: tex, color: tex ? "#f2d8c0" : "#d8a070", roughness: 0.95, polygonOffset: true, polygonOffsetFactor: -2 }));
  bed.receiveShadow = true;
  // low banks: a soft lip along both edges
  const root = new THREE.Group();
  root.add(bed);
  const lip = mats.flat("#a24a2a");
  for (const s of [-1, 1]) {
    const pts: THREE.Vector3[] = [];
    for (let i = 0; i <= 120; i++) {
      const u = i / 120;
      const p = curve.getPointAt(u), t = curve.getTangentAt(u);
      const side = new THREE.Vector3(-t.z, 0, t.x).normalize();
      const w = RIVER_W * (1 + 0.18 * Math.sin(u * 37));
      pts.push(p.clone().addScaledVector(side, s * (w / 2 + 0.1)));
    }
    const tube = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 240, 0.22, 6), lip);
    tube.scale.y = 0.35;
    tube.receiveShadow = true;
    root.add(tube);
  }
  return root;
};

export const nearRiver = (x: number, z: number, pad = 0) => RIVER.some(([a, b], i) => {
  if (i === 0) return false;
  const [c, d] = RIVER[i - 1];
  const vx = a - c, vz = b - d, l2 = vx * vx + vz * vz;
  const k = Math.max(0, Math.min(1, ((x - c) * vx + (z - d) * vz) / l2));
  return Math.hypot(x - (c + vx * k), z - (d + vz * k)) < RIVER_W / 2 + 1 + pad;
});

const crater = (mats: Mats) => {
  const C = MARS.crater;
  const prof: THREE.Vector2[] = [];
  const pts: [number, number][] = [[0, 0.08], [C.r * 0.55, 0.15], [C.r * 0.78, 0.6], [C.r * 0.95, 1.8], [C.r * 1.02, 2.3], [C.r * 1.1, 1.9], [C.r * 1.3, 0.6], [C.r * 1.5, 0]];
  for (const [r, y] of pts) prof.push(new THREE.Vector2(r, y));
  const g = new THREE.LatheGeometry(prof, 72);
  const uv = g.attributes.uv as THREE.BufferAttribute;
  for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * 14, uv.getY(i) * 3);
  const tex = mats.map("tex_mars_regolith");
  const m = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ map: tex, color: tex ? "#e8c2a8" : "#a8502c", roughness: 0.95 }));
  m.position.set(C.x, 0, C.z);
  m.receiveShadow = true;
  m.castShadow = true;
  const floor = new THREE.Mesh(new THREE.CircleGeometry(C.r * 0.6, 48), new THREE.MeshStandardMaterial({ map: tex, color: "#b88068", roughness: 0.95 }));
  floor.rotation.x = -Math.PI / 2;
  floor.position.set(C.x, 0.1, C.z);
  const root = new THREE.Group();
  root.add(m, floor);
  return root;
};

const shelter = (mats: Mats) => {
  const D = MARS.dome;
  const root = new THREE.Group();
  const white = mats.flat("#efe9df", { roughness: 0.7 });
  const seam = mats.flat("#b9b3aa", { roughness: 0.7 });
  const shell = new THREE.Mesh(new THREE.SphereGeometry(D.r, 48, 20, 0, Math.PI * 2, 0, Math.PI / 2), white);
  root.add(shell);
  for (let k = 0; k < 6; k++) {
    const arch = new THREE.Mesh(new THREE.TorusGeometry(D.r + 0.01, 0.035, 5, 48, Math.PI), seam);
    arch.rotation.y = (k * Math.PI) / 6;
    root.add(arch);
  }
  for (const y of [1.3, 2.6]) {
    const ring = new THREE.Mesh(new THREE.TorusGeometry(Math.sqrt(D.r * D.r - y * y) + 0.01, 0.035, 5, 64), seam);
    ring.rotation.x = Math.PI / 2;
    ring.position.y = y;
    root.add(ring);
  }
  const base = new THREE.Mesh(new THREE.CylinderGeometry(D.r + 0.25, D.r + 0.35, 0.22, 48), mats.flat("#5d6068"));
  base.position.y = 0.11;
  root.add(base);
  // porthole facing the camera side
  const port = new THREE.Mesh(new THREE.TorusGeometry(0.38, 0.08, 8, 24), mats.flat("#8a8e96"));
  const a = 0.5, el = 0.45;
  port.position.set(Math.sin(a) * Math.cos(el) * D.r, Math.sin(el) * D.r, Math.cos(a) * Math.cos(el) * D.r);
  port.lookAt(port.position.clone().multiplyScalar(2));
  const glass = new THREE.Mesh(new THREE.CircleGeometry(0.36, 24), mats.flat("#2e4f78", { roughness: 0.2, emissive: "#ffb060", emissiveIntensity: 0.2 }));
  glass.position.copy(port.position).multiplyScalar(0.998);
  glass.lookAt(port.position.clone().multiplyScalar(2));
  root.add(port, glass);
  // airlock tube to +X with a round door on the camera side
  const tube = new THREE.Mesh(new THREE.CylinderGeometry(1.05, 1.05, 4.2, 32), white);
  tube.rotation.z = Math.PI / 2;
  tube.position.set(D.r + 1.4, 1.05, 0);
  root.add(tube);
  for (const x of [D.r + 0.2, D.r + 3.4]) {
    const ring = new THREE.Mesh(new THREE.TorusGeometry(1.08, 0.07, 6, 32), seam);
    ring.rotation.y = Math.PI / 2;
    ring.position.set(x, 1.05, 0);
    root.add(ring);
  }
  const end = new THREE.Mesh(new THREE.CylinderGeometry(1.15, 1.15, 0.3, 32), mats.flat("#d9d3c8"));
  end.rotation.z = Math.PI / 2;
  end.position.set(D.r + 3.6, 1.05, 0);
  root.add(end);
  box(root, mats.flat("#5d6068"), 0.5, 0.5, 1.4, D.r + 3.2, 0.25, 0);
  // supply crates
  box(root, mats.flat("#b88a52"), 0.7, 0.6, 0.7, D.r + 0.6, 0.3, 1.6);
  box(root, mats.flat("#4a5a78"), 0.55, 0.45, 0.6, D.r + 1.4, 0.22, 1.7);
  root.position.set(D.x, 0, D.z);
  return shadowed(root);
};

const rover = (mats: Mats) => {
  const R = MARS.rover;
  const root = new THREE.Group();
  const body = mats.flat("#e2d6bf", { roughness: 0.7 });
  box(root, body, 2.8, 0.7, 1.7, 0, 1.0, 0);
  box(root, body, 1.5, 0.7, 1.55, 0.4, 1.7, 0);
  box(root, mats.flat("#2e4f78", { roughness: 0.2 }), 0.05, 0.4, 1.3, 1.17, 1.75, 0);
  box(root, mats.flat("#c0562e"), 2.82, 0.08, 1.72, 0, 0.72, 0);
  const tyre = mats.flat("#3a3634", { roughness: 0.9 });
  const tg = new THREE.CylinderGeometry(0.42, 0.42, 0.34, 20);
  tg.rotateX(Math.PI / 2);
  for (const x of [-1.05, 0, 1.05]) for (const z of [-0.95, 0.95]) {
    const w = shadowed(new THREE.Mesh(tg, tyre));
    w.position.set(x, 0.42, z);
    root.add(w);
  }
  rod(root, mats.flat("#8a8e96"), [-0.9, 1.35, 0.5], [-0.9, 2.4, 0.5], 0.025);
  root.position.set(R.x, 0, R.z);
  root.rotation.y = 0.35;
  return shadowed(root);
};

const solar = (mats: Mats) => {
  const root = new THREE.Group();
  const panel = mats.flat("#2c3c7e", { roughness: 0.35, metalness: 0.2 });
  const grid = mats.flat("#9aa8d8");
  const pole = mats.flat("#8a8e96");
  for (let row = 0; row < 2; row++) for (let i = 0; i < 5; i++) {
    const x = -15 + i * 1.7 + row * 0.6, z = -9.5 + row * 2.2;
    rod(root, pole, [x, 0, z], [x, 0.9, z], 0.04);
    const g = new THREE.Group();
    box(g, panel, 1.5, 0.05, 1.0, 0, 0, 0);
    box(g, grid, 1.5, 0.055, 0.02, 0, 0, 0);
    box(g, grid, 0.02, 0.055, 1.0, 0, 0, 0);
    g.position.set(x, 0.95, z);
    g.rotation.x = 0.55;
    root.add(g);
  }
  return shadowed(root);
};

const rocks = (mats: Mats) => {
  const r = rng(41);
  const geo = new THREE.DodecahedronGeometry(0.5, 0);
  const list: { p: [number, number, number]; r: [number, number, number]; s: [number, number, number] }[] = [];
  const D = MARS.dome, C = MARS.crater;
  for (let i = 0; list.length < 520 && i < 6000; i++) {
    const x = -90 + r() * 180, z = -150 + r() * 175;
    if (Math.hypot(x - D.x, z - D.z) < D.r + 3 || (x > D.x && x < D.x + 11 && Math.abs(z - D.z) < 3)) continue;
    if (Math.hypot(x - C.x, z - C.z) < C.r * 1.6) continue;
    if (Math.hypot(x - MARS.rover.x, z - MARS.rover.z) < 3 || (x > -16 && x < -6 && z > -11 && z < -6)) continue;
    if (nearRiver(x, z)) continue;
    if (Math.abs(x) < 5 && z > -3 && z < 4) continue;
    const near = Math.abs(z) < 25 ? 1 : 2.2;
    const s = (0.12 + r() * r() * 0.6) * near;
    list.push({ p: [x, s * 0.25, z], r: [r() * 3, r() * 3, r() * 3], s: [s, s * (0.55 + r() * 0.4), s * (0.8 + r() * 0.4)] });
  }
  const m = new THREE.InstancedMesh(geo, mats.flat("#8a3a22", { roughness: 0.9 }), list.length);
  const mx = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler();
  list.forEach((t, i) => m.setMatrixAt(i, mx.compose(new THREE.Vector3(...t.p), q.setFromEuler(e.set(...t.r)), new THREE.Vector3(...t.s))));
  m.castShadow = true;
  m.receiveShadow = true;
  m.frustumCulled = false;
  return m;
};

/** low dust wisps drifting slowly to +X, on the global frame */
const dust = () => {
  const root = new THREE.Group();
  const tex = puffTexture();
  const r = rng(88);
  const puffs = Array.from({ length: 34 }, () => {
    const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true, depthWrite: false, color: "#e8b088", opacity: 0.22 }));
    root.add(s);
    return { s, x: -40 + r() * 80, z: -30 + r() * 40, y: 0.3 + r() * 1.2, size: 3 + r() * 5, speed: 0.4 + r() * 0.5 };
  });
  const update = (ctx: WorldCtx) => {
    const t = ctx.frame / 30;
    for (const p of puffs) {
      const x = ((p.x + p.speed * t + 40) % 80 + 80) % 80 - 40;
      p.s.position.set(x, p.y, p.z);
      p.s.scale.set(p.size * 1.6, p.size * 0.5, 1);
    }
  };
  return { root, update };
};

export const buildMarsSurface = (mats: Mats): Piece => {
  const parts: Piece[] = [
    { root: ground(mats) }, { root: riverbed(mats) }, { root: crater(mats) }, { root: shelter(mats) }, { root: rover(mats) },
    { root: solar(mats) }, { root: rocks(mats) }, dust(), buildBackdrop(mats, "mars_surface_backdrop", 260, 96),
  ];
  const root = new THREE.Group();
  for (const p of parts) root.add(p.root);
  return { root, update: (ctx) => parts.forEach((p) => p.update?.(ctx)) };
};
