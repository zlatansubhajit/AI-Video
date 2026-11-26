import * as THREE from "three";

export interface ToonPipelineOptions {
  /** Number of discrete cel-shading bands (3 is ideal for crisp cartoon look). */
  bands?: 3 | 4;
  /** Attach inverted-hull outlines to eligible meshes. */
  outline?: boolean;
  /** Outline ink hex color. */
  outlineColor?: string;
  /**
   * Outline scale. Values above 0.5 are used directly as a multiplier
   * (1.03 typical). Values of 0.5 or below are additive offsets, so `0.03`
   * means "grow the hull by 3%" (1.03). This keeps both call styles working.
   */
  outlineThickness?: number;
  /** Mesh name substrings excluded from receiving outlines (e.g. ground, foliage, sky). */
  outlineExcludePatterns?: string[];
  /** Enable castShadow / receiveShadow on meshes. */
  shadows?: boolean;
  /** Override castShadow independently of `shadows`. */
  castShadow?: boolean;
  /** Override receiveShadow independently of `shadows`. */
  receiveShadow?: boolean;
  /** Slight emissive lift so dark crevices never crush to pure black. */
  ambientLift?: number;
  /** Painted albedo breakup amplitude (0 disables). */
  paintDetail?: number;
}

const DEFAULT_EXCLUDE = [
  "ground",
  "terrain",
  "floor",
  "field",
  "grass",
  "leaf",
  "leaves",
  "foliage",
  "sky",
  "cloud",
  "water",
  "outline_hull",
];

const gradientCache = new Map<number, THREE.DataTexture>();

/**
 * Generates and caches a crisp 1D NearestFilter DataTexture for MeshToonMaterial.
 */
export function getToonGradientMap(bands: 3 | 4 = 3): THREE.DataTexture {
  const cached = gradientCache.get(bands);
  if (cached) return cached;

  const stops =
    bands === 4
      ? [72, 140, 205, 255]
      : [88, 178, 255];

  const data = new Uint8Array(stops.length * 4);
  for (let i = 0; i < stops.length; i++) {
    const v = stops[i];
    data[i * 4 + 0] = v;
    data[i * 4 + 1] = v;
    data[i * 4 + 2] = v;
    data[i * 4 + 3] = 255;
  }

  const texture = new THREE.DataTexture(data, stops.length, 1, THREE.RGBAFormat);
  texture.minFilter = THREE.NearestFilter;
  texture.magFilter = THREE.NearestFilter;
  texture.generateMipmaps = false;
  texture.needsUpdate = true;

  gradientCache.set(bands, texture);
  return texture;
}

/**
 * Softer 3-band ramp for characters: the reference draws people as flat 2D
 * shapes that are lit, but never get a dark "half-moon" terminator. The darkest
 * band stays at ~66 % so faces and outfits read as flat colour.
 */
export function getCharacterGradientMap(): THREE.DataTexture {
  const key = 100;
  const cached = gradientCache.get(key);
  if (cached) return cached;
  const stops = [168, 222, 255];
  const data = new Uint8Array(stops.length * 4);
  stops.forEach((v, i) => data.set([v, v, v, 255], i * 4));
  const texture = new THREE.DataTexture(data, stops.length, 1, THREE.RGBAFormat);
  texture.minFilter = THREE.NearestFilter;
  texture.magFilter = THREE.NearestFilter;
  texture.generateMipmaps = false;
  texture.needsUpdate = true;
  gradientCache.set(key, texture);
  return texture;
}

/**
 * Hand-painted surface breakup for flat-colour low-poly assets (the farm .glb
 * pack has NO textures, which is why it read as plastic). Adds deterministic
 * world-space value noise (3 octaves) to the albedo so every wall, roof, fence
 * and soil patch gets soft gouache-like mottling that stays glued to the
 * geometry (no swimming, no per-frame randomness). Works on Lambert, Phong and
 * Toon materials, including InstancedMesh. Idempotent.
 */
