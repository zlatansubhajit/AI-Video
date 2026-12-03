// Light presets of the v3 world (plan 6.7): soft-shaded PBR world, one shadow-casting sun, hemisphere fill,
// gradient sky. Characters do not use the PBR lights; they read the CHAR tint written here.
import * as THREE from "three";
import { CHAR, untone } from "../../look/shade";
import { V3K } from "../cutout/materials";
import type { LightName } from "../../shot/types";

export type LightName3 = "day" | "sunrise" | "golden" | "golden_drama" | "dusk" | "overcast_bright" | "night" | "interior_warm" | "mars" | "alarm" | "control_room";

type RGB = [number, number, number];

export type LightPreset3 = {
  sun: { color: string; intensity: number; elev: number; /** world azimuth, 0 = from +Z (behind a default camera), + = from +X */ az: number };
  hemi: { sky: string; ground: string; intensity: number };
  skyTop: string;
  skyHor: string;
  fog: { color: string; near: number; far: number };
  grade: LightName;
  /** share of that grade */
  gradeAmount: number;
  /** card shading: tint (linear), tint share, brightness normalisation, shadow floor */
  char: { tint: RGB; tintK: number; norm: number; shade: number; grad: number; bodyGrad: number; side: RGB; gain: number; /** cool rim on the far-side edge */ rimFar?: RGB; /** painted-can torso highlight, 0..1 */ sheen?: number };
  cloud: string;
  night: boolean;
  /** emissive strength of windows and lamps */
  glow: number;
  blob: number;
};

const dayChar = { tint: [1.0, 0.96, 0.94] as RGB, tintK: 0.55, norm: 0.7, shade: 0.86, grad: 0.07, bodyGrad: 0.2, side: [0.92, 0.9, 0.96] as RGB, gain: 1.0 };

