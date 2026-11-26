// Insert-shot props: the "gold" rock whose paint peels off to grey stone, and a rain of coins.
// Both are pure functions of the global frame.
import * as THREE from "three";
import { Mats, Piece, WorldCtx, canvasTexture, rng, shadowed } from "./materials";

/** soft four-point star used for gleams and sparkles */
export const starTexture = () =>
  canvasTexture(128, 128, (g) => {
    const r = g.createRadialGradient(64, 64, 0, 64, 64, 64);
    r.addColorStop(0, "rgba(255,255,255,1)");
    r.addColorStop(0.12, "rgba(255,250,220,0.9)");
    r.addColorStop(0.35, "rgba(255,230,140,0.15)");
    r.addColorStop(1, "rgba(255,230,140,0)");
    g.fillStyle = r;
    g.fillRect(0, 0, 128, 128);
    g.fillStyle = "rgba(255,255,255,0.95)";
    for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      g.beginPath();
      g.moveTo(64 + dx * 62, 64 + dy * 62);
      g.lineTo(64 + dy * 6, 64 + dx * 6);
      g.lineTo(64 - dy * 6, 64 - dx * 6);
      g.fill();
    }
  });

export type RockOpts = {
  /** global frame at which the paint starts to peel (24 frames); undefined = stays gold */
  peelAt?: number;
};

const rockGeo = (seed: number, radius: number) => {
  const g = new THREE.IcosahedronGeometry(radius, 3);
  const p = g.attributes.position as THREE.BufferAttribute;
  const v = new THREE.Vector3();
  const r = rng(seed);
  const k = Array.from({ length: 9 }, () => r() * 6.28);
  for (let i = 0; i < p.count; i++) {
    v.fromBufferAttribute(p, i).normalize();
    const n = 1 + 0.17 * Math.sin(v.x * 4 + k[0]) * Math.sin(v.y * 5 + k[1]) + 0.11 * Math.sin(v.z * 7 + k[2] + v.x * 3) + 0.06 * Math.sin(v.y * 11 + k[3]);
    v.multiplyScalar(radius * n);
    p.setXYZ(i, v.x, v.y * 0.76, v.z);
  }
  g.computeVertexNormals();
  return g;
};

/** radius about 0.22 m; origin at the bottom */
export const buildGoldRock = (opts: () => RockOpts): Piece => {
  const root = new THREE.Group();
  const R = 0.22;
  const uPeel = { value: 0 };
  const mat = new THREE.MeshStandardMaterial({ color: "#ffc62e", metalness: 0.75, roughness: 0.28, emissive: "#6a4200", emissiveIntensity: 0.35, flatShading: true });
  mat.onBeforeCompile = (s) => {
    s.uniforms.uPeel = uPeel;
    s.vertexShader = s.vertexShader.replace("#include <common>", "#include <common>\nvarying vec3 vObj;").replace("#include <begin_vertex>", "#include <begin_vertex>\nvObj = position;");
    s.fragmentShader = s.fragmentShader
      .replace("#include <common>", "#include <common>\nvarying vec3 vObj; uniform float uPeel; float peelK;")
      .replace(
        "#include <color_fragment>",
        `#include <color_fragment>
        {
          vec3 q = vObj * 24.0;
          float n = 0.5 + 0.22 * sin(q.x + 2.0 * sin(q.y * 0.7)) + 0.18 * sin(q.y * 1.3 + q.z) + 0.1 * sin(q.z * 2.1 - q.x * 1.4);
          n = mix(n, 0.5 - vObj.y * 2.2, 0.35);
          peelK = step(n, uPeel * 1.08 - 0.02);
          float speck = 0.9 + 0.1 * sin(q.x * 3.1) * sin(q.y * 2.7) * sin(q.z * 3.7);
          diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.17, 0.17, 0.18) * speck, peelK);
        }`,
      )
      .replace("#include <roughnessmap_fragment>", "#include <roughnessmap_fragment>\nroughnessFactor = mix(roughnessFactor, 0.95, peelK);")
      .replace("#include <metalnessmap_fragment>", "#include <metalnessmap_fragment>\nmetalnessFactor = mix(metalnessFactor, 0.0, peelK);")
      .replace("#include <emissivemap_fragment>", "#include <emissivemap_fragment>\ntotalEmissiveRadiance *= 1.0 - peelK;");
  };
  mat.customProgramCacheKey = () => "v3goldrock";
  const rock = shadowed(new THREE.Mesh(rockGeo(5, R), mat));
  rock.position.y = R * 0.62;
  root.add(rock);

  // flakes of paint that drop while peeling
  const flakeMat = new THREE.MeshStandardMaterial({ color: "#ffc62e", metalness: 0.7, roughness: 0.35, side: THREE.DoubleSide });
  const r = rng(19);
  const flakes = Array.from({ length: 16 }, (_, i) => {
    const m = new THREE.Mesh(new THREE.CircleGeometry(0.018 + r() * 0.02, 5), flakeMat);
    root.add(m);
    return { m, a: r() * 6.28, h: 0.4 + r() * 0.9, delay: (i / 16) * 18, spin: 4 + r() * 10 };
  });

  const gleam = new THREE.Sprite(new THREE.SpriteMaterial({ map: starTexture(), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false }));
  gleam.material.color.setRGB(2.2, 2.0, 1.4);
  gleam.position.set(-0.09, R * 1.2, R * 0.8);
  root.add(gleam);

  const update = (ctx: WorldCtx) => {
    const { peelAt } = opts();
    const t = peelAt === undefined ? -1 : ctx.frame - peelAt;
    uPeel.value = t < 0 ? 0 : Math.min(1, t / 24) * 0.9;
    for (const f of flakes) {
      const u = (t - f.delay) / 30;
      f.m.visible = t >= 0 && u > 0;
      if (!f.m.visible) continue;
      const d = R * 0.85 + Math.min(u, 0.4) * 0.35;
      const y = Math.max(0.004, R * (0.9 + 0.3 * f.h) - 1.6 * u * u);
      f.m.position.set(Math.cos(f.a) * d, y, Math.sin(f.a) * d);
      f.m.rotation.set(y > 0.01 ? u * f.spin : -Math.PI / 2, f.a, y > 0.01 ? u * f.spin * 0.7 : 0);
    }
    const phase = ctx.frame % 36;
    const s = phase < 12 ? Math.sin((Math.PI * phase) / 12) : 0;
    const fade = t < 0 ? 1 : Math.max(0, 1 - t / 8);
    gleam.scale.setScalar(0.001 + 0.3 * s * fade);
    gleam.visible = s * fade > 0.02;
  };
  return { root, update };
};

