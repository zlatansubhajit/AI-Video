// Packed army (ShotDef.army): soldier bust cards in a tight staggered grid, two InstancedMeshes. Only the front
// row has ink legs; every row behind is hidden to the hips by the row in front, so its sprite is the card alone
// (no face features, no limbs). Marching: the block slides toward +z while each row rises and drops in a wave;
// fleeing: it slides away (-z) with a quicker, higher bob. Billboards turn to the camera on the CPU each frame.
import * as THREE from "three";
import { geomOf } from "./Cutout2D";
import { hash } from "./poses";
import { HD, AssetRec } from "./types";

/** sprite height (feet to helmet top plus a margin) and width, metres */
const H = 1.95;
const W = H / 2;
const PX = 256;

/** the card standing on its legs (`legs` false: the card alone), as a 256 x 512 canvas texture */
const sprite = (card: AssetRec, image: CanvasImageSource, legs: boolean) => {
  const c = document.createElement("canvas");
  c.width = PX;
  c.height = 2 * PX;
  const g = c.getContext("2d")!;
  const ppm = (2 * PX) / H; // canvas px per metre
  const geom = geomOf(card, "adult");
  const L = geom.legSeg * HD;
  const legA = (5 * Math.PI) / 180; // the rig's standing legs, 5 degrees apart
  const hip = 2 * L * Math.cos(legA);
  const k = (HD / (2 * card.head!.r)) * ppm; // canvas px per card px
  const X = (m: number) => PX / 2 + m * ppm, Y = (m: number) => (H - m) * ppm;
  if (legs) {
    g.strokeStyle = g.fillStyle = "#121212";
    g.lineCap = "round";
    g.lineWidth = 0.052 * HD * ppm;
    for (const s of [-1, 1]) {
      const x0 = s * 0.16 * HD, x1 = x0 + s * 2 * L * Math.sin(legA);
      g.beginPath();
      g.moveTo(X(x0), Y(hip));
      g.lineTo(X(x1), Y(0.02));
      g.stroke();
      g.beginPath();
      g.arc(X(x1), Y(0.02), 0.042 * HD * ppm, 0, Math.PI * 2);
      g.fill();
    }
  }
  g.drawImage(image, X(0) - card.head!.cx * k, Y(hip) - card.hipY! * k, card.w * k, card.h * k);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  return t;
};

export type ArmyLayout = {
  area: { x: [number, number]; z: [number, number] };
  /** metres between columns and rows (odd rows shift half a column) */
  spacing: [number, number];
  /** global frame the march starts (the shot start) */
  from: number;
  /** m/s toward +z (0 = standing) */
  march: number;
  /** global frame it turns and flees, and the flee speed in m/s (away, -z) */
  turnAt?: number;
  flee: number;
  /** banner poles carried in the block (rows 2-70), swaying on the global frame */
  banners: number;
};

/** a banner card: id, record and image (prop_banner) */
export type ArmyBanner = { rec: AssetRec; image: CanvasImageSource };

const mesh = (tex: THREE.Texture, count: number) => {
  const geo = new THREE.PlaneGeometry(W, H);
  geo.translate(0, H / 2, 0);
  const mat = new THREE.MeshBasicMaterial({ map: tex, alphaTest: 0.5, side: THREE.DoubleSide });
  const m = new THREE.InstancedMesh(geo, mat, Math.max(1, count));
  m.customDepthMaterial = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, map: tex, alphaTest: 0.5, side: THREE.DoubleSide });
  m.castShadow = true;
  m.frustumCulled = false;
  return m;
};

export class ArmyField {
  readonly root = new THREE.Group();
  /** per soldier: x, z, row, size, the mesh it is drawn in (variant x front/back) and its index there */
  private men: { x: number; z: number; row: number; size: number; mesh: THREE.InstancedMesh; i: number }[] = [];
  private meshes: THREE.InstancedMesh[] = [];
  /** banner pivots: x, z, row, phase */
  private flags: { g: THREE.Group; pole: THREE.Mesh; x: number; z: number; row: number; ph: number }[] = [];
  private flagMat: THREE.MeshBasicMaterial | null = null;
  /** QA: distinct soldier sprites in the block (the crowd rule wants at least 10) */
  readonly variants: number;
  get count() { return this.men.length; }