export const LIGHTS3: Record<LightName3, LightPreset3> = {
  day: {
    sun: { color: "#fff1d8", intensity: 2.7, elev: 52, az: -32 },
    hemi: { sky: "#cfe4ff", ground: "#c2a878", intensity: 1.9 },
    skyTop: "#3d8fe0", skyHor: "#a9d6f5", fog: { color: "#bcdcf2", near: 45, far: 260 }, grade: "day", gradeAmount: 0.4,
    char: dayChar, cloud: "#ffffff", night: false, glow: 0, blob: 0.34,
  },
  sunrise: {
    sun: { color: "#ffcf9a", intensity: 2.8, elev: 18, az: -62 },
    hemi: { sky: "#c3c8ff", ground: "#8e7058", intensity: 1.2 },
    skyTop: "#7fb6ea", skyHor: "#ffd9a8", fog: { color: "#f3d3b4", near: 40, far: 240 }, grade: "golden", gradeAmount: 0.45,
    char: { ...dayChar, tint: [1.0, 0.86, 0.72], tintK: 0.75, grad: 0.1, bodyGrad: 0.25, shade: 0.88 }, cloud: "#fff0e0", night: false, glow: 0, blob: 0.28,
  },
  golden: {
    sun: { color: "#ffd29c", intensity: 3.0, elev: 25, az: -52 },
    // cool slate fill against the warm low sun (WORLD.md warm-vs-cool), so walls and armour do not merge into beige
    hemi: { sky: "#a9b8ec", ground: "#8f7a68", intensity: 1.7 },
    skyTop: "#5aa0e6", skyHor: "#ffe0b0", fog: { color: "#f0d6b8", near: 45, far: 260 }, grade: "golden", gradeAmount: 0.45,
    char: { ...dayChar, tint: [1.0, 0.87, 0.72], tintK: 0.75, grad: 0.1, bodyGrad: 0.25, shade: 0.88 }, cloud: "#fff2e2", night: false, glow: 0, blob: 0.3,
  },
  overcast_bright: {
    sun: { color: "#f3f6ff", intensity: 1.8, elev: 55, az: -30 },
    hemi: { sky: "#dfe6f2", ground: "#9a8f7e", intensity: 1.9 },
    skyTop: "#9fbfe0", skyHor: "#e6eef7", fog: { color: "#dde7f1", near: 40, far: 230 }, grade: "overcast", gradeAmount: 0.4,
    char: { ...dayChar, tint: [0.96, 0.97, 1.0], grad: 0.05, bodyGrad: 0.14, shade: 0.9 }, cloud: "#f2f5fa", night: false, glow: 0, blob: 0.26,
  },
  night: {
    sun: { color: "#9fbaff", intensity: 1.6, elev: 40, az: -45 },
    hemi: { sky: "#3558c0", ground: "#1a2246", intensity: 1.35 },
    skyTop: "#0b1640", skyHor: "#24407a", fog: { color: "#1b2f60", near: 30, far: 200 }, grade: "night", gradeAmount: 0.6,
    char: { ...dayChar, tint: [0.24, 0.3, 0.5], tintK: 1, norm: 0, shade: 0.9, grad: 0.06, bodyGrad: 0.18, side: [0.85, 0.88, 1.0], rimFar: [0.2, 0.34, 0.7] }, cloud: "#3a4f86", night: true, glow: 2.4, blob: 0.2,
  },
  interior_warm: {
    sun: { color: "#ffe2b8", intensity: 2.6, elev: 55, az: -25 },
    hemi: { sky: "#fff0dd", ground: "#6b5444", intensity: 1.2 },
    skyTop: "#5a4030", skyHor: "#8a6448", fog: { color: "#6a4a36", near: 20, far: 80 }, grade: "day", gradeAmount: 0.35,
    char: { ...dayChar, tint: [1.0, 0.9, 0.78] }, cloud: "#ffffff", night: false, glow: 1, blob: 0.3,
  },
  /** the punchline light: a very low orange sun raking across, long shadows, a dark violet fill so the shadow
   *  side of a face goes deep (MOTION.md: one light mood per setup) */
  golden_drama: {
    sun: { color: "#ffb064", intensity: 3.6, elev: 8, az: -72 },
    hemi: { sky: "#7a86d0", ground: "#46362e", intensity: 0.85 },
    skyTop: "#3f6cc0", skyHor: "#ffb070", fog: { color: "#e4ab80", near: 35, far: 210 }, grade: "golden", gradeAmount: 0.65,
    char: { ...dayChar, tint: [1.0, 0.78, 0.58], tintK: 0.9, shade: 0.6, grad: 0.2, bodyGrad: 0.42, side: [0.72, 0.68, 0.95], rimFar: [0.18, 0.3, 0.6] }, cloud: "#ffd2a8", night: false, glow: 0, blob: 0.5,
  },
  /** after sunset: the sun on the horizon, a violet sky over an orange band, lamps and lanterns lit (glow), a cool
   *  dim fill; between golden_drama and night */
  dusk: {
    sun: { color: "#ff8a4c", intensity: 2.2, elev: 4, az: -75 },
    hemi: { sky: "#6a6cc0", ground: "#3a2c30", intensity: 1.0 },
    skyTop: "#2c3478", skyHor: "#ff9a5c", fog: { color: "#b07a78", near: 35, far: 200 }, grade: "golden", gradeAmount: 0.55,
    char: { ...dayChar, tint: [0.9, 0.7, 0.62], tintK: 0.9, shade: 0.66, grad: 0.18, bodyGrad: 0.38, side: [0.66, 0.66, 0.98], rimFar: [0.22, 0.3, 0.7] }, cloud: "#e8a890", night: false, glow: 1.4, blob: 0.4,
  },
  /** Mars afternoon: butterscotch sky, warm low sun, rusty bounce */
  mars: {
    sun: { color: "#ffd8a8", intensity: 2.9, elev: 30, az: -50 },
    hemi: { sky: "#f0c898", ground: "#a0482a", intensity: 1.6 },
    skyTop: "#c98a52", skyHor: "#f2cf98", fog: { color: "#e6b484", near: 60, far: 330 }, grade: "golden", gradeAmount: 0.35,
    char: { ...dayChar, tint: [1.0, 0.86, 0.74], grad: 0.1, bodyGrad: 0.25, shade: 0.88 }, cloud: "#fff0e0", night: false, glow: 0, blob: 0.3,
  },
  /** hab interior under the red alarm (pair with state.alarm for the pulsing lamps) */
  alarm: {
    sun: { color: "#ff7a66", intensity: 1.1, elev: 55, az: -25 },
    hemi: { sky: "#ff8a78", ground: "#4a1414", intensity: 1.1 },
    skyTop: "#401010", skyHor: "#601818", fog: { color: "#3a0e0e", near: 20, far: 80 }, grade: "day", gradeAmount: 0.3,
    char: { ...dayChar, tint: [1.0, 0.55, 0.5], tintK: 0.75, shade: 0.88 }, cloud: "#ffffff", night: false, glow: 1, blob: 0.3,
  },
  /** dim blue mission control with warm desk lamps */
  control_room: {
    sun: { color: "#b8c8ff", intensity: 0.9, elev: 60, az: 20 },
    hemi: { sky: "#7a96d8", ground: "#2a3250", intensity: 1.3 },
    skyTop: "#101830", skyHor: "#1a2440", fog: { color: "#18223c", near: 20, far: 60 }, grade: "overcast", gradeAmount: 0.25,
    char: { ...dayChar, tint: [0.86, 0.9, 1.0], tintK: 0.7, shade: 0.88 }, cloud: "#ffffff", night: false, glow: 1, blob: 0.3,
  },
};

