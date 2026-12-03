// Card materials of the v3 rig: the shared cardShade() (scene tint, side gradient toward the sun) with its
// own tint constants, so night light can dim characters without touching the older episodes.
import * as THREE from "three";
import { cardShade } from "../../look/cardshade";

/** v3 card constants; world/lights.ts sets them per light preset */
export const V3K = { uTintK: { value: 0.55 }, uNorm: { value: 0.7 }, uGain: { value: 1.03 }, /** torso sheen strength */ uSheen: { value: 0.3 } };

/** where the head and torso sit in a card's UV space, for the soft side shading */
export type CardZones = { headU: number; headV: number; headHW: number; headHH: number; bodyHW: number; /** multiplies the torso sheen: 0 for art with its own drawn shine */ sheen?: number; /** v4.2 head and hat parts: the light streak on hair and hat paint (never on the white face or the outline) */ hairSheen?: number };
const FLAT: CardZones = { headU: 0.5, headV: 0.5, headHW: 100, headHH: 100, bodyHW: 100 };

export type CardMaterial = THREE.MeshLambertMaterial & { userData: { uPx: { value: number }; uTint: { value: THREE.Vector4 } } };

const swap = (src: string, from: string, to: string) => {
  if (!src.includes(from)) throw new Error("v3 card shader: cardshade.ts changed, cannot patch " + from);
  return src.replace(from, to);
};

/** Without zones the material is shaded flat (limbs, face sprites, props). With zones (bust cards) the shared
 *  side gradient follows this card's head and torso, and uPx > 0 enables the 2 px warm rim on golden light. */
export const cardMaterial = (map: THREE.Texture, zones: CardZones = FLAT): CardMaterial => {
  const m = cardShade(new THREE.MeshLambertMaterial({ map, alphaTest: 0.5, side: THREE.DoubleSide })) as CardMaterial;
  const uPx = { value: 0 };
  m.userData.uPx = uPx;
  // head skin tint (emotion colour): rgb multiplies the light skin inside the head circle, a = strength
  const uTint = { value: new THREE.Vector4(1, 1, 1, 0) };
  m.userData.uTint = uTint;
  const base = m.onBeforeCompile;
  m.onBeforeCompile = (shader, renderer) => {
    base.call(m, shader, renderer);
    Object.assign(shader.uniforms, V3K, {
      uPx,
      uTint,
      uHead: { value: new THREE.Vector4(zones.headU, zones.headV, zones.headHW, zones.headHH) },
      uBodyHW: { value: zones.bodyHW },
      uSheenK: { value: zones.sheen ?? 1 },
      uHairSheen: { value: zones.hairSheen ?? 0 },
    });
    let f = shader.fragmentShader;
    f = swap(f, "uniform float uPx;", "uniform float uPx; uniform vec4 uHead; uniform float uBodyHW; uniform vec4 uTint; uniform float uSheen; uniform float uSheenK; uniform float uHairSheen;");
    f = swap(f, "smoothstep( 0.565, 0.6, vMapUv.y )", "smoothstep( uHead.y - uHead.w * 1.05, uHead.y - uHead.w * 0.8, vMapUv.y )");
    f = swap(f, "float hw = mix( 0.15, 0.2, head );", "float hw = mix( uBodyHW, uHead.z, head );");
    f = swap(f, "( vMapUv.x - 0.5 ) / hw", "( vMapUv.x - uHead.x ) / hw");
    f = swap(f, "( vMapUv.y - 0.69 ) / 0.11", "( vMapUv.y - uHead.y ) / uHead.w");
    f = swap(f, "vec3 outgoingLight = diffuseColor.rgb * tintK;", `{
      float inHead = 1.0 - smoothstep( 0.8, 1.0, length( ( vMapUv - uHead.xy ) / uHead.zw ) );
      float skinW = smoothstep( 0.45, 0.7, dot( diffuseColor.rgb, vec3( 0.2126, 0.7152, 0.0722 ) ) );
      diffuseColor.rgb = mix( diffuseColor.rgb, diffuseColor.rgb * uTint.rgb, uTint.a * inHead * skinW );
    }
    vec3 outgoingLight = diffuseColor.rgb * tintK;
    // painted-can sheen (STYLE.md): the torso is read as a glossy cylinder, a soft vertical highlight a third of the
    // way in from the lit (left) edge plus a faint rim on the far edge; never on the head (bust cards only)
    if ( uBodyHW < 50.0 ) {
      float nx = ( vMapUv.x - uHead.x ) / uBodyHW;
      float body = 1.0 - smoothstep( uHead.y - uHead.w * 1.1, uHead.y - uHead.w * 0.85, vMapUv.y );
      float sheen = exp( -pow( ( nx + 0.48 ) / 0.13, 2.0 ) ) + 0.35 * exp( -pow( ( nx - 0.86 ) / 0.07, 2.0 ) );
      outgoingLight += tintK * uSheen * uSheenK * sheen * body;
    }
    if ( uHairSheen > 0.0 ) {
      float luma = dot( diffuseColor.rgb, vec3( 0.2126, 0.7152, 0.0722 ) );
      float paint = smoothstep( 0.08, 0.16, luma ) * ( 1.0 - smoothstep( 0.45, 0.7, luma ) );
      float nx = ( vMapUv.x - uHead.x ) / uHead.z;
      outgoingLight += tintK * uSheen * uHairSheen * 0.8 * exp( -pow( ( nx + 0.42 ) / 0.2, 2.0 ) ) * paint;
    }`);
    shader.fragmentShader = f;
  };
  m.customProgramCacheKey = () => "card11v3";
  return m;
};

export const cardDepthMaterial = (map: THREE.Texture) =>
  new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, map, alphaTest: 0.5, side: THREE.DoubleSide });
