// Procedural ink limbs: a "noodle" ribbon bent at the joint: a smooth rubber-hose arc by default, or straight
// segments meeting in a small rounded corner (`round` < 1: a real knee on a seated or kneeling leg), with a round root cap and a hand dot or foot, rebuilt from the pose every frame. Coordinates are metres in the rig plane.
import * as THREE from "three";

const SEG = 10;
/** samples along the curve */
const N = 24;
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

  /** a = root, b = joint, c = end; thick = line width; endR = radius of the hand dot or foot; round = the corner
   *  radius as a share of the shorter segment (1 = the joint is the control point of one arc through the limb) */
  set(ax: number, ay: number, bx: number, by: number, cx: number, cy: number, thick: number, endR: number, z: number, round = 1) {
    const p = this.pos;
    let v = 0;
    const put = (x: number, y: number) => p.setXYZ(v++, x, y, z);
    // straight a -> p1, a quadratic fillet p1 -> p2 with the joint as its control point (it never bulges past the
    // elbow or knee), straight p2 -> c; with round 1 the fillet is the whole limb
    const lab = Math.hypot(ax - bx, ay - by) || 1e-6, lbc = Math.hypot(cx - bx, cy - by) || 1e-6;
    const r = Math.min(1, Math.max(0.02, round)) * Math.min(lab, lbc);
    const k1 = round >= 1 ? 1 : r / lab, k2 = round >= 1 ? 1 : r / lbc;
    const p1x = bx + (ax - bx) * k1, p1y = by + (ay - by) * k1, p2x = bx + (cx - bx) * k2, p2y = by + (cy - by) * k2;
    const l1 = lab - r, l2 = lbc - r;
    const nf = round >= 1 ? N : 10;
    const n1 = round >= 1 ? 0 : Math.round(((N - nf) * l1) / Math.max(1e-6, l1 + l2));
    const pts: [number, number][] = [];
    for (let i = 0; i < n1; i++) pts.push([ax + ((p1x - ax) * i) / n1, ay + ((p1y - ay) * i) / n1]);
    for (let i = 0; i <= nf; i++) {
      const t = i / nf, s = 1 - t;
      pts.push([s * s * p1x + 2 * s * t * bx + t * t * p2x, s * s * p1y + 2 * s * t * by + t * t * p2y]);
    }
    const n2 = N + 1 - pts.length;
    for (let i = 1; i <= n2; i++) pts.push([p2x + ((cx - p2x) * i) / n2, p2y + ((cy - p2y) * i) / n2]);
    const h = thick * 0.5;
    for (let i = 0; i <= N; i++) {
      const [x, y] = pts[i];
      const [x0, y0] = pts[Math.max(0, i - 1)], [x1, y1] = pts[Math.min(N, i + 1)];
      const dx = x1 - x0, dy = y1 - y0;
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
