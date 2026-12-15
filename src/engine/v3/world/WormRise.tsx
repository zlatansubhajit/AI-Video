// The worm bursting out of the sand: worm_rise cut-out as a camera-facing billboard whose bottom hides under the sand.
// rises (back ease), budget wobble, red cap + gold chain drop on (dropAt) and swap to the capped art (capAt), sand dust burst
// and side cascades. Pure function of the global frame. Local frame: origin on the sand at the worm's base.
import * as THREE from "three";
import { Mats, Piece, rng } from "./materials";
import { puffTexture } from "./Hab";
import { placeholder } from "./WormSpin";

export const RISE_TEX = "worm_rise", CAPCHAIN_TEX = "worm_rise_capchain", CAP_TEX = "prop_cap_red", CHAIN_TEX = "prop_chain_gold";
export type RiseOpts = { height: number; riseAt?: number; riseFrames: number; shake: number; capAt?: number; dropAt?: number; dropFrames: number; dropFrom: number; /** slap: tilts away in 4 f, overshoots, then a 30 f dizzy wobble; dir +1 = tips toward screen right */ slapAt?: number; slapDir?: number };

const SINK = 0.4; // metres of the cut-out kept below the sand
const RW = 809, RH = 1200, CW = 767; // texture px
const clamp01 = (x: number) => Math.min(1, Math.max(0, x));
const back = (t: number) => { const x = clamp01(t) - 1, c = 1.3; return 1 + (c + 1) * x * x * x + c * x * x; }; // ~6 % overshoot

