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
  const mat = new THREE.MeshStandardMaterial({ color: "#ffd23a", metalness: 0.6, roughness: 0.28, emissive: "#8a5a00", emissiveIntensity: 0.55, flatShading: true });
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

export type CoinOpts = { from: number; count?: number; height?: number; spread?: number; boxes?: boolean; mouth?: [number, number, number]; every?: number };

/** coins fall one per frame, bounce once and settle in a pile around the origin */
export const buildCoinRain = (mats: Mats, opts: () => CoinOpts): Piece => {
  const root = new THREE.Group();
  const MAX = 80;
  const boxes = !!opts().boxes;
  // boxes: plain red masala boxes (no lettering, no logo), lying on their broad side
  const geo = boxes ? new THREE.BoxGeometry(0.14, 0.06, 0.2) : new THREE.CylinderGeometry(0.052, 0.052, 0.012, 22);
  const mat = boxes ? mats.flat("#c8231e", { roughness: 0.6, emissive: "#3a0606", emissiveIntensity: 0.4 }) : mats.flat("#ffd04a", { metalness: 0.6, roughness: 0.32, emissive: "#9a6a00", emissiveIntensity: 0.6 });
  const mesh = new THREE.InstancedMesh(geo, mat, MAX);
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
      const t = (ctx.frame - o.from - i * (o.every ?? 1)) / 30;
      if (t < 0) continue;
      const r = rng(100 + i);
      const spread = o.spread ?? 0.34;
      const a = r() * 6.28, d = Math.sqrt(r()) * spread;
      const rest = (boxes ? 0.03 : 0.007) + (1 - d / spread) * 0.07 * (i / n);
      const H = (o.height ?? 1.0) * (0.85 + 0.3 * r());
      const fall = Math.sqrt((2 * (H - rest)) / G);
      const spin = 6 + r() * 10;
      let y: number, k: number;
      if (o.mouth) {
        // spat out: a 0.4 s arc from the mouth to the pile, then the one bounce below
        const T = 0.4, u = Math.min(1, t / T), lx = Math.cos(a) * d, lz = Math.sin(a) * d;
        if (u < 1) {
          const [mx, my, mz] = o.mouth;
          p.set(mx + (lx - mx) * u, my + (rest - my) * u + 0.35 * 4 * u * (1 - u), mz + (lz - mz) * u);
          e.set(t * spin, a, t * spin * 0.6);
          mesh.setMatrixAt(shown++, m.compose(p, q.setFromEuler(e), one));
          continue;
        }
        const v = 0.18 * G * T, uu = t - T, air = (2 * v) / G;
        y = uu < air ? rest + v * uu - 0.5 * G * uu * uu : rest;
        k = uu < air ? 1 - uu / air : 0;
        p.set(lx, y, lz);
        e.set(k * (t * spin + r() * 3) + (r() - 0.5) * 0.35 * (1 - k), a, k * t * spin * 0.6 + (r() - 0.5) * 0.35 * (1 - k));
        mesh.setMatrixAt(shown++, m.compose(p, q.setFromEuler(e), one));
        continue;
      }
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

type P3 = [number, number, number];

/** a polyline sampled by arc length (0..1) */
export class PathAt {
  private pts: THREE.Vector3[];
  private cum: number[] = [0];
  constructor(points: P3[]) {
    this.pts = points.map((p) => new THREE.Vector3(...p));
    for (let i = 1; i < this.pts.length; i++) this.cum.push(this.cum[i - 1] + this.pts[i].distanceTo(this.pts[i - 1]));
  }
  get length() { return this.cum[this.cum.length - 1]; }
  at(u: number): THREE.Vector3 {
    const d = Math.min(1, Math.max(0, u)) * this.length;
    let i = 1;
    while (i < this.cum.length - 1 && this.cum[i] < d) i++;
    const seg = Math.max(1e-6, this.cum[i] - this.cum[i - 1]);
    return this.pts[i - 1].clone().lerp(this.pts[i], (d - this.cum[i - 1]) / seg);
  }
}

/** red dashes along a path, each shown once the mover has passed it */
export const trailDashes = (path: PathAt, spacing = 0.035) => {
  const root = new THREE.Group();
  const mat = new THREE.MeshBasicMaterial({ color: "#d42a2a" });
  const n = Math.max(2, Math.floor(path.length / spacing));
  const dashes: { m: THREE.Mesh; u: number }[] = [];
  for (let k = 0; k < n; k += 2) {
    const u0 = k / n, u1 = (k + 1) / n;
    const a = path.at(u0), b = path.at(u1);
    const m = new THREE.Mesh(new THREE.BoxGeometry(0.006, 0.002, a.distanceTo(b)), mat);
    m.position.copy(a).add(b).multiplyScalar(0.5);
    m.lookAt(b);
    root.add(m);
    dashes.push({ m, u: u1 });
  }
  return { root, show: (u: number) => dashes.forEach((d) => (d.m.visible = d.u <= u)) };
};

export type MarkOpts = { text: string; size?: number; color?: string; bg?: string; flat?: boolean; turn?: number; width?: number; wipe?: boolean };

/** painted text that pops in at `from`; with `wipe` a cover that wipes away left to right between from and until */
export const buildMark = (o: MarkOpts, from: number, until?: number): Piece => {
  const size = o.size ?? 0.1;
  const font = 96;
  const probe = document.createElement("canvas").getContext("2d")!;
  probe.font = `900 ${font}px sans-serif`;
  const textW = o.text ? probe.measureText(o.text).width : 0;
  const pw = Math.ceil(textW + font * 0.4), ph = Math.ceil(font * 1.3);
  const tex = canvasTexture(Math.max(8, pw), ph, (g) => {
    if (o.bg) {
      g.fillStyle = o.bg;
      g.fillRect(0, 0, pw, ph);
    }
    if (!o.text) return;
    g.font = `900 ${font}px sans-serif`;
    g.textAlign = "center";
    g.textBaseline = "middle";
    g.lineWidth = font * 0.12;
    g.strokeStyle = "#1a1a1a";
    if (!o.bg) g.strokeText(o.text, pw / 2, ph / 2);
    g.fillStyle = o.color ?? "#ffd23a";
    g.fillText(o.text, pw / 2, ph / 2);
  });
  const h = size * 1.3;
  const w = o.width ?? (o.text ? (h * pw) / ph : size);
  const geo = new THREE.PlaneGeometry(w, h);
  geo.translate(-w / 2, 0, 0); // pivot on the right edge, so a wipe reveals left to right
  const mesh = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ map: tex, transparent: !o.bg, depthWrite: !!o.bg, side: THREE.DoubleSide }));
  mesh.position.x = w / 2;
  const inner = new THREE.Group();
  inner.add(mesh);
  inner.rotation.z = ((o.turn ?? 0) * Math.PI) / 180;
  const root = new THREE.Group();
  if (o.flat) {
    inner.rotation.x = -Math.PI / 2;
    inner.position.y = 0.004;
  } else inner.position.y = h / 2;
  root.add(inner);
  const update = (ctx: WorldCtx) => {
    const t = ctx.frame - from;
    if (o.wipe) {
      const u = until === undefined ? (t >= 0 ? 1 : 0) : Math.min(1, Math.max(0, t / Math.max(1, until - from)));
      mesh.scale.x = Math.max(1e-4, 1 - u);
      mesh.visible = u < 1;
      return;
    }
    mesh.visible = t >= 0;
    const u = Math.min(1, Math.max(0, t / 6));
    const back = 1 + 2.2 * (u - 1) ** 3 + 1.2 * (u - 1) ** 2; // ease-out-back pop
    mesh.scale.setScalar(Math.max(1e-4, back));
  };
  return { root, update };
};

