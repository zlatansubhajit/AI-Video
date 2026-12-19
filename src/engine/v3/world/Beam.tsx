// A charged fist and the soft green beam it fires: a growing glow ball with small sparks on the actor's hand
// from `chargeFrom`, then from `from` to `until` an additive Fresnel beam (never a hard cylinder) along `dir`,
// swinging to `toDir`. World-space; the Stage hands it the hand position every frame.
import * as THREE from "three";
import type { ObjectDef } from "../episode/types";
import { Piece, WorldCtx, canvasTexture, rng } from "./materials";
import { beamMaterial } from "./Vfx";
import { starTexture } from "./inserts";

type BeamDef = Extract<ObjectDef, { type: "beam" }>;

const UP = new THREE.Vector3(0, -1, 0);
const smooth = (t: number) => { const x = Math.min(1, Math.max(0, t)); return x * x * (3 - 2 * x); };

export const buildBeam = (def: BeamDef, fr: Record<string, number>, hand: () => THREE.Vector3 | null, aim?: [number, number, number]): Piece => {
  const root = new THREE.Group();
  const color = new THREE.Color(def.color ?? "#4dff7a");
  const glowTex = canvasTexture(128, 128, (g) => {
    const r = g.createRadialGradient(64, 64, 0, 64, 64, 64);
    r.addColorStop(0, "rgba(255,255,255,1)");
    r.addColorStop(0.25, "rgba(255,255,255,0.75)");
    r.addColorStop(0.6, "rgba(255,255,255,0.2)");
    r.addColorStop(1, "rgba(255,255,255,0)");
    g.fillStyle = r;
    g.fillRect(0, 0, 128, 128);
  });
  const spriteMat = (map: THREE.Texture, mul: number) => {
    const m = new THREE.SpriteMaterial({ map, color: color.clone().multiplyScalar(mul), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false });
    return new THREE.Sprite(m);
  };
  const ball = spriteMat(glowTex, 1.0), core = spriteMat(glowTex, 1.8);
  const star = starTexture();
  const sparks = Array.from({ length: 6 }, () => spriteMat(star, 2.4));
  root.add(ball, core, ...sparks);

  const geo = new THREE.CylinderGeometry(1, 1.7, 1, 28, 1, true);
  const wide = new THREE.Mesh(geo, beamMaterial(def.color ?? "#4dff7a", 1.0));
  const thin = new THREE.Mesh(geo, beamMaterial("#d8ffe2", 1.1));
  wide.frustumCulled = thin.frustumCulled = false;
  // a solid beam for a set its own lamp has flooded (additive light vanishes there): a green tube, a near-white core, a
  // bolt winding round it and a glow where it lands
  const hot = new THREE.Mesh(new THREE.CylinderGeometry(1, 1, 1, 16, 1, true), new THREE.MeshBasicMaterial({ color: color.clone().lerp(new THREE.Color("#ffffff"), 0.72).multiplyScalar(1.6), transparent: true, depthWrite: false, fog: false }));
  hot.frustumCulled = false;
  hot.renderOrder = 19;
  const tube = new THREE.Mesh(hot.geometry, new THREE.MeshBasicMaterial({ color: color.clone().multiplyScalar(1.25), transparent: true, opacity: 0.6, depthWrite: false, fog: false }));
  tube.frustumCulled = false;
  tube.renderOrder = 18;
  const land = spriteMat(glowTex, 1.6);
  const BOLT = 22;
  const bolt = Array.from({ length: BOLT }, () => {
    const m = new THREE.Mesh(hot.geometry, hot.material);
    m.frustumCulled = false;
    m.renderOrder = 20;
    return m;
  });
  root.add(wide, thin, hot, tube, land, ...bolt);

  // the lamp floods the set in the beam's colour (a little toward cyan, so warm walls go green and not olive)
  const lamp = def.lamp ? new THREE.PointLight(color.clone().lerp(new THREE.Color("#00ffb0"), 0.35), 0, 16, 1.6) : null;
  if (lamp) root.add(lamp);
  const target = aim && new THREE.Vector3(...aim);

  const a = new THREE.Vector3(...def.dir).normalize();
  const b = def.toDir ? new THREE.Vector3(...def.toDir).normalize() : a;
  const v = new THREE.Vector3(), mid = new THREE.Vector3();
  const r = def.r ?? 0.09;
  let L = def.length ?? 14;
  const from = fr.from, until = fr.until, charge = fr.chargeFrom ?? fr.from;

  const update = (ctx: WorldCtx) => {
    const f = ctx.frame;
    const p = hand();
    const live = !!p && f >= charge && f <= until;
    root.visible = live;
    if (!live || !p) return;
    const fade = Math.min(1, Math.max(0, (until + 1 - f) / 3));
    // charge: the ball grows from nothing to its full size at `from`, then holds as the muzzle glow
    const grow = f >= from ? 1 : smooth((f - charge) / Math.max(1, from - charge));
    const pulse = 1 + 0.08 * Math.sin(f * 1.7);
    const size = (0.03 + 0.3 * grow) * pulse * fade;
    const toCam = ctx.camera.position.clone().sub(p).normalize().multiplyScalar(0.06);
    ball.position.copy(p).add(toCam);
    ball.scale.setScalar(size * 1.6);
    ball.material.opacity = 0.9 * fade;
    core.position.copy(ball.position);
    core.scale.setScalar(size * 0.7);
    core.material.opacity = fade;
    sparks.forEach((s, i) => {
      const rr = rng(40 + i * 7 + Math.floor(f / 2) * 13);
      const ang = rr() * 6.28, rad = size * (0.55 + 0.7 * rr());
      s.position.set(p.x + Math.cos(ang) * rad, p.y + Math.sin(ang) * rad, p.z).add(toCam);
      s.scale.setScalar(0.05 + 0.09 * rr() * grow);
      s.material.opacity = grow > 0.15 ? fade : 0;
    });
    const firing = f >= from;
    const fizz = fr.fizzleAt === undefined ? 0 : smooth((f - fr.fizzleAt) / 8);
    if (lamp) {
      lamp.position.copy(p).add(new THREE.Vector3(0, 0.25, 0.35));
      lamp.intensity = def.lamp! * (0.12 * grow + (firing ? Math.min(1, (f - from + 1) / 4) * (1 + 0.15 * Math.sin(f * 2.1)) : 0)) * fade * (1 - 0.85 * fizz);
    }
    wide.visible = thin.visible = firing;
    for (const m of [hot, tube, land, ...bolt]) m.visible = firing && !!def.lamp;
    if (!firing) return;
    const turn = fr.turnAt === undefined ? 0 : smooth((f - fr.turnAt) / Math.max(1, def.turnFrames ?? 4));
    v.copy(a).lerp(b, turn).normalize();
    if (target) { v.copy(target).sub(p); L = v.length(); v.normalize(); }
    const thin_ = 1 - 0.9 * fizz;
    const len = L * Math.min(1, (f - from + 1) / 3);
    mid.copy(p).addScaledVector(v, len / 2);
    hot.position.copy(mid);
    hot.quaternion.setFromUnitVectors(UP, v);
    const beat = 1 + 0.14 * Math.sin(f * 2.3);
    hot.scale.set(r * 0.24 * thin_ * beat, len, r * 0.24 * thin_ * beat);
    tube.position.copy(mid);
    tube.quaternion.copy(hot.quaternion);
    tube.scale.set(r * 0.62 * thin_ * beat, len, r * 0.62 * thin_ * beat);
    (tube.material as THREE.MeshBasicMaterial).opacity = 0.6 * fade;
    land.position.copy(p).addScaledVector(v, len);
    land.scale.setScalar((0.9 * thin_ + 0.12) * beat);
    land.material.opacity = 0.85 * fade;
    // the bolt: a jagged helix redrawn every 2 frames
    const n1 = new THREE.Vector3(0, 1, 0).cross(v).normalize(), n2 = n1.clone().cross(v);
    const rb = rng(900 + Math.floor(f / 2) * 17);
    const at = Array.from({ length: BOLT + 1 }, (_, i) => {
      const t = i / BOLT, ang = t * 15 + Math.floor(f / 2) * 0.9, q = r * (0.55 + 0.75 * rb()) * thin_ * Math.min(1, 6 * t, 6 * (1 - t));
      return p.clone().addScaledVector(v, t * len).addScaledVector(n1, Math.cos(ang) * q).addScaledVector(n2, Math.sin(ang) * q);
    });
    bolt.forEach((m, i) => {
      const d = at[i + 1].clone().sub(at[i]), l = Math.max(1e-4, d.length());
      m.position.copy(at[i]).addScaledVector(d, 0.5);
      m.quaternion.setFromUnitVectors(UP, d.divideScalar(l));
      m.scale.set(0.011, l * 1.06, 0.011);
    });
    (hot.material as THREE.MeshBasicMaterial).opacity = 0.9 * fade;
    for (const [m, k] of [[wide, 1], [thin, 0.32]] as const) {
      m.position.copy(mid);
      m.quaternion.setFromUnitVectors(UP, v);
      m.scale.set(r * k * thin_, len, r * k * thin_);
      (m.material as THREE.ShaderMaterial).uniforms.uK.value = (k === 1 ? 1.0 : 1.5) * fade;
    }
  };
  return { root, update };
};
