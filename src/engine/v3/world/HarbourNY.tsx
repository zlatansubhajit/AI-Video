// New York pier at night (sold_eiffel_tower_twice): dock planks along x with the edge at z = HARBOUR.dockZ, bollards
// and rope, crates, a lamp post with a warm pool (dock_lamp), dark water with moving lamp reflections, a liner
// whose hull side stands at z = HARBOUR.hullZ with lit portholes, a deck rail at y 4.2 and two funnels that steam.
// state.ship 0..1 slides the liner in along +x and stops it (eases over then.fade); skyline backdrop beyond.
import * as THREE from "three";
import { Mats, Piece, WorldCtx, box, canvasTexture, rng, rod, shadowed } from "./materials";
import { HARBOUR } from "./anchors";
import { buildBackdrop } from "./Backdrop";
import { buildClouds } from "./Clouds";

const water = () =>
  canvasTexture(256, 256, (g) => {
    g.fillStyle = "#0b1426";
    g.fillRect(0, 0, 256, 256);
    const r = rng(4);
    for (let i = 0; i < 120; i++) {
      g.fillStyle = `rgba(90,120,190,${0.05 + r() * 0.12})`;
      g.fillRect(r() * 256, r() * 256, 10 + r() * 40, 2);
    }
  });

export const buildHarbourNY = (mats: Mats): Piece => {
  const root = new THREE.Group();
  const planks = mats.textured("tex_wood_planks", "#6a5038");
  // dock: planks from the dock edge toward +z, with a stone lip
  box(root, planks, 40, 0.5, 14, 0, -0.25, HARBOUR.dockZ + 7, 1.2);
  box(root, mats.flat("#4a4a52"), 40, 0.12, 0.3, 0, 0.0, HARBOUR.dockZ + 0.1);
  // water beyond the edge
  const wt = water();
  wt.wrapS = wt.wrapT = THREE.RepeatWrapping;
  wt.repeat.set(20, 10);
  const sea = new THREE.Mesh(new THREE.PlaneGeometry(200, 120), new THREE.MeshStandardMaterial({ map: wt, roughness: 0.25, metalness: 0.3, color: "#2a3a60" }));
  sea.rotation.x = -Math.PI / 2;
  sea.position.set(0, -0.6, HARBOUR.dockZ - 60);
  sea.receiveShadow = true;
  root.add(sea);

  // bollards and rope along the edge, crates, the lamp post
  const iron = mats.flat("#1c1f26", { roughness: 0.5, metalness: 0.4 });
  for (const x of [-5, 4.5, 9]) {
    const b = shadowed(new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.2, 0.55, 12), iron));
    b.position.set(x, 0.27, HARBOUR.dockZ + 0.7);
    root.add(b);
  }
  rod(root, mats.flat("#a58a5a"), [-5, 0.35, HARBOUR.dockZ + 0.7], [-5, 0.3, HARBOUR.dockZ + 0.4], 0.04);
  const crate = mats.textured("tex_wood_planks", "#8a6a44");
  for (const [x, z, s] of [[-3.6, 1.6, 1], [-4.8, 0.6, 0.8], [5.6, 2.4, 1.1], [6.6, 1.2, 0.9], [-1.8, -1.6, 0.9]]) box(root, crate, s, s, s, x, s / 2, z, 0.6).rotation.y = x * 0.3;
  const lampX = 2.6, lampZ = 0.6;
  rod(root, iron, [lampX, 0, lampZ], [lampX, 4.2, lampZ], 0.08, 8);
  const lampGlow = new THREE.MeshBasicMaterial({ color: new THREE.Color(3, 2.3, 1.2), toneMapped: false });
  const lamp = new THREE.Mesh(new THREE.SphereGeometry(0.25, 12, 8), lampGlow);
  lamp.position.set(lampX, 4.35, lampZ);
  root.add(lamp);
  const lampLight = new THREE.PointLight("#ffd08a", 40, 11, 1.6);
  lampLight.position.set(lampX, 4.0, lampZ + 0.3);
  root.add(lampLight);
  const pool = new THREE.Mesh(new THREE.CircleGeometry(3.6, 32), new THREE.MeshBasicMaterial({ color: "#ffcf80", transparent: true, opacity: 0.16, depthWrite: false, toneMapped: false }));
  pool.rotation.x = -Math.PI / 2;
  pool.position.set(lampX, 0.02, lampZ);
  root.add(pool);

  // the liner: hull, white superstructure with lit portholes, deck rail, two funnels with steam
  const ship = new THREE.Group();
  const hull = mats.flat("#14161c", { roughness: 0.7 });
  box(ship, hull, 40, 3.4, 5, 0, 1.7, HARBOUR.hullZ - 2.5);
  box(ship, mats.flat("#a02820"), 40, 0.4, 5, 0, 0.2, HARBOUR.hullZ - 2.5);
  box(ship, mats.flat("#ece6d6", { roughness: 0.8 }), 40, 3.6, 4.4, 0, 5.2, HARBOUR.hullZ - 2.6);
  box(ship, mats.flat("#ece6d6", { roughness: 0.8 }), 24, 3, 3.6, 0, 8.5, HARBOUR.hullZ - 3.2);
  const port = new THREE.MeshBasicMaterial({ color: new THREE.Color(2.6, 2.0, 1.0), toneMapped: false });
  for (let i = -18; i <= 18; i += 1.6) {
    for (const y of [2.4, 6.2]) {
      const p = new THREE.Mesh(new THREE.CircleGeometry(0.26, 12), port);
      p.position.set(i, y, HARBOUR.hullZ + 0.01);
      ship.add(p);
    }
  }
  // deck rail along the lower deck at y 4.2
  for (let x = -19; x <= 19; x += 1) rod(ship, mats.flat("#d8d2c2"), [x, 3.4, HARBOUR.hullZ + 0.2], [x, 4.2 + 0.4, HARBOUR.hullZ + 0.2], 0.03, 4);
  rod(ship, mats.flat("#d8d2c2"), [-19, 4.6, HARBOUR.hullZ + 0.2], [19, 4.6, HARBOUR.hullZ + 0.2], 0.05, 6);
  box(ship, mats.flat("#2a2a30"), 40, 0.05, 1.0, 0, 3.4, HARBOUR.hullZ - 0.3); // the lower deck's walkway under the rail
  for (const x of [-6, 2]) {
    const f = shadowed(new THREE.Mesh(new THREE.CylinderGeometry(1.5, 1.8, 11, 20), mats.flat("#a02820")));
    f.position.set(x, 16, HARBOUR.hullZ - 3.4);
    ship.add(f);
    const band = shadowed(new THREE.Mesh(new THREE.CylinderGeometry(1.52, 1.52, 1.4, 20), mats.flat("#0c0c10")));
    band.position.set(x, 20.6, HARBOUR.hullZ - 3.4);
    ship.add(band);
  }
  root.add(ship);

  // gangplank from the dock to the rail
  const plank = box(root, planks, 0.9, 0.08, 3.2, 2.8, 2.0, HARBOUR.dockZ - 0.9);
  plank.rotation.x = 0.55;

  // foreground lamp reflections on the water
  const refl: THREE.Mesh[] = [];
  for (const [x, w] of [[lampX, 0.5], [-8, 0.4], [10, 0.4], [-14, 0.3]]) {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, 5), new THREE.MeshBasicMaterial({ color: "#ffc070", transparent: true, opacity: 0.35, depthWrite: false, toneMapped: false }));
    m.rotation.x = -Math.PI / 2;
    m.position.set(x, -0.58, HARBOUR.dockZ - 4);
    root.add(m);
    refl.push(m);
  }

  const world = [buildClouds(), buildBackdrop(mats, "harbour_ny_backdrop", 230, 70)];
  for (const p of world) root.add(p.root);
  const update = (ctx: WorldCtx) => {
    // arrives from -x (30 m away) and eases to rest; the ship's motion is the state, never a prop sliding on its own
    const k = Math.max(0, Math.min(1, ctx.state.ship ?? 1));
    ship.position.x = -30 * (1 - k);
    refl.forEach((m, i) => {
      m.scale.x = 1 + 0.35 * Math.sin(ctx.frame * 0.13 + i * 1.9);
      (m.material as THREE.MeshBasicMaterial).opacity = 0.3 + 0.1 * Math.sin(ctx.frame * 0.21 + i);
    });
    lampLight.intensity = 40 * (1 + 0.02 * Math.sin(ctx.frame * 0.8));
    for (const p of world) p.update?.(ctx);
  };
  return { root, update };
};
