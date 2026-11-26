// Procedural ink limbs: a two-segment ribbon with round joints, rebuilt from the pose every frame
// (41 vertices). Coordinates are metres in the rig plane.
import * as THREE from "three";

const SEG = 10;
const VERTS = 8 + 3 * (SEG + 1);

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
    const index: number[] = [0, 1, 2, 1, 3, 2, 4, 5, 6, 5, 7, 6];
    for (let f = 0; f < 3; f++) {
      const base = 8 + f * (SEG + 1);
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
    const quad = (x0: number, y0: number, x1: number, y1: number) => {
      const dx = x1 - x0, dy = y1 - y0, l = Math.hypot(dx, dy) || 1;
      const nx = (-dy / l) * thick * 0.5, ny = (dx / l) * thick * 0.5;
      put(x0 + nx, y0 + ny);
      put(x0 - nx, y0 - ny);
      put(x1 + nx, y1 + ny);
      put(x1 - nx, y1 - ny);
    };
    const fan = (x: number, y: number, r: number) => {
      put(x, y);
      for (let k = 0; k < SEG; k++) {
        const a = (k / SEG) * Math.PI * 2;
        put(x + r * Math.cos(a), y + r * Math.sin(a));
      }
    };
    quad(ax, ay, bx, by);
    quad(bx, by, cx, cy);
    fan(ax, ay, thick * 0.5);
    fan(bx, by, thick * 0.5);
    fan(cx, cy, endR);
    p.needsUpdate = true;
  }
}
