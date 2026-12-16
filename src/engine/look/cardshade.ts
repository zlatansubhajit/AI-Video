// Character card shading (lighting.md 9.2 / 9.5). Replaces the flat emissive "pasted-on" look: the card takes the
// scene light colour as a tint, keeps a bright floor where a cast shadow falls on it (charShade ~.86), and gets a soft
// side gradient toward the real sun (head ~charGrad, torso ~bodyGrad) with a lavender far side.
// Contract with WORLD: LFB (sun shadow visibility inside three's light loop) and CHAR (uniforms world.ts updates from
// LIGHTS every frame) come from shade.ts; the sun direction is three's own directional light 0.
// The drawing already carries a painted crescent (toon.ts shadedFill / gradFill), so the shader adds GRAD_K of the
// preset gradient, and the preset tint (measured on WHITE heads) is applied at TINT_K so peach skin stays clean
// (lighting.md 9.1 note: golden ~[1, .88, .76], day ~[1, .97, .96] for peach skin).
import * as THREE from "three";
import { LFB, CHAR } from "./shade";

export const GRAD_K = 5.5;   // head: preset charGrad x5.5, capped at .4 linear: ~14 % on screen after the grade /
                             // tone-map highlight roll-off (faces sit at ~.96 there; review round 2)
export const GRAD_KB = 1.6;  // torso: preset bodyGrad x1.6 -> ~10-15 % form shade on screen (review round 3)
export const TINT_K = 0.55;

