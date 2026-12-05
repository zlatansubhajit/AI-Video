// Farm ground: sun-baked cracked earth that turns into tilled soil around holes (or everywhere), painted
// through a small mask canvas; plus lawn patches and instanced grass tufts.
import * as THREE from "three";
import { Mats, Piece, WorldCtx, instances, rng } from "./materials";
import { Hole, holeProgress, scatter, Zone } from "./holes";

const SIZE = 120;
const MASK_M = 64; // the mask covers x,z in [-32, 32]
const MASK_PX = 512;

export type Lawn = { x: number; z: number; rx: number; rz: number };

const lawnTexture = () => {
  const c = document.createElement("canvas");
  c.width = c.height = 256;
  const g = c.getContext("2d")!;
  const r = g.createRadialGradient(128, 128, 70, 128, 128, 126);
  r.addColorStop(0, "#fff");
  r.addColorStop(1, "#000");
  g.fillStyle = r;
  g.fillRect(0, 0, 256, 256);
  return new THREE.CanvasTexture(c);
};

/** dense tufts around the spot the camera looks at, on world-fixed 2 m cells (positions hashed per cell, so they never
 *  slide as the camera moves): close shots get a real grass carpet without paying for it across the whole field.
 *  Refilled only when the looked-at cell or the set of open holes changes. */
const nearGrass = (mats: Mats, grassAt: (x: number, z: number) => boolean, holes: () => Hole[]) => {
  const CELL = 2, R = 5, PER = 40;
  const geo = new THREE.PlaneGeometry(0.3, 0.22);
  geo.translate(0, 0.1, 0);
  const mesh = new THREE.InstancedMesh(geo, mats.cutout("tex_grass_tuft", "#5f9c36"), (2 * R + 1) ** 2 * PER * 2);
  mesh.count = 0;
  mesh.frustumCulled = false;
  mesh.receiveShadow = true;
  const fwd = new THREE.Vector3(), mx = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), p = new THREE.Vector3(), s = new THREE.Vector3();
  let key = "";
  const update = (ctx: WorldCtx) => {
    const cam = ctx.camera.position;
    ctx.camera.getWorldDirection(fwd);
    const t = fwd.y < -0.01 ? Math.min(6, cam.y / -fwd.y) : 6; // where the view ray meets the ground, at most 6 m out
    const cx = Math.round((cam.x + fwd.x * t) / CELL), cz = Math.round((cam.z + fwd.z * t) / CELL);
    const open = holes().filter((h) => holeProgress(h, ctx.frame) > 0);
    const k = `${cx},${cz},${open.map((h) => h.id).join()}`;
    if (k === key) return;
    key = k;
    let n = 0;
    for (let i = -R; i <= R; i++) for (let j = -R; j <= R; j++) {
      const r = rng(((cx + i) * 73856093) ^ ((cz + j) * 19349663));
      for (let m = 0; m < PER; m++) {
        const x = (cx + i - 0.5 + r()) * CELL, z = (cz + j - 0.5 + r()) * CELL, a = r() * Math.PI, sc = 0.55 + r() * 0.6;
        if (!grassAt(x, z) || open.some((h) => Math.hypot(x - h.x, z - h.z) < h.r * 1.6 + 0.2)) continue;
        for (const d of [0, Math.PI / 2]) mesh.setMatrixAt(n++, mx.compose(p.set(x, 0, z), q.setFromEuler(e.set(0, a + d, 0)), s.setScalar(sc)));
      }
    }
    mesh.count = n;
    mesh.instanceMatrix.needsUpdate = true;
  };
  return { mesh, update };
};

