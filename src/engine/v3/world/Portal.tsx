// A green swirling portal: an OPAQUE dark-green swirl disc (depthWrite, so an actor behind its plane is hidden by
// it) inside a feathered additive glow ring, a green point light and a pinpoint glow sprite. Everything is a pure
// function of the global frame (swirl = frame - openAt).
import * as THREE from "three";
import type { ObjectDef } from "../episode/types";
import { Piece, WorldCtx, canvasTexture } from "./materials";

type PortalDef = Extract<ObjectDef, { type: "portal" }>;

const glowTexture = () =>
  canvasTexture(128, 128, (g) => {
    const r = g.createRadialGradient(64, 64, 0, 64, 64, 64);
    r.addColorStop(0, "rgba(255,255,255,1)");
    r.addColorStop(0.18, "rgba(255,255,255,0.85)");
    r.addColorStop(0.45, "rgba(255,255,255,0.22)");
    r.addColorStop(1, "rgba(255,255,255,0)");
    g.fillStyle = r;
    g.fillRect(0, 0, 128, 128);
  });

const VERT = `varying vec2 vP; void main() { vP = uv * 2.0 - 1.0; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`;
/** shared swirl field: arms that wind into the centre and turn with uT */
const SWIRL = `float swirl(vec2 p, float t) {
  float r = length(p), a = atan(p.y, p.x);
  float arms = 0.5 + 0.5 * sin(3.0 * a + 5.5 * r - t * 0.2);
  float fine = 0.5 + 0.5 * sin(7.0 * a - 11.0 * r - t * 0.33);
  return mix(arms, fine, 0.35);
}`;

/** radius share (0..1.06) of an opening/closing portal at global frame f: 0 before openAt, +8 f to full with a small overshoot, 4 f snap shut */
export const portalRadius = (f: number, openAt: number | undefined, closeAt: number | undefined): number => {
  if (openAt === undefined || f < openAt) return 0;
  const x = Math.min(1, (f - openAt) / 8) - 1, s = 1.25;
  let k = 1 + (s + 1) * x * x * x + s * x * x;
  if (closeAt !== undefined && f >= closeAt) k *= Math.pow(Math.max(0, 1 - (f - closeAt) / 4), 1.5);
  return Math.max(0, k);
};

/** light level of a portal: a small floor (the pinpoint) that grows with the radius */
const LIGHT_BASE = 1.5, LIGHT_GROW = 1.2;

export const buildPortal = (def: PortalDef, fr: Record<string, number>, shotEnd: number): Piece => {
  const R = def.r, color = new THREE.Color(def.color ?? "#4dff7a");
  const root = new THREE.Group();
  const face = new THREE.Group();
  face.rotation.set(((def.pitch ?? 0) * Math.PI) / 180, ((def.yaw ?? 0) * Math.PI) / 180, 0, "YXZ");
  root.add(face);

  const uniforms = { uT: { value: 0 }, uColor: { value: color } };
  const disc = new THREE.Mesh(
    new THREE.CircleGeometry(1, 64),
    new THREE.ShaderMaterial({
      uniforms, vertexShader: VERT, side: THREE.DoubleSide,
      fragmentShader: `uniform float uT; uniform vec3 uColor; varying vec2 vP; ${SWIRL}
        void main() {
          float r = length(vP); float s = swirl(vP, uT);
          vec3 deep = vec3(0.004, 0.05, 0.02), mid = uColor * 0.22;
          vec3 c = mix(deep, mid, s * (0.35 + 0.65 * r));
          c += uColor * 0.55 * smoothstep(0.0, 0.18, 0.18 - r);               // hot core
          c += uColor * 1.15 * smoothstep(0.8, 1.0, r);                       // bright rim to the edge
          gl_FragColor = vec4(c, 1.0);
        }`,
    }),
  );
  disc.renderOrder = 1;
  face.add(disc);

  // feathered additive halo around the rim, swirling streaks in it
  const halo = new THREE.Mesh(
    new THREE.PlaneGeometry(2, 2),
    new THREE.ShaderMaterial({
      uniforms, vertexShader: VERT, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide,
      fragmentShader: `uniform float uT; uniform vec3 uColor; varying vec2 vP; ${SWIRL}
        void main() {
          float rr = length(vP) * 1.6;                                        // 1.0 = the disc's rim
          float rim = exp(-pow((rr - 1.0) / 0.07, 2.0));
          float out_ = pow(1.0 - smoothstep(1.0, 1.6, rr), 1.8) * step(1.0, rr) * (0.3 + 0.7 * swirl(vP * 1.6, uT));
          float k = rim * 1.0 + out_ * 0.7;
          gl_FragColor = vec4(uColor * k * 1.4, 1.0);
        }`,
    }),
  );
  halo.position.z = 0.02;
  halo.renderOrder = 2;
  face.add(halo);

  // pinpoint (radius 0) glow: a sprite that faces the lens, so it needs no rotation of its own
  const pin = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTexture(), color, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false }));
  pin.material.color.multiplyScalar(2.6);
  root.add(pin);
  // a cooler green than the rim, so the warm sun-lit ground goes teal-green and not olive
  const light = new THREE.PointLight(color.clone().lerp(new THREE.Color("#00ffc0"), 0.6), 0, 14 * R, 2);
  light.position.set(0, 0, 0.35 * R);
  face.add(light);

  const update = (ctx: WorldCtx) => {
    const f = ctx.frame;
    const { openAt, closeAt, glowFrom } = fr;
    const k = portalRadius(f, openAt, closeAt);
    // glowFrom without openAt: only the pinpoint, ramping 0 -> 1 to the last frame of the shot
    const ramp = openAt === undefined && glowFrom !== undefined ? Math.min(1, Math.max(0, (f - glowFrom) / Math.max(1, shotEnd - 1 - glowFrom))) : 0;
    const open = openAt !== undefined && f >= openAt && !(closeAt !== undefined && f >= closeAt + 4);
    disc.visible = halo.visible = k > 0.001;
    disc.scale.setScalar(Math.max(0.001, k * R));
    halo.scale.setScalar(Math.max(0.001, k * R * 1.6)); // the plane spans 1.6 radii: rr = 1 is the disc's rim
    uniforms.uT.value = f - (openAt ?? 0);
    // the pinpoint belongs to the opening: full at radius 0, melting into the disc as it grows
    const pinK = openAt !== undefined ? (open && !(closeAt !== undefined && f >= closeAt) ? Math.max(0, 1 - k / 0.25) : 0) : ramp;
    pin.visible = pinK > 0.001;
    pin.scale.setScalar(0.34 * R * (0.35 + 0.65 * pinK));
    pin.material.opacity = pinK;
    light.visible = open || ramp > 0;
    light.intensity = R * (open ? LIGHT_BASE + LIGHT_GROW * Math.min(1, k) : LIGHT_BASE * ramp);
  };
  return { root, update };
};