export function addPaintDetail(
  material: THREE.Material,
  amplitude = 0.14,
  scale = 1.0
): THREE.Material {
  const ud = material.userData as { paintDetail?: boolean };
  if (ud.paintDetail) return material;
  ud.paintDetail = true;
  const previous = material.onBeforeCompile;
  material.onBeforeCompile = (shader, renderer) => {
    previous?.call(material, shader, renderer);
    shader.uniforms.uPaintAmp = { value: amplitude };
    shader.uniforms.uPaintScale = { value: scale };
    shader.vertexShader = shader.vertexShader
      .replace("#include <common>", "#include <common>\nvarying vec3 vPaintPos;")
      .replace(
        "#include <project_vertex>",
        `#include <project_vertex>
  {
    vec4 paintP = vec4( transformed, 1.0 );
    #ifdef USE_INSTANCING
      paintP = instanceMatrix * paintP;
    #endif
    vPaintPos = ( modelMatrix * paintP ).xyz;
  }`
      );
    shader.fragmentShader = shader.fragmentShader
      .replace(
        "#include <common>",
        `#include <common>
varying vec3 vPaintPos;
uniform float uPaintAmp;
uniform float uPaintScale;
float paintHash( vec3 p ) {
  p = fract( p * 0.3183099 + vec3( 0.71, 0.113, 0.419 ) );
  p *= 17.0;
  return fract( p.x * p.y * p.z * ( p.x + p.y + p.z ) );
}
float paintNoise( vec3 x ) {
  vec3 i = floor( x );
  vec3 f = fract( x );
  f = f * f * ( 3.0 - 2.0 * f );
  return mix(
    mix( mix( paintHash( i ), paintHash( i + vec3( 1, 0, 0 ) ), f.x ),
         mix( paintHash( i + vec3( 0, 1, 0 ) ), paintHash( i + vec3( 1, 1, 0 ) ), f.x ), f.y ),
    mix( mix( paintHash( i + vec3( 0, 0, 1 ) ), paintHash( i + vec3( 1, 0, 1 ) ), f.x ),
         mix( paintHash( i + vec3( 0, 1, 1 ) ), paintHash( i + vec3( 1, 1, 1 ) ), f.x ), f.y ), f.z );
}`
      )
      .replace(
        "#include <map_fragment>",
        `#include <map_fragment>
  {
    vec3 q = vPaintPos * uPaintScale;
    float pn = paintNoise( q * 0.85 ) * 0.5 + paintNoise( q * 2.7 + 11.0 ) * 0.32 + paintNoise( q * 8.3 + 37.0 ) * 0.18;
    diffuseColor.rgb *= 1.0 + uPaintAmp * ( pn - 0.5 ) * 2.0;
  }`
      );
  };
  const baseKey = material.customProgramCacheKey.bind(material);
  material.customProgramCacheKey = () => baseKey() + "|paint1";
  return material;
}

/**
 * Converts a standard Three.js material into a matching MeshToonMaterial
 * while preserving albedo textures, tint colors, alpha, and sidedness.
 */
function convertMaterialToToon(
  source: THREE.Material,
  gradientMap: THREE.DataTexture,
  ambientLift: number
): THREE.MeshToonMaterial {
  const std = source as THREE.MeshStandardMaterial;
  const color = std.color ? std.color.clone() : new THREE.Color("#ffffff");
  // The farm pack's base colours are dark, desaturated linear PBR values;
  // lift saturation a little so the toon world reads like painted cartoon art.
  const hsl = { h: 0, s: 0, l: 0 };
  color.getHSL(hsl);
  if (hsl.s > 0.08) color.setHSL(hsl.h, Math.min(1, hsl.s * 1.12), hsl.l);

  const toon = new THREE.MeshToonMaterial({
    color,
    map: std.map ?? null,
    alphaMap: std.alphaMap ?? null,
    transparent: std.transparent ?? false,
    opacity: std.opacity ?? 1,
    alphaTest: std.alphaTest ?? 0,
    side: std.side ?? THREE.FrontSide,
    vertexColors: std.vertexColors ?? false,
    gradientMap,
  });

  if (std.emissive && std.emissiveIntensity && std.emissiveIntensity > 0) {
    toon.emissive = std.emissive.clone();
    toon.emissiveIntensity = std.emissiveIntensity;
  } else if (ambientLift > 0) {
    toon.emissive = color.clone().multiplyScalar(ambientLift);
  }

  return toon;
}

