// The sandworm headspin: the prop_worm_capchain cut-out as a camera-facing billboard, flipped (head on the sand), spinning
// like a PNG (scaleX = cos(2 pi 2.5 t)) with three fading ghosts, a sand tornado cone, speed-line streaks, and a windmill
// freeze (turned 90 degrees in-plane, chain sparkle) at `freezeAt`. Pure function of the global frame.
// Local frame: origin on the sand under the head. Falls back to a sand-brown rounded placeholder when the PNG is missing.
import * as THREE from "three";
import { Mats, Piece, canvasTexture, rng } from "./materials";
import { puffTexture } from "./Hab";
import { starTexture } from "./inserts";

export const WORM_TEX = "prop_worm_capchain";
export const PRETZEL_TEX = "worm_pretzel";
export type WormOpts = { from?: number; freezeAt?: number; spinAgainAt?: number; height?: number; pretzelAt?: number; pretzelUntil?: number };

/** pretzel art height as a fraction of the worm height, and the chain's place in it (shared with the setup's GLIDE target) */
export const PRETZEL = { hFrac: 0.6, lift: 0.3, chain: [0.55, 0.63] as const };

export const placeholder = () =>
  canvasTexture(256, 640, (g) => {
    const gr = g.createLinearGradient(0, 0, 256, 0);
    gr.addColorStop(0, "#9a6a3c"); gr.addColorStop(0.45, "#d9a766"); gr.addColorStop(1, "#8e5f36");
    g.fillStyle = gr;
    g.beginPath(); g.roundRect(40, 10, 176, 620, 88); g.fill();
    g.strokeStyle = "rgba(70,36,18,0.45)"; g.lineWidth = 4;
    for (let y = 120; y < 620; y += 46) { g.beginPath(); g.moveTo(44, y); g.quadraticCurveTo(128, y + 14, 212, y); g.stroke(); }
    g.fillStyle = "#3a1a16"; g.beginPath(); g.ellipse(128, 70, 56, 40, 0, 0, Math.PI * 2); g.fill();
  });

const sm = (a: number, b: number, x: number) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };

