// American farm windmill: lattice tower, 18-blade wheel turning steadily on the global frame, tail vane.
import * as THREE from "three";
import { Mats, Piece, WorldCtx, merged, rodGeo, shadowed } from "./materials";

const HUB = 9.2;

export const buildWindmill = (mats: Mats): Piece => {
  const root = new THREE.Group();
  const steel = mats.flat("#9aa3a8", { roughness: 0.55, metalness: 0.35 });
  const blade = mats.flat("#c9cfd3", { roughness: 0.5, metalness: 0.3, side: THREE.DoubleSide });
  const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);

  const top = 8.6;
  const half = (y: number) => 1.1 - (1.1 - 0.25) * (y / top);
  const corner = (i: number, y: number) => V((i === 0 || i === 3 ? -1 : 1) * half(y), y, (i < 2 ? -1 : 1) * half(y));
  const geos: THREE.BufferGeometry[] = [];
  for (let i = 0; i < 4; i++) geos.push(rodGeo(corner(i, 0), corner(i, top), 0.06));
  const levels = [0.4, 2.2, 3.9, 5.5, 7.0, top];
  for (let k = 0; k < levels.length; k++) {
    for (let i = 0; i < 4; i++) {
      const j = (i + 1) % 4;
      geos.push(rodGeo(corner(i, levels[k]), corner(j, levels[k]), 0.03, 4));
      if (k + 1 < levels.length) {
        geos.push(rodGeo(corner(i, levels[k]), corner(j, levels[k + 1]), 0.022, 4));
        geos.push(rodGeo(corner(j, levels[k]), corner(i, levels[k + 1]), 0.022, 4));
      }
    }
  }
  geos.push(rodGeo(V(0, top, 0), V(0, HUB, 0), 0.09));
  root.add(merged(geos, steel));
  const platform = shadowed(new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.08, 0.95), steel));
  platform.position.y = top;
  root.add(platform);

  // tower > hubPivot (at the hub centre) > wheel > blades
  const hubPivot = new THREE.Group();
  hubPivot.position.set(0, HUB, 0.42);
  const wheel = new THREE.Group();
  hubPivot.add(wheel);
  root.add(hubPivot);
  const R = 1.6;
  const bladeGeo = new THREE.BoxGeometry(0.22, 0.7, 0.01, 1, 4, 1);
  const p = bladeGeo.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i < p.count; i++) {
    const t = p.getY(i) / 0.7 + 0.5; // 0 inner .. 1 outer
    const x = p.getX(i) * (0.55 + 0.75 * t), a = 0.5 - 0.28 * t;
    p.setXYZ(i, x * Math.cos(a), p.getY(i), p.getZ(i) + x * Math.sin(a));
  }
  bladeGeo.computeVertexNormals();
  bladeGeo.translate(0, R - 0.42, 0);
  for (let k = 0; k < 18; k++) {
    const m = shadowed(new THREE.Mesh(bladeGeo, blade));
    m.rotation.z = (k / 18) * Math.PI * 2;
    wheel.add(m);
  }
  for (const rr of [R - 0.08, R - 0.74]) wheel.add(shadowed(new THREE.Mesh(new THREE.TorusGeometry(rr, 0.022, 5, 48), steel)));
  for (let k = 0; k < 6; k++) {
    const a = (k / 6) * Math.PI * 2;
    wheel.add(shadowed(new THREE.Mesh(rodGeo(V(0, 0, 0), V(Math.cos(a) * (R - 0.08), Math.sin(a) * (R - 0.08), 0), 0.018, 4), steel)));
  }
  const hub = shadowed(new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 0.2, 14), mats.flat("#a8443a")));
  hub.rotation.x = Math.PI / 2;
  hubPivot.add(hub);

  // tail vane, behind the tower
  const tail = new THREE.Group();
  tail.position.set(0, HUB, 0);
  tail.add(shadowed(new THREE.Mesh(rodGeo(V(0, 0, 0), V(-1.5, 0.05, -0.55), 0.03, 4), steel)));
  const vane = shadowed(new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.6, 0.02), mats.flat("#b4453b")));
  vane.position.set(-1.85, 0.08, -0.68);
  vane.rotation.y = -0.35;
  tail.add(vane);
  root.add(tail);

  const update = (ctx: WorldCtx) => {
    wheel.rotation.z = -(Math.PI * 2 * 0.4 * ctx.frame) / 30;
  };
  return { root, update };
};