export type CoinOpts = { from: number; count?: number; height?: number; spread?: number };

/** coins fall one per frame, bounce once and settle in a pile around the origin */
export const buildCoinRain = (mats: Mats, opts: () => CoinOpts): Piece => {
  const root = new THREE.Group();
  const MAX = 80;
  const geo = new THREE.CylinderGeometry(0.052, 0.052, 0.012, 22);
  const mesh = new THREE.InstancedMesh(geo, mats.flat("#ffc83a", { metalness: 0.7, roughness: 0.3, emissive: "#5a3a00", emissiveIntensity: 0.4 }), MAX);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  mesh.frustumCulled = false;
  root.add(mesh);
  const m = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), p = new THREE.Vector3(), one = new THREE.Vector3(1, 1, 1);
  const G = 7.5;
  const update = (ctx: WorldCtx) => {
    const o = opts();
    const n = Math.min(MAX, o.count ?? 40);
    let shown = 0;
    for (let i = 0; i < n; i++) {
      const t = (ctx.frame - o.from - i) / 30;
      if (t < 0) continue;
      const r = rng(100 + i);
      const spread = o.spread ?? 0.34;
      const a = r() * 6.28, d = Math.sqrt(r()) * spread;
      const rest = 0.007 + (1 - d / spread) * 0.07 * (i / n);
      const H = (o.height ?? 1.0) * (0.85 + 0.3 * r());
      const fall = Math.sqrt((2 * (H - rest)) / G);
      const spin = 6 + r() * 10;
      let y: number, k: number;
      if (t < fall) {
        y = H - 0.5 * G * t * t;
        k = 1;
      } else {
        const v = 0.28 * G * fall; // one bounce
        const u = t - fall;
        const air = (2 * v) / G;
        y = u < air ? rest + v * u - 0.5 * G * u * u : rest;
        k = u < air ? 1 - u / air : 0;
      }
      const slide = Math.min(1, t / (fall + 0.25));
      p.set(Math.cos(a) * d * (0.5 + 0.5 * slide), y, Math.sin(a) * d * (0.5 + 0.5 * slide));
      e.set(k * (t * spin + r() * 3) + (r() - 0.5) * 0.35 * (1 - k), a, k * t * spin * 0.6 + (r() - 0.5) * 0.35 * (1 - k));
      mesh.setMatrixAt(shown++, m.compose(p, q.setFromEuler(e), one));
    }
    mesh.count = shown;
    mesh.instanceMatrix.needsUpdate = true;
  };
  return { root, update };
};
