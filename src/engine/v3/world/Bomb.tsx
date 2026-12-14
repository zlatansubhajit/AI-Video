// A small time bomb on the floor: a dark box with a gold band, a digital strip and a red LED that starts blinking
// (every 15 frames, with a small red glow on the floor) at `from`. Global frame only.
import * as THREE from "three";
import { Piece, WorldCtx, shadowed } from "./materials";

export const buildBomb = (opts: () => { from?: number; scale?: number }): Piece => {
  const root = new THREE.Group();
  const dark = new THREE.MeshStandardMaterial({ color: "#1c1e22", roughness: 0.5, metalness: 0.3 });
  const body = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.16, 0.22), dark);
  body.position.y = 0.08;
  root.add(body);
  const band = new THREE.Mesh(new THREE.BoxGeometry(0.352, 0.03, 0.232), new THREE.MeshStandardMaterial({ color: "#c9a23a", roughness: 0.4, metalness: 0.5 }));
  band.position.y = 0.11;
  root.add(band);
  const strip = new THREE.Mesh(new THREE.PlaneGeometry(0.14, 0.04), new THREE.MeshBasicMaterial({ color: "#7cff9a", toneMapped: false }));
  strip.position.set(-0.05, 0.1, 0.111);
  root.add(strip);
  const ledMat = new THREE.MeshBasicMaterial({ color: "#ff2a1a", toneMapped: false });
  const led = new THREE.Mesh(new THREE.SphereGeometry(0.022, 8, 6), ledMat);
  led.position.set(0.11, 0.17, 0.0);
  root.add(led);
  const glow = new THREE.PointLight("#ff2a1a", 0, 1.6, 1.5);
  glow.position.set(0.11, 0.3, 0.05);
  root.add(glow);
  shadowed(root);
  return {
    root,
    update: (ctx: WorldCtx) => {
      const { from, scale = 1 } = opts();
      root.scale.setScalar(scale);
      const on = from !== undefined && ctx.frame >= from && Math.floor((ctx.frame - from) / 8) % 2 === 0;
      ledMat.color.set("#ff2a1a").multiplyScalar(on ? 1.8 : 0.12);
      strip.visible = from !== undefined && ctx.frame >= from;
      glow.intensity = on ? 3 : 0;
    },
  };
};