/** a light part-way between two presets (time passing inside one setup): numbers and colours blend, names and
 *  switches (grade, night) flip half-way */
export const mixLight3 = (a: LightPreset3, b: LightPreset3, k: number): LightPreset3 => {
  const ca = new THREE.Color(), cb = new THREE.Color();
  const mix = (x: unknown, y: unknown): unknown => {
    if (typeof x === "number" && typeof y === "number") return x + (y - x) * k;
    if (typeof x === "string" && typeof y === "string" && x[0] === "#" && y[0] === "#") return "#" + ca.set(x).lerp(cb.set(y), k).getHexString();
    if (Array.isArray(x) && Array.isArray(y)) return x.map((v, i) => mix(v, y[i]));
    if (x && y && typeof x === "object" && typeof y === "object")
      return Object.fromEntries(Object.keys(y).map((key) => [key, mix((x as Record<string, unknown>)[key], (y as Record<string, unknown>)[key])]));
    return k < 0.5 ? x : y;
  };
  return mix(a, b) as LightPreset3;
};

export type LightRig3 = { group: THREE.Group; sun: THREE.DirectionalLight; hemi: THREE.HemisphereLight; sky: THREE.Mesh; stars: THREE.Points; moon: THREE.Group; fog: THREE.Fog };

const skyMaterial = () =>
  new THREE.ShaderMaterial({
    side: THREE.BackSide,
    depthWrite: false,
    fog: false,
    uniforms: { uTop: { value: new THREE.Color() }, uHor: { value: new THREE.Color() } },
    vertexShader: "varying vec3 vDir; void main() { vDir = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }",
    fragmentShader: "uniform vec3 uTop; uniform vec3 uHor; varying vec3 vDir; void main() { float h = clamp(vDir.y, 0.0, 1.0); gl_FragColor = vec4(mix(uHor, uTop, pow(h, 0.55)), 1.0); }",
  });