// Card zones in UV (v = 1 at the top of the 600 x 1000 design card): adult chin at y ~420 -> v .58, head centre
// y ~309 -> v .69, head half height ~111 -> .11. Head half width ~118 units -> .2 of the card, torso ~89 -> .15.
const CARD = /* glsl */ `
vec3 tintK = mix( vec3( 1.0 ), uCharTint, uTintK );
tintK /= pow( max( dot( tintK, vec3( 0.2126, 0.7152, 0.0722 ) ), 0.2 ), uNorm );             // same face value day and golden
vec3 outgoingLight = diffuseColor.rgb * tintK;
#if NUM_DIR_LIGHTS > 0
{
  vec3 sunV = directionalLights[ 0 ].direction;                                          // view space, towards the sun
  vec3 upV = normalize( ( viewMatrix * vec4( 0.0, 1.0, 0.0, 0.0 ) ).xyz );
  float side = sign( sunV.x ) * smoothstep( 0.0, 0.35, abs( sunV.x ) );                     // saturates: even a near-frontal sun shades one side                                          // + = sun on screen right
  float head = smoothstep( 0.565, 0.6, vMapUv.y );                                        // head zone vs body
  float hw = mix( 0.15, 0.2, head );
  float uu = clamp( ( vMapUv.x - 0.5 ) / hw, -1.0, 1.0 ) * sign( dFdx( vMapUv.x ) + 1e-7 ); // -1..1 screen left..right
  float t = uu * side;                                                                     // +1 = edge facing the sun
  float g = mix( uBodyGrad * uGradKB, min( uGrad * uGradK, 0.4 ), head );
  float dark = smoothstep( -0.15, 0.9, -t );                                                 // far side
  vec3 sideK = mix( vec3( 1.0 ), uSideTint, dark * clamp( g / max( min( uGrad * uGradK, 0.4 ), 1e-3 ), 0.0, 1.5 ) * 0.5 );
  float top = 1.0 + 0.05 * clamp( ( vMapUv.y - 0.69 ) / 0.11, -1.0, 1.0 ) * clamp( dot( sunV, upV ) * 2.0, 0.0, 1.0 ) * head;
  float lift = 1.0 + 0.04 * smoothstep( 0.0, 0.9, t );
  outgoingLight *= mix( uCharShade, 1.0, sunVis ) * ( 1.0 - g * dark ) * sideK * top * lift * uGain;
  #ifdef USE_MAP
  {
    // INNER warm rim, golden only: the outermost ~2 px (at 1080 wide) of the HEAD skin / TORSO silhouette on the
    // sun-facing edge. No offset copy: we only test whether the next pixels toward the sun are outside the card.
    // Hats, legs, rifles and other thin parts are skipped (inner sample must be skin, or torso at least ~40 units thick).
    float warm = smoothstep( 0.2, 0.4, uCharTint.r - uCharTint.b );   // warm light only (a blue night tint is not "warm")
    float sl = length( sunV.xy );
    vec2 d2 = sunV.xy / max( sl, 1e-4 );
    vec2 duv = 2.0 * uPx * ( d2.x * dFdx( vMapUv ) + d2.y * dFdy( vMapUv ) );
    float edge = step( texture2D( map, vMapUv + duv ).a, 0.5 );
    vec2 dirU = normalize( duv + vec2( 1e-9 ) );
    vec4 c1 = texture2D( map, vMapUv - dirU * vec2( 0.027, 0.016 ) );   // ~16 design units inward (past the ink line)
    vec4 c2 = texture2D( map, vMapUv - dirU * vec2( 0.067, 0.04 ) );    // ~40 units inward: thick parts only
    float skin = step( 0.5, c1.a ) * step( 0.3, c1.r ) * step( c1.b + 0.12, c1.r ) * step( c1.g, c1.r + 0.02 );
    float torso = step( 0.27, vMapUv.y ) * step( vMapUv.y, 0.57 ) * step( 0.5, c1.a ) * step( 0.5, c2.a ) * step( 0.04, max( c1.r, max( c1.g, c1.b ) ) );
    float rim = warm * smoothstep( 0.1, 0.4, sl ) * edge * max( skin * head, torso ) * mix( 0.6, 1.0, sunVis );
    outgoingLight += vec3( 0.95, 0.52, 0.16 ) * rim;
    if ( uRimFar.x + uRimFar.y + uRimFar.z > 0.0 ) {
      // the same test on the far side: the edge away from the sun gets a cool kicker
      float farEdge = step( texture2D( map, vMapUv - duv ).a, 0.5 );
      vec4 f1 = texture2D( map, vMapUv + dirU * vec2( 0.027, 0.016 ) );
      float fskin = step( 0.5, f1.a ) * step( 0.3, f1.r ) * step( f1.b + 0.12, f1.r ) * step( f1.g, f1.r + 0.02 );
      outgoingLight += uRimFar * farEdge * fskin * head * 0.6;
    }
  }
  #endif
}
#endif
// lamps, fire, lanterns and spots reach the card too: a virtual normal facing the lens, wrapped (front light full,
// light from behind half), distance falloff capped so a lantern in the hand does not blow the face out; the sum gets
// a soft knee (unchanged up to 0.25 of the albedo, never above 0.6) so a 30 cd room key reads as light, not a blown head
vec3 lamps = vec3( 0.0 );
#if NUM_POINT_LIGHTS > 0
for ( int i = 0; i < NUM_POINT_LIGHTS; i ++ ) {
  vec3 lv = pointLights[ i ].position - geometryPosition;
  float fall = min( getDistanceAttenuation( length( lv ), pointLights[ i ].distance, pointLights[ i ].decay ), 1.5 );
  lamps += pointLights[ i ].color * fall * ( 0.55 + 0.45 * normalize( lv ).z ) * ( RECIPROCAL_PI * 0.3 );
}
#endif
#if NUM_SPOT_LIGHTS > 0
for ( int i = 0; i < NUM_SPOT_LIGHTS; i ++ ) {
  vec3 lv = spotLights[ i ].position - geometryPosition;
  vec3 ld = normalize( lv );
  float cone = getSpotAttenuation( spotLights[ i ].coneCos, spotLights[ i ].penumbraCos, dot( ld, spotLights[ i ].direction ) );
  float fall = min( getDistanceAttenuation( length( lv ), spotLights[ i ].distance, spotLights[ i ].decay ), 1.5 );
  lamps += spotLights[ i ].color * fall * cone * ( 0.55 + 0.45 * ld.z ) * ( RECIPROCAL_PI * 0.3 );
}
#endif
float lm = max( lamps.r, max( lamps.g, lamps.b ) );
if ( lm > 0.25 ) lamps *= ( 0.25 + ( lm - 0.25 ) / ( 1.0 + ( lm - 0.25 ) / 0.35 ) ) / lm;
outgoingLight += diffuseColor.rgb * lamps;
#ifdef USE_NORMALMAP_TANGENTSPACE
{
  // RELIGHT (CharacterDef.relight): the part's inferred normal (textures.ts normalMapOf) meets every light, like the
  // two-tone world: a cel terminator per light, a cool form shadow, cast shadow = form shadow, and a highlight on the
  // edge that faces each light. Replaces the screen-space gradient, sheen and the lens-facing lamp term above.
  vec3 N = normal;                                                    // view space, the map's normal
  float edgeK = smoothstep( 0.25, 0.8, 1.0 - normalize( mapN ).z );   // 0 on the flat front, 1 where the form turns away
  vec3 lit = diffuseColor.rgb * tintK * uGain;                        // the old fully lit card
  vec3 shadeK = uSideTint * uRelitFloor;
  float sunK = 1.0;
  vec3 hi = vec3( 0.0 );
  #if NUM_DIR_LIGHTS > 0
  {
    float ndl = dot( N, directionalLights[ 0 ].direction );
    sunK = smoothstep( -0.12, 0.3, ndl ) * sunVis;
    hi += uCharTint * edgeK * smoothstep( 0.3, 0.75, ndl ) * sunVis * uRelitRim;
  }
  #endif
  vec3 rl = lit * mix( shadeK, vec3( 1.0 ), sunK );
  vec3 lampsN = vec3( 0.0 );
  #if NUM_POINT_LIGHTS > 0
  for ( int i = 0; i < NUM_POINT_LIGHTS; i ++ ) {
    vec3 lv = pointLights[ i ].position - geometryPosition;
    vec3 ld = normalize( lv );
    float ndl = dot( N, ld );
    vec3 c = pointLights[ i ].color * min( getDistanceAttenuation( length( lv ), pointLights[ i ].distance, pointLights[ i ].decay ), 2.0 ) * ( RECIPROCAL_PI * uRelitLamp );
    lampsN += c * smoothstep( -0.12, 0.3, ndl );
    hi += c * edgeK * smoothstep( 0.3, 0.75, ndl ) * 2.4;
  }
  #endif
  #if NUM_SPOT_LIGHTS > 0
  for ( int i = 0; i < NUM_SPOT_LIGHTS; i ++ ) {
    vec3 lv = spotLights[ i ].position - geometryPosition;
    vec3 ld = normalize( lv );
    float ndl = dot( N, ld );
    float cone = getSpotAttenuation( spotLights[ i ].coneCos, spotLights[ i ].penumbraCos, dot( ld, spotLights[ i ].direction ) );
    vec3 c = spotLights[ i ].color * cone * min( getDistanceAttenuation( length( lv ), spotLights[ i ].distance, spotLights[ i ].decay ), 2.0 ) * ( RECIPROCAL_PI * uRelitLamp );
    lampsN += c * smoothstep( -0.12, 0.3, ndl );
    hi += c * edgeK * smoothstep( 0.3, 0.75, ndl ) * 2.4;
  }
  #endif
  // soft knee: unchanged up to 0.7 of the albedo, never above ~1.5 (a lantern at arm's length lights, not blows out)
  float ln = max( lampsN.r, max( lampsN.g, lampsN.b ) );
  if ( ln > 0.7 ) lampsN *= ( 0.7 + ( ln - 0.7 ) / ( 1.0 + ( ln - 0.7 ) / 0.8 ) ) / ln;
  float hn = max( hi.r, max( hi.g, hi.b ) );
  if ( hn > 0.45 ) hi *= ( 0.45 + ( hn - 0.45 ) / ( 1.0 + ( hn - 0.45 ) / 0.35 ) ) / hn;
  outgoingLight = rl + diffuseColor.rgb * lampsN + hi * mix( vec3( 0.55 ), diffuseColor.rgb + 0.35, 0.5 );
}
#endif
`;

