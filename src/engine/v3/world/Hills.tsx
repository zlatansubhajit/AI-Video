// Rolling hills in the distance.
import * as THREE from "three";
import { Mats, Piece, rng } from "./materials";

const SPOTS: [number, number, number, number, number][] = [
  // x, z, radius, height, tone
  [-70, -95, 55, 13, 0], [5, -130, 80, 19, 1], [80, -105, 60, 15, 0], [-140, -60, 60, 16, 1], [150, -50, 65, 14, 0],
  [-30, -190, 90, 30, 2], [105, -180, 80, 27, 2], [-120, -150, 70, 22, 2], [-90, 90, 55, 12, 1], [100, 80, 60, 13, 0], [0, 140, 90, 14, 1],
];

/** opts.far pushes the ring out (positions and sizes times far): a horizon beyond a wide set (city plain). That ring
 *  sits past the scene fog, so it ignores it and hazes itself toward the fog colour (opts.haze 0..1) */
export const buildHills = (mats: Mats, opts: { tones?: string[]; far?: number; haze?: number } = {}): Piece => {
  const root = new THREE.Group();
  const r = rng(31);
  const tones = opts.tones ?? ["#cfe08a", "#b2d478", "#9cc0a8"];
  const far = opts.far ?? 1;
  const hazed: { m: THREE.MeshStandardMaterial; base: THREE.Color; k: number }[] = [];
  for (const [x, z, rad, h, tone] of SPOTS) {
    const g = new THREE.SphereGeometry(1, 36, 14, 0, Math.PI * 2, 0, Math.PI / 2);
    const p = g.attributes.position as THREE.BufferAttribute;
    const k1 = r() * 6, k2 = r() * 6;
    for (let i = 0; i < p.count; i++) {
      const a = Math.atan2(p.getZ(i), p.getX(i));
      const bump = 1 + 0.1 * Math.sin(a * 3 + k1) + 0.07 * Math.sin(a * 5 + k2);
      p.setXYZ(i, p.getX(i) * rad * far * bump, p.getY(i) * h * Math.min(far, 1.3), p.getZ(i) * rad * far * 0.65 * bump);
    }
    g.computeVertexNormals();
    const uv = g.attributes.uv as THREE.BufferAttribute;
    for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * rad * 0.35, uv.getY(i) * rad * 0.12);
    let mat = mats.textured("tex_grass", tones[tone]);
    if (opts.haze !== undefined) {
      // a far silhouette: flat colour (a texture would read as a near lawn), hazed toward the fog every frame
      mat = mats.flat(tones[tone], { roughness: 1 }).clone();
      mat.fog = false;
      // the farther ring (tone 2) is the palest
      hazed.push({ m: mat, base: mat.color.clone(), k: Math.min(1, opts.haze + 0.15 * tone) });
    }
    const m = new THREE.Mesh(g, mat);
    m.position.set(x * far, -0.5, z * far);
    m.receiveShadow = false;
    root.add(m);
  }
  const fog = new THREE.Color();
  return {
    root,
    update: hazed.length ? (ctx) => { fog.set(ctx.fog); for (const h of hazed) h.m.color.copy(h.base).lerp(fog, h.k); } : undefined,
  };
};
