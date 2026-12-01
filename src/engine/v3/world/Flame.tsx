// Small hand-made flames and falling drips for insert shots. Pure functions of the global frame.
import * as THREE from "three";
import { Piece, WorldCtx, canvasTexture } from "./materials";

const flameTexture = () =>
  canvasTexture(128, 256, (g) => {
    const grad = g.createRadialGradient(64, 190, 4, 64, 170, 120);
    grad.addColorStop(0, "rgba(255,255,255,1)");
    grad.addColorStop(0.25, "rgba(255,240,170,0.95)");
    grad.addColorStop(0.55, "rgba(255,150,40,0.7)");
    grad.addColorStop(1, "rgba(255,80,20,0)");
    g.fillStyle = grad;
    g.beginPath();
    g.moveTo(64, 6);
    g.bezierCurveTo(100, 90, 122, 150, 118, 190);
    g.bezierCurveTo(112, 240, 16, 240, 10, 190);
    g.bezierCurveTo(6, 150, 28, 90, 64, 6);
    g.fill();
  });

export type FlameOpts = { from?: number; out?: number; bloom?: number; scale?: number; color?: "orange" | "blue" };

/** a flame standing on its base point; `bloom` flares it up, `out` puts it out */
export const buildFlame = (opts: () => FlameOpts): Piece => {
  const root = new THREE.Group();
  const tex = flameTexture();
  const mk = (color: THREE.Color, opacity: number) =>
    new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, color, transparent: true, opacity, depthWrite: false, blending: THREE.AdditiveBlending }));
  const outer = mk(new THREE.Color(2.2, 1.2, 0.45), 0.9);
  const inner = mk(new THREE.Color(2.4, 2.2, 1.6), 1);
  outer.center.set(0.5, 0.08);
  inner.center.set(0.5, 0.08);
  const light = new THREE.PointLight("#ff9a3a", 0, 5, 1.6);
  light.position.y = 0.22;
  root.add(outer, inner, light);
  const update = (ctx: WorldCtx) => {
    const o = opts();
    const f = ctx.frame;
    const on = (o.from === undefined || f >= o.from) && (o.out === undefined || f < o.out);
    root.visible = on;
    if (!on) return;
    const s = o.scale ?? 1;
    const age = o.from === undefined ? 99 : f - o.from;
    const burst = age < 8 ? 1 + 0.8 * Math.sin((age / 8) * Math.PI) : 1;
    const b = o.bloom !== undefined && f >= o.bloom ? Math.max(0, 1 - (f - o.bloom) / 16) : 0;
    const bloom = 1 + 2.4 * b;
    const t = f / 30;
    const flick = 1 + 0.09 * Math.sin(t * 23.1) + 0.06 * Math.sin(t * 37.7 + 1.3) + 0.05 * Math.sin(t * 11.9 + 0.4);
    const k = s * burst * bloom;
    outer.scale.set(0.11 * k * (2 - flick), 0.24 * k * flick, 1);
    inner.scale.set(0.05 * k, 0.12 * k * flick, 1);
    if (o.color === "blue") outer.material.color.setRGB(0.6, 1.1, 2.6);
    light.intensity = 0.9 * s * flick * Math.sqrt(bloom * burst);
  };
  return { root, update };
};

export type DripOpts = { from: number; every: number; fall: number; color?: string; count?: number };

/** drops falling `fall` metres from the object's origin, one every `every` frames from `from` */
export const buildDrip = (opts: () => DripOpts): Piece => {
  const root = new THREE.Group();
  const geo = new THREE.SphereGeometry(0.012, 10, 8);
  geo.scale(1, 1.5, 1);
  const tint = opts().color;
  const mat = tint
    ? new THREE.MeshStandardMaterial({ color: tint, emissive: tint, emissiveIntensity: 1.6, roughness: 0.2 })
    : new THREE.MeshStandardMaterial({ color: "#cfe0ff", emissive: "#4a6890", emissiveIntensity: 0.5, roughness: 0.1 });
  const drops = Array.from({ length: 3 }, () => {
    const m = new THREE.Mesh(geo, mat);
    root.add(m);
    return m;
  });
  const update = (ctx: WorldCtx) => {
    const o = opts();
    const since = ctx.frame - o.from;
    const n = Math.floor(since / o.every);
    drops.forEach((m, i) => {
      const k = n - i;
      const age = since - k * o.every;
      const dur = Math.max(4, Math.sqrt((2 * o.fall) / 9.8) * 30);
      m.visible = since >= 0 && k >= 0 && age < dur && (o.count === undefined || k < o.count);
      if (!m.visible) return;
      const sec = age / 30;
      const hang = age < 3 ? 0.4 + age * 0.2 : 1;
      m.scale.setScalar(hang);
      m.position.y = -Math.min(o.fall, 4.9 * sec * sec);
    });
  };
  return { root, update };
};
