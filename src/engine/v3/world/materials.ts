// Soft-shaded PBR materials of the world (no ink outlines), textures from the asset library, plus small
// geometry helpers that scale UVs to metres so every texture tiles at its real size.
import * as THREE from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import type { TextureBank } from "../cutout/textures";
import type { AssetSet } from "../cutout/types";
import { painted } from "./painters";
import type { ModelBank } from "./models";

export type Piece = { root: THREE.Object3D; update?: (ctx: WorldCtx) => void };

/** wind for swaying grass: x = seconds on the global frame, y = gust 0..1 (Stage writes it every frame) */
export const WIND = { value: new THREE.Vector2() };

/** bend a card's top with the wind (after instancing, so neighbours sway together and gusts all lean one way) */
export const sway = (m: THREE.Material) => {
  m.onBeforeCompile = (sh) => {
    sh.uniforms.uWind = WIND;
    sh.vertexShader = sh.vertexShader
      .replace("#include <common>", "#include <common>\nuniform vec2 uWind;")
      .replace(
        "#include <project_vertex>",
        `vec4 mvPosition = vec4( transformed, 1.0 );
        #ifdef USE_INSTANCING
        mvPosition = instanceMatrix * mvPosition;
        #endif
        float bend = max( position.y, 0.0 );
        vec2 wp = mvPosition.xz;
        mvPosition.x += bend * ( 0.16 * sin( uWind.x * 1.6 + wp.x * 0.8 + wp.y * 0.5 ) + 0.5 * uWind.y );
        mvPosition.z += bend * 0.08 * sin( uWind.x * 1.3 + wp.y * 0.7 );
        mvPosition = modelViewMatrix * mvPosition;
        gl_Position = projectionMatrix * mvPosition;`,
      );
  };
  m.customProgramCacheKey = () => "sway1";
};

export type WorldState = {
  /** 0..1: the whole field turned to tilled soil */
  fieldTilled?: number;
  /** harvest set: corn, pumpkins, taller sunflowers */
  harvest?: boolean;
  holesHidden?: boolean;
  /** degrees the sign is rocking right now */
  signShake?: number;
  chairRock?: number;
  /** hab: red alarm lamps and alert screens */
  alarm?: boolean;
  /** hab monitors (default: alert when the alarm is on, else calm) */
  screens?: "calm" | "alert" | "amber";
  /** hab: steam under the ceiling, 0..1 */
  steam?: number;
  /** hab: drops falling from the ceiling */
  rain?: boolean;
  /** hab: potato bed soil */
  soil?: "dry" | "normal" | "wet";
  /** farm: the next-door cottage and porch (x = NEIGHBOR.x), a doormat on it and a red mailbox by the porch steps */
  neighbor?: boolean;
  /** 0..1 wind gust right now (ShotDef.gusts): trees lean and shake */
  gust?: number;
  /** city: 0 closed .. 1 wide open */
  gateOpen?: number;
  /** casino: red/blue police light pulse from the far doors */
  police?: boolean;
  /** vault: bare shelves and one paper band */
  shelvesEmpty?: boolean;
  /** vault: the cold lamp one step dimmer */
  lampDim?: boolean;
  /** vault replica: global frame the film camera's tally light comes on */
  tallyFrom?: number;
  /** van: global frame of a passing car's headlight sweep */
  headlightAt?: number;
  /** getaway van: global frame the cash bags start glowing green */
  cashGlowFrom?: number;
  /** casino street: [arrive, leave] global frames of the SWAT van card */
  swatVan?: [number, number];
  /** hotel salon: 0 morning .. 1 evening .. 2 night (eases over then.fade) */
  salonTime?: number;
  /** hotel salon: 0 closed .. 1 burst open */
  doorsOpen?: number;
  /** harbour: global frame the liner stops alongside (it slides in linearly over shipDur frames; unset = already there) */
  ship?: number;
  shipDur?: number;
  /** fbi_office read as the 1920s: no modern phone */
  period?: boolean;
  /** macro_tabletop by day: curtains drawn, one window shaft */
  roomDay?: boolean;
  /** desert (global frames; shots.ts writes anchor strings, resolve.ts turns them into numbers, so the world only sees numbers): sand ripple rings travel toward thumper_spot from this frame, with dust puffs */
  ripples?: number | string;
  /** desert: a dune hump at (2,0,-6) rises from `start` (default 0) to `to` (0..1) over `dur` frames from `from` */
  bulge?: { from: number | string; to: number; dur?: number; start?: number };
  /** desert: a huge soft shadow sweeps across the play area (x from -22 to 22 unless `x`) from `from` over `dur` */
  shadow?: { from: number | string; dur?: number; x?: [number, number] };
  /** mom_house (global frames after resolve.ts): the wall clock clicks 5:59 -> 6:00, feet shadows cross the strip
   *  under the bedroom door, the door rattles on its latch, slams open, the cooker weight jiggles x3, the whistle
   *  blows, the calendar page lifts */
  clockAt?: number | string;
  feetAt?: number | string;
  rattleAt?: number | string;
  slamAt?: number | string;
  jiggleAt?: number | string;
  whistleAt?: number | string;
  calendarAt?: number | string;
  /** mom_house: the bedroom is the gym they dream of before this frame; from it on, the real room with a floor
   *  mattress for a second sleeper ("+0" = the real room throughout). Unset: the dark bedroom posing as a gym */
  dreamUntil?: number | string;
  /** mom_house: the bedroom door stands open from the start */
  doorOpen?: boolean;
  /** mom_house: 0 pre-dawn .. 1 sunrise outside the windows (fades over then.fade) */
  dawn?: number;
};

