// Light presets of the v3 world (plan 6.7): soft-shaded PBR world, one shadow-casting sun, hemisphere fill,
// gradient sky. Characters do not use the PBR lights; they read the CHAR tint written here.
import * as THREE from "three";
import { CHAR, TONE, untone } from "../../look/shade";
import { V3K } from "../cutout/materials";
import type { LightName } from "../../shot/types";

export type LightName3 = "day" | "sunrise" | "golden" | "golden_drama" | "dusk" | "overcast_bright" | "night" | "night_lamp" | "interior_warm" | "mars" | "alarm" | "control_room" | "flat";

type RGB = [number, number, number];

export type LightPreset3 = {
  sun: { color: string; intensity: number; elev: number; /** world azimuth, 0 = from +Z (behind a default camera), + = from +X */ az: number };
  hemi: { sky: string; ground: string; intensity: number };
  /** on-screen sky colours at the horizon, then at skyE[0..2] degrees of elevation (top) */
  sky: [string, string, string, string];
  skyE: [number, number, number];
  /** keep color equal to sky[0]: the backdrop and far ground fade into it */
  fog: { color: string; near: number; far: number };
  grade: LightName;
  /** share of that grade */
  gradeAmount: number;
  /** card shading: tint (linear), tint share, brightness normalisation, shadow floor */
  char: { tint: RGB; tintK: number; norm: number; shade: number; grad: number; bodyGrad: number; side: RGB; gain: number; /** cool rim on the far-side edge */ rimFar?: RGB; /** painted-can torso highlight, 0..1 */ sheen?: number; /** 1 = flat cartoon look: no light, sheen, grade, blur or tone mapping (cutout/materials.ts, Stage) */ flat?: number };
  /** cloud crown (sun side), mid, underside */
  cloud: [string, string, string];
  night: boolean;
  /** emissive strength of windows and lamps */
  glow: number;
  blob: number;
  /** default key light relative to each setup's camera (ShotDef.key); absent = the world-fixed sun above */
  key?: { az: number; el: number };
  /** share of the fog colour washed over the painted backdrop (aerial perspective: a daylit painting reads warm at sunset) */
  haze?: number;
  /** world albedo saturation (twoTone uSat, default 1): below 1 the light's colour carries the hue (golden hour) */
  sat?: number;
  /** share of the shade colour pulled toward the fill (hemi sky) hue; default 0.7 night, 0.5 low sun, 0.15 */
  cool?: number;
};

const dayChar = { tint: [1.0, 0.96, 0.94] as RGB, tintK: 0.55, norm: 0.7, shade: 0.86, grad: 0.07, bodyGrad: 0.2, side: [0.92, 0.9, 0.96] as RGB, gain: 1.0 };

