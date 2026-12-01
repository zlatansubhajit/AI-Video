// Procedural ink limbs: a "noodle" ribbon, a quadratic curve bent by the joint (elbows and knees bend in a smooth
// arc instead of a corner), with a round root cap and a hand dot or foot, rebuilt from the pose every frame. Coordinates are metres in the rig plane.
import * as THREE from "three";

const SEG = 10;
/** samples along the curve */
const N = 14;
const STRIP = 2 * (N + 1);
const VERTS = STRIP + 2 * (SEG + 1);

export class Limb {
  mesh: THREE.Mesh;
  private pos: THREE.BufferAttribute;

  constructor(material: THREE.Material, depth: THREE.Material | null) {
    const g = new THREE.BufferGeometry();
    this.pos = new THREE.BufferAttribute(new Float32Array(VERTS * 3), 3);
    this.pos.setUsage(THREE.DynamicDrawUsage);
    const normals = new Float32Array(VERTS * 3);
    for (let i = 0; i < VERTS; i++) normals[i * 3 + 2] = 1;
    const uv = new Float32Array(VERTS * 2).fill(0.5);
    const index: number[] = [];
    for (let i = 0; i < N; i++) index.push(2 * i, 2 * i + 1, 2 * i + 2, 2 * i + 1, 2 * i + 3, 2 * i + 2);
    for (let f = 0; f < 2; f++) {
      const base = STRIP + f * (SEG + 1);
      for (let k = 0; k < SEG; k++) index.push(base, base + 1 + k, base + 1 + ((k + 1) % SEG));
    }
    g.setAttribute("position", this.pos);
    g.setAttribute("normal", new THREE.BufferAttribute(normals, 3));
    g.setAttribute("uv", new THREE.BufferAttribute(uv, 2));
    g.setIndex(index);
    this.mesh = new THREE.Mesh(g, material);
    this.mesh.frustumCulled = false;
    this.mesh.castShadow = !!depth;
    if (depth) this.mesh.customDepthMaterial = depth;
  }

  /** a = root, b = joint, c = end; thick = line width; endR = radius of the hand dot or foot */
  set(ax: number, ay: number, bx: number, by: number, cx: number, cy: number, thick: number, endR: number, z: number) {
    const p = this.pos;
    let v = 0;
    const put = (x: number, y: number) => p.setXYZ(v++, x, y, z);
    // the joint is the control point: a rounded rubber-hose bend that never bulges past the elbow or knee
    // (forcing the curve through the joint loops wide on sharp bends)
    const qx = bx, qy = by;
    const h = thick * 0.5;
    for (let i = 0; i <= N; i++) {
      const t = i / N, s = 1 - t;
      const x = s * s * ax + 2 * s * t * qx + t * t * cx;
      const y = s * s * ay + 2 * s * t * qy + t * t * cy;
      const dx = s * (qx - ax) + t * (cx - qx), dy = s * (qy - ay) + t * (cy - qy);
      const l = Math.hypot(dx, dy) || 1;
      put(x - (dy / l) * h, y + (dx / l) * h);
      put(x + (dy / l) * h, y - (dx / l) * h);
    }
    const fan = (x: number, y: number, r: number) => {
      put(x, y);
      for (let k = 0; k < SEG; k++) {
        const a = (k / SEG) * Math.PI * 2;
        put(x + r * Math.cos(a), y + r * Math.sin(a));
      }
    };
    fan(ax, ay, h);
    fan(cx, cy, Math.max(endR, h));
    p.needsUpdate = true;
  }
}