export type WorldCtx = {
  /** global episode frame: background motion continues across cuts */
  frame: number;
  camera: THREE.Camera;
  night: boolean;
  glow: number;
  /** the preset's fog colour (the backdrop fades into it) */
  fog: string;
  /** backdrop share of the fog colour (LightPreset3.haze) */
  haze: number;
  state: WorldState;
};

export const WORLD_TEXTURES = [
  "tex_cracked_earth", "tex_tilled_soil", "tex_grass", "tex_roof_tiles_grey", "tex_plaster_white", "tex_wood_planks",
  "tex_red_brick", "tex_barn_boards_red", "tex_cobblestone", "tex_dirt_path", "tex_sign_wood_blank",
  "tex_city_wall_stone", "tex_red_lacquer",
  "tex_sunflower_head", "tex_leaf", "tex_grass_tuft", "tex_dead_grass_tuft",
  "tex_mars_regolith", "tex_mars_cracked", "tex_hab_canvas", "tex_hab_floor", "tex_screen_alert", "tex_screen_feed", "tex_potato_leaf",
];

const FALLBACK: Record<string, string> = {
  tex_cracked_earth: "#c8a468", tex_tilled_soil: "#6e4527", tex_grass: "#6aa83c", tex_roof_tiles_grey: "#8a909e",
  tex_plaster_white: "#efeadf", tex_wood_planks: "#bc8448", tex_red_brick: "#b25a40", tex_barn_boards_red: "#a63a2e",
  tex_cobblestone: "#9d978d", tex_dirt_path: "#b68f62",
};

export type Mats = ReturnType<typeof createMaterials>;

export const createMaterials = (set: AssetSet, bank: TextureBank, models: ModelBank = new Map()) => {
  const std = new Map<string, THREE.MeshStandardMaterial>();
  const map = (id: string) => {
    const t = painted(id) ?? bank.get(id);
    if (t) {
      t.wrapS = t.wrapT = THREE.RepeatWrapping;
      t.needsUpdate = true;
    }
    return t ?? null;
  };
  const textured = (id: string, tint = "#ffffff") => {
    const key = id + tint;
    let m = std.get(key);
    if (!m) {
      const t = map(id);
      m = new THREE.MeshStandardMaterial({ map: t, color: t ? tint : FALLBACK[id] ?? tint, roughness: 0.9, metalness: 0 });
      std.set(key, m);
    }
    return m;
  };
  const flat = (color: string, extra: Partial<THREE.MeshStandardMaterialParameters> = {}) => {
    const key = color + JSON.stringify(extra);
    let m = std.get(key);
    if (!m) {
      m = new THREE.MeshStandardMaterial({ color, roughness: 0.85, metalness: 0, ...extra });
      std.set(key, m);
    }
    return m;
  };
  /** alpha-cut leaf/tuft/flower cards */
  const cutout = (id: string, fallback: string) => {
    const key = "cut" + id;
    let m = std.get(key);
    if (!m) {
      const t = bank.get(id) ?? null;
      m = new THREE.MeshStandardMaterial({ map: t, color: t ? "#ffffff" : fallback, alphaTest: 0.5, alphaToCoverage: true, side: THREE.DoubleSide, roughness: 0.95, metalness: 0 });
      // grass is never frozen (MOTION.md): every tuft card sways
      if (id.includes("grass_tuft")) sway(m);
      std.set(key, m);
    }
    return m;
  };
  return { set, bank, models, map, textured, flat, cutout };
};