export const LIGHTS3: Record<LightName3, LightPreset3> = {
  /** flat 2D cartoon: colours exactly as drawn; pair with a "flat_<name>" location (FlatStage.ts) */
  flat: {
    sun: { color: "#ffffff", intensity: 1, elev: 50, az: 0 },
    hemi: { sky: "#ffffff", ground: "#ffffff", intensity: 1 },
    sky: ["#bfe6ff", "#bfe6ff", "#bfe6ff", "#bfe6ff"], skyE: [3, 14, 32],
    fog: { color: "#bfe6ff", near: 500, far: 900 }, grade: "day", gradeAmount: 0,
    char: { ...dayChar, flat: 1 }, cloud: ["#ffffff", "#ffffff", "#ffffff"], night: false, glow: 0, blob: 0.25,
  },
  day: {
    sun: { color: "#fff1d8", intensity: 2.2, elev: 52, az: -32 },
    hemi: { sky: "#c6cdf5", ground: "#c2a878", intensity: 1.5 },
    sky: ["#c9d5f0", "#9fb6e6", "#6d9de0", "#4284d3"], skyE: [3, 14, 32],
    fog: { color: "#c9d5f0", near: 25, far: 420 }, grade: "day", gradeAmount: 1,
    char: dayChar, cloud: ["#f1f6fc", "#e5edf9", "#cfe3fc"], night: false, glow: 0, blob: 0.34, key: { az: 70, el: 48 }, cool: 0.65,
  },
  sunrise: {
    sun: { color: "#ffcf9a", intensity: 2.1, elev: 18, az: -62 },
    hemi: { sky: "#c3c8ff", ground: "#8e7058", intensity: 0.95 },
    sky: ["#ffd9a8", "#ffc4a0", "#d8b4cc", "#7fa6e0"], skyE: [4, 14, 32],
    fog: { color: "#ffd9a8", near: 20, far: 380 }, grade: "golden", gradeAmount: 0.6,
    char: { ...dayChar, tint: [1.0, 0.86, 0.72], tintK: 0.75, grad: 0.1, bodyGrad: 0.25, shade: 0.88 }, cloud: ["#fff0e0", "#f6d6cc", "#c8bce0"], night: false, glow: 0, blob: 0.28, key: { az: 25, el: 14 }, haze: 0.3, sat: 0.85,
  },
  golden: {
    sun: { color: "#ffb878", intensity: 3.0, elev: 25, az: -52 },
    // violet slate fill against the warm low sun (WORLD.md warm-vs-cool), so walls and armour do not merge into beige
    hemi: { sky: "#b0a4e4", ground: "#8f7a68", intensity: 1.7 },
    sky: ["#ffd08a", "#ffad7e", "#e9849a", "#8c78c4"], skyE: [4, 14, 32],
    fog: { color: "#ffd08a", near: 20, far: 360 }, grade: "golden", gradeAmount: 1,
    char: { ...dayChar, tint: [1.0, 0.87, 0.72], tintK: 0.75, grad: 0.1, bodyGrad: 0.25, shade: 0.88 }, cloud: ["#ffd2a8", "#f2a08f", "#a98fc4"], night: false, glow: 0, blob: 0.3, key: { az: 15, el: 9 }, haze: 0.4, sat: 0.75,
  },
  overcast_bright: {
    sun: { color: "#f3f6ff", intensity: 1.8, elev: 55, az: -30 },
    hemi: { sky: "#dfe6f2", ground: "#9a8f7e", intensity: 1.9 },
    sky: ["#e6eef7", "#d6e2ef", "#bcd0e6", "#9fbfe0"], skyE: [3, 12, 30],
    fog: { color: "#e6eef7", near: 20, far: 300 }, grade: "overcast", gradeAmount: 0.4,
    char: { ...dayChar, tint: [0.96, 0.97, 1.0], grad: 0.05, bodyGrad: 0.14, shade: 0.9 }, cloud: ["#f2f5fa", "#e2e8f0", "#c6d0de"], night: false, glow: 0, blob: 0.26, key: { az: 70, el: 55 },
  },
  night: {
    sun: { color: "#9fbaff", intensity: 1.6, elev: 40, az: -45 },
    hemi: { sky: "#3558c0", ground: "#1a2246", intensity: 1.35 },
    sky: ["#3d5890", "#37528a", "#314c84", "#2c467e"], skyE: [3, 12, 30],
    fog: { color: "#3d5890", near: 20, far: 300 }, grade: "night", gradeAmount: 0.6,
    char: { ...dayChar, tint: [0.24, 0.3, 0.5], tintK: 1, norm: 0, shade: 0.9, grad: 0.06, bodyGrad: 0.18, side: [0.85, 0.88, 1.0], rimFar: [0.2, 0.34, 0.7] }, cloud: ["#4a62a0", "#3a4f86", "#2a3a6a"], night: true, glow: 2.4, blob: 0.2, key: { az: 120, el: 55 },
  },
  /** night outside, but the scene is lit from above by a warm bright lamp (a van dome light, a lantern): the cast
   *  reads cream and amber against the dark like the reference cartoons, not night-blue */
  night_lamp: {
    sun: { color: "#ffc07a", intensity: 2.4, elev: 72, az: -10 },
    hemi: { sky: "#6a4a7a", ground: "#3a2418", intensity: 0.7 },
    sky: ["#1c2440", "#1a2240", "#18203c", "#161e38"], skyE: [3, 12, 30],
    fog: { color: "#1c2440", near: 20, far: 120 }, grade: "night", gradeAmount: 0.2,
    char: { ...dayChar, tint: [1.0, 0.84, 0.64], tintK: 0.85, norm: 0.6, shade: 0.72, grad: 0.16, bodyGrad: 0.3, side: [0.78, 0.7, 0.9], rimFar: [0.25, 0.2, 0.45] },
    cloud: ["#4a62a0", "#3a4f86", "#2a3a6a"], night: true, glow: 2.4, blob: 0.4, sat: 0.95, cool: 0.4,
  },
  interior_warm: {
    sun: { color: "#ffe2b8", intensity: 1.3, elev: 55, az: -25 },
    // warm key (window sun, lamps) against a cool lilac fill, like the exteriors: one warm wash flattens a room
    hemi: { sky: "#c4c0ea", ground: "#6b5444", intensity: 0.85 },
    sky: ["#8a6448", "#806044", "#70523c", "#5a4030"], skyE: [3, 12, 30],
    fog: { color: "#8a6448", near: 20, far: 80 }, grade: "day", gradeAmount: 0.35,
    char: { ...dayChar, tint: [1.0, 0.9, 0.78] }, cloud: ["#ffffff", "#f0f0f0", "#d0d8e8"], night: false, glow: 1, blob: 0.3, sat: 0.9, cool: 0.6,
  },
  /** the punchline light: a very low orange sun raking across, long shadows, a dark violet fill so the shadow
   *  side of a face goes deep (MOTION.md: one light mood per setup) */
  golden_drama: {
    sun: { color: "#ffb064", intensity: 3.6, elev: 8, az: -72 },
    hemi: { sky: "#7a86d0", ground: "#46362e", intensity: 0.85 },
    sky: ["#ffb070", "#ff9070", "#c8708a", "#4a4c98"], skyE: [3, 12, 30],
    fog: { color: "#ffb070", near: 20, far: 340 }, grade: "golden", gradeAmount: 0.65,
    char: { ...dayChar, tint: [1.0, 0.78, 0.58], tintK: 0.9, shade: 0.6, grad: 0.2, bodyGrad: 0.42, side: [0.72, 0.68, 0.95], rimFar: [0.18, 0.3, 0.6] }, cloud: ["#ffc890", "#e8887a", "#8a74b0"], night: false, glow: 0, blob: 0.5, haze: 0.45,
  },
  /** after sunset: the sun on the horizon, a violet sky over an orange band, lamps and lanterns lit (glow), a cool
   *  dim fill; between golden_drama and night */
  dusk: {
    sun: { color: "#ff8a4c", intensity: 2.2, elev: 4, az: -75 },
    hemi: { sky: "#6a6cc0", ground: "#3a2c30", intensity: 1.0 },
    sky: ["#ff9a5c", "#d88a80", "#a59ba9", "#365296"], skyE: [1.5, 7, 26],
    fog: { color: "#ff9a5c", near: 20, far: 320 }, grade: "golden", gradeAmount: 0.55,
    char: { ...dayChar, tint: [0.9, 0.7, 0.62], tintK: 0.9, shade: 0.66, grad: 0.18, bodyGrad: 0.38, side: [0.66, 0.66, 0.98], rimFar: [0.22, 0.3, 0.7] }, cloud: ["#daa07e", "#9e96ab", "#7b88af"], night: false, glow: 1.4, blob: 0.4, haze: 0.5,
  },
  /** Mars afternoon: butterscotch sky, warm low sun, rusty bounce */
  mars: {
    sun: { color: "#ffd8a8", intensity: 2.9, elev: 30, az: -50 },
    hemi: { sky: "#f0c898", ground: "#a0482a", intensity: 1.6 },
    sky: ["#f2cf98", "#e8b880", "#d8a068", "#c98a52"], skyE: [3, 12, 30],
    fog: { color: "#f2cf98", near: 60, far: 330 }, grade: "golden", gradeAmount: 0.35,
    char: { ...dayChar, tint: [1.0, 0.86, 0.74], grad: 0.1, bodyGrad: 0.25, shade: 0.88 }, cloud: ["#fff0e0", "#f0d0b0", "#c8a088"], night: false, glow: 0, blob: 0.3,
  },
  /** hab interior under the red alarm (pair with state.alarm for the pulsing lamps) */
  alarm: {
    sun: { color: "#ff7a66", intensity: 1.1, elev: 55, az: -25 },
    hemi: { sky: "#ff8a78", ground: "#4a1414", intensity: 1.1 },
    sky: ["#601818", "#581616", "#4c1414", "#401010"], skyE: [3, 12, 30],
    fog: { color: "#601818", near: 20, far: 80 }, grade: "day", gradeAmount: 0.3,
    char: { ...dayChar, tint: [1.0, 0.55, 0.5], tintK: 0.75, shade: 0.88 }, cloud: ["#ffffff", "#f0f0f0", "#d0d8e8"], night: false, glow: 1, blob: 0.3,
  },
  /** dim blue mission control with warm desk lamps */
  control_room: {
    sun: { color: "#b8c8ff", intensity: 0.9, elev: 60, az: 20 },
    hemi: { sky: "#7a96d8", ground: "#2a3250", intensity: 1.3 },
    sky: ["#1a2440", "#18223c", "#141d36", "#101830"], skyE: [3, 12, 30],
    fog: { color: "#1a2440", near: 20, far: 60 }, grade: "overcast", gradeAmount: 0.25,
    char: { ...dayChar, tint: [0.86, 0.9, 1.0], tintK: 0.7, shade: 0.88 }, cloud: ["#ffffff", "#f0f0f0", "#d0d8e8"], night: false, glow: 1, blob: 0.3,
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
      return Object.fromEntries(
        [...new Set([...Object.keys(x), ...Object.keys(y)])]
          .map((key) => [key, mix((x as Record<string, unknown>)[key], (y as Record<string, unknown>)[key])])
          .filter(([, v]) => v !== undefined), // an optional field one side lacks (key, rimFar) switches half-way
      );
    return k < 0.5 ? x : y;
  };
  return mix(a, b) as LightPreset3;
};

