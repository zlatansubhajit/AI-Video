// Big soft cumulus clouds in three tones (lit crown toward the sun, mid, lavender underside: CLOUD in lights.ts),
// drifting 0.15 m/s on the global frame.
import * as THREE from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { Piece, WorldCtx, rng } from "./materials";
import { CLOUD } from "./lights";

const SPAN = 440;

const cloudGeo = (seed: number) => {
  const r = rng(seed);
  const parts: THREE.BufferGeometry[] = [];
  const n = 7 + Math.floor(r() * 5);
  for (let i = 0; i < n; i++) {
    const t = (i / (n - 1)) * 2 - 1;
    const s = (1 - Math.abs(t) * 0.55) * (4.5 + r() * 3);
    const g = new THREE.IcosahedronGeometry(s, 3);
    g.translate(t * 13 + (r() - 0.5) * 3, s * 0.45 + (r() - 0.5) * 1.5, (r() - 0.5) * 5);
    parts.push(g);
  }
  const g = mergeGeometries(parts)!;
  const p = g.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i < p.count; i++) if (p.getY(i) < 0) p.setY(i, p.getY(i) * 0.25);
  // height share 0 (flat underside) .. 1 (crown); the shader adds the sun side
  const k = new Float32Array(p.count);
  for (let i = 0; i < p.count; i++) k[i] = Math.min(1, Math.max(0, (p.getY(i) + 0.5) / 8));
  g.setAttribute("aK", new THREE.BufferAttribute(k, 1));
  return g;
};

export const buildClouds = (): Piece => {
  const root = new THREE.Group();
  // colours arrive untoned (linear), like the sky, so the tone map lands them on the preset's targets
  // soft 8-20 px rims (reference): alpha falls off where a lobe turns edge-on to the camera. Two passes so lobes
  // never mis-sort: an opaque core writes depth, then the rims blend on top without writing it (a rim behind
  // another lobe's core is hidden, one in front blends over it).
  const core = new THREE.ShaderMaterial({
    fog: false,
    defines: { CORE: 1 },
    uniforms: CLOUD,
    vertexShader: `attribute float aK; uniform vec3 uSun; varying float vK; varying float vF;
      void main() { vec4 mv = modelViewMatrix * vec4(position, 1.0);
        vF = abs(dot(normalize(normalMatrix * normal), normalize(-mv.xyz))); vec3 s = normalize(vec3(uSun.x, max(uSun.y, 0.35), uSun.z));
        vK = clamp(aK + 0.3 * dot(normal, s) - 0.1, 0.0, 1.0);
        gl_Position = projectionMatrix * mv; }`,
    fragmentShader: `uniform vec3 uCrown, uMid, uUnder; varying float vK; varying float vF;
      void main() { vec3 c = mix(uUnder, uMid, smoothstep(0.0, 0.4, vK)); c = mix(c, uCrown, smoothstep(0.4, 0.9, vK));
        float a = smoothstep(0.0, 0.45, vF);
        #ifdef CORE
        if (a < 0.999) discard;
        #else
        if (a >= 0.999) discard;
        #endif
        gl_FragColor = vec4(c, a); }`,
  });
  const rim = core.clone();
  rim.uniforms = CLOUD; // clone() copies uniform values: share the live preset colours instead
  rim.defines = {};
  rim.transparent = true;
  rim.depthWrite = false;
  const r = rng(137);
  const clouds = Array.from({ length: 12 }, (_, i) => {
    const g = cloudGeo(200 + i);
    const m = new THREE.Mesh(g, core);
    const edge = new THREE.Mesh(g, rim);
    edge.frustumCulled = false;
    m.add(edge);
    const x = -SPAN / 2 + ((i + r() * 0.6) / 12) * SPAN;
    const z = i % 4 === 3 ? 150 + r() * 70 : -120 - r() * 130;
    const y = 24 + r() * 34;
    const s = 0.7 + r() * 0.8;
    m.scale.setScalar(s);
    m.frustumCulled = false;
    root.add(m);
    return { m, x, y, z };
  });
  const update = (ctx: WorldCtx) => {
    for (const c of clouds) {
      const x = ((((c.x + (0.15 * ctx.frame) / 30 + SPAN / 2) % SPAN) + SPAN) % SPAN) - SPAN / 2;
      c.m.position.set(x, c.y, c.z);
    }
  };
  return { root, update };
};