export const buildWormSpin = (mats: Mats, opts: () => WormOpts): Piece => {
  const root = new THREE.Group();
  const real = mats.bank.get(WORM_TEX) ?? null;
  const tex = real ?? placeholder();
  const img = tex.image as { width?: number; height?: number } | undefined;
  const aspect = real && img?.width && img?.height ? img.width / img.height : 0.4;
  const bb = new THREE.Group(); // faces the camera
  const pivot = new THREE.Group(); // turns about the head
  bb.add(pivot);
  root.add(bb);
  const mk = (op: number) => new THREE.MeshBasicMaterial({ map: tex, color: "#f7dcc0", transparent: true, opacity: op, alphaTest: 0.04, side: THREE.DoubleSide, depthWrite: op >= 1 });
  const geo = new THREE.PlaneGeometry(1, 1);
  const copies = [1, 0.34, 0.2, 0.1].map((op) => {
    const m = new THREE.Mesh(geo, mk(op));
    m.rotation.z = Math.PI;
    m.renderOrder = op >= 1 ? 2 : 1;
    pivot.add(m);
    return m;
  });
  // pretzel freeze art (upright, no ghosts), shown in the pretzelAt..pretzelUntil window
  const pretzTex = mats.bank.get(PRETZEL_TEX) ?? null;
  const pimg = pretzTex?.image as { width?: number; height?: number } | undefined;
  const pAspect = pretzTex && pimg?.width && pimg?.height ? pimg.width / pimg.height : 1000 / 742;
  const pretz = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ map: pretzTex ?? tex, color: "#f7dcc0", transparent: true, alphaTest: 0.04, side: THREE.DoubleSide }));
  pretz.renderOrder = 2;
  pretz.visible = false;
  pivot.add(pretz);
  // sparkle on the chain (about a third up the body, a little off-centre)
  const star = new THREE.Sprite(new THREE.SpriteMaterial({ map: starTexture(), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, color: "#fff1c0" }));
  pivot.add(star);
  // speed lines
  const streaks = Array.from({ length: 10 }, (_, i) => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(0.035, 1.3), new THREE.MeshBasicMaterial({ color: "#fff0cf", transparent: true, depthWrite: false, opacity: 0 }));
    bb.add(m);
    return { m, x: (i % 2 ? 1 : -1) * (0.5 + ((i * 37) % 10) / 10 * 1.1), ph: (i * 0.173) % 1 };
  });
  // sand tornado: a rising, widening orbit of soft grains
  const r = rng(913), puff = puffTexture();
  const grains = Array.from({ length: 130 }, () => {
    const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: puff, transparent: true, depthWrite: false, color: r() < 0.5 ? "#e7b66c" : "#f3d196", opacity: 0.55 }));
    root.add(s);
    return { s, a: r() * Math.PI * 2, h0: r(), size: 0.16 + r() * 0.34, w: 0.7 + r() * 0.6 };
  });

  return {
    root,
    update: (ctx) => {
      const o = opts(), f = ctx.frame, H = o.height ?? 7;
      const from = o.from ?? 0, started = f >= from;
      root.visible = started;
      if (!started) return;
      const fz = o.freezeAt, again = o.spinAgainAt;
      const frozen = fz !== undefined && f >= fz && (again === undefined || f < again);
      const frz = fz === undefined ? 0 : f < fz ? 0 : again !== undefined && f >= again ? 1 - sm(again, again + 5, f) : sm(fz, fz + 5, f);
      const spinF = (ff: number) => fz === undefined || ff < fz ? ff - from : again === undefined || ff < again ? fz - from : fz - from + (ff - again);
      const cam = ctx.camera.position;
      // the camera is in world space; root sits inside the object's translated group
      const wp = root.getWorldPosition(new THREE.Vector3());
      bb.rotation.y = Math.atan2(cam.x - wp.x, cam.z - wp.z);
      const w = H * aspect;
      const pa = o.pretzelAt, pz = pa !== undefined && f >= pa && f < (o.pretzelUntil ?? Infinity);
      const ph = H * PRETZEL.hFrac, pw = ph * pAspect; // pretzel art size
      if (pz) {
        const x = Math.min(1, (f - pa!) / 4) - 1, pop = 0.8 + 0.2 * (1 + 2.70158 * x * x * x + 1.70158 * x * x);
        pretz.visible = true;
        pretz.position.set(0, PRETZEL.lift * H + ph / 2 + 0.02 * ph * Math.sin(2 * Math.PI * 2 * f / 30), 0.03);
        pretz.scale.set(pw * pop, ph * pop, 1);
      } else pretz.visible = false;
      copies.forEach((m, i) => {
        const sx = Math.cos(2 * Math.PI * 2.5 * spinF(f - i * 1.8) / 30);
        const sxv = sx + (1 - sx) * frz;
        m.position.set(0, H / 2, i * 0.01);
        m.scale.set(Math.max(0.02, Math.abs(sxv)) * w * Math.sign(sxv || 1), H, 1);
        m.visible = !pz && (i === 0 || frz < 0.99);
        (m.material as THREE.MeshBasicMaterial).opacity = i === 0 ? 1 : [0, 0.34, 0.2, 0.1][i] * (1 - frz);
      });
      const swing = fz !== undefined && f >= fz ? 0.05 * Math.sin((f - fz) * 0.55) * Math.exp(-(f - fz) / 22) : 0;
      pivot.rotation.z = swing * frz; // the freeze holds the worm facing the lens (no in-plane turn)
      // chain sparkle
      const sp = fz === undefined || f < fz ? 0 : Math.sin(Math.PI * Math.min(1, (f - fz) / 18)) + (frozen ? 0.25 + 0.2 * Math.sin((f - fz) * 0.7) : 0);
      if (pz) star.position.set((PRETZEL.chain[0] - 0.5) * pw, PRETZEL.lift * H + ph * (1 - PRETZEL.chain[1]), 0.06);
      else star.position.set(w * 0.12, H * 0.3, 0.05);
      star.scale.setScalar(1.6 * Math.max(0, sp));
      star.visible = sp > 0.01;
      // speed lines while spinning
      const spin = 1 - frz;
      streaks.forEach((q, i) => {
        const u = (q.ph + f * 0.11) % 1;
        q.m.position.set(q.x * w * 1.6, H * (0.9 - 0.8 * u), 0.02);
        (q.m.material as THREE.MeshBasicMaterial).opacity = pz ? 0 : 0.5 * spin * Math.sin(Math.PI * u);
      });
      // tornado
      const t = f / 30, base = Math.min(1, spinF(f) / 8 + 0.2);
      for (const g of grains) {
        const h = (g.h0 + t * 0.45 * (1 - 0.6 * frz)) % 1, ang = g.a + t * 7 * g.w * (1 - 0.65 * frz) + h * 3;
        const rad = (0.7 + h * 3.4) * (H / 7);
        g.s.position.set(Math.cos(ang) * rad, 0.15 + h * H * 0.8, Math.sin(ang) * rad * 0.7);
        g.s.scale.setScalar(g.size * (1.6 - h) * (H / 7));
        (g.s.material as THREE.SpriteMaterial).opacity = 0.6 * base * Math.sin(Math.PI * Math.min(1, h * 1.15)) * (1 - 0.45 * frz);
      }
    },
  };
};
