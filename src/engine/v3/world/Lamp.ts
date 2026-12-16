// A practical light any shot can place (ObjectDef "lamp"): a bulb, a soft halo and a real PointLight that lights the
// set and the cast (relit cards shade from it, cardshade.ts RELIGHT) and, with `shadow`, casts their shadows on the
// ground and walls. It can stand on a post, travel a path (to / via between from and until, eased), swing like a
// hanging lantern, and switch on at `on` with a short flicker.
import * as THREE from "three";
import { canvasTexture, Piece, WorldCtx } from "./materials";

export type LampOpts = {
  /** path points relative to the object's `at` (one point = a fixed lamp) */
  path: THREE.Vector3[]; from: number; until: number;
  color: string; intensity: number; distance: number; shadow: boolean;
  on?: number; swing?: number; bulb: number; post: boolean;
};

const smooth = (t: number) => t * t * (3 - 2 * t);

export const buildLamp = (o: LampOpts): Piece => {
  const root = new THREE.Group();
  const lamp = new THREE.Group();
  const light = new THREE.PointLight(o.color, o.intensity, o.distance, 1.6);
  if (o.shadow) {
    light.castShadow = true;
    light.shadow.mapSize.set(1024, 1024);
    light.shadow.bias = -0.003;
    light.shadow.normalBias = 0.02;
    light.shadow.radius = 4;
    light.shadow.camera.near = 0.1;
  }
  const bulbMat = new THREE.MeshBasicMaterial({ color: new THREE.Color(o.color).multiplyScalar(2.2), toneMapped: false, fog: false });
  const bulb = new THREE.Mesh(new THREE.SphereGeometry(o.bulb, 16, 12), bulbMat);
  const haloMat = new THREE.SpriteMaterial({
    map: canvasTexture(128, 128, (g) => {
      const r = g.createRadialGradient(64, 64, 0, 64, 64, 64);
      r.addColorStop(0, "rgba(255,255,255,0.9)");
      r.addColorStop(0.2, "rgba(255,255,255,0.35)");
      r.addColorStop(1, "rgba(255,255,255,0)");
      g.fillStyle = r;
      g.fillRect(0, 0, 128, 128);
    }),
    color: o.color, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false,
  });
  const halo = new THREE.Sprite(haloMat);
  halo.scale.setScalar(o.bulb * 9);
  lamp.add(light, bulb, halo);
  root.add(lamp);
  if (o.post) {
    // a street-lamp post under a fixed lamp: pole, arm stub and a shade over the bulb (they cast shadows in the sun)
    const metal = new THREE.MeshStandardMaterial({ color: "#2b2f36", roughness: 0.5, metalness: 0.4 });
    const top = o.path[0];
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.06, top.y + 0.05, 10), metal);
    pole.position.set(top.x, (top.y + 0.05) / 2 - o.bulb * 1.2, top.z - 0.02);
    const shade = new THREE.Mesh(new THREE.ConeGeometry(o.bulb * 2.6, o.bulb * 2.2, 16, 1, true), metal.clone());
    (shade.material as THREE.MeshStandardMaterial).side = THREE.DoubleSide;
    shade.position.set(top.x, top.y + o.bulb * 1.3, top.z);
    for (const m of [pole, shade]) { m.castShadow = false; m.receiveShadow = true; root.add(m); }
  }

  // cumulative lengths for travel at an even speed along the path
  const lens = [0];
  for (let i = 1; i < o.path.length; i++) lens.push(lens[i - 1] + o.path[i].distanceTo(o.path[i - 1]));
  const total = lens[lens.length - 1];
  const p = new THREE.Vector3();
  const along = (k: number) => {
    if (o.path.length < 2 || total <= 0) return p.copy(o.path[0]);
    const s = k * total;
    let i = 1;
    while (i < lens.length - 1 && lens[i] < s) i++;
    const t = (s - lens[i - 1]) / Math.max(1e-6, lens[i] - lens[i - 1]);
    return p.copy(o.path[i - 1]).lerp(o.path[i], t);
  };

  const update = (ctx: WorldCtx) => {
    const f = ctx.frame;
    const k = o.until > o.from ? smooth(Math.min(1, Math.max(0, (f - o.from) / (o.until - o.from)))) : 0;
    lamp.position.copy(along(k));
    if (o.swing) {
      // a hanging lantern: a 0.45 m pendulum about a point above the bulb, period ~1.8 s
      const a = o.swing * Math.sin((f / 30) * Math.PI * 1.1);
      lamp.position.x += Math.sin(a) * 0.45;
      lamp.position.y += (1 - Math.cos(a)) * 0.45;
    }
    // on: dark before, a three-blink stutter over 8 frames, then steady with a faint hum
    let on = 1;
    if (o.on !== undefined) {
      const d = f - o.on;
      on = d < 0 ? 0 : d < 8 ? [0.6, 0.1, 0.9, 0.2, 1, 0.7, 1, 1][d] : 1;
    }
    const hum = 1 + 0.025 * Math.sin(f * 0.9) * Math.sin(f * 0.23);
    light.intensity = o.intensity * on * hum;
    bulbMat.color.set(o.color).multiplyScalar(0.25 + 1.95 * on);
    haloMat.opacity = 0.9 * on;
  };
  return { root, update };
};
