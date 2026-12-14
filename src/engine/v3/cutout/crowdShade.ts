// Crowd and army billboards in the cards' light (CHARACTERS.md "Crowds"): the scene tint with the same
// normalisation, the shadow floor where a cast shadow falls, and the torso gradient toward the sun side with the
// lavender far side, read from the same CHAR / V3K uniforms lights.ts writes for the cards. The billboard quad's
// own uv (vQuad) stands in for the card zones, because an atlas cell's map uv is not 0..1.
import * as THREE from "three";
import { CHAR, LFB } from "../../look/shade";
import { GRAD_KB } from "../../look/cardshade";
import { V3K } from "./materials";

const DECL = "#include <common>\nvarying vec2 vQuad;";
const FRAG_DECL = DECL + "\nuniform vec3 uCharTint; uniform float uCharShade; uniform float uBodyGrad; uniform vec3 uSideTint; uniform float uTintK; uniform float uNorm; uniform float uGain;";
const LIGHT = /* glsl */ `
vec3 tintK = mix( vec3( 1.0 ), uCharTint, uTintK );
tintK /= pow( max( dot( tintK, vec3( 0.2126, 0.7152, 0.0722 ) ), 0.2 ), uNorm );
vec3 outgoingLight = diffuseColor.rgb * tintK * uGain;
#if NUM_DIR_LIGHTS > 0
{
  float sx = directionalLights[ 0 ].direction.x;                                    // view space, + = sun on screen right
  float side = sign( sx ) * smoothstep( 0.0, 0.35, abs( sx ) );
  float uu = clamp( ( vQuad.x - 0.5 ) * 4.0, -1.0, 1.0 ) * sign( dFdx( vQuad.x ) + 1e-7 );  // body spans ~half the quad
  float dark = smoothstep( -0.15, 0.9, -uu * side );                                // far side from the sun
  outgoingLight *= mix( uCharShade, 1.0, sunVis ) * ( 1.0 - uBodyGrad * ${GRAD_KB.toFixed(2)} * dark ) * mix( vec3( 1.0 ), uSideTint, dark * 0.5 );
}
#endif
`;

/** a lit crowd billboard material; `vertex` adds a caller's own vertex patch (the atlas cell lookup) */
export const crowdMaterial = (map: THREE.Texture, key: string, vertex?: (s: Parameters<THREE.Material["onBeforeCompile"]>[0]) => void) => {
  const m = new THREE.MeshLambertMaterial({ map, alphaTest: 0.5, side: THREE.DoubleSide });
  m.onBeforeCompile = (s) => {
    vertex?.(s);
    Object.assign(s.uniforms, CHAR, V3K);
    s.vertexShader = s.vertexShader.replace("#include <common>", DECL).replace("#include <uv_vertex>", "#include <uv_vertex>\nvQuad = uv;");
    s.fragmentShader = s.fragmentShader
      .replace("#include <common>", FRAG_DECL)
      .replace("#include <lights_fragment_begin>", "float sunVis = 1.0;\n" + LFB)
      .replace("vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + totalEmissiveRadiance;", LIGHT);
    if (!s.fragmentShader.includes("vQuad.x - 0.5")) throw new Error("crowdShade: three's Lambert shader changed");
  };
  m.customProgramCacheKey = () => "crowdLit1" + key;
  return m;
};