export type LightRig3 = { group: THREE.Group; sun: THREE.DirectionalLight; hemi: THREE.HemisphereLight; sky: THREE.Mesh; stars: THREE.Points; moon: THREE.Group; sunDisc: THREE.Group; fog: THREE.Fog };

/** cloud colours (linear, already untoned) and the direction toward the sun, read by Clouds.tsx */
export const CLOUD = { uCrown: { value: new THREE.Color() }, uMid: { value: new THREE.Color() }, uUnder: { value: new THREE.Color() }, uSun: { value: new THREE.Vector3(0, 1, 0) } };

// 4 stops by elevation (textures.md 5.1 SKY): a low golden sky turns through coral, pink and lilac instead of
// mixing blue into orange through grey
const skyMaterial = () =>
  new THREE.ShaderMaterial({
    side: THREE.BackSide,
    depthWrite: false,
    fog: false,
    uniforms: { c0: { value: new THREE.Color() }, c1: { value: new THREE.Color() }, c2: { value: new THREE.Color() }, c3: { value: new THREE.Color() }, e: { value: new THREE.Vector3() } },
    vertexShader: "varying vec3 vDir; void main() { vDir = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }",
    fragmentShader: `uniform vec3 c0, c1, c2, c3; uniform vec3 e; varying vec3 vDir;
      void main() { float el = asin(clamp(vDir.y, 0.0, 1.0));
        vec3 c = mix(c0, c1, smoothstep(0.0, e.x, el));
        c = mix(c, c2, smoothstep(e.x, e.y, el));
        c = mix(c, c3, smoothstep(e.y, e.z, el));
        gl_FragColor = vec4(c, 1.0); }`,
  });

