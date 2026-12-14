// Event particles (nails, clods, rock chunks, splinters, dust, sparkles) and the night lantern.
// Everything is computed from (event frame, global frame, seed): no simulation state.
import * as THREE from "three";
import { Piece, WorldCtx, canvasTexture, rng } from "./materials";
import { starTexture } from "./inserts";

export type VfxKind = "nails" | "clods" | "rocks" | "splinters" | "dust" | "sparkle" | "steam" | "spark" | "flash" | "notes"
  /** world scale (MOTION.md): a billowing dust wall along a moving crowd's front line, embers rising, a ground crack */
  | "dust_plume" | "embers" | "cracks"
  /** 2-4 forked jagged bolts radiating from `at` to a radius of `scale` metres for 4 frames (shape changes every 2 f) */
  | "lightning";
export type VfxEvent = {
  kind: VfxKind;
  /** tint of dust, steam, sparkle and spark */
  color?: string;
  /** global frame of the impact */
  frame: number;
  at: [number, number, number];
  /** horizontal push, metres per second */
  dir?: [number, number];
  scale?: number;
  /** dust_plume: front-line width, metres */
  span?: number;
  /** dust_plume, embers: frames of emission */
  until?: number;
};

/** a soft light shaft for an open cone or cylinder (WORLD.md: no hard cones): additive, bright where the surface
 *  faces the lens and fading to nothing at the silhouette (Fresnel), fading along its length from the source
 *  (uv.y = 1 at the top of a CylinderGeometry) */
export const beamMaterial = (color: string, strength = 0.35, flatSides = 0) =>
  new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    side: THREE.DoubleSide,
    uniforms: { uColor: { value: new THREE.Color(color) }, uK: { value: strength }, uSides: { value: flatSides } },
    vertexShader: `varying vec3 vN; varying vec3 vV; varying vec2 vUv2; varying float vY;
      void main() { vec4 mv = modelViewMatrix * vec4(position, 1.0); vN = normalize(normalMatrix * normal); vV = normalize(-mv.xyz); vUv2 = uv; vY = uv.y; gl_Position = projectionMatrix * mv; }`,
    // a round cone fades toward its silhouette; a window beam's flat sides (uSides > 0) fade toward their corners
    fragmentShader: `uniform vec3 uColor; uniform float uK; uniform float uSides; varying vec3 vN; varying vec3 vV; varying vec2 vUv2; varying float vY;
      void main() { float face = uSides > 0.0 ? 0.5 * sin(fract(vUv2.x * uSides) * 3.14159) : pow(abs(dot(normalize(vN), normalize(vV))), 2.5); float along = mix(0.25, 1.0, smoothstep(0.0, 1.0, vY));
        gl_FragColor = vec4(uColor * uK * face * along, 1.0); }`,
  });

/** a visible light shaft (WORLD.md "Light shafts"): an open frustum from the light at `from` (radius r0) to where it
 *  lands at `to` (r1), additive, brightest at the source. 32 sides for a lamp cone, 4 for a window beam. */
export const lightShaft = (from: THREE.Vector3, to: THREE.Vector3, r0: number, r1: number, color: string, k: number, sides = 32) => {
  const m = new THREE.Mesh(new THREE.CylinderGeometry(r0, r1, from.distanceTo(to), sides, 1, true), beamMaterial(color, k, sides <= 4 ? sides : 0));
  m.position.copy(from).add(to).multiplyScalar(0.5);
  m.quaternion.setFromUnitVectors(new THREE.Vector3(0, -1, 0), to.clone().sub(from).normalize());
  return m;
};

type Solid = { geo: THREE.BufferGeometry; color: string; metal: number; count: number; life: number; speed: number; up: number; size: [number, number] };