const globeTexture = () =>
  canvasTexture(512, 256, (g) => {
    g.fillStyle = "#2f7fd0";
    g.fillRect(0, 0, 512, 256);
    const r = rng(41);
    const blob = (x: number, y: number, rx: number, ry: number, c: string) => {
      g.fillStyle = c;
      for (let k = 0; k < 7; k++) {
        g.beginPath();
        g.ellipse(x + (r() - 0.5) * rx, y + (r() - 0.5) * ry, rx * (0.4 + r() * 0.4), ry * (0.4 + r() * 0.4), r() * 3, 0, Math.PI * 2);
        g.fill();
      }
    };
    blob(110, 85, 70, 50, "#8fc36a"); // north america
    blob(150, 175, 35, 55, "#a7cf78"); // south america
    blob(270, 80, 50, 35, "#9bc970"); // europe
    blob(285, 160, 45, 60, "#e3cf8a"); // africa
    blob(380, 85, 90, 50, "#8fc36a"); // asia
    blob(430, 185, 35, 22, "#e3cf8a"); // australia
    g.fillStyle = "#f2f6fa";
    g.fillRect(0, 0, 512, 12);
    g.fillRect(0, 244, 512, 12);
  });

/** a desk globe on a brass stand; the ball spins on the global frame */
export const buildGlobe = (mats: Mats, radius: number): Piece => {
  const root = new THREE.Group();
  const brass = mats.flat("#c49a44", { roughness: 0.35, metalness: 0.2 });
  const base = new THREE.Mesh(new THREE.CylinderGeometry(radius * 0.55, radius * 0.65, radius * 0.12, 24), brass);
  base.position.y = radius * 0.06;
  root.add(base);
  const post = new THREE.Mesh(new THREE.CylinderGeometry(radius * 0.06, radius * 0.08, radius * 0.5, 10), brass);
  post.position.y = radius * 0.35;
  root.add(post);
  const tilt = new THREE.Group();
  tilt.position.y = radius * 1.65;
  tilt.rotation.z = 0.41;
  root.add(tilt);
  const ball = new THREE.Mesh(new THREE.SphereGeometry(radius, 40, 28), new THREE.MeshStandardMaterial({ map: globeTexture(), roughness: 0.45 }));
  tilt.add(ball);
  const ring = new THREE.Mesh(new THREE.TorusGeometry(radius * 1.08, radius * 0.035, 8, 48, Math.PI * 1.2), brass);
  ring.rotation.z = -Math.PI * 0.1;
  tilt.add(ring);
  shadowed(root);
  return { root, update: (ctx) => { ball.rotation.y = ctx.frame * 0.06; } };
};