/** additive glow around a disc of radius r: alpha 0.9 exp(-(d / 3.5 r)^2) out to 9 r, half strength near 2.9 r
 *  (reference low-sun glow r50: 13-26 % of frame width; bloom adds the rest) */
const halo = (r: number) =>
  new THREE.Mesh(
    new THREE.PlaneGeometry(18 * r, 18 * r),
    new THREE.ShaderMaterial({
      transparent: true, depthWrite: false, fog: false, blending: THREE.AdditiveBlending,
      uniforms: { uColor: { value: new THREE.Color() }, uK: { value: 1 } },
      vertexShader: "varying vec2 vUv; void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }",
      fragmentShader: "uniform vec3 uColor; uniform float uK; varying vec2 vUv; void main() { float d = length(vUv - 0.5) * 18.0; gl_FragColor = vec4(uColor, uK * 0.9 * exp(-pow(d / 3.5, 2.0)) * (1.0 - smoothstep(7.5, 9.0, d))); }",
    }),
  );
/** sun rays around a low sun (reference "a hill"): an irregular fan of soft streaks, additive, fading out by 24 r (inside the sky sphere) */
const rays = (r: number) =>
  new THREE.Mesh(
    new THREE.PlaneGeometry(90 * r, 90 * r),
    new THREE.ShaderMaterial({
      transparent: true, depthWrite: false, fog: false, blending: THREE.AdditiveBlending,
      uniforms: { uColor: { value: new THREE.Color() }, uK: { value: 1 } },
      vertexShader: "varying vec2 vUv; void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }",
      fragmentShader: `uniform vec3 uColor; uniform float uK; varying vec2 vUv;
        void main() { vec2 p = (vUv - 0.5) * 90.0; float d = length(p), a = atan(p.y, p.x);
          float s = pow(0.5 + 0.5 * sin(a * 9.0 + 1.3), 6.0) + 0.7 * pow(0.5 + 0.5 * sin(a * 14.0 + 4.1), 8.0) + 0.5 * pow(0.5 + 0.5 * sin(a * 23.0 + 2.2), 10.0);
          gl_FragColor = vec4(uColor, uK * 0.5 * s * smoothstep(1.0, 4.0, d) * exp(-d / 13.0) * (1.0 - smoothstep(18.0, 24.0, d))); }`,
    }),
  );