const solids = (): Record<"nails" | "clods" | "rocks" | "splinters", Solid> => ({
  nails: { geo: new THREE.CylinderGeometry(0.006, 0.006, 0.07, 5), color: "#8c929c", metal: 0.6, count: 7, life: 16, speed: 1.1, up: 1.7, size: [0.8, 1.2] },
  clods: { geo: new THREE.DodecahedronGeometry(0.035), color: "#6b4022", metal: 0, count: 14, life: 19, speed: 0.9, up: 2.3, size: [0.6, 1.8] },
  rocks: { geo: new THREE.DodecahedronGeometry(0.045), color: "#8d8a86", metal: 0, count: 9, life: 20, speed: 1.4, up: 2.0, size: [0.6, 1.5] },
  splinters: { geo: new THREE.BoxGeometry(0.014, 0.12, 0.02), color: "#c28a52", metal: 0, count: 12, life: 22, speed: 1.5, up: 2.2, size: [0.6, 1.4] },
});

const puffTexture = () =>
  canvasTexture(128, 128, (g) => {
    const r = g.createRadialGradient(64, 64, 8, 64, 64, 62);
    r.addColorStop(0, "rgba(255,255,255,0.95)");
    r.addColorStop(0.7, "rgba(255,255,255,0.6)");
    r.addColorStop(1, "rgba(255,255,255,0)");
    g.fillStyle = r;
    g.fillRect(0, 0, 128, 128);
  });

/** music glyphs for "notes": an eighth note, two beamed notes and a sound-wave arc, dark ink with a cream rim */
const noteTextures = () => {
  const ink = "#2e1a10", rim = "#fff3d6";
  const paint = (draw: (g: CanvasRenderingContext2D) => void) =>
    canvasTexture(128, 128, (g) => {
      g.lineCap = "round";
      g.lineJoin = "round";
      // the same strokes twice: wide in cream (the rim), then narrow in ink
      for (const [color, width] of [[rim, 19], [ink, 9]] as const) {
        g.strokeStyle = g.fillStyle = color;
        g.save();
        g.lineWidth = width;
        draw(g);
        g.restore();
      }
    });
  const head = (g: CanvasRenderingContext2D, x: number, y: number) => {
    g.save();
    g.translate(x, y);
    g.rotate(-0.4);
    g.beginPath();
    g.ellipse(0, 0, 17, 12, 0, 0, Math.PI * 2);
    g.fill();
    g.stroke();
    g.restore();
  };
  const eighth = paint((g) => {
    head(g, 46, 96);
    g.beginPath(); g.moveTo(61, 92); g.lineTo(61, 22); g.stroke();
    g.beginPath(); g.moveTo(61, 22); g.quadraticCurveTo(92, 36, 86, 66); g.stroke();
  });
  const beamed = paint((g) => {
    head(g, 30, 98);
    head(g, 88, 88);
    g.beginPath(); g.moveTo(45, 94); g.lineTo(45, 30); g.stroke();
    g.beginPath(); g.moveTo(103, 84); g.lineTo(103, 20); g.stroke();
    g.save(); g.lineWidth += 8; g.beginPath(); g.moveTo(45, 30); g.lineTo(103, 20); g.stroke(); g.restore();
  });
  const wave = paint((g) => {
    g.beginPath(); g.arc(30, 64, 46, -0.75, 0.75); g.stroke();
    g.beginPath(); g.arc(30, 64, 26, -0.7, 0.7); g.stroke();
  });
  return [eighth, beamed, wave];
};

const POOL = 240;

