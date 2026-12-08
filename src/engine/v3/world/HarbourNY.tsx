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

/** metres the liner slides in from */
export const SLIDE = 8;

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

  // the liner: black hull, white superstructure set back behind a 1.2 m promenade walkway (the rail rider stands
  // clear of it), lit portholes and promenade windows, lifeboats on davits, two funnels, masts strung with bulbs
  const ship = new THREE.Group();
  const Z = HARBOUR.hullZ, white = mats.flat("#ece6d6", { roughness: 0.8 }), rail = mats.flat("#d8d2c2");
  box(ship, mats.flat("#14161c", { roughness: 0.7 }), 40, 3.4, 5, 0, 1.7, Z - 2.5);
  box(ship, mats.flat("#a02820"), 40, 0.4, 5, 0, 0.2, Z - 2.5);
  box(ship, mats.flat("#e8e0c8"), 40, 0.18, 0.06, 0, 3.0, Z + 0.02); // white sheer line
  box(ship, white, 40, 3.6, 4.4, 0, 5.2, Z - 3.2);
  box(ship, white, 24, 3, 3.6, 0, 8.5, Z - 3.8);
  box(ship, mats.flat("#8a5a34"), 40, 0.08, 1.2, 0, 3.42, Z - 0.4); // teak promenade walkway
  box(ship, white, 40, 0.12, 1.4, 0, 7.06, Z - 0.5); // promenade roof
  for (let x = -19; x <= 19; x += 3.2) rod(ship, white, [x, 3.4, Z + 0.05], [x, 7.0, Z + 0.05], 0.05, 6);
  const glow = new THREE.MeshBasicMaterial({ color: new THREE.Color(2.6, 2.0, 1.0), toneMapped: false });
  for (let i = -18; i <= 18; i += 1.6) {
    const p = new THREE.Mesh(new THREE.CircleGeometry(0.26, 12), glow);
    p.position.set(i, 2.1, Z + 0.01);
    ship.add(p);
  }
  for (let i = -18; i <= 18; i += 2.2) for (const y of [4.6, 6.1]) {
    const w = new THREE.Mesh(new THREE.PlaneGeometry(1.1, 0.7), glow);
    w.position.set(i, y, Z - 0.99);
    ship.add(w);
  }
  for (let i = -10.5; i <= 10.5; i += 1.5) {
    const w = new THREE.Mesh(new THREE.PlaneGeometry(0.7, 0.6), glow);
    w.position.set(i, 8.6, Z - 1.99);
    ship.add(w);
  }
  // rail along the walkway at y 4.2 (posts, top bar and a middle rail)
  for (let x = -19; x <= 19; x += 1) rod(ship, rail, [x, 3.4, Z + 0.2], [x, 4.6, Z + 0.2], 0.03, 4);
  for (const y of [4.6, 4.0]) rod(ship, rail, [-19, y, Z + 0.2], [19, y, Z + 0.2], y > 4.3 ? 0.05 : 0.025, 6);
  // lifeboats on davits along the boat deck
  const boat = mats.flat("#f4f0e6", { roughness: 0.6 }), keel = mats.flat("#6a3a24");
  for (const x of [-16, -12, -8, 6, 10, 14]) {
    const b = shadowed(new THREE.Mesh(new THREE.SphereGeometry(1, 16, 8, 0, Math.PI * 2, 0, Math.PI / 2), boat));
    b.rotation.x = Math.PI;
    b.scale.set(1.7, 0.5, 0.55);
    b.position.set(x, 7.9, Z - 1.6);
    ship.add(b);
    box(ship, keel, 3.2, 0.12, 1.0, x, 7.92, Z - 1.6);
    for (const s of [-1, 1]) rod(ship, rail, [x + s * 1.4, 7.1, Z - 2.1], [x + s * 1.4, 8.6, Z - 1.6], 0.05, 5);
  }
  for (const x of [-6, 2]) {
    const f = shadowed(new THREE.Mesh(new THREE.CylinderGeometry(1.5, 1.8, 11, 20), mats.flat("#a02820")));
    f.position.set(x, 16, Z - 3.4);
    ship.add(f);
    const band = shadowed(new THREE.Mesh(new THREE.CylinderGeometry(1.52, 1.52, 1.4, 20), mats.flat("#0c0c10")));
    band.position.set(x, 20.6, Z - 3.4);
    ship.add(band);
  }
  // masts fore and aft, bulbs strung from each masthead down to the bow and stern
  const mast = mats.flat("#3a2a20");
  const bulb = new THREE.MeshBasicMaterial({ color: new THREE.Color(2.8, 2.2, 1.3), toneMapped: false });
  for (const [mx, end] of [[-14, -20], [12, 20]]) {
    rod(ship, mast, [mx, 10, Z - 3], [mx, 26, Z - 3], 0.16, 8);
    rod(ship, mast, [mx - 1.5, 22, Z - 3], [mx + 1.5, 22, Z - 3], 0.07, 6);
    for (let k = 0; k <= 16; k++) {
      const t = k / 16, sag = 1.4 * Math.sin(Math.PI * t);
      const p = new THREE.Mesh(new THREE.SphereGeometry(0.12, 6, 4), bulb);
      p.position.set(mx + (end - mx) * t, 26 + (3.6 - 26) * t - sag, Z - 3 + 2.6 * t);
      ship.add(p);
    }
    for (let k = 0; k <= 14; k++) {
      const t = k / 14, sag = 1.2 * Math.sin(Math.PI * t);
      const p = new THREE.Mesh(new THREE.SphereGeometry(0.12, 6, 4), bulb);
      p.position.set(mx + ((mx < 0 ? -6 : 2) - mx) * t, 26 - 4.5 * t - sag, Z - 3 - 0.4 * t); // masthead to the funnel top
      ship.add(p);
    }
  }
  // a deck lamp over the walkway: warm light on whoever stands at the rail (rides with the ship)
  const deckLamp = new THREE.PointLight("#ffd29a", 12, 6, 1.5);
  deckLamp.position.set(0.4, 6.6, Z - 0.3);
  ship.add(deckLamp);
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
    const dur = ctx.state.shipDur ?? 42, k = ctx.state.ship === undefined ? 0 : Math.max(0, Math.min(1, (ctx.state.ship - ctx.frame) / dur));
    ship.position.x = -SLIDE * k; // linear: an actor riding the rail moves the same way (motionAt)
    refl.forEach((m, i) => {
      m.scale.x = 1 + 0.35 * Math.sin(ctx.frame * 0.13 + i * 1.9);
      (m.material as THREE.MeshBasicMaterial).opacity = 0.3 + 0.1 * Math.sin(ctx.frame * 0.21 + i);
    });
    lampLight.intensity = 40 * (1 + 0.02 * Math.sin(ctx.frame * 0.8));
    for (const p of world) p.update?.(ctx);
  };
  return { root, update };
};