const SUN_R = 7, SUN_DIST = 360, SUN_HDR = new THREE.Color(3.0, 2.6, 2.0);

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
  const stars = new THREE.Points(sg, new THREE.PointsMaterial({ color: "#cfe0ff", size: 2.2, sizeAttenuation: false, fog: false, depthWrite: false, transparent: true }));
  stars.frustumCulled = false;

  const moon = new THREE.Group();
  const disc = new THREE.Mesh(new THREE.CircleGeometry(11, 32), new THREE.MeshBasicMaterial({ color: new THREE.Color(2.2, 2.2, 2.0), fog: false, depthWrite: false, transparent: true }));
  const moonHalo = halo(11);
  (moonHalo.material as THREE.ShaderMaterial).uniforms.uColor.value.setRGB(0.12, 0.15, 0.24);
  moon.add(moonHalo, disc);
  moon.position.set(-95, 120, -330);
  moon.lookAt(0, 0, 0);

  // a low sun: HDR disc (bloom threshold 1.0 catches it, never a white head) plus a halo
  const sunDisc = new THREE.Group();
  sunDisc.add(halo(SUN_R), new THREE.Mesh(new THREE.CircleGeometry(SUN_R, 32), new THREE.MeshBasicMaterial({ color: new THREE.Color(3.0, 2.6, 2.0), fog: false, depthWrite: false, transparent: true })), rays(SUN_R));

  group.add(sun, sun.target, hemi, sky, stars, moon, sunDisc);
  return { group, sun, hemi, sky, stars, moon, sunDisc, fog: new THREE.Fog("#ffffff", 40, 250) };
};

/** direction towards the sun, world space */
export const sunDirection = (p: LightPreset3, out = new THREE.Vector3()) => {
  const az = (p.sun.az * Math.PI) / 180, el = (p.sun.elev * Math.PI) / 180;
  return out.set(Math.sin(az) * Math.cos(el), Math.sin(el), Math.cos(az) * Math.cos(el));
};

/** the preset with its key light turned to a setup's base camera (ShotDef.key, else the preset's key) */
export const keyed = (p: LightPreset3, cam: { pos: number[]; target: number[] }, key = p.key): LightPreset3 => {
  if (!key) return p;
  const yaw = (Math.atan2(cam.target[0] - cam.pos[0], cam.target[2] - cam.pos[2]) * 180) / Math.PI;
  return { ...p, sun: { ...p.sun, az: yaw - key.az, elev: key.el } };
};

const lum = (c: THREE.Color) => 0.2126 * c.r + 0.7152 * c.g + 0.0722 * c.b;
const cLit = new THREE.Color(), cSky = new THREE.Color(), cShade = new THREE.Color();
const snapM = new THREE.Matrix4(), snapI = new THREE.Matrix4(), ORIGIN = new THREE.Vector3(), Y = new THREE.Vector3(0, 1, 0);