export const createRig3 = (quality: "draft" | "final"): LightRig3 => {
  const group = new THREE.Group();
  const sun = new THREE.DirectionalLight("#ffffff", 3);
  sun.castShadow = true;
  const size = quality === "final" ? 2048 : 1024;
  sun.shadow.mapSize.set(size, size);
  sun.shadow.bias = -0.0004;
  sun.shadow.normalBias = 0.03;
  sun.shadow.radius = 3;
  const hemi = new THREE.HemisphereLight("#ffffff", "#888888", 1);

  const sky = new THREE.Mesh(new THREE.SphereGeometry(400, 32, 16), skyMaterial());
  sky.renderOrder = -10;
  sky.frustumCulled = false;

  const n = 420;
  const pos = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) {
    const u = Math.abs(Math.sin(i * 91.7) * 43758.5453) % 1, v = Math.abs(Math.sin(i * 47.3) * 24634.6345) % 1;
    const a = u * Math.PI * 2, y = 0.04 + v * 0.9, r = Math.sqrt(1 - y * y);
    pos.set([Math.cos(a) * r * 380, y * 380, Math.sin(a) * r * 380], i * 3);
  }
  const sg = new THREE.BufferGeometry();
  sg.setAttribute("position", new THREE.BufferAttribute(pos, 3));
  const stars = new THREE.Points(sg, new THREE.PointsMaterial({ color: "#cfe0ff", size: 2.2, sizeAttenuation: false, fog: false, depthWrite: false }));
  stars.frustumCulled = false;

  const moon = new THREE.Group();
  const disc = new THREE.Mesh(new THREE.CircleGeometry(11, 32), new THREE.MeshBasicMaterial({ color: new THREE.Color(2.2, 2.2, 2.0), fog: false, depthWrite: false }));
  moon.add(disc);
  moon.position.set(-95, 120, -330);
  moon.lookAt(0, 0, 0);

  group.add(sun, sun.target, hemi, sky, stars, moon);
  return { group, sun, hemi, sky, stars, moon, fog: new THREE.Fog("#ffffff", 40, 250) };
};

/** direction towards the sun, world space */
export const sunDirection = (p: LightPreset3, out = new THREE.Vector3()) => {
  const az = (p.sun.az * Math.PI) / 180, el = (p.sun.elev * Math.PI) / 180;
  return out.set(Math.sin(az) * Math.cos(el), Math.sin(el), Math.cos(az) * Math.cos(el));
};

/** Apply a preset: lights, shadow frustum around `focus`, sky, card uniforms. */
export const applyLight3 = (rig: LightRig3, p: LightPreset3, camera: THREE.Camera, focus: THREE.Vector3, shadowRadius: number) => {
  const dir = sunDirection(p);
  rig.sun.color.set(p.sun.color);
  rig.sun.intensity = p.sun.intensity;
  rig.sun.position.copy(focus).addScaledVector(dir, 60);
  rig.sun.target.position.copy(focus);
  rig.sun.target.updateMatrixWorld();
  const c = rig.sun.shadow.camera;
  if (c.right !== shadowRadius) {
    c.left = -shadowRadius;
    c.right = shadowRadius;
    c.top = shadowRadius;
    c.bottom = -shadowRadius;
    c.near = 1;
    c.far = 140;
    c.updateProjectionMatrix();
  }
  rig.hemi.color.set(p.hemi.sky);
  rig.hemi.groundColor.set(p.hemi.ground);
  rig.hemi.intensity = p.hemi.intensity;

  const u = (rig.sky.material as THREE.ShaderMaterial).uniforms;
  untone(p.skyTop, u.uTop.value);
  untone(p.skyHor, u.uHor.value);
  rig.sky.position.copy(camera.position);
  rig.stars.position.copy(camera.position);
  rig.stars.visible = p.night;
  rig.moon.visible = p.night;
  rig.fog.color.set(p.fog.color);
  rig.fog.near = p.fog.near;
  rig.fog.far = p.fog.far;
  applyCardLight(p);
};

export const applyCardLight = (p: LightPreset3) => {
  CHAR.uCharTint.value.set(...p.char.tint);
  CHAR.uCharShade.value = p.char.shade;
  CHAR.uGrad.value = p.char.grad;
  CHAR.uBodyGrad.value = p.char.bodyGrad;
  CHAR.uSideTint.value.set(...p.char.side);
  CHAR.uRimFar.value.set(...(p.char.rimFar ?? [0, 0, 0]));
  V3K.uTintK.value = p.char.tintK;
  V3K.uNorm.value = p.char.norm;
  V3K.uGain.value = p.char.gain;
  // glossy torso: full in sun, softer at night and indoors
  V3K.uSheen.value = p.char.sheen ?? (p.night ? 0.12 : 0.3);
};
