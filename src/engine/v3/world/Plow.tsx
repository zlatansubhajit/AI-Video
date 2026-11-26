// Wooden hand plow. From `breakAt` (global frame) one handle snaps off and both halves fly.
// Origin on the ground below the grips' pushing position; the share points to +x.
import * as THREE from "three";
import { Mats, Piece, WorldCtx, box, rod, shadowed } from "./materials";

export const buildPlow = (mats: Mats, opts: () => { breakAt?: number; bounce?: boolean }): Piece => {
  const root = new THREE.Group();
  const body = new THREE.Group();
  root.add(body);
  const wood = mats.textured("tex_wood_planks", "#d8b48a");
  const iron = mats.flat("#6d737c", { metalness: 0.65, roughness: 0.4 });
  rod(body, wood, [0.2, 0.52, 0], [1.15, 0.36, 0], 0.045);
  rod(body, wood, [0.82, 0.42, 0], [0.9, 0.05, 0], 0.045);
  const share = shadowed(new THREE.Mesh(new THREE.ConeGeometry(0.12, 0.38, 4), iron));
  share.rotation.z = -Math.PI / 2 - 0.35;
  share.position.set(1.02, 0.08, 0);
  body.add(share);
  const wheel = shadowed(new THREE.Mesh(new THREE.TorusGeometry(0.15, 0.028, 6, 20), iron));
  wheel.position.set(1.22, 0.18, 0.05);
  body.add(wheel);
  // far handle stays, near handle breaks
  rod(body, wood, [0.82, 0.4, -0.1], [0.02, 0.9, -0.14], 0.03);
  const lower = new THREE.Group(), upper = new THREE.Group();
  body.add(lower, upper);
  rod(lower, wood, [0.82, 0.4, 0.1], [0.42, 0.65, 0.12], 0.03);
  rod(upper, wood, [-0.2, -0.125, 0], [0.2, 0.125, 0], 0.03);
  box(upper, wood, 0.06, 0.06, 0.1, -0.21, -0.13, 0);
  upper.position.set(0.22, 0.775, 0.13);

  const update = (ctx: WorldCtx) => {
    const { breakAt, bounce } = opts();
    const t = breakAt !== undefined ? ctx.frame - breakAt : -1;
    const hop = bounce && t < 0 ? Math.max(0, Math.sin((ctx.frame / 30) * Math.PI * 2)) : 0;
    body.position.y = 0.03 * hop;
    body.rotation.z = 0.02 * hop;
    upper.position.set(0.22, 0.775, 0.13);
    upper.rotation.z = 0;
    if (t >= 0) {
      const s = t / 30;
      upper.position.set(0.22 - 0.9 * s, Math.max(0.04, 0.775 + 2.4 * s - 4.9 * s * s), 0.13 + 0.35 * s);
      upper.rotation.z = Math.min(t, 24) * 0.33;
      body.rotation.z = -0.05 * Math.min(1, t / 4);
    }
  };
  return { root, update };
};