/** Apply a preset: lights, shadow frustum around `focus`, sky, card uniforms. nightK fades stars and moon (0..1). */
export const applyLight3 = (rig: LightRig3, p: LightPreset3, camera: THREE.Camera, focus: THREE.Vector3, shadowRadius: number, nightK = p.night ? 1 : 0) => {
  const dir = sunDirection(p);
  rig.sun.color.set(p.sun.color);
  rig.sun.intensity = p.sun.intensity;
  // snap the frustum centre to whole shadow texels in light space, so shadow edges do not crawl as the camera moves
  const texel = (2 * shadowRadius) / rig.sun.shadow.mapSize.x;
  snapM.lookAt(dir, ORIGIN, Y);
  snapI.copy(snapM).invert();
  const f = focus.clone().applyMatrix4(snapI);
  f.x = Math.round(f.x / texel) * texel;
  f.y = Math.round(f.y / texel) * texel;
  f.applyMatrix4(snapM);
  rig.sun.position.copy(f).addScaledVector(dir, 60);
  rig.sun.target.position.copy(f);
  rig.sun.target.updateMatrixWorld();
  // PCF blur in texels for a soft edge of ~6 cm, ~14 cm at a low sun (PCFShadowMap honours radius)
  rig.sun.shadow.radius = Math.min(5, Math.max(1.5, (p.sun.elev < 20 ? 0.14 : 0.06) / texel));
  // two-tone world (shade.ts): lit = the old sun + sky irradiance of a lit face; shade about half of it, its hue
  // pulled toward the sky colour (kept by day, violet at a low sun, violet-blue at night: WORLD.md palette rule)
  cLit.set(p.sun.color).multiplyScalar((p.sun.intensity * 0.85) / Math.PI).add(cSky.set(p.hemi.sky).multiplyScalar((p.hemi.intensity * 0.8) / Math.PI));
  // a low sun is a backlight: most faces the lens sees are in shade, so that shade stays brighter (lifted darks)
  const cool = p.cool ?? (p.night ? 0.7 : p.sun.elev < 20 ? 0.5 : 0.15);
  cShade.copy(cLit).multiplyScalar(p.night ? 0.55 : p.sun.elev < 20 ? 0.66 : 0.5);
  cShade.lerp(cSky.set(p.hemi.sky).multiplyScalar(lum(cShade) / Math.max(1e-3, lum(cSky.set(p.hemi.sky)))), cool);
  TONE.uLitCol.value.set(cLit.r, cLit.g, cLit.b);
  TONE.uShadeCol.value.set(cShade.r, cShade.g, cShade.b);
  TONE.uSat.value = p.sat ?? 1;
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
  p.sky.forEach((hex, i) => untone(hex, u["c" + i].value));
  u.e.value.set(...p.skyE.map((deg) => (deg * Math.PI) / 180));
  rig.sky.position.copy(camera.position);
  rig.stars.position.copy(camera.position);
  rig.stars.visible = rig.moon.visible = nightK > 0.01;
  (rig.stars.material as THREE.PointsMaterial).opacity = nightK;
  ((rig.moon.children[1] as THREE.Mesh).material as THREE.MeshBasicMaterial).opacity = nightK;
  ((rig.moon.children[0] as THREE.Mesh).material as THREE.ShaderMaterial).uniforms.uK.value = nightK;
  // the sun disc shows only low (golden, sunrise, dusk), fading in below 20 degrees and out toward night
  const sunK = Math.min(1, Math.max(0, (20 - p.sun.elev) / 6)) * (1 - nightK);
  rig.sunDisc.visible = sunK > 0.01;
  rig.sunDisc.position.copy(camera.position).addScaledVector(dir, SUN_DIST);
  rig.sunDisc.lookAt(camera.position);
  ((rig.sunDisc.children[0] as THREE.Mesh).material as THREE.ShaderMaterial).uniforms.uK.value = sunK;
  ((rig.sunDisc.children[0] as THREE.Mesh).material as THREE.ShaderMaterial).uniforms.uColor.value.set(p.sun.color);
  const rayU = ((rig.sunDisc.children[2] as THREE.Mesh).material as THREE.ShaderMaterial).uniforms;
  rayU.uK.value = sunK;
  rayU.uColor.value.set(p.sun.color);
  const discMat = (rig.sunDisc.children[1] as THREE.Mesh).material as THREE.MeshBasicMaterial;
  discMat.opacity = sunK;
  discMat.color.set(p.sun.color).multiplyScalar(3).lerp(SUN_HDR, 0.5); // warm, still above the bloom threshold
  untone(p.cloud[0], CLOUD.uCrown.value);
  untone(p.cloud[1], CLOUD.uMid.value);
  untone(p.cloud[2], CLOUD.uUnder.value);
  CLOUD.uSun.value.copy(dir);
  // fog is written untoned like the sky, so far ground meets the horizon in the same on-screen colour
  untone(p.fog.color, rig.fog.color);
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
  V3K.uFlat.value = p.char.flat ?? 0;
  V3K.uSheen.value = p.char.sheen ?? (p.night ? 0.12 : 0.3);
};