export const buildGround = (mats: Mats, opts: { base?: "tex_cracked_earth" | "tex_grass" | "tex_cobblestone"; lawns?: Lawn[]; holes?: () => Hole[]; tufts?: number; keepOut?: Zone[] } = {}): Piece => {
  const root = new THREE.Group();
  const base = opts.base ?? "tex_cracked_earth";

  const mask = document.createElement("canvas");
  mask.width = mask.height = MASK_PX;
  const mg = mask.getContext("2d")!;
  mg.fillStyle = "#000";
  mg.fillRect(0, 0, MASK_PX, MASK_PX);
  const maskTex = new THREE.CanvasTexture(mask);

  const soil = mats.map("tex_tilled_soil");
  const material = new THREE.MeshStandardMaterial({ map: mats.map(base), color: mats.map(base) ? "#ffffff" : "#c8a468", roughness: 0.95, metalness: 0 });
  const uTilled = { value: 0 };
  material.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, { uMask: { value: maskTex }, uSoil: { value: soil }, uTilled, uMaskM: { value: MASK_M } });
    s.vertexShader = s.vertexShader
      .replace("#include <common>", "#include <common>\nvarying vec2 vGround;")
      .replace("#include <worldpos_vertex>", "#include <worldpos_vertex>\nvGround = (modelMatrix * vec4(transformed, 1.0)).xz;");
    s.fragmentShader = s.fragmentShader
      .replace("#include <common>", "#include <common>\nvarying vec2 vGround; uniform sampler2D uMask; uniform sampler2D uSoil; uniform float uTilled; uniform float uMaskM;")
      .replace(
        "#include <map_fragment>",
        `#include <map_fragment>
        {
          vec2 muv = vec2(vGround.x / uMaskM + 0.5, 0.5 - vGround.y / uMaskM);
          float inside = step(abs(muv.x - 0.5), 0.5) * step(abs(muv.y - 0.5), 0.5);
          float k = max(texture2D(uMask, muv).r * inside, uTilled * (1.0 - smoothstep(18.0, 24.0, max(abs(vGround.x), abs(vGround.y - 4.0)))));
          ${soil ? "diffuseColor.rgb = mix(diffuseColor.rgb, texture2D(uSoil, vGround / 3.0).rgb, k);" : "diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.16, 0.06, 0.02), k);"}
        }`,
      );
  };
  material.customProgramCacheKey = () => "v3ground" + (soil ? 1 : 0);

  const geo = new THREE.PlaneGeometry(SIZE, SIZE);
  const uv = geo.attributes.uv as THREE.BufferAttribute;
  for (let i = 0; i < uv.count; i++) uv.setXY(i, (uv.getX(i) * SIZE) / 4, (uv.getY(i) * SIZE) / 4);
  const plane = new THREE.Mesh(geo, material);
  plane.rotation.x = -Math.PI / 2;
  plane.receiveShadow = true;
  root.add(plane);

  // lawns: grass discs with a soft rim, a few millimetres above the earth
  const soft = lawnTexture();
  const grass = mats.map("tex_grass");
  for (const [i, l] of (opts.lawns ?? []).entries()) {
    const g = new THREE.PlaneGeometry(l.rx * 2, l.rz * 2);
    const u = g.attributes.uv as THREE.BufferAttribute;
    const m = new THREE.MeshStandardMaterial({ map: grass, color: grass ? "#ffffff" : "#6aa83c", roughness: 0.95, transparent: true, depthWrite: false, alphaMap: soft.clone() });
    m.alphaMap!.channel = 1;
    const a = new Float32Array(u.count * 2);
    for (let k = 0; k < u.count; k++) {
      a[k * 2] = u.getX(k);
      a[k * 2 + 1] = u.getY(k);
      u.setXY(k, (u.getX(k) * l.rx * 2) / 3, (u.getY(k) * l.rz * 2) / 3);
    }
    g.setAttribute("uv1", new THREE.BufferAttribute(a, 2));
    const mesh = new THREE.Mesh(g, m);
    mesh.rotation.x = -Math.PI / 2;
    mesh.position.set(l.x, 0.004 + i * 0.0006, l.z);
    mesh.receiveShadow = true;
    mesh.renderOrder = -2;
    root.add(mesh);
  }

  // tufts
  const tuftGeo = new THREE.PlaneGeometry(0.34, 0.24);
  tuftGeo.translate(0, 0.11, 0);
  const rand = rng(41);
  const keep = opts.keepOut ?? [];
  const dead = scatter({ x: [-26, 26], z: [-16, 30] }, opts.tufts ?? 400, 0.7, keep, 11);
  const cross = (pts: [number, number][], scale: number) =>
    pts.flatMap(([x, z]) => {
      const a = rand() * Math.PI, s = scale * (0.7 + rand() * 0.7);
      return [0, Math.PI / 2].map((d) => ({ p: [x, 0, z] as [number, number, number], r: [0, a + d, 0] as [number, number, number], s: [s, s, s] as [number, number, number] }));
    });
  if (dead.length && (opts.tufts ?? 400) > 0) {
    const m = mats.cutout("tex_dead_grass_tuft", "#e2d6b4");
    root.add(instances(tuftGeo, m, cross(dead, 1), false));
  }
  const green: [number, number][] = [];
  for (const l of opts.lawns ?? []) {
    for (let k = 0; k < Math.min(60, l.rx * l.rz * 4); k++) {
      const a = rand() * Math.PI * 2, d = Math.sqrt(rand());
      green.push([l.x + Math.cos(a) * l.rx * d * 0.85, l.z + Math.sin(a) * l.rz * d * 0.85]);
    }
  }
  if (green.length) root.add(instances(tuftGeo, mats.cutout("tex_grass_tuft", "#5f9c36"), cross(green, 0.9), false));
  const lawns = opts.lawns ?? [];
  const near = nearGrass(mats, base === "tex_grass" ? () => true : (x, z) => lawns.some((l) => ((x - l.x) / l.rx) ** 2 + ((z - l.z) / l.rz) ** 2 < 0.8), () => opts.holes?.() ?? []);
  root.add(near.mesh);

  let drawn = "";
  const update = (ctx: WorldCtx) => {
    near.update(ctx);
    uTilled.value = ctx.state.fieldTilled ?? 0;
    const holes = ctx.state.holesHidden ? [] : (opts.holes?.() ?? []).filter((h) => (h.hideFrom ?? Infinity) > ctx.frame);
    const live = holes.map((h) => [h, holeProgress(h, ctx.frame)] as const).filter(([, p]) => p > 0);
    const key = live.map(([h, p]) => h.id + ":" + p.toFixed(2)).join();
    if (key === drawn) return;
    drawn = key;
    mg.globalCompositeOperation = "source-over";
    mg.fillStyle = "#000";
    mg.fillRect(0, 0, MASK_PX, MASK_PX);
    mg.globalCompositeOperation = "lighter";
    const k = MASK_PX / MASK_M;
    for (const [h, p] of live) {
      const r = (h.r * 1.6 * (0.4 + 0.6 * p) + 0.2) * k;
      const x = (h.x + MASK_M / 2) * k, y = (h.z + MASK_M / 2) * k;
      const g = mg.createRadialGradient(x, y, Math.max(0, r - 0.4 * k), x, y, r + 0.2 * k);
      g.addColorStop(0, "#fff");
      g.addColorStop(1, "#000");
      mg.fillStyle = g;
      mg.beginPath();
      mg.arc(x, y, r + 0.2 * k, 0, Math.PI * 2);
      mg.fill();
    }
    maskTex.needsUpdate = true;
  };

  return { root, update };
};
