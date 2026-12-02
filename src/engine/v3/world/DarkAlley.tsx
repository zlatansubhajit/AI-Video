// Night back alley (stopping_150000_soldiers_with_a_lute, the hundred-dollar-bill analogy): a 3 m lane between
// red brick walls closed by a wall at z = -14, wet cobbles, a drainpipe, a closed metal door, trash bags and ONE
// street lamp at ALLEY.lamp whose hard spotlight cone lights the ground pool at ALLEY.bill. Use with light "night".
import * as THREE from "three";
import { Mats, Piece, WorldCtx, box, canvasTexture, instances, rod, shadowed } from "./materials";
import { ALLEY } from "./anchors";

export const buildDarkAlley = (mats: Mats): Piece => {
  const root = new THREE.Group();
  const brick = mats.textured("tex_red_brick", "#9a7468");
  const wet = new THREE.MeshStandardMaterial({ map: mats.map("tex_cobblestone"), color: "#6d7488", roughness: 0.3, metalness: 0.1 });
  const metal = mats.flat("#4a5058", { roughness: 0.55, metalness: 0.3 });
  const dark = mats.flat("#15181f", { roughness: 0.8 });
  const W = ALLEY.halfWidth;

  // lane floor with UVs in 1.6 m repeats
  const fg = new THREE.PlaneGeometry(W * 2 + 1, 30);
  const uv = fg.attributes.uv as THREE.BufferAttribute;
  for (let i = 0; i < uv.count; i++) uv.setXY(i, (uv.getX(i) * (W * 2 + 1)) / 1.6, (uv.getY(i) * 30) / 1.6);
  const floor = new THREE.Mesh(fg, wet);
  floor.rotation.x = -Math.PI / 2;
  floor.position.set(0, 0, -6);
  floor.receiveShadow = true;
  root.add(floor);

  // walls, end wall, a roof line so the night sky only shows in a slot above the lane
  box(root, brick, 0.5, 9, 30, -W - 0.25, 4.5, -6, 2);
  box(root, brick, 0.5, 9, 30, W + 0.25, 4.5, -6, 2);
  box(root, brick, W * 2 + 1, 9, 0.5, 0, 4.5, -14.25, 2);
  for (const s of [-1, 1]) box(root, dark, 0.3, 0.35, 30, s * (W + 0.1), 0.18, -6); // skirting

  // drainpipe, closed door with a lamp-less frame, trash bags
  rod(root, metal, [-W + 0.08, 0, -3.2], [-W + 0.08, 8, -3.2], 0.07, 8);
  for (const y of [1.5, 4, 6.5]) box(root, metal, 0.12, 0.1, 0.2, -W + 0.08, y, -3.2);
  box(root, metal, 0.08, 2.1, 1.0, W - 0.04, 1.05, -5.2);
  box(root, dark, 0.06, 2.2, 1.12, W - 0.02, 1.1, -5.2);
  box(root, metal, 0.06, 0.12, 0.3, W - 0.1, 1.0, -4.85);
  const bag = new THREE.SphereGeometry(1, 10, 8);
  root.add(shadowed(instances(bag, mats.flat("#1c2420", { roughness: 0.5 }), [
    { p: [-W + 0.45, 0.32, 2.2], s: [0.42, 0.34, 0.4] }, { p: [-W + 0.75, 0.26, 2.7], s: [0.34, 0.28, 0.36] },
    { p: [-W + 0.4, 0.28, 3.1], s: [0.38, 0.3, 0.38] }, { p: [W - 0.5, 0.3, -9], s: [0.4, 0.32, 0.4] },
  ])));
  // a street grate on the floor: its bars cast the cage shadow in the script's VFX
  box(root, dark, 1.0, 0.02, 1.0, 0.0, 0.012, 1.6);

  // the lamp: post, arm, shade, bulb
  const [lx, ly, lz] = ALLEY.lamp;
  rod(root, metal, [lx, 0, lz], [lx, ly + 0.4, lz], 0.05, 8);
  rod(root, metal, [lx, ly + 0.4, lz], [lx - 0.3, ly + 0.55, lz], 0.04, 6);
  const shade = shadowed(new THREE.Mesh(new THREE.ConeGeometry(0.34, 0.26, 16, 1, true), mats.flat("#2c3038", { roughness: 0.6, side: THREE.DoubleSide })), false, false);
  shade.position.set(lx - 0.3, ly + 0.4, lz);
  root.add(shade);
  const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.09, 10, 8), new THREE.MeshBasicMaterial({ color: "#fff2c8" }));
  bulb.position.set(lx - 0.3, ly + 0.3, lz);
  root.add(bulb);

  // hard spotlight: a real SpotLight (lights the walls and cobbles) + a faint cone and ground pool
  const spot = new THREE.SpotLight("#ffe9b8", 110, 0, 0.34, 0.22, 1.6);
  spot.position.set(lx - 0.3, ly + 0.3, lz);
  spot.target.position.set(...ALLEY.bill);
  spot.castShadow = true;
  spot.shadow.mapSize.set(1024, 1024);
  spot.shadow.bias = -0.0004;
  root.add(spot, spot.target);
  const top = new THREE.Vector3(lx - 0.3, ly + 0.3, lz), bot = new THREE.Vector3(...ALLEY.bill);
  const len = top.distanceTo(bot), rad = Math.tan(0.34) * len * 0.95;
  const coneTex = canvasTexture(8, 128, (g) => {
    const gr = g.createLinearGradient(0, 0, 0, 128);
    gr.addColorStop(0, "rgba(255,240,200,0.09)");
    gr.addColorStop(1, "rgba(255,240,200,0.02)");
    g.fillStyle = gr;
    g.fillRect(0, 0, 8, 128);
  });
  const cone = new THREE.Mesh(
    new THREE.CylinderGeometry(0.06, rad, len, 32, 1, true),
    new THREE.MeshBasicMaterial({ map: coneTex, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, fog: false }),
  );
  cone.position.copy(top.clone().add(bot).multiplyScalar(0.5));
  cone.quaternion.setFromUnitVectors(new THREE.Vector3(0, -1, 0), bot.clone().sub(top).normalize());
  root.add(cone);
  const poolTex = canvasTexture(128, 128, (g) => {
    const gr = g.createRadialGradient(64, 64, 4, 64, 64, 64);
    gr.addColorStop(0, "rgba(255,238,190,0.45)");
    gr.addColorStop(0.6, "rgba(255,225,160,0.2)");
    gr.addColorStop(1, "rgba(255,225,160,0)");
    g.fillStyle = gr;
    g.fillRect(0, 0, 128, 128);
  });
  const pool = new THREE.Mesh(new THREE.CircleGeometry(rad * 0.9, 32), new THREE.MeshBasicMaterial({ map: poolTex, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, fog: false }));
  pool.rotation.x = -Math.PI / 2;
  pool.position.set(bot.x, 0.02, bot.z);
  root.add(pool);

  // far end of the lane, barely lit
  const far = new THREE.PointLight("#ffb070", 6, 12, 1.5);
  far.position.set(0.4, 2.6, -12.6);
  root.add(far);

  const update = (ctx: WorldCtx) => {
    const k = 1 + 0.03 * Math.sin(ctx.frame / 3.3) * Math.sin(ctx.frame / 11);
    spot.intensity = 110 * k;
    (pool.material as THREE.MeshBasicMaterial).opacity = 0.8 * k;
  };
  return { root, update };
};