  /** cards: one or more soldier cards (v4.2 recipes give many from a few parts); each man keeps one by a hash */
  constructor(private layout: ArmyLayout, cards: { rec: AssetRec; image: CanvasImageSource }[], banner?: ArmyBanner) {
    this.variants = cards.length;
    const spots: [number, number, number, number, number][] = [];
    const { area, spacing: [dx, dz] } = layout;
    const rows = Math.max(1, Math.floor((area.z[1] - area.z[0]) / dz) + 1);
    for (let r = 0; r < rows; r++) {
      const z = area.z[1] - r * dz;
      for (let x = area.x[0] + (r % 2 ? dx / 2 : 0); x <= area.x[1]; x += dx) {
        // a little jitter breaks the moire a perfect lattice makes far away
        const v = Math.min(cards.length - 1, Math.floor(hash(x * 1.31 + 7, z * 2.17) * cards.length));
        spots.push([x + (hash(x, z) - 0.5) * 0.3 * dx, z + (hash(z, x) - 0.5) * 0.3 * dz, r, 0.97 + 0.06 * hash(x * 3.1, z * 1.7), v]);
      }
    }
    // one instanced mesh per variant and leg state (only the front row shows legs)
    cards.forEach(({ rec, image }, v) => {
      for (const front of [true, false]) {
        const mine = spots.filter(([, , r, , sv]) => sv === v && (r === 0) === front);
        if (!mine.length) continue;
        const m = mesh(sprite(rec, image, front), mine.length);
        this.meshes.push(m);
        this.root.add(m);
        mine.forEach(([x, z, row, size], i) => this.men.push({ x, z, row, size, mesh: m, i }));
      }
    });
    if (banner && layout.banners > 0) {
      const tex = new THREE.Texture(banner.image as HTMLImageElement);
      tex.colorSpace = THREE.SRGBColorSpace;
      tex.needsUpdate = true;
      const r = banner.rec, len = 3.4, mpp = len / (r.lengthPx ?? Math.max(r.w, r.h));
      const geo = new THREE.PlaneGeometry(r.w * mpp, r.h * mpp);
      geo.translate(0, (r.h * mpp) / 2, 0);
      this.flagMat = new THREE.MeshBasicMaterial({ map: tex, alphaTest: 0.5, side: THREE.DoubleSide });
      const depth = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, map: tex, alphaTest: 0.5, side: THREE.DoubleSide });
      const deep = Math.min(rows - 1, 70);
      for (let b = 0; b < layout.banners; b++) {
        const row = 2 + Math.floor(hash(b, 1.3) * Math.max(1, deep - 2));
        const g = new THREE.Group();
        const pole = new THREE.Mesh(geo, this.flagMat);
        pole.customDepthMaterial = depth;
        pole.castShadow = true;
        g.add(pole);
        this.root.add(g);
        this.flags.push({ g, pole, x: area.x[0] + hash(b, 2.7) * (area.x[1] - area.x[0]), z: area.z[1] - row * dz, row, ph: hash(b, 4.1) * 6.28 });
      }
    }
  }

  /** metres the block has travelled along z by `frame` */
  private travel(frame: number) {
    const { from, march, turnAt, flee } = this.layout;
    const until = Math.max(from, Math.min(frame, turnAt ?? Infinity));
    let z = (march / 30) * (until - from);
    if (turnAt !== undefined && frame > turnAt) z -= (flee / 30) * (frame - turnAt);
    return z;
  }

  update(frame: number, camera: THREE.Camera, tint: [number, number, number], gust = 0) {
    const { march, turnAt, flee } = this.layout;
    const fled = turnAt !== undefined && frame >= turnAt;
    const moving = fled ? flee > 0 : march > 0;
    // one step every half period; each row lags the one in front, so a wave runs back through the block
    const period = fled ? 10 : 18, amp = fled ? 0.09 : 0.05;
    const dz = this.travel(frame);
    const m = new THREE.Matrix4(), q = new THREE.Quaternion(), up = new THREE.Vector3(0, 1, 0), p = new THREE.Vector3(), s = new THREE.Vector3();
    const cam = camera.position;
    this.men.forEach(({ x, z, row, size, mesh: k, i }) => {
      const bob = moving ? amp * Math.abs(Math.sin((Math.PI * frame) / period - row * 0.55)) : 0;
      p.set(x, bob, z + dz);
      q.setFromAxisAngle(up, Math.atan2(cam.x - p.x, cam.z - p.z));
      m.compose(p, q, s.setScalar(size));
      k.setMatrixAt(i, m);
    });
    for (const f of this.flags) {
      const bob = moving ? amp * Math.abs(Math.sin((Math.PI * frame) / period - f.row * 0.55)) : 0;
      f.g.position.set(f.x, bob, f.z + dz);
      f.g.rotation.y = Math.atan2(cam.x - f.g.position.x, cam.z - f.g.position.z);
      f.pole.rotation.z = 0.05 * Math.sin(frame / 22 + f.ph) + 0.02 * Math.sin(frame / 9 + f.ph * 2) - 0.12 * gust;
    }
    this.flagMat?.color.setRGB(tint[0], tint[1], tint[2]);
    for (const k of this.meshes) {
      k.instanceMatrix.needsUpdate = true;
      (k.material as THREE.MeshBasicMaterial).color.setRGB(tint[0], tint[1], tint[2]);
    }
  }
}