const DECL = "#include <common>\nuniform vec3 uCharTint; uniform float uCharShade; uniform float uGrad; uniform float uBodyGrad; uniform vec3 uSideTint; uniform vec3 uRimFar;"
  + " uniform float uGradK; uniform float uGradKB; uniform float uTintK; uniform float uNorm; uniform float uGain; uniform float uPx;"
  + " uniform float uRelitFloor; uniform float uRelitRim; uniform float uRelitLamp;";
/** card-only constants (not per light): gradient share, tint share, overall gain (calibrated: faces ~.93 V) */
export const CARD_K = { uGradK: { value: GRAD_K }, uGradKB: { value: GRAD_KB }, uTintK: { value: TINT_K }, uNorm: { value: 0.7 }, uGain: { value: 1.03 }, uPx: { value: 0.5 },
  /** relight: form-shadow share of the lit value, edge highlight strength, lamp gain */
  uRelitFloor: { value: 0.55 }, uRelitRim: { value: 0.55 }, uRelitLamp: { value: 0.7 } }; // uPx = render height / 1920 (set per draw in cast.ts)

/** MeshLambertMaterial -> lit card: no emissive, scene tint, bright floor, side gradient toward the sun. */
export function cardShade(m: THREE.MeshLambertMaterial) {
  m.emissive.set(0x000000); m.emissiveIntensity = 0; m.emissiveMap = null;
  m.onBeforeCompile = (sh) => {
    Object.assign(sh.uniforms, CHAR, CARD_K);
    sh.fragmentShader = sh.fragmentShader
      .replace("#include <common>", DECL)
      .replace("#include <lights_fragment_begin>", "float sunVis = 1.0;\n" + LFB)
      .replace("vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + totalEmissiveRadiance;", CARD);
  };
  m.customProgramCacheKey = () => "card11";
  return m;
}

/** ground contact blob: multiplies what is already drawn (the ground); drawn after the ground and before the cards */
export const blobMaterial = (map: THREE.Texture) => new THREE.MeshBasicMaterial({
  map, transparent: false, depthWrite: false, fog: false, toneMapped: false,
  blending: THREE.CustomBlending, blendEquation: THREE.AddEquation, blendSrc: THREE.ZeroFactor, blendDst: THREE.SrcColorFactor,
  polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2, side: THREE.DoubleSide,
});