export const buildVfx = (events: () => VfxEvent[]): Piece => {
  const root = new THREE.Group();
  const kinds = solids();
  const meshes = Object.fromEntries(
    Object.entries(kinds).map(([k, s]) => {
      // white material, colour per instance: an event colour (VfxDef.color) overrides the kind's own
      const m = new THREE.InstancedMesh(s.geo, new THREE.MeshStandardMaterial({ color: "#ffffff", metalness: s.metal, roughness: 0.75 }), POOL);
      m.castShadow = true;
      m.frustumCulled = false;
      m.count = 0;
      root.add(m);
      return [k, m];
    }),
  ) as unknown as Record<keyof ReturnType<typeof solids>, THREE.InstancedMesh>;

  // a flash lights the world around it (cloth, ground, rocks) in its colour; two lights always exist (intensity
  // 0 when idle) so the shaders never recompile mid-shot. Cards are not lit by them (they read the scene tint).
  const glows = [0, 1].map(() => {
    const l = new THREE.PointLight("#ffffff", 0, 1, 2);
    root.add(l);
    return l;
  });
  const puff = puffTexture(), star = starTexture(), notes = noteTextures();
  const sprites: THREE.Sprite[] = [];
  const sprite = (i: number) => {
    while (sprites.length <= i) {
      const s = new THREE.Sprite(new THREE.SpriteMaterial({ transparent: true, depthWrite: false }));
      root.add(s);
      sprites.push(s);
    }
    sprites[i].material.rotation = 0; // only notes spin; a reused sprite starts upright
    return sprites[i];
  };

  // ground cracks: one flat decal per event, drawn once (seeded), growing out from the centre
  const crackTex = canvasTexture(256, 256, (g) => {
    const r = rng(77);
    g.strokeStyle = "rgba(20,12,8,0.9)";
    g.lineCap = "round";
    for (let b = 0; b < 7; b++) {
      let x = 128, y = 128, a = (b / 7) * 6.28 + r() * 0.5;
      g.lineWidth = 5;
      g.beginPath();
      g.moveTo(x, y);
      for (let s = 0; s < 9; s++) {
        a += (r() - 0.5) * 0.9;
        x += Math.cos(a) * 13;
        y += Math.sin(a) * 13;
        g.lineWidth = Math.max(1, 5 - s * 0.5);
        g.lineTo(x, y);
      }
      g.stroke();
    }
  });
  const cracks: THREE.Mesh[] = [];
  const crack = (i: number) => {
    while (cracks.length <= i) {
      const c = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: crackTex, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 }));
      c.rotation.x = -Math.PI / 2;
      root.add(c);
      cracks.push(c);
    }
    return cracks[i];
  };

  // lightning: two additive ribbon meshes (a wide soft glow, a narrow hot core) rebuilt every frame from seeded polylines
  const QUADS = 1400;
  const ribbon = (core: boolean) => {
    const g = new THREE.BufferGeometry();
    const uv = new Float32Array(QUADS * 8), index = new Uint16Array(QUADS * 6);
    for (let i = 0; i < QUADS; i++) {
      uv.set([0, 0, 1, 0, 0, 1, 1, 1], i * 8);
      index.set([i * 4, i * 4 + 1, i * 4 + 2, i * 4 + 1, i * 4 + 3, i * 4 + 2], i * 6);
    }
    const pos = new THREE.BufferAttribute(new Float32Array(QUADS * 12), 3);
    pos.setUsage(THREE.DynamicDrawUsage);
    g.setAttribute("position", pos);
    g.setAttribute("uv", new THREE.BufferAttribute(uv, 2));
    g.setIndex(new THREE.BufferAttribute(index, 1));
    const mat = new THREE.MeshBasicMaterial({ map: boltTex, color: "#ffffff", transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, fog: false });
    const mesh = new THREE.Mesh(g, mat);
    mesh.frustumCulled = false;
    mesh.renderOrder = core ? 21 : 20;
    root.add(mesh);
    return { mesh, mat, pos, n: 0 };
  };
  const boltTex = canvasTexture(64, 8, (g) => {
    const r = g.createLinearGradient(0, 0, 64, 0);
    r.addColorStop(0, "rgba(255,255,255,0)");
    r.addColorStop(0.5, "rgba(255,255,255,1)");
    r.addColorStop(1, "rgba(255,255,255,0)");
    g.fillStyle = r;
    g.fillRect(0, 0, 64, 8);
  });
  const glowBolt = ribbon(false), coreBolt = ribbon(true);
  const camRight = new THREE.Vector3(), camUp = new THREE.Vector3();
  /** 2-4 forked jagged bolts radiating from the event's point, in the plane facing the lens */
  const lightning = (ctx: WorldCtx, ev: VfxEvent, n: number, t: number) => {
    const cam = ctx.camera as THREE.PerspectiveCamera;
    const origin = new THREE.Vector3(...ev.at);
    camRight.set(1, 0, 0).applyQuaternion(cam.quaternion);
    camUp.set(0, 1, 0).applyQuaternion(cam.quaternion);
    // metres per pixel of a 1920 px frame at the bolt's distance: the bolt stays thick enough to read from far away
    const mpp = (2 * cam.position.distanceTo(origin) * Math.tan((cam.fov * Math.PI) / 360)) / 1920;
    const r = rng(700 + n * 37 + ev.frame + Math.floor(t / 2) * 101);
    const reach = ev.scale ?? 1;
    const quad = (b: typeof glowBolt, x0: number, y0: number, x1: number, y1: number, w0: number, w1: number) => {
      if (b.n >= QUADS) return;
      const dx = x1 - x0, dy = y1 - y0, l = Math.hypot(dx, dy) || 1e-6, ux = dx / l, uy = dy / l;
      // overlap the neighbours by half a width so the joints stay closed
      const ax = x0 - ux * w0 * 0.5, ay = y0 - uy * w0 * 0.5, bx = x1 + ux * w1 * 0.5, by = y1 + uy * w1 * 0.5;
      const put = (k: number, x: number, y: number) => {
        const p = origin.clone().addScaledVector(camRight, x).addScaledVector(camUp, y);
        b.pos.setXYZ(b.n * 4 + k, p.x, p.y, p.z);
      };
      put(0, ax - uy * w0 * 0.5, ay + ux * w0 * 0.5); put(1, ax + uy * w0 * 0.5, ay - ux * w0 * 0.5);
      put(2, bx - uy * w1 * 0.5, by + ux * w1 * 0.5); put(3, bx + uy * w1 * 0.5, by - ux * w1 * 0.5);
      b.n++;
    };
    const bolt = (x: number, y: number, ang: number, len: number, w: number, segs: number, forks: boolean) => {
      const step = len / segs, base = ang;
      let px = x, py = y;
      for (let j = 0; j < segs; j++) {
        ang = base + (r() - 0.5) * 1.1;
        const nx = px + Math.cos(ang) * step, ny = py + Math.sin(ang) * step;
        const k0 = 1 - 0.6 * (j / segs), k1 = 1 - 0.6 * ((j + 1) / segs);
        quad(glowBolt, px, py, nx, ny, w * 3.4 * k0, w * 3.4 * k1);
        quad(coreBolt, px, py, nx, ny, w * k0, w * k1);
        if (forks && j >= 2 && j <= 5 && r() < 0.42) bolt(nx, ny, base + (r() < 0.5 ? -1 : 1) * (0.5 + r() * 0.5), len * 0.45, w * 0.65, 5, false);
        px = nx;
        py = ny;
      }
    };
    const count = 2 + Math.floor(r() * 3), w = 10 * mpp;
    for (let i = 0; i < count; i++) bolt(0, 0, ((i + r() * 0.5) / count) * Math.PI * 2 + r() * 0.4, reach * (0.8 + 0.2 * r()), w, 9, true);
    glowBolt.mat.color.set(ev.color ?? "#4dff7a").multiplyScalar(2.4);
    coreBolt.mat.color.set(ev.color ?? "#4dff7a").lerp(new THREE.Color("#ffffff"), 0.75).multiplyScalar(2.2);
  };

  const tint = new THREE.Color();
  const m = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), p = new THREE.Vector3(), s = new THREE.Vector3();
  const update = (ctx: WorldCtx) => {
    for (const mesh of Object.values(meshes)) mesh.count = 0;
    for (const l of glows) l.intensity = 0;
    glowBolt.n = coreBolt.n = 0;
    let used = 0, lit = 0, cracked = 0;
    events().forEach((ev, n) => {
      const t = ctx.frame - ev.frame;
      if (t < 0) return;
      if (ev.kind === "lightning") {
        if (t < 4) lightning(ctx, ev, n, t);
        return;
      }
      const r = rng(500 + n * 31 + ev.frame);
      const scale = ev.scale ?? 1;
      const [x0, y0, z0] = ev.at;
      if (ev.kind === "cracks") {
        const c = crack(cracked++);
        c.visible = true;
        c.position.set(x0, y0 + 0.02, z0);
        c.scale.setScalar(2.4 * scale * (0.25 + 0.75 * Math.min(1, t / 8)));
        return;
      }
      if (ev.kind === "dust_plume" || ev.kind === "embers") {
        // continuous emission every 3 frames until `until`; each puff lives `life` frames. Deterministic: a puff
        // is a function of its emission index only
        const plume = ev.kind === "dust_plume";
        const life = plume ? 54 : 40, until = ev.until ?? 90, span = ev.span ?? 10;
        const [vx, vz] = ev.dir ?? [0, 0];
        const per = plume ? Math.max(3, Math.min(14, Math.round(span / 3))) : 4;
        for (let e = Math.max(0, Math.floor((t - life) / 3)); e * 3 <= Math.min(t, until); e++) {
          const er = rng(900 + n * 17 + e * 7);
          for (let i = 0; i < per && used < 900; i++) {
            const u = (t - e * 3) / life;
            if (u < 0 || u >= 1) continue;
            const sp = sprite(used++);
            const mat = sp.material;
            sp.visible = true;
            const sec = (e * 3) / 30, off = (er() - 0.5) * span, d = er();
            if (plume) {
              // born on the moving front line, billowing up and back, growing to several metres
              sp.position.set(x0 + vx * sec + off + 0.6 * scale * u * (d - 0.5), y0 + (0.3 + 2.6 * u * (0.5 + d)) * scale, z0 + vz * sec - 1.5 * scale * u * Math.sign(vz || 1));
              sp.scale.setScalar((0.9 + 3.2 * Math.sqrt(u)) * scale * (0.7 + 0.6 * d));
              mat.map = puff;
              mat.blending = THREE.NormalBlending;
              mat.color.set(ev.color ?? "#d9bd8e");
              mat.opacity = 0.7 * Math.min(1, u * 6) * (1 - u);
            } else {
              const a = er() * 6.28;
              sp.position.set(x0 + off * 0.2 + 0.3 * scale * Math.sin(u * 9 + a), y0 + 2.2 * scale * u * (0.6 + d), z0 + 0.3 * scale * Math.cos(u * 7 + a));
              sp.scale.setScalar(0.07 * scale * (1 - u) + 0.005);
              mat.map = star;
              mat.blending = THREE.AdditiveBlending;
              mat.color.set(ev.color ?? "#ff8a2a").multiplyScalar(2.4);
              mat.opacity = Math.min(1, (1 - u) * 3);
            }
            mat.rotation = 0;
            mat.needsUpdate = true;
          }
        }
        return;
      }
      if (ev.kind === "flash") {
        const u = t / 10;
        if (u >= 1) return;
        const sp = sprite(used++);
        const mat = sp.material;
        sp.visible = true;
        sp.position.set(x0, y0, z0);
        sp.scale.setScalar(2.6 * scale * (0.55 + 0.45 * Math.sqrt(u)));
        mat.map = puff;
        mat.blending = THREE.AdditiveBlending;
        mat.color.set(ev.color ?? "#ffffff").multiplyScalar(3);
        mat.opacity = 1 - u * u;
        mat.needsUpdate = true;
        if (lit < glows.length) {
          const l = glows[lit++], k = 1 - u;
          l.position.set(x0, y0 + 0.05, z0);
          l.color.set(ev.color ?? "#ffffff");
          l.distance = 1.6 * scale + 0.6;
          l.intensity = 3 * k * k;
        }
        return;
      }
      if (ev.kind === "notes") {
        // three glyphs float from the source (`at` + dir as an [x, z] offset in metres, raised a little) into
        // `at` (an ear) on a wavy path, shrinking and fading as they go in
        const life = 30;
        const [dx, dz] = ev.dir ?? [0.6, 0];
        for (let i = 0; i < 3; i++) {
          const delay = i * 7 + r() * 3, kind = Math.floor(r() * 3), wob = (r() - 0.5) * 0.25;
          const u = (t - delay) / life;
          if (u < 0 || u >= 1) continue;
          const k = 1 - (1 - u) * (1 - u);
          const sp = sprite(used++);
          const mat = sp.material;
          sp.visible = true;
          sp.position.set(x0 + dx * (1 - k), y0 + (0.35 * scale + wob) * (1 - k) + 0.06 * scale * Math.sin(u * Math.PI * 3 + i), z0 + dz * (1 - k));
          sp.scale.setScalar(0.24 * scale * (1 - 0.55 * u));
          mat.map = notes[kind];
          mat.blending = THREE.NormalBlending;
          mat.color.set("#ffffff");
          mat.rotation = 0.25 * Math.sin(u * 6 + i);
          mat.opacity = Math.min(1, u * 6) * Math.min(1, (1 - u) * 4);
          mat.needsUpdate = true;
        }
        return;
      }
      if (ev.kind === "steam") {
        const life = 34;
        for (let i = 0; i < 6; i++) {
          const a = r() * 6.28, d = r(), delay = r() * 6;
          const u = (t - delay) / life;
          if (u < 0 || u >= 1) continue;
          const sp = sprite(used++);
          const mat = sp.material;
          sp.visible = true;
          sp.position.set(x0 + Math.cos(a) * 0.12 * scale * d + 0.05 * Math.sin(t / 6 + a), y0 + 0.9 * u * scale * (0.6 + d * 0.6), z0 + Math.sin(a) * 0.06 * scale);
          sp.scale.setScalar((0.12 + 0.4 * u) * scale * (0.7 + d * 0.6));
          mat.map = puff;
          mat.blending = THREE.NormalBlending;
          mat.color.set(ev.color ?? "#f6f4f0");
          mat.opacity = 0.7 * Math.min(1, u * 5) * (1 - u);
          mat.needsUpdate = true;
        }
        return;
      }
      if (ev.kind === "dust" || ev.kind === "sparkle" || ev.kind === "spark") {
        const dust = ev.kind === "dust";
        const spark = ev.kind === "spark";
        const life = dust ? 20 : 18;
        const count = dust ? 7 : spark ? 5 : 6;
        for (let i = 0; i < count; i++) {
          const a = r() * 6.28, d = r(), delay = dust ? 0 : spark ? r() * 2 : r() * 8;
          const u = (t - delay) / (dust ? life : spark ? 6 : 10);
          if (u < 0 || u >= 1) continue;
          const sp = sprite(used++);
          const mat = sp.material;
          sp.visible = true;
          if (spark) {
            sp.position.set(x0 + Math.cos(a) * 0.08 * scale * u * 2, y0 + Math.sin(a) * 0.08 * scale * u * 2, z0 + 0.02);
            sp.scale.setScalar(0.12 * scale * (1 - u) + 0.001);
            mat.map = star;
            mat.blending = THREE.AdditiveBlending;
            mat.color.set(ev.color ?? "#7fc4ff").multiplyScalar(2.6);
            mat.opacity = 1;
          } else if (dust) {
            const spread = (0.1 + 0.42 * (1 - (1 - u) * (1 - u))) * scale;
            sp.position.set(x0 + Math.cos(a) * spread * (0.4 + d), y0 + 0.05 + 0.22 * u * d * scale, z0 + Math.sin(a) * spread * 0.5);
            sp.scale.setScalar((0.16 + 0.28 * u) * scale * (0.7 + d * 0.6));
            mat.map = puff;
            mat.blending = THREE.NormalBlending;
            mat.color.set(ev.color ?? "#d9bd8e");
            mat.opacity = 0.75 * (1 - u);
          } else {
            sp.position.set(x0 + (r() - 0.5) * 0.7 * scale, y0 + (r() - 0.3) * 0.5 * scale, z0 + (r() - 0.5) * 0.4 * scale);
            sp.scale.setScalar(0.2 * scale * Math.sin(Math.PI * u) + 0.001);
            mat.map = star;
            mat.blending = THREE.AdditiveBlending;
            if (ev.color) mat.color.set(ev.color).multiplyScalar(2);
            else mat.color.setRGB(2.0, 1.9, 1.3);
            mat.opacity = 1;
          }
          mat.needsUpdate = true;
        }
        return;
      }
      const kind = kinds[ev.kind as keyof typeof kinds];
      if (t >= kind.life) return;
      const mesh = meshes[ev.kind as keyof typeof kinds];
      const sec = t / 30;
      tint.set(ev.color ?? kind.color);
      for (let i = 0; i < kind.count && mesh.count < POOL; i++) {
        const a = r() * 6.28, v = (0.35 + 0.65 * r()) * kind.speed, up = (0.5 + 0.5 * r()) * kind.up;
        const size = (kind.size[0] + r() * (kind.size[1] - kind.size[0])) * scale * Math.min(1, (kind.life - t) / 4);
        const dir = ev.dir ?? [0, 0];
        const y = y0 + up * sec - 4.9 * sec * sec;
        p.set(x0 + (Math.cos(a) * v + dir[0]) * sec, Math.max(0.01, y), z0 + (Math.sin(a) * v * 0.6 + dir[1]) * sec);
        e.set(sec * (4 + r() * 12), a, sec * (3 + r() * 9));
        mesh.setColorAt(mesh.count, tint);
        mesh.setMatrixAt(mesh.count++, m.compose(p, q.setFromEuler(e), s.setScalar(size)));
      }
    });
    for (const mesh of Object.values(meshes)) {
      mesh.instanceMatrix.needsUpdate = true;
      if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
    }
    for (const b of [glowBolt, coreBolt]) {
      b.mesh.visible = b.n > 0;
      b.mesh.geometry.setDrawRange(0, b.n * 6);
      b.pos.needsUpdate = true;
    }
    for (let i = used; i < sprites.length; i++) sprites[i].visible = false;
    for (let i = cracked; i < cracks.length; i++) cracks[i].visible = false;
  };
  return { root, update };
};

