// A drawn 2D place for the flat cartoon look (light "flat"): a few 16:9 pictures standing at different depths, so
// a camera move slides them at different speeds. Every layer is drawn on the same canvas, 1.25x the frame that
// FLAT_CAM sees, and is scaled to its depth, so from FLAT_CAM the layers line up exactly as drawn.
// Keep the camera level (target y = pos y). On the canvas the ground line (y = 0, the actors' feet) is 82 % down.
// A road or floor that runs into the distance goes on "ground", never on "near": it is a slope from the actors' feet to
// the far layer, so its far end stays with the hills while its near end stays with the actors.
import * as THREE from "three";
import type { CameraBase } from "../camera/moves";
import type { Mats, Piece } from "./materials";

export const FLAT_CAM: CameraBase = { pos: [0, 1.15, 5.4], target: [0, 1.15, 0], fov: 30 };
const BLEED = 1.25;
/**
 * layer name -> depth in metres, in drawing order; actors stand at z = 0, just in front of "near".
 * "back" and "side" are where the ground is drawn at y 760 and y 925 of the 1350 canvas: put houses with that base line there.
 */
const DEPTH = { far: -14, ground: 0, back: -7.1, mid: -5, side: -2.3, near: -0.3, front: 0.6 };
/** canvas height (fraction from the top) where the ground meets the far layer; art on "ground" starts here */
const GROUND_TOP = 668 / 1350;

/** the ground picture on its slope. Every vertex lies on its FLAT_CAM sight line, so it lines up as drawn */
const groundGeometry = (h: number) => {
  const [, camY, camZ] = FLAT_CAM.pos;
  const drop = (v: number) => ((v - 0.5) * h) / camZ; // how far a sight line falls per metre
  const slope = (camY - drop(GROUND_TOP) * (camZ - DEPTH.far)) / -DEPTH.far;
  const geo = new THREE.PlaneGeometry(1, 1, 32, 128); // fine, because the texture is linear inside a triangle
  const { position, uv } = geo.attributes;
  const top = GROUND_TOP - 0.006; // room for the outline
  for (let i = 0; i < position.count; i++) {
    const v = top + (1 - uv.getY(i)) * (1 - top);
    const z = (drop(v) * camZ - camY) / (drop(v) + slope);
    position.setXYZ(i, ((uv.getX(i) - 0.5) * h * 16 * (camZ - z)) / 9 / camZ, -slope * z, z);
    uv.setY(i, 1 - v);
  }
  geo.computeBoundingSphere();
  return geo;
};

export const flatLayerIds = (location: string) => Object.keys(DEPTH).map((n) => `${location}_${n}`);

export const buildFlatStage = (mats: Mats, location: string): Piece => {
  const root = new THREE.Group();
  const [, camY, camZ] = FLAT_CAM.pos;
  const h = 2 * camZ * Math.tan((FLAT_CAM.fov * Math.PI) / 360) * BLEED;
  for (const [i, [name, z]] of Object.entries(DEPTH).entries()) {
    const map = mats.bank.get(`${location}_${name}`);
    if (!map) continue;
    const k = (camZ - z) / camZ;
    const mesh = new THREE.Mesh(
      name === "ground" ? groundGeometry(h) : new THREE.PlaneGeometry((h * k * 16) / 9, h * k),
      new THREE.MeshBasicMaterial({ map, transparent: true, depthWrite: false, fog: false, toneMapped: false }),
    );
    if (name !== "ground") mesh.position.set(0, camY, z);
    mesh.renderOrder = z > 0 ? 100 : i - 10; // "front" goes over the actors' blended cards
    root.add(mesh);
  }
  if (!root.children.length) throw new Error(`flat location "${location}" has no layer art (${flatLayerIds(location).join(", ")})`);
  return { root };
};
