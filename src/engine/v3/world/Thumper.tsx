// The home-made Bluetooth thumper: a 1.45 m round gunmetal drill (bit, threaded neck, slotted body, collars, piston rods, barrel,
// dome) with a red ACTIVATE switch on its lower body and two side speaker boxes that swing 90 deg to the front (6 f hinge,
// ~8 % overshoot) onto pink/cyan emissive cones pulsing at 140 BPM, neon ground rings and a small practical glow.
// Pure function of the global frame.
// Local frame: origin on the sand at the drill tip's entry, front toward +Z.
import * as THREE from "three";
import { Mats, Piece, canvasTexture, shadowed } from "./materials";

export type ThumperOpts = { openAt?: number; pressAt?: number; beatFrom?: number; dim?: number; from?: number; until?: number; slide?: [number, number, number] };

export const PINK = "#ff3fa4", CYAN = "#3fe8ff";
const BEAT = (30 * 60) / 140; // frames per beat at 140 BPM
const back = (u: number, s = 1.45) => 1 + (s + 1) * (u - 1) ** 3 + s * (u - 1) ** 2;

export const buildThumper = (mats: Mats, opts: () => ThumperOpts): Piece => {
  const root = new THREE.Group();
  const metal = mats.flat("#55585e", { roughness: 0.5, metalness: 0.15, emissive: "#2a2c30" });
  const steel = mats.flat("#8e9299", { roughness: 0.4, metalness: 0.2, emissive: "#44474c" });
  const dark = mats.flat("#2e2b33", { roughness: 0.6, metalness: 0.4 });
  const add = (geo: THREE.BufferGeometry, mat: THREE.Material, x: number, y: number, z: number, parent: THREE.Object3D = root) => {
    const m = new THREE.Mesh(geo, mat);
    m.position.set(x, y, z);
    parent.add(m);
    return m;
  };
  const cyl = (rt: number, rb: number, h: number, y: number, mat: THREE.Material = metal, seg = 24) => add(new THREE.CylinderGeometry(rt, rb, h, seg), mat, 0, y + h / 2, 0);
  const ring = (n: number, r: number, y: number, mk: (a: number) => THREE.Mesh) => { for (let i = 0; i < n; i++) { const a = (i / n) * Math.PI * 2, m = mk(a); m.position.set(Math.sin(a) * r, y, Math.cos(a) * r); m.rotation.y = a; root.add(m); } };
  const collar = (y: number) => {
    cyl(0.21, 0.21, 0.07, y);
    cyl(0.215, 0.215, 0.012, y + 0.029, steel); // lighter edge band
    ring(16, 0.215, y + 0.035, () => new THREE.Mesh(new THREE.SphereGeometry(0.014, 6, 4), steel));
  };
  const slots = (n: number, r: number, y: number, h: number, w: number, pair = false) => {
    for (let i = 0; i < n; i++) for (const d of pair ? [-0.11, 0.11] : [0]) {
      const a = (i / n) * Math.PI * 2 + d, m = new THREE.Mesh(new THREE.BoxGeometry(w, h, 0.02), dark);
      m.position.set(Math.sin(a) * r, y, Math.cos(a) * r);
      m.rotation.y = a;
      root.add(m);
    }
  };
  // drill bit (mostly under the sand) and the sand mound round the entry
  add(new THREE.ConeGeometry(0.06, 0.28, 12), dark, 0, -0.06, 0).rotation.x = Math.PI;
  add(new THREE.SphereGeometry(0.35, 24, 8), mats.flat("#c99a5b", { roughness: 1 }), 0, 0, 0).scale.set(1, 0.06 / 0.35, 1);
  // threaded neck, tapered lower body with dark slots, lower collar
  cyl(0.075, 0.075, 0.12, 0.08, steel, 16);
  for (let i = 0; i < 6; i++) cyl(0.082, 0.082, 0.012, 0.095 + i * 0.019, dark, 16);
  cyl(0.17, 0.1, 0.32, 0.2);
  slots(6, 0.138, 0.31, 0.15, 0.04);
  collar(0.52);
  // piston section: central rod and four guide rods
  cyl(0.05, 0.05, 0.24, 0.59, steel, 16);
  for (let i = 0; i < 4; i++) { const a = (i / 4) * Math.PI * 2 + Math.PI / 4; add(new THREE.CylinderGeometry(0.018, 0.018, 0.24, 8), steel, Math.sin(a) * 0.15, 0.71, Math.cos(a) * 0.15); }
  collar(0.83);
  // upper barrel with paired slots and a flattened dome cap
  cyl(0.17, 0.17, 0.5, 0.9);
  slots(4, 0.172, 1.15, 0.3, 0.035, true);
  add(new THREE.SphereGeometry(0.16, 24, 10, 0, Math.PI * 2, 0, Math.PI / 2), metal, 0, 1.4, 0).scale.y = 0.6;
  cyl(0.05, 0.05, 0.012, 1.484, steel, 16);

  // red ACTIVATE switch on a box bolted to the front of the lower body
  const sbox = add(new THREE.BoxGeometry(0.36, 0.2, 0.2), dark, 0, 0.31, 0.12);
  const label = new THREE.Mesh(
    new THREE.PlaneGeometry(0.3, 0.06),
    new THREE.MeshBasicMaterial({ map: canvasTexture(256, 48, (g) => { g.fillStyle = "#1c1820"; g.fillRect(0, 0, 256, 48); g.fillStyle = "#ffd9a0"; g.font = "bold 30px sans-serif"; g.textAlign = "center"; g.fillText("ACTIVATE", 128, 36); }) }),
  );
  label.position.set(0, -0.055, 0.101);
  sbox.add(label);
  const btnMat = new THREE.MeshStandardMaterial({ color: "#e01830", emissive: "#ff1830", emissiveIntensity: 0.25, roughness: 0.4 });
  const btn = add(new THREE.CylinderGeometry(0.065, 0.075, 0.06, 20), btnMat, 0, 0.115, 0, sbox);

  // speaker boxes, one per side of the upper barrel, two cones each; closed they lie against the barrel facing outward,
  // opened they swing 90 deg about a vertical hinge at the barrel side to face the front
  const spk: { cone: THREE.MeshStandardMaterial; ring: THREE.MeshStandardMaterial; disc: THREE.Mesh }[] = [];
  const hinges = [-1, 1].map((s) => {
    const hinge = new THREE.Group();
    hinge.position.set(s * 0.25, 1.15, 0.08);
    root.add(hinge);
    add(new THREE.BoxGeometry(0.2, 0.46, 0.22), mats.flat("#3a3740", { roughness: 0.7 }), s * 0.02, 0, -0.08, hinge);
    [0.11, -0.11].forEach((dy, k) => {
      const c = (s > 0) === (k === 0) ? PINK : CYAN;
      const face = new THREE.Group();
      face.position.set(s * 0.12, dy, -0.08);
      face.rotation.y = s * Math.PI / 2;
      hinge.add(face);
      const cone = new THREE.MeshStandardMaterial({ color: c, emissive: c, emissiveIntensity: 0.1, roughness: 0.6 });
      const disc = add(new THREE.CircleGeometry(0.07, 24), cone, 0, 0, 0.004, face);
      const rm = new THREE.MeshStandardMaterial({ color: c, emissive: c, emissiveIntensity: 0.1, roughness: 0.4 });
      add(new THREE.TorusGeometry(0.085, 0.016, 8, 28), rm, 0, 0, 0.008, face);
      spk.push({ cone, ring: rm, disc });
    });
    return { hinge, s };
  });
  shadowed(root);

  // neon ground rings and the practical glow
  const ringGeo = new THREE.RingGeometry(0.94, 1, 64);
  const neon = [PINK, CYAN].map((c) => {
    const m = new THREE.Mesh(ringGeo, new THREE.MeshBasicMaterial({ color: c, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, fog: false }));
    m.rotation.x = -Math.PI / 2;
    m.position.set(0, 0.035, 0.1);
    m.frustumCulled = false;
    root.add(m);
    return m;
  });
  const glow = new THREE.PointLight(PINK, 0, 6, 1.6);
  glow.position.set(0, 0.9, 0.9);
  root.add(glow);

  return {
    root,
    update: (ctx) => {
      const o = opts(), f = ctx.frame;
      if (o.slide && o.from !== undefined && o.until !== undefined) {
        const u = Math.min(1, Math.max(0, (f - o.from) / Math.max(1, o.until - o.from))), e = u * u * (3 - 2 * u);
        root.position.set(o.slide[0] * e, o.slide[1] * e, o.slide[2] * e);
      }
      const ou = o.openAt === undefined ? 0 : Math.min(1, Math.max(0, (f - o.openAt) / 6));
      const open = o.openAt === undefined ? 0 : ou === 0 ? 0 : back(ou);
      for (const d of hinges) d.hinge.rotation.y = -d.s * open * (Math.PI / 2);
      const press = o.pressAt === undefined ? 0 : Math.min(1, Math.max(0, (f - o.pressAt) / 4));
      btn.position.y = 0.115 - 0.045 * press;
      btnMat.emissiveIntensity = 0.25 + 0.6 * press;
      // beat: sharp attack, exponential decay; dim parks the speakers at a faint hum
      const dimmed = o.dim !== undefined && f >= o.dim;
      const beating = o.beatFrom !== undefined && f >= o.beatFrom && open > 0.9 && !dimmed;
      const ph = beating ? (((f - o.beatFrom!) / BEAT) % 1 + 1) % 1 : 1;
      const pulse = beating ? Math.exp(-ph * 4.5) : 0;
      const lit = open > 0.9 ? (dimmed ? 0.08 : beating ? 0.5 : 0.25) : 0.05;
      for (const s of spk) {
        s.ring.emissiveIntensity = lit + 2.4 * pulse;
        s.cone.emissiveIntensity = lit * 0.8 + 1.1 * pulse;
        s.disc.scale.setScalar(1 + 0.06 * pulse);
      }
      const beatNo = beating ? Math.floor((f - o.beatFrom!) / BEAT) : 0;
      neon.forEach((m, i) => {
        const on = beating && beatNo % 2 === i;
        m.visible = on;
        m.scale.setScalar(0.5 + 2.4 * ph);
        (m.material as THREE.MeshBasicMaterial).opacity = on ? 0.9 * (1 - ph) : 0;
      });
      glow.color.set(beatNo % 2 ? CYAN : PINK);
      glow.intensity = beating ? 1.5 + 6 * pulse : open > 0.9 && !dimmed ? 1.2 : 0;
    },
  };
};
