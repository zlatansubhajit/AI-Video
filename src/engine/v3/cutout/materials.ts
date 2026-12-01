// Card materials of the v3 rig: the shared cardShade() (scene tint, side gradient toward the sun) with its
// own tint constants, so night light can dim characters without touching the older episodes.
import * as THREE from "three";
import { cardShade } from "../../look/cardshade";

/** v3 card constants; world/lights.ts sets them per light preset */
export const V3K = { uTintK: { value: 0.55 }, uNorm: { value: 0.7 }, uGain: { value: 1.03 } };

/** where the head and torso sit in a card's UV space, for the soft side shading */
export type CardZones = { headU: number; headV: number; headHW: number; headHH: number; bodyHW: number };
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
    });
    let f = shader.fragmentShader;
    f = swap(f, "uniform float uPx;", "uniform float uPx; uniform vec4 uHead; uniform float uBodyHW; uniform vec4 uTint;");
    f = swap(f, "smoothstep( 0.565, 0.6, vMapUv.y )", "smoothstep( uHead.y - uHead.w * 1.05, uHead.y - uHead.w * 0.8, vMapUv.y )");
    f = swap(f, "float hw = mix( 0.15, 0.2, head );", "float hw = mix( uBodyHW, uHead.z, head );");
    f = swap(f, "( vMapUv.x - 0.5 ) / hw", "( vMapUv.x - uHead.x ) / hw");
    f = swap(f, "( vMapUv.y - 0.69 ) / 0.11", "( vMapUv.y - uHead.y ) / uHead.w");
    f = swap(f, "vec3 outgoingLight = diffuseColor.rgb * tintK;", `{
      float inHead = 1.0 - smoothstep( 0.8, 1.0, length( ( vMapUv - uHead.xy ) / uHead.zw ) );
      float skinW = smoothstep( 0.45, 0.7, dot( diffuseColor.rgb, vec3( 0.2126, 0.7152, 0.0722 ) ) );
      diffuseColor.rgb = mix( diffuseColor.rgb, diffuseColor.rgb * uTint.rgb, uTint.a * inHead * skinW );
    }
    vec3 outgoingLight = diffuseColor.rgb * tintK;`);
    shader.fragmentShader = f;
  };
  m.customProgramCacheKey = () => "card10v3";
  return m;
};

export const cardDepthMaterial = (map: THREE.Texture) =>
  new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, map, alphaTest: 0.5, side: THREE.DoubleSide });