/**
 * Creates a lightweight inverted-hull outline child mesh.
 */
export function createOutlineMesh(
  geometry: THREE.BufferGeometry,
  color = "#1a1220",
  thickness = 1.035
): THREE.Mesh {
  const mat = new THREE.MeshBasicMaterial({
    color: new THREE.Color(color),
    side: THREE.BackSide,
  });
  const outline = new THREE.Mesh(geometry, mat);
  outline.name = "outline_hull";
  outline.scale.setScalar(thickness);
  outline.castShadow = false;
  outline.receiveShadow = false;
  outline.raycast = () => {};
  return outline;
}

/**
 * Traverses a loaded .glb scene or procedural Three.js Object3D and enforces
 * the faceless-video-v2 visual grammar: unified 3-band toon shading,
 * crisp soft shadows, and selective inverted-hull outlines.
 */
export function applyToonPipeline(
  root: THREE.Object3D,
  options: ToonPipelineOptions = {}
): THREE.Object3D {
  const {
    bands = 3,
    // Inverted hulls are OFF by default: the screen-space InkPass (PostChain)
    // now draws constant-width ink on every silhouette, crease and contact.
    // Hulls scaled about a non-centred glb pivot drew offset "double" lines.
    outline = false,
    outlineColor = "#1a1220",
    outlineThickness = 1.03,
    outlineExcludePatterns = DEFAULT_EXCLUDE,
    shadows = true,
    castShadow,
    receiveShadow,
    ambientLift = 0.0,
    paintDetail = 0.14,
  } = options;

  const gradientMap = getToonGradientMap(bands);
  const meshesToOutline: THREE.Mesh[] = [];
  const hullScale = outlineThickness <= 0.5 ? 1 + outlineThickness : outlineThickness;
  const casts = castShadow ?? shadows;
  const receives = receiveShadow ?? shadows;

  root.traverse((obj) => {
    if (!(obj instanceof THREE.Mesh)) return;
    if (obj.name === "outline_hull") return;

    const convert = (m: THREE.Material): THREE.Material => {
      // Printed faces / decals / glow cards stay unlit so text stays legible.
      if ((m as THREE.MeshBasicMaterial).isMeshBasicMaterial) return m;
      if ((m as THREE.ShaderMaterial).isShaderMaterial) return m;
      if ((m as THREE.MeshToonMaterial).isMeshToonMaterial) return m;
      const toon = convertMaterialToToon(m, gradientMap, ambientLift);
      return paintDetail > 0 ? addPaintDetail(toon, paintDetail) : toon;
    };
    if (Array.isArray(obj.material)) {
      obj.material = obj.material.map(convert);
    } else if (obj.material) {
      obj.material = convert(obj.material);
    }

    if (shadows || castShadow !== undefined || receiveShadow !== undefined) {
      const lowerName = obj.name.toLowerCase();
      const isSky = lowerName.includes("sky") || lowerName.includes("cloud");
      obj.castShadow = !isSky && casts;
      obj.receiveShadow = !isSky && receives;
    }

    if (outline) {
      const lower = obj.name.toLowerCase();
      const excluded = outlineExcludePatterns.some((pat) => lower.includes(pat));
      const alreadyHasOutline = obj.children.some((c) => c.name === "outline_hull");
      if (!excluded && !alreadyHasOutline && obj.geometry) {
        meshesToOutline.push(obj);
      }
    }
  });

  for (const mesh of meshesToOutline) {
    const hull = createOutlineMesh(mesh.geometry, outlineColor, hullScale);
    mesh.add(hull);
  }

  return root;
}