export const buildWormRise = (mats: Mats, opts: () => RiseOpts): Piece => {
  const root = new THREE.Group();
  const rise = mats.bank.get(RISE_TEX) ?? null, capped = mats.bank.get(CAPCHAIN_TEX) ?? rise, cap = mats.bank.get(CAP_TEX) ?? null, chain = mats.bank.get(CHAIN_TEX) ?? null;
  const bb = new THREE.Group(); // faces the camera
  const pivot = new THREE.Group(); // rises and wobbles about the base
  bb.add(pivot);
  root.add(bb);
  const mk = (map: THREE.Texture) => new THREE.MeshBasicMaterial({ map, color: "#f7dcc0", transparent: true, alphaTest: 0.04, side: THREE.DoubleSide });
  const geo = new THREE.PlaneGeometry(1, 1);
  const body = new THREE.Mesh(geo, mk(rise ?? placeholder()));
  const mkSprite = (t: THREE.Texture | null, flip: number) => {
    const m = new THREE.Mesh(geo, t ? mk(t) : new THREE.MeshBasicMaterial({ color: "#c0392b", transparent: true, opacity: 0.0 }));
    m.scale.x = flip;
    m.visible = false;
    pivot.add(m);
    return m;
  };
  pivot.add(body);
  const capM = mkSprite(cap, -1), chainM = mkSprite(chain, 1);
  const puff = puffTexture(), r = rng(471);
  const sand = (n: number) => Array.from({ length: n }, () => {
    const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: puff, transparent: true, depthWrite: false, color: r() < 0.5 ? "#e7b66c" : "#f3d196", opacity: 0 }));
    root.add(s);
    return { s, a: r() * Math.PI * 2, k: 0.55 + r() * 0.45, ph: r(), size: 0.7 + r() * 0.6 };
  });
  const burst = sand(24), flow = sand(28), mound = sand(10);

  return {
    root,
    update: (ctx) => {
      const o = opts(), f = ctx.frame, H = o.height, PH = H + SINK, px = PH / RH, T0 = o.riseAt;
      root.visible = T0 === undefined || f >= T0;
      if (!root.visible) return;
      const e = T0 === undefined ? 1 : back((f - T0) / o.riseFrames);
      const rising = T0 !== undefined && f < T0 + o.riseFrames;
      const amp = o.shake * (rising ? 1 : 0.35);
      const wp = root.getWorldPosition(new THREE.Vector3());
      bb.rotation.y = Math.atan2(ctx.camera.position.x - wp.x, ctx.camera.position.z - wp.z);
      const real = !!rise, isCap = o.capAt !== undefined && f >= o.capAt;
      const tex = isCap ? capped : rise;
      const body_m = body.material as THREE.MeshBasicMaterial;
      if (tex && body_m.map !== tex) { body_m.map = tex; body_m.needsUpdate = true; }
      const bw = (real ? (isCap ? CW : RW) : 0.4 * RH) * px;
      body.scale.set(bw, PH, 1);
      body.position.set(real ? (isCap ? (CW - RW) / 2 * px : 0) : 0, PH / 2 - SINK, 0);
      pivot.position.set(Math.sin(2 * Math.PI * 11 * f / 30 + 1.3) * 0.015 * H * amp, -PH * (1 - e), 0);
      pivot.rotation.z = Math.sin(2 * Math.PI * 6 * f / 30) * 0.07 * amp; // +-4 deg
      if (o.slapAt !== undefined && f >= o.slapAt) {
        const t = f - o.slapAt, D = Math.PI / 180, dir = -(o.slapDir ?? 1);
        const hit = t < 4 ? (t / 4) * 15 : t < 8 ? 15 + 4 * Math.sin((Math.PI * (t - 4)) / 4) : 15 * Math.max(0, 1 - (t - 8) / 24);
        const dizzy = t >= 8 && t < 38 ? 6 * Math.sin((t - 8) / 2.2) * (1 - (t - 8) / 30) : 0;
        pivot.rotation.z += dir * (hit + dizzy) * D;
      }
      // cap and chain fall onto the head, hide when the capped art takes over
      const spot = (fx: number, fy: number) => new THREE.Vector3((fx * CW - RW / 2) * px, PH * (1 - fy) - SINK, 0.02);
      const falling = (m: THREE.Mesh, to: THREE.Vector3, widthPx: number, aspect: number, tilt: number) => {
        const u = o.dropAt === undefined ? -1 : (f - o.dropAt) / o.dropFrames;
        m.visible = real && u >= 0 && !isCap;
        if (!m.visible) return;
        const k = clamp01(u), drop = o.dropFrom * H * (1 - k * k);
        m.position.set(to.x, to.y + drop, to.z);
        m.scale.set(Math.sign(m.scale.x || 1) * widthPx * px, widthPx * aspect * px, 1);
        m.rotation.z = tilt + (1 - k) * 0.5;
      };
      falling(capM, spot(0.47, 0.11), 315, 373 / 512, 0.35);
      falling(chainM, spot(0.44, 0.45), 415, 502 / 512, 0);
      // dust burst on the rise
      const sz = Math.min(3, Math.max(0.5, H * 0.1));
      burst.forEach((g, i) => {
        const u = T0 === undefined ? 2 : (f - T0) / 26;
        const on = u >= 0 && u < 1, ease = 1 - Math.pow(1 - clamp01(u), 3);
        g.s.visible = on;
        if (!on) return;
        const rad = sz * (0.5 + 3 * ease) * g.k;
        g.s.position.set(Math.cos(g.a) * rad, sz * (0.3 + 3.2 * Math.sin(Math.PI * clamp01(u) * 0.75) * g.k), Math.sin(g.a) * rad * 0.6);
        g.s.scale.setScalar(sz * g.size * (1.2 + ease));
        (g.s.material as THREE.SpriteMaterial).opacity = 0.75 * (1 - u) * (i % 2 ? 0.8 : 1);
      });
      // sand pouring off both flanks (1.5 s while rising, a lighter loop after)
      const w = bw * 0.45;
      flow.forEach((g, i) => {
        const side = i % 2 ? 1 : -1, u = (g.ph + f / 45) % 1;
        const live = T0 === undefined ? 0.5 : f < T0 + 45 ? 1 : 0.5;
        g.s.visible = true;
        g.s.position.set(side * (w * (0.55 + 0.35 * g.k) + sz * 0.3 * u), (H * (0.8 * g.k + 0.1)) * (1 - u * u) * e, 0.05);
        g.s.scale.setScalar(sz * 0.55 * g.size * (0.6 + u));
        (g.s.material as THREE.SpriteMaterial).opacity = 0.5 * live * Math.sin(Math.PI * u) * clamp01(e);
      });
      // sand mound hiding the base of the cut-out
      mound.forEach((g, i) => {
        const a = (i / mound.length) * Math.PI * 2;
        g.s.position.set(Math.cos(a) * bw * 0.3, sz * 0.15, Math.abs(Math.sin(a)) * bw * 0.12 + 0.03);
        g.s.scale.setScalar(sz * 1.5 * g.size);
        (g.s.material as THREE.SpriteMaterial).opacity = 0.7 * clamp01(e * 2);
      });
    },
  };
};
