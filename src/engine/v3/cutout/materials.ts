// Card materials of the v3 rig: the shared cardShade() (scene tint, side gradient toward the sun) with its
// own tint constants, so night light can dim characters without touching the older episodes.
import * as THREE from "three";
import { cardShade } from "../../look/cardshade";

/** v3 card constants; world/lights.ts sets them per light preset */
export const V3K = { uTintK: { value: 0.55 }, uNorm: { value: 0.7 }, uGain: { value: 1.03 }, /** torso sheen strength */ uSheen: { value: 0.3 }, /** 1 = flat cartoon shading: the drawn colours plus one hard band on the back side */ uFlat: { value: 0 } };

/** where the head and torso sit in a card's UV space, for the soft side shading */
export type CardZones = { headU: number; headV: number; headHW: number; headHH: number; bodyHW: number; /** multiplies the torso sheen: 0 for art with its own drawn shine */ sheen?: number; /** v4.2 head and hat parts: the light streak on hair and hat paint (never on the white face or the outline) */ hairSheen?: number };
const FLAT: CardZones = { headU: 0.5, headV: 0.5, headHW: 100, headHH: 100, bodyHW: 100 };

export type CardMaterial = THREE.MeshLambertMaterial & { userData: { uPx: { value: number }; uBand: { value: number }; uTint: { value: THREE.Vector4 }; /** relight bevel of a part (Cutout2D.partMesh) */ bevel?: number } };

const swap = (src: string, from: string, to: string) => {
  if (!src.includes(from)) throw new Error("v3 card shader: cardshade.ts changed, cannot patch " + from);
  return src.replace(from, to);
};

/** Without zones the material is shaded flat (limbs, face sprites, props). With zones (bust cards) the shared
 *  side gradient follows this card's head and torso, and uPx > 0 enables the 2 px warm rim on golden light. */
export const cardMaterial = (map: THREE.Texture, zones: CardZones = FLAT): CardMaterial => {
  // alphaToCoverage: smooth cut edges under the composer's MSAA instead of stair steps
  const m = cardShade(new THREE.MeshLambertMaterial({ map, alphaTest: 0.5, alphaToCoverage: true, side: THREE.DoubleSide })) as CardMaterial;
  const uPx = { value: 0 };
  m.userData.uPx = uPx;
  /** flat look: -1 puts the torso's band on the other side (a lettered torso that is not mirrored with its rig) */
  const uBand = { value: 1 };
  m.userData.uBand = uBand;
  // head skin tint (emotion colour): rgb multiplies the light skin inside the head circle, a = strength
  const uTint = { value: new THREE.Vector4(1, 1, 1, 0) };
  m.userData.uTint = uTint;
  const base = m.onBeforeCompile;
  m.onBeforeCompile = (shader, renderer) => {
    base.call(m, shader, renderer);
    Object.assign(shader.uniforms, V3K, {
      uPx,
      uBand,
      uTint,
      uHead: { value: new THREE.Vector4(zones.headU, zones.headV, zones.headHW, zones.headHH) },
      uBodyHW: { value: zones.bodyHW },
      uSheenK: { value: zones.sheen ?? 1 },
      uHairSheen: { value: zones.hairSheen ?? 0 },
    });
    let f = shader.fragmentShader;
    f = swap(f, "uniform float uPx;", "uniform float uPx; uniform vec4 uHead; uniform float uBodyHW; uniform vec4 uTint; uniform float uSheen; uniform float uSheenK; uniform float uHairSheen; uniform float uFlat; uniform float uBand;");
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
    // painted-can sheen (STYLE.md): a reflection that bends around the form. Step from the pixel toward the light
    // (up and to the sun side) through the card's own alpha; the highlight sits where the silhouette is a fixed
    // inset away, so it follows the shoulder and the side of the torso, the hair and the cheek, as a crescent
    float sunSide = -1.0;                                                   // -1 = sun on screen left (no sun: left)
    #if NUM_DIR_LIGHTS > 0
    sunSide = directionalLights[ 0 ].direction.x > 0.0 ? 1.0 : -1.0;
    #endif
    sunSide *= sign( dFdx( vMapUv.x ) + 1e-7 );                             // into this card's UV (mirrored cards)
    #ifdef USE_MAP
    float sheenW = uBodyHW < 50.0 ? uSheenK : uHairSheen;                   // torso, or head / hat part
    if ( sheenW > 0.0 ) {
      float hw = uBodyHW < 50.0 ? uBodyHW : uHead.z;
      vec2 st = normalize( vec2( sunSide * 0.8, 0.6 ) ) * vec2( 1.0, uHead.w / uHead.z ) * hw * 0.022;  // equal steps on screen
      float d = 99.0, aPrev = 1.0;
      for ( int k = 1; k <= 12; k ++ ) {
        float a = texture2D( map, vMapUv + st * float( k ) ).a;
        if ( a < 0.5 ) { d = float( k ) - 1.0 + ( aPrev - 0.5 ) / max( aPrev - a, 1e-3 ); break; }
        aPrev = a;
      }
      // ~11 % of the half width in from the edge, never on the outline (the first ~2 steps); dark paint and black
      // cloth take it too, so the mask is by distance, not by colour
      float band = exp( -pow( ( d - 5.0 ) / 1.8, 2.0 ) ) * smoothstep( 1.8, 2.8, d );
      float luma = dot( diffuseColor.rgb, vec3( 0.2126, 0.7152, 0.0722 ) );
      float skin = smoothstep( 0.45, 0.7, luma );
      // torso: below the head; head part: paint at 0.8, the white face only a faint 0.35 (it is near white already)
      float zone = uBodyHW < 50.0 ? 1.0 - smoothstep( uHead.y - uHead.w * 1.1, uHead.y - uHead.w * 0.85, vMapUv.y ) : mix( 0.8, 0.35, skin );
      outgoingLight += tintK * uSheen * sheenW * 0.7 * band * zone;
    }
    #endif`);
    f = swap(f, "outgoingLight += diffuseColor.rgb * lamps;", `outgoingLight += diffuseColor.rgb * lamps;
    if ( uFlat > 0.5 ) {
      // band edge, > 0 = in the band: the head's is the rim of a circle pushed forward, the torso's a slightly bowed line
      float band = -1.0;
      if ( uHead.z < 50.0 && uBodyHW >= 50.0 ) band = length( ( vMapUv - uHead.xy ) / uHead.zw - vec2( 0.5, 0.06 ) ) - 1.0;
      else if ( uBodyHW < 50.0 ) band = -0.42 - ( vMapUv.x - uHead.x ) * uBand / uBodyHW - 0.5 * ( vMapUv.y - 0.5 ) * ( vMapUv.y - 0.5 );
      float aa = max( fwidth( band ), 1e-4 );
      outgoingLight = diffuseColor.rgb * mix( 1.0, 0.6, smoothstep( -aa, aa, band ) );
    }`);
    shader.fragmentShader = f;
  };
  m.customProgramCacheKey = () => "card16v3";
  return m;
};

export const cardDepthMaterial = (map: THREE.Texture) =>
  new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, map, alphaTest: 0.5, side: THREE.DoubleSide });

/** point-light shadows (lamps, lanterns) of a card: the cut-out shape, not its square plane */
export const cardDistanceMaterial = (map: THREE.Texture) =>
  new THREE.MeshDistanceMaterial({ map, alphaTest: 0.5, side: THREE.DoubleSide });