/** warm light and halo of a carried lantern; the shot places it every frame */
export const createLantern = () => {
  const root = new THREE.Group();
  const light = new THREE.PointLight("#ffb14a", 6, 6, 2);
  const halo = new THREE.Sprite(
    new THREE.SpriteMaterial({
      map: canvasTexture(256, 256, (g) => {
        const r = g.createRadialGradient(128, 128, 0, 128, 128, 128);
        r.addColorStop(0, "rgba(255,226,150,1)");
        r.addColorStop(0.18, "rgba(255,176,72,0.55)");
        r.addColorStop(1, "rgba(255,140,40,0)");
        g.fillStyle = r;
        g.fillRect(0, 0, 256, 256);
      }),
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      fog: false,
    }),
  );
  halo.scale.setScalar(1.1);
  root.add(light, halo);
  root.visible = false;
  const set = (position: THREE.Vector3 | null, frame: number) => {
    root.visible = !!position;
    if (!position) return;
    root.position.copy(position);
    const f = frame / 30;
    const flicker = 1 + 0.08 * ((Math.sin(f * 11.3) + Math.sin(f * 17.9 + 1.7) + Math.sin(f * 29.3 + 0.6)) / 3);
    light.intensity = 6 * flicker;
    halo.material.opacity = 0.85 * flicker;
    halo.scale.setScalar(1.1 * flicker);
  };
  return { root, set };
};