export const rng = (seed: number) => {
  let s = (seed * 2654435761) >>> 0 || 1;
  return () => {
    s ^= s << 13;
    s >>>= 0;
    s ^= s >>> 17;
    s ^= s << 5;
    s >>>= 0;
    return s / 4294967296;
  };
};

/** box with UVs in texture repeats of `rep` metres */
export const boxGeo = (w: number, h: number, d: number, rep = 1) => {
  const g = new THREE.BoxGeometry(w, h, d);
  const uv = g.attributes.uv as THREE.BufferAttribute;
  const sizes: [number, number][] = [[d, h], [d, h], [w, d], [w, d], [w, h], [w, h]];
  for (let f = 0; f < 6; f++) for (let i = 0; i < 4; i++) uv.setXY(f * 4 + i, (uv.getX(f * 4 + i) * sizes[f][0]) / rep, (uv.getY(f * 4 + i) * sizes[f][1]) / rep);
  return g;
};

export const shadowed = <T extends THREE.Object3D>(o: T, cast = true, receive = true): T => {
  o.traverse((c) => {
    const m = c as THREE.Mesh;
    if (m.isMesh) {
      m.castShadow = cast;
      m.receiveShadow = receive;
    }
  });
  return o;
};

export const box = (parent: THREE.Object3D, mat: THREE.Material, w: number, h: number, d: number, x: number, y: number, z: number, rep = 1) => {
  const m = shadowed(new THREE.Mesh(boxGeo(w, h, d, rep), mat));
  m.position.set(x, y, z);
  parent.add(m);
  return m;
};

/** cylinder geometry spanning two points */
export const rodGeo = (a: THREE.Vector3, b: THREE.Vector3, r: number, sides = 6, r2 = r) => {
  const d = b.clone().sub(a);
  const g = new THREE.CylinderGeometry(r2, r, d.length(), sides, 1);
  g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize()));
  g.translate((a.x + b.x) / 2, (a.y + b.y) / 2, (a.z + b.z) / 2);
  return g;
};

export const rod = (parent: THREE.Object3D, mat: THREE.Material, a: [number, number, number], b: [number, number, number], r: number, sides = 6) => {
  const m = shadowed(new THREE.Mesh(rodGeo(new THREE.Vector3(...a), new THREE.Vector3(...b), r, sides), mat));
  parent.add(m);
  return m;
};

export const merged = (geos: THREE.BufferGeometry[], mat: THREE.Material) => shadowed(new THREE.Mesh(mergeGeometries(geos, false)!, mat));

/** instances of one geometry from a list of transforms */
export const instances = (
  geo: THREE.BufferGeometry,
  mat: THREE.Material,
  list: { p: [number, number, number]; r?: [number, number, number]; s?: [number, number, number] }[],
  cast = true,
) => {
  const m = new THREE.InstancedMesh(geo, mat, Math.max(1, list.length));
  const mx = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), p = new THREE.Vector3(), s = new THREE.Vector3();
  list.forEach((t, i) => {
    p.set(...t.p);
    q.setFromEuler(e.set(...(t.r ?? [0, 0, 0])));
    s.set(...(t.s ?? [1, 1, 1]));
    m.setMatrixAt(i, mx.compose(p, q, s));
  });
  m.count = list.length;
  m.castShadow = cast;
  m.receiveShadow = true;
  m.frustumCulled = false;
  return m;
};

/** a Canvas2D texture painted once */
export const canvasTexture = (w: number, h: number, paint: (g: CanvasRenderingContext2D) => void) => {
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  paint(c.getContext("2d")!);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  return t;
};
