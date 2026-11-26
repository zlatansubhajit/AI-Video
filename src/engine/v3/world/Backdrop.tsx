// Optional painted panorama (from an environment sheet) on a far cylinder behind the hills.
import * as THREE from "three";
import { Mats, Piece, WorldCtx } from "./materials";

export const buildBackdrop = (mats: Mats, id: string, radius = 230, height = 100): Piece => {
  const root = new THREE.Group();
  const tex = mats.bank.get(id);
  if (!tex) return { root };
  tex.wrapS = THREE.RepeatWrapping;
  tex.repeat.set(3, 1);
  const mat = new THREE.MeshBasicMaterial({ map: tex, transparent: false, alphaTest: 0.5, side: THREE.BackSide, fog: false });
  const m = new THREE.Mesh(new THREE.CylinderGeometry(radius, radius, height, 64, 1, true), mat);
  m.position.y = height / 2 - 4;
  root.add(m);
  const update = (ctx: WorldCtx) => {
    mat.color.setScalar(ctx.night ? 0.25 : 1);
  };
  return { root, update };
};
