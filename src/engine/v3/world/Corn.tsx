// Corn rows for harvest sets: instanced stalks with arching leaves, cobs and tassels, swaying.
import * as THREE from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { Mats, Piece, WorldCtx, rng } from "./materials";

const leaf = (y: number, yaw: number, len: number) => {
  const g = new THREE.PlaneGeometry(0.11, len, 1, 6);
  const p = g.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i < p.count; i++) {
    const t = p.getY(i) / len + 0.5;
    const x = p.getX(i) * (1 - t * 0.9);
    p.setXYZ(i, x, t * len * 0.75 - t * t * len * 0.45, t * len * 0.75);
  }
  g.rotateY(yaw);
  g.translate(0, y, 0);
  return g.toNonIndexed();
};

export const buildCorn = (mats: Mats, spots: [number, number][], height = 1.75): Piece => {
  const root = new THREE.Group();
  const stalk = new THREE.CylinderGeometry(0.018, 0.03, height, 5);
  stalk.translate(0, height / 2, 0);
  const green = mergeGeometries([stalk.toNonIndexed(), ...Array.from({ length: 7 }, (_, k) => leaf(height * (0.18 + 0.1 * k), k * 2.4, 0.75 - 0.03 * k))])!;
  green.computeVertexNormals();
  const cob = new THREE.CylinderGeometry(0.035, 0.05, 0.26, 8);
  cob.rotateZ(-0.35);
  cob.translate(0.075, height * 0.55, 0);
  const tassel = Array.from({ length: 5 }, (_, k) => {
    const t = new THREE.ConeGeometry(0.014, 0.28, 4);
    t.translate(0, 0.14, 0);
    t.rotateZ((k - 2) * 0.28);
    t.rotateY(k * 1.3);
    t.translate(0, height, 0);
    return t.toNonIndexed();
  });
  const yellow = mergeGeometries([cob.toNonIndexed(), ...tassel])!;
  const n = Math.max(1, spots.length);
  const a = new THREE.InstancedMesh(green, mats.flat("#6da83a", { side: THREE.DoubleSide }), n);
  const b = new THREE.InstancedMesh(yellow, mats.flat("#f0c53c"), n);
  for (const m of [a, b]) {
    m.count = spots.length;
    m.castShadow = true;
    m.receiveShadow = true;
    m.frustumCulled = false;
    root.add(m);
  }
  const r = rng(71);
  const plants = spots.map(([x, z]) => ({ x: x + (r() - 0.5) * 0.12, z: z + (r() - 0.5) * 0.12, yaw: r() * 6.28, s: 0.85 + r() * 0.3, phase: r() * 6.28 }));
  const mx = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), p = new THREE.Vector3(), s = new THREE.Vector3();
  const update = (ctx: WorldCtx) => {
    plants.forEach((c, i) => {
      e.set(0.025 * Math.sin(ctx.frame / 19 + c.phase), c.yaw, 0.035 * Math.sin(ctx.frame / 23 + c.phase * 1.7), "ZXY");
      mx.compose(p.set(c.x, 0, c.z), q.setFromEuler(e), s.setScalar(c.s));
      a.setMatrixAt(i, mx);
      b.setMatrixAt(i, mx);
    });
    a.instanceMatrix.needsUpdate = b.instanceMatrix.needsUpdate = true;
  };
  return { root, update };
};
