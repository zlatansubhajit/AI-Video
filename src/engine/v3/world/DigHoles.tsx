// Holes: an interior decal darkening towards the centre, a lumpy raised rim of soil and a few loose clods.
import * as THREE from "three";
import { Mats, Piece, WorldCtx, rng } from "./materials";
import { Hole, holeProgress } from "./holes";

const MAX = 200;
const CLODS = 5;

const decalGeo = () => {
  const N = 28;
  const pos: number[] = [0, 0, 0], col: number[] = [];
  const c = (hex: string) => new THREE.Color(hex);
  const push = (cc: THREE.Color) => col.push(cc.r, cc.g, cc.b);
  push(c("#241409"));
  for (const [r, hex] of [[0.6, "#46291a"], [1.0, "#6b4a2c"]] as const) {
    for (let k = 0; k < N; k++) {
      const a = (k / N) * Math.PI * 2;
      pos.push(Math.cos(a) * r, 0, -Math.sin(a) * r);
      push(c(hex));
    }
  }
  const idx: number[] = [];
  for (let k = 0; k < N; k++) {
    const n = (k + 1) % N;
    idx.push(0, 1 + k, 1 + n);
    idx.push(1 + k, 1 + N + k, 1 + N + n, 1 + k, 1 + N + n, 1 + n);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute("color", new THREE.Float32BufferAttribute(col, 3));
  g.setIndex(idx);
  g.computeVertexNormals();
  return g;
};

const rimGeo = () => {
  const g = new THREE.TorusGeometry(1, 0.28, 8, 24);
  g.rotateX(-Math.PI / 2);
  const r = rng(97);
  const p = g.attributes.position as THREE.BufferAttribute;
  const seen = new Map<string, number>();
  for (let i = 0; i < p.count; i++) {
    const key = [p.getX(i), p.getY(i), p.getZ(i)].map((v) => v.toFixed(3)).join();
    let k = seen.get(key);
    if (k === undefined) seen.set(key, (k = 1 + (r() - 0.5) * 0.36));
    const x = p.getX(i), z = p.getZ(i), len = Math.hypot(x, z) || 1;
    const cx = x / len, cz = z / len; // nearest point of the ring's centre line
    p.setXYZ(i, cx + (x - cx) * k, p.getY(i) * k * 0.45 * 1.6, cz + (z - cz) * k);
  }
  g.computeVertexNormals();
  const uv = g.attributes.uv as THREE.BufferAttribute;
  for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * 3, uv.getY(i) * 0.5);
  return g;
};

export const buildHoles = (mats: Mats, holes: () => Hole[]): Piece => {
  const root = new THREE.Group();
  const decal = new THREE.InstancedMesh(decalGeo(), new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 1, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }), MAX);
  const soil = mats.textured("tex_tilled_soil", "#e6d4c0");
  const rim = new THREE.InstancedMesh(rimGeo(), soil, MAX);
  const clod = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1, 0), mats.flat("#6f4526", { flatShading: true }), MAX * CLODS);
  for (const m of [decal, rim, clod]) {
    m.frustumCulled = false;
    m.receiveShadow = true;
    m.count = 0;
  }
  rim.castShadow = true;
  clod.castShadow = true;
  root.add(decal, rim, clod);

  const mx = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), pos = new THREE.Vector3(), sc = new THREE.Vector3();
  const place = (m: THREE.InstancedMesh, i: number, x: number, y: number, z: number, sx: number, sy: number, sz: number, ry = 0) => {
    q.setFromEuler(e.set(0, ry, 0));
    m.setMatrixAt(i, mx.compose(pos.set(x, y, z), q, sc.set(sx, sy, sz)));
  };

  const update = (ctx: WorldCtx) => {
    const list = ctx.state.holesHidden ? [] : holes().filter((h) => (h.hideFrom ?? Infinity) > ctx.frame);
    let n = 0, nc = 0;
    for (let i = 0; i < list.length && n < MAX; i++) {
      const h = list[i];
      const p = holeProgress(h, ctx.frame);
      if (p <= 0.01) continue;
      const rand = rng(Math.round(h.x * 97 + h.z * 131) + 5);
      const turn = rand() * 6.28;
      const inner = h.r * (0.3 + 0.7 * p);
      place(decal, n, h.x, 0.006 + (n % 7) * 0.0004, h.z, inner, 1, inner, turn);
      const R = h.r * (0.35 + 0.75 * p);
      place(rim, n, h.x, 0.0, h.z, R, R * Math.max(0.15, p), R, turn);
      n++;
      for (let k = 0; k < CLODS; k++) {
        const a = rand() * 6.28, d = h.r * (1.25 + rand() * 0.9), s = 0.04 + rand() * 0.05, th = [0.3, 0.5, 0.7][k % 3];
        const ry = rand() * 6.28;
        if (p > th) place(clod, nc++, h.x + Math.cos(a) * d, s * 0.6, h.z + Math.sin(a) * d, s, s * 0.75, s, ry);
      }
    }
    decal.count = rim.count = n;
    clod.count = nc;
    decal.instanceMatrix.needsUpdate = rim.instanceMatrix.needsUpdate = clod.instanceMatrix.needsUpdate = true;
  };
  return { root, update };
};
