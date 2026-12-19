// The 2D cutout rig: a camera-facing stack of planes standing in the 3D world.
//   bust card (head, hat/hair, torso) + shared face sprites + extras + ink limbs + held props + emotes
// Layers are separated toward the camera by a few millimetres (and by renderOrder).
import React, { useMemo } from "react";
import * as THREE from "three";
import { asset } from "./manifest";
import { white, blobTexture, discTexture, TextureBank, normalMapOf, flatNormal } from "./textures";
import { cardMaterial, cardDepthMaterial, cardDistanceMaterial, CardMaterial, CardZones } from "./materials";
import { Limb } from "./limbs";
import { handPos, poseFor } from "./poses";
import type { FaceState } from "./face";
import { HD, AssetRec, AssetSet, Build, CharacterDef, Pose, RigGeom, View } from "./types";
import expressions from "./expressions.json";
import { MOUTH_H, MOUTH_W, mouthTexture } from "./mouth";
import type { MouthShape } from "./visemes";

/** relight: the share of the head radius that rolls away at the outline (the rest of the face faces the lens) */
export const HEAD_RIM = 0.22;

const Z = { backLimb: 0, frontLeg: 0.002, card: 0.004, face: 0.006, extra: 0.008, prop: 0.01, propBehind: -0.001, frontArm: 0.012, emote: 0.014 };
const K: Record<string, number> = { eyes: 0.24, brows: 0.36, mouths: 0.5, emotes: 0.45 };
// short chibi legs: the head is about a third of the standing height, so faces read on a phone
const LEG_HD: Record<Build, number> = { adult: 1.05, stout: 0.95, kid: 0.75 };
/** shortest standing height in head diameters (reference figures stand about 3.5-4 heads): a card's legs grow
 *  to reach it; an explicit cast `legs` is left as written */
export const MIN_HD: Record<Build, number> = { adult: 3.3, stout: 3.1, kid: 0 };
/** expressions that start with a jolt (a stretch that rings out over 12 frames) */
/** metres a seated rig is drawn toward the lens (more than a seat is deep at a 45 degree view) */
const SEAT_BIAS = 0.45;
const JOLT = new Set<string>(expressions.snap);
const BUILD_SCALE: Record<Build, number> = { adult: 1, stout: 1, kid: 0.8 };
const PLANE = new THREE.PlaneGeometry(1, 1);

/** the drawn ink hand (white shapes, tinted with the limb ink): open (fingers spread), curl (gripping a bulb) and
 *  point (fist, index finger up); wrist at the bottom centre, the same stroke weight as the stick arms */
type HandShape = "open" | "curl" | "point";
const handTex: Partial<Record<HandShape, THREE.CanvasTexture>> = {};
const handTexture = (shape: HandShape) => {
  if (!handTex[shape]) {
    const c = document.createElement("canvas");
    c.width = 128;
    c.height = 160;
    const g = c.getContext("2d")!;
    g.fillStyle = g.strokeStyle = "#ffffff";
    g.lineCap = "round";
    g.lineJoin = "round";
    const line = (w: number, ...pts: number[]) => {
      g.lineWidth = w;
      g.beginPath();
      g.moveTo(pts[0], pts[1]);
      for (let i = 2; i < pts.length; i += 2) g.lineTo(pts[i], pts[i + 1]);
      g.stroke();
    };
    line(17, 64, 158, 64, 118); // wrist, joins the stick arm
    g.beginPath();
    g.ellipse(64, 112, shape === "point" ? 23 : 20, shape === "point" ? 21 : 22, 0, 0, Math.PI * 2);
    g.fill();
    if (shape === "open") {
      line(12, 46, 114, 24, 92); // thumb
      line(12, 54, 98, 42, 46);
      line(12, 64, 94, 64, 38);
      line(12, 74, 98, 88, 46);
      line(11, 82, 106, 106, 70);
    } else if (shape === "curl") {
      line(12, 46, 114, 30, 98, 36, 84); // thumb
      line(12, 54, 98, 46, 66, 58, 56);
      line(12, 64, 94, 66, 60, 78, 54);
      line(12, 74, 98, 84, 68, 94, 64);
      line(11, 82, 106, 98, 82, 104, 74);
    } else {
      line(13, 60, 100, 58, 28); // index up
      for (const [x, y] of [[70, 96], [80, 102], [86, 112]]) line(12, x, y, x + 4, y - 8); // folded knuckles
      line(12, 46, 116, 40, 104, 56, 100); // thumb tucked
    }
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    handTex[shape] = t;
  }
  return handTex[shape]!;
};

/** the steel fist of a gauntlet hand: canvas art drawn once, wrist at the bottom (a darker cuff), knuckle plates on top */
let fistTex: THREE.CanvasTexture | null = null;
const fistTexture = () => {
  if (!fistTex) {
    const c = document.createElement("canvas");
    c.width = 128;
    c.height = 160;
    const g = c.getContext("2d")!;
    g.lineJoin = "round";
    g.lineCap = "round";
    const rr = (x: number, y: number, w: number, h: number, r: number) => { g.beginPath(); g.roundRect(x, y, w, h, r); };
    // cuff
    rr(24, 114, 80, 42, 10);
    g.fillStyle = "#4a5260"; g.fill(); g.lineWidth = 6; g.strokeStyle = "#121212"; g.stroke();
    g.fillStyle = "#c3ccd8";
    for (const x of [40, 88]) { g.beginPath(); g.arc(x, 135, 4.5, 0, 6.3); g.fill(); }
    // fist block
    rr(12, 30, 104, 92, 28);
    const grad = g.createLinearGradient(12, 30, 116, 122);
    grad.addColorStop(0, "#c9d2de"); grad.addColorStop(0.55, "#a2aebd"); grad.addColorStop(1, "#7f8b9b");
    g.fillStyle = grad; g.fill(); g.lineWidth = 6; g.strokeStyle = "#121212"; g.stroke();
    // knuckle plates: three finger dividers over a plate line, a thumb bump
    g.lineWidth = 5;
    for (const x of [42, 64, 86]) { g.beginPath(); g.moveTo(x, 36); g.lineTo(x, 72); g.stroke(); }
    g.beginPath(); g.moveTo(20, 74); g.lineTo(108, 74); g.stroke();
    g.beginPath(); g.ellipse(26, 98, 12, 16, 0.3, 0, 6.3); g.stroke();
    g.fillStyle = "rgba(255,255,255,0.55)";
    rr(24, 40, 10, 24, 5); g.fill();
    fistTex = new THREE.CanvasTexture(c);
    fistTex.colorSpace = THREE.SRGBColorSpace;
  }
  return fistTex;
};
/** ink outline each side of a painted limb, head diameters */
const LIMB_OUTLINE = 0.017;

export type RigFrame = {
  position: THREE.Vector3;
  /** -1 = faces screen left (mirrored), 1 = screen right, 0 = straight at the camera */
  facing: -1 | 0 | 1;
  camera: THREE.Camera;
  pose: Pose;
  /** default: the front */
  view?: View;
  face: FaceState | null;
  /** mask is on the head (or being lifted, see pose.maskLift) */
  masked: boolean;
  /** 0..1 how far the hat has travelled from the head (via the front hand) to the lap; 0 = on the head */
  hatOff?: number;
  /** hat art drawn instead of the card's own (same size: a hat whose face changes) */
  hat?: string | null;
  prop?: string | null;
  /** brightness multiplier, e.g. warm lantern light at night */
  boost?: [number, number, number] | null;
  /** extras drawn on the head this frame (default: the cast's own) */
  extras?: string[];
  /** eye direction, -1 screen left .. 1 screen right */
  look: number;
  /** the eyes ahead of the head turn (faceDx units, screen terms): they arrive EYE_LEAD frames before the face */
  eyeLead?: number;
  /** blue eye glow 0..1 */
  eyeGlow?: number;
  /** ink front hand with fingers: 0 off, 1-3 the wrist twist (1 palm, 2 back), 4 pointing index */
  palm?: number;
  /** contact shadow strength */
  blob: number;
  /** flat look: the contact shadow has a hard edge */
  flat?: boolean;
  renderHeight: number;
};

/** every texture a character needs (card, extras, mask) */
export const characterTextures = (def: CharacterDef, set: AssetSet): string[] => {
  const card = asset(set, def.card);
  const ids = [def.card, ...(def.extras ?? card.extras ?? [])];
  if (def.mask) ids.push(def.mask, "sack_mask_hand");
  if (card.parts) {
    const hat = def.hat === undefined ? card.parts.hat : def.hat;
    ids.push(card.parts.torso, hat && card.parts.headc ? card.parts.headc : card.parts.head, ...(hat ? [hat] : []), ...Object.values(card.parts.views ?? {}).flatMap((v) => [v.torso, v.head]));
  }
  return ids;
};
export const featureTextures = (set: AssetSet): string[] =>
  Object.entries(set.assets).filter(([, a]) => a.kind === "feature").map(([id]) => id);

/** leg length in head diameters: the cast's `legs` share of the standing height, else the card's, else the build's */
export const legsOf = (card: AssetRec, build: Build, legs?: number) => {
  const upper = (card.hipY! - card.head!.cy) / (2 * card.head!.r) + 0.5; // hip to head top, HD
  if (legs === undefined) return Math.max(card.legHD ?? LEG_HD[build], MIN_HD[build] - upper);
  return (legs / (1 - legs)) * upper;
};

export const geomOf = (card: AssetRec, build: Build, legs?: number): RigGeom => {
  const h = card.head!, s = card.shoulders!, hip = card.hipY!;
  const d = 2 * h.r;
  const legHD = legsOf(card, build, legs);
  return {
    shoulderX: Math.max(0.2, Math.min(h.cx - s.left, s.right - h.cx) / d - 0.06),
    shoulderY: (hip - s.y) / d,
    headY: (hip - h.cy) / d,
    headR: 0.5,
    legSeg: (0.72 * legHD) / 1.4,
    armSeg: build === "kid" ? 0.45 : 0.55,
  };
};

type Sprite = { mesh: THREE.Mesh; mat: CardMaterial };

/** flat look: cards are blended by their alpha, so thin ink lines stay whole and every edge is smooth */
const blendEdges = (o: THREE.Object3D) => {
  const m = (o as THREE.Mesh).material as THREE.Material | undefined;
  if (!m?.alphaToCoverage) return;
  m.alphaToCoverage = false;
  m.transparent = true;
  m.alphaTest = 0.02;
  m.needsUpdate = true;
};

export class CutoutRig {
  readonly root = new THREE.Group();
  readonly geom: RigGeom;
  readonly build: Build;
  readonly scale: number;
  /** standing height in metres, feet to head top (without hat) */
  readonly height: number;
  private turn = new THREE.Group();
  private mirror = new THREE.Group();
  private rocker = new THREE.Group();
  private body = new THREE.Group();
  private upper = new THREE.Group();
  private head = new THREE.Group();
  private card: Sprite;
  private torsoNoMirror: boolean;
  /** composed cards only: the head (face + painted hair) and the hat, children of the head group */
  private headPart: Sprite | null = null;
  private hatPart: Sprite | null = null;
  private hatHome = new THREE.Vector3();
  private hatId: string | null = null;
  private ink: CardMaterial;
  private limbs: Record<"backArm" | "frontArm" | "backLeg" | "frontLeg", Limb>;
  /** CharacterDef.limbs: the coloured fill on top of the ink limbs, its width multiplier and the steel fists */
  private fill: Record<"backArm" | "frontArm" | "backLeg" | "frontLeg", Limb> | null = null;
  private lw = 1;
  private fists: { back: THREE.Mesh; front: THREE.Mesh } | null = null;
  private palmMesh: THREE.Mesh | null = null;
  private blob: THREE.Mesh;
  private blobMat: THREE.MeshBasicMaterial;
  private sprites = new Map<string, Sprite>();
  private used = new Set<Sprite>();
  private extras: string[];
  private hand: [number, number] = [0, 0];
  private handB: [number, number] = [0, 0];
  /** the held prop's working end (a wand's tip) in its pivot's space */
  private tip: { pivot: THREE.Object3D; at: THREE.Vector3 } | null = null;
  /** QA: metres between the drawn prop's grip and the nearest hand (null: no prop this frame) */
  propGap: number | null = null;

  constructor(private def: CharacterDef, private set: AssetSet, private bank: TextureBank) {
    const card = asset(set, def.card);
    if (card.kind !== "bust") throw new Error(`"${def.card}" is not a bust card`);
    this.build = def.build ?? card.build ?? "adult";
    this.geom = geomOf(card, this.build, def.legs);
    this.scale = BUILD_SCALE[this.build] * (def.scale ?? 1);
    this.extras = def.extras ?? card.extras ?? [];
    this.torsoNoMirror = !!def.torsoNoMirror;
    this.height = (legsOf(card, this.build, def.legs) + this.geom.headY + 0.5) * HD * this.scale;

    this.card = card.parts ? this.composedParts(card, card.parts, def) : this.wholeCard(card, def);

    this.ink = cardMaterial(white());
    this.ink.color.set("#121212");
    const depth = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, side: THREE.DoubleSide });
    this.ink.side = THREE.DoubleSide;
    this.limbs = {
      backArm: new Limb(this.ink, depth),
      backLeg: new Limb(this.ink, depth),
      frontLeg: new Limb(this.ink, depth),
      frontArm: new Limb(this.ink, depth),
    };
    this.limbs.backArm.mesh.renderOrder = 0;
    this.limbs.backLeg.mesh.renderOrder = 1;
    this.limbs.frontLeg.mesh.renderOrder = 2;
    this.limbs.frontArm.mesh.renderOrder = 12;
    if (def.limbs) {
      this.lw = def.limbs.width;
      const mat = cardMaterial(white());
      mat.color.set(def.limbs.color);
      mat.side = THREE.DoubleSide;
      this.fill = { backArm: new Limb(mat, null), backLeg: new Limb(mat, null), frontLeg: new Limb(mat, null), frontArm: new Limb(mat, null) };
      this.fill.backLeg.mesh.renderOrder = 1.5;
      this.fill.frontLeg.mesh.renderOrder = 2.5;
      this.body.add(this.fill.backLeg.mesh, this.fill.frontLeg.mesh);
      this.upper.add(this.fill.backArm.mesh, this.fill.frontArm.mesh);
      if (def.limbs.hand === "gauntlet") {
        const fist = () => {
          const m = new THREE.Mesh(PLANE, cardMaterial(fistTexture()));
          m.renderOrder = 13;
          m.frustumCulled = false;
          this.upper.add(m);
          return m;
        };
        this.fists = { back: fist(), front: fist() };
      }
    }

    this.blobMat = new THREE.MeshBasicMaterial({ map: blobTexture(), color: "#000000", transparent: true, depthWrite: false, opacity: 0.35 });
    this.blob = new THREE.Mesh(PLANE, this.blobMat);
    this.blob.rotation.x = -Math.PI / 2;
    this.blob.position.y = 0.006;
    this.blob.scale.set(1.0 * HD, 0.34 * HD, 1);

    this.head.position.set(0, this.geom.headY * HD, 0);
    this.upper.add(this.card.mesh, this.head, this.limbs.backArm.mesh, this.limbs.frontArm.mesh);
    this.body.add(this.upper, this.limbs.backLeg.mesh, this.limbs.frontLeg.mesh);
    this.rocker.add(this.body);
    this.mirror.add(this.rocker);
    this.turn.add(this.mirror, this.blob);
    this.turn.scale.setScalar(this.scale);
    this.root.add(this.turn);
  }

  /** an ink limb, plus its coloured fill when the character has `limbs` (the ink then grows to an outline) */
  private setLimb(name: "backArm" | "frontArm" | "backLeg" | "frontLeg", ax: number, ay: number, bx: number, by: number, cx: number, cy: number, thick: number, endR: number, z: number, round = 1, fist = false) {
    const fill = this.fill?.[name];
    if (!fill) return this.limbs[name].set(ax, ay, bx, by, cx, cy, thick, endR, z, round);
    const o = 2 * LIMB_OUTLINE * HD;
    this.limbs[name].set(ax, ay, bx, by, cx, cy, thick * this.lw + o, fist ? 0 : endR * this.lw + o / 2, z, round);
    fill.set(ax, ay, bx, by, cx, cy, thick * this.lw, fist ? 0 : endR * this.lw, z + 0.0008, round);
  }

  /** a v3/v4.1 card: head, hat and torso in one image; the head never turns, only the face sprites on it */
  private wholeCard(card: AssetRec, def: CharacterDef): Sprite {
    const tex = this.texture(def.card);
    const hd = card.head!;
    const mat = cardMaterial(tex, {
      headU: hd.cx / card.w, headV: 1 - hd.cy / card.h, headHW: hd.r / card.w, headHH: hd.r / card.h,
      bodyHW: (card.shoulders!.right - card.shoulders!.left) / 2 / card.w,
    });
    const mpp = HD / (2 * card.head!.r);
    const mesh = new THREE.Mesh(PLANE, mat);
    // relight: one bevel for the whole card, about half the torso's half width
    if (def.relight) mat.normalMap = normalMapOf(tex, 0.55 * (card.shoulders!.right - card.shoulders!.left) / 2 / card.w);
    mesh.customDistanceMaterial = cardDistanceMaterial(tex);
    mesh.scale.set(card.w * mpp, card.h * mpp, 1);
    mesh.position.set((card.w / 2 - card.head!.cx) * mpp, (card.hipY! - card.h / 2) * mpp, Z.card);
    mesh.customDepthMaterial = cardDepthMaterial(tex);
    mesh.castShadow = true;
    mesh.renderOrder = 4;
    mesh.onBeforeRender = (r) => {
      const rt = r.getRenderTarget();
      mat.userData.uPx.value = (rt ? rt.height : r.domElement.height) / 1920;
    };
    return { mesh, mat };
  }

  /** a v4.2 composed card: the torso on the body; the head (face + painted hair) and the hat in the head group, so
   *  head tilts and nods turn them with the face. Returns the torso. */
  private composedParts(card: AssetRec, parts: NonNullable<AssetRec["parts"]>, def: CharacterDef): Sprite {
    const R = HD / 2;
    // where the head centre falls in a part image's UV space, for the side shading and the skin tint
    const zonesOf = (a: AssetRec, bodyHW: number, sheen: number): CardZones => ({
      headU: (a.w / 2 - a.x! * a.r!) / a.w, headV: 1 - (a.h / 2 - a.y! * a.r!) / a.h,
      headHW: a.r! / a.w, headHH: a.r! / a.h, bodyHW, sheen,
    });
    const t = asset(this.set, parts.torso);
    const sh = card.shoulders!;
    // the art is flat (no drawn shine): the torso gets the engine's light sheen, strength per light preset
    const torso = this.partMesh(parts.torso, zonesOf(t, (sh.right - sh.left) / 2 / t.w, 1), 4, 0.6 * (sh.right - sh.left) / 2 / t.w);
    torso.mesh.position.set(t.x! * R, this.geom.headY * HD - t.y! * R, Z.card);
    const hatId = def.hat === undefined ? parts.hat : def.hat;
    this.hatId = hatId ?? null;
    const headId = hatId && parts.headc ? parts.headc : parts.head;
    const h = asset(this.set, headId);
    // the head: a flat face with a thin rolled rim (HEAD_RIM of the radius), so a lamp above or behind shades only a thin
    // crescent along the outline; a full dome put the whole jaw in shade and it read as a beard (user, 2026-12-18)
    this.headPart = this.partMesh(headId, { ...zonesOf(h, 100, 0), hairSheen: 1 }, 5, (HEAD_RIM * h.r!) / h.w);
    this.headPart.mesh.position.set(h.x! * R, -h.y! * R, Z.card + 0.001);
    this.head.add(this.headPart.mesh);
    if (hatId) {
      const a = asset(this.set, hatId);
      // a hat's y is from the head top: re-anchor it on the head centre so its light matches the head's
      this.hatPart = this.partMesh(hatId, { ...zonesOf({ ...a, y: a.y! + h.top! }, 100, 0), hairSheen: 1 }, 9, (0.45 * a.r!) / a.w);
      this.hatPart.mesh.position.set(a.x! * R, -(h.top! + a.y!) * R, Z.extra + 0.0015);
      this.hatHome.copy(this.hatPart.mesh.position);
      this.head.add(this.hatPart.mesh);
    }
    return torso;
  }

  /** swap the head and torso art for another view of the same size (composed cards with `views`) */
  private showView(view: View) {
    const parts = asset(this.set, this.def.card).parts;
    const v = view === "front" ? parts : parts?.views?.[view];
    if (!v || !this.headPart) throw new Error(`card "${this.def.card}" has no ${view} view`);
    this.headPart.mat.map = this.texture(v.head);
    this.card.mat.map = this.texture(v.torso);
    // relight: the other view's own silhouette normals, with the same bevel
    for (const [sp, id] of [[this.headPart, v.head], [this.card, v.torso]] as const)
      if (sp.mat.normalMap) sp.mat.normalMap = normalMapOf(this.texture(id), sp.mat.userData.bevel ?? 0.1);
  }

  /** bevel: relight's rounding as a share of the image width (CharacterDef.relight) */
  private partMesh(id: string, zones: CardZones | undefined, order: number, bevel = 0.1): Sprite {
    const a = asset(this.set, id);
    const tex = this.texture(id);
    const mat = cardMaterial(tex, zones);
    if (this.def.relight) mat.normalMap = normalMapOf(tex, bevel);
    mat.userData.bevel = bevel;
    const mesh = new THREE.Mesh(PLANE, mat);
    mesh.scale.set((a.w / a.r!) * (HD / 2), (a.h / a.r!) * (HD / 2), 1);
    mesh.customDepthMaterial = cardDepthMaterial(tex);
    mesh.customDistanceMaterial = cardDistanceMaterial(tex);
    mesh.castShadow = true;
    mesh.renderOrder = order;
    if (zones) {
      mesh.onBeforeRender = (r) => {
        const rt = r.getRenderTarget();
        mat.userData.uPx.value = (rt ? rt.height : r.domElement.height) / 1920;
      };
    }
    return { mesh, mat };
  }

  private texture(id: string): THREE.Texture {
    const t = this.bank.get(id);
    if (!t) throw new Error(`texture "${id}" was not preloaded`);
    return t;
  }

  /** a reusable textured plane (one per sprite and slot), parented on demand */
  private sprite(key: string, id: string, parent: THREE.Object3D, order: number): Sprite {
    let s = this.sprites.get(key);
    if (!s) {
      const mat = cardMaterial(this.texture(id));
      const mesh = new THREE.Mesh(PLANE, mat);
      mesh.renderOrder = order;
      mesh.frustumCulled = false;
      if (this.def.relight) {
        // relight: a feature on the head (eye, mouth, moustache) takes the head's normal where it sits: flat in the
        // face, rolling away only inside the thin rim (HEAD_RIM), like the head part; anything else faces the lens
        mat.normalMap = flatNormal();
        mesh.onBeforeRender = () => {
          if (mesh.parent !== this.head) return void mat.normalScale.set(0, 0);
          let x = mesh.position.x / (HD / 2), y = mesh.position.y / (HD / 2);
          const l = Math.hypot(x, y);
          if (l > 0.9) { x *= 0.9 / l; y *= 0.9 / l; }
          const roll = Math.min(1, Math.max(0, (l - (1 - HEAD_RIM)) / HEAD_RIM));
          x *= roll; y *= roll;
          const z = Math.sqrt(1 - x * x - y * y), c = Math.cos(mesh.rotation.z), sn = Math.sin(mesh.rotation.z);
          // into the sprite's own frame: undo its turn and its mirror
          mat.normalScale.set(((x * c + y * sn) / z) * (Math.sign(mesh.scale.x) || 1), (-x * sn + y * c) / z);
        };
      }
      s = { mesh, mat };
      this.sprites.set(key, s);
    }
    if (s.mesh.parent !== parent) parent.add(s.mesh);
    const t = this.texture(id);
    if (s.mat.map !== t) {
      // swapping one map for another needs no recompile (the speaking mouth swaps every frame)
      const same = !!s.mat.map && s.mat.map.colorSpace === t.colorSpace;
      s.mat.map = t;
      if (!same) s.mat.needsUpdate = true;
    }
    s.mesh.visible = true;
    s.mesh.rotation.set(0, 0, 0);
    this.used.add(s);
    return s;
  }

  /** feature sprite on the head, offsets in head radii (+y up) */
  private halos: THREE.Mesh[] = [];
  /** additive blue halos over the eyes (Paul's spice eyes); hidden at 0 */
  private glowEyes(k: number, xs: number[], y: number, sc: number) {
    if (!this.halos.length) {
      const g = document.createElement("canvas");
      g.width = g.height = 64;
      const c = g.getContext("2d")!, rad = c.createRadialGradient(32, 32, 0, 32, 32, 32);
      rad.addColorStop(0, "rgba(220,245,255,1)");
      rad.addColorStop(0.25, "rgba(79,195,255,0.9)");
      rad.addColorStop(1, "rgba(79,195,255,0)");
      c.fillStyle = rad;
      c.fillRect(0, 0, 64, 64);
      const tex = new THREE.CanvasTexture(g);
      for (let i = 0; i < 2; i++) {
        const m = new THREE.Mesh(PLANE, new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false }));
        m.renderOrder = 15;
        m.frustumCulled = false;
        this.halos.push(m);
      }
    }
    const r = HD / 2;
    this.halos.forEach((m, i) => {
      if (m.parent !== this.head) this.head.add(m);
      m.visible = k > 0.01 && xs[i] !== undefined;   // a side view has one eye
      m.position.set((xs[i] ?? 0) * r, y * r, Z.emote + 0.002);
      m.scale.setScalar(r * 0.42 * sc * (0.7 + 0.5 * k));
      (m.material as THREE.MeshBasicMaterial).opacity = Math.min(1, k);
    });
  }

  private feature(slot: string, id: string, x: number, y: number, mirror: boolean, size = 1, z = Z.face, sx = 1) {
    const a = this.set.assets[id];
    // an unknown id (a typo like "eye_left") would silently draw no eyes at all
    if (!a) throw new Error(`face feature "${id}" is not in any manifest`);
    if (id === "brow_none") return;
    const r = HD / 2;
    const per = (r * K[a.sheet!] * (size || 0)) / this.set.refSize[a.sheet!];
    const s = this.sprite(slot + ":" + id, id, this.head, z === Z.emote ? 14 : 6);
    // eyeTint multiplies the eye art: white sclera takes the colour, the pupils stay dark
    if (this.def.eyeTint && slot.startsWith("eye")) s.mat.color.set(this.def.eyeTint);
    s.mesh.position.set(x * r, y * r, z);
    s.mesh.scale.set(a.w * per * sx * (mirror ? -1 : 1), a.h * per, 1);
  }

  /** the speaking mouth, drawn in code: the upper lip stays, the jaw drops. In a mask's mouth slot (width in head radii) it is a band that fills the slot */
  private talkMouth(m: MouthShape, x: number, y: number, sc: number, slotW?: number, sx = 1) {
    const { id, tex } = mouthTexture(m, !!slotW);
    if (!this.bank.has(id)) this.bank.set(id, tex);
    const r = HD / 2;
    const s = this.sprite("mouth:talk", id, this.head, 6);
    s.mesh.position.set(x * r, (y - (slotW ? 0 : 0.3 * m.h * sc)) * r, Z.face);
    // shortcut: the slot art is 104 x 15 px (the doom mask), mouthHole stores no height, upgrade: store the slot height at ingest for a taller slot; the rim covers the margin
    if (slotW) s.mesh.scale.set(slotW * 1.1 * r, ((slotW * 15) / 104) * 1.6 * r, 1);
    else s.mesh.scale.set(MOUTH_W * r * sc * sx, MOUTH_H * r * sc, 1);
  }

  private extraSprite(id: string, x: number, y: number, z: number, widthR?: number, rot = 0, parent: THREE.Object3D = this.head) {
    const a = this.set.assets[id];
    if (!a) return;
    const r = HD / 2;
    const w = (widthR ?? a.widthFrac ?? 1) * r;
    const s = this.sprite("x:" + id, id, parent, 8);
    // put the anchor (default: the image centre) on (x, y); image y runs down
    const px = w / a.w;
    const ax = a.anchor ? (a.w / 2 - a.anchor.x) * px : 0, ay = a.anchor ? (a.anchor.y - a.h / 2) * px : 0;
    s.mesh.position.set(x * r + ax, y * r + ay, z);
    s.mesh.rotation.z = rot;
    s.mesh.scale.set(w, (w * a.h) / a.w, 1);
  }

  private propSprite(id: string, hx: number, hy: number, angle: number, behind: boolean, mirrored: boolean) {
    const a = asset(this.set, id);
    if (a.kind !== "prop") return;
    const mpp = ((a.lengthHD ?? 1) * HD) / (a.lengthPx ?? a.w);
    const key = "p:" + id;
    let s = this.sprites.get(key);
    if (!s) {
      s = this.sprite(key, id, this.upper, 10);
      const pivot = new THREE.Group();
      this.upper.add(pivot);
      pivot.add(s.mesh);
      s.mesh.userData.pivot = pivot;
      s.mesh.castShadow = true;
      s.mesh.customDepthMaterial = cardDepthMaterial(this.texture(id));
      s.mesh.customDistanceMaterial = cardDistanceMaterial(this.texture(id));
    }
    const pivot = s.mesh.userData.pivot as THREE.Group;
    s.mesh.visible = true;
    this.used.add(s);
    pivot.position.set(hx, hy, behind ? Z.propBehind : Z.prop);
    pivot.rotation.z = angle - ((a.axisDeg ?? 0) * Math.PI) / 180;
    s.mesh.position.set((a.w / 2 - a.grip!.x) * mpp, (a.grip!.y - a.h / 2) * mpp, 0);
    s.mesh.scale.set(a.w * mpp * (a.noMirror && mirrored ? -1 : 1), a.h * mpp, 1);
    const ax = ((a.axisDeg ?? 0) * Math.PI) / 180, len = 0.86 * (a.lengthHD ?? 1) * HD;
    this.tip = { pivot, at: new THREE.Vector3(Math.cos(ax) * len, Math.sin(ax) * len, 0.02) };
  }

  update(f: RigFrame) {
    const { pose } = f;
    const geom = this.geom;
    const extras = f.extras ?? this.extras;
    const mirrored = f.facing === -1;
    // cylindrical billboard: turn about world Y towards the camera
    const cam = f.camera.position;
    this.root.position.copy(f.position);
    // a seated or mounted rig is drawn SEAT_BIAS nearer the lens and scaled about the lens by the same ratio: the
    // picture is unchanged, but the flat card no longer cuts into its own seat or mount, so its legs never vanish
    const d = f.position.distanceTo(cam);
    const k = pose.seatHip !== null && d > 2 * SEAT_BIAS ? (d - SEAT_BIAS) / d : 1;
    this.root.position.lerpVectors(cam, f.position, k);
    this.root.scale.setScalar(k);
    this.turn.rotation.y = Math.atan2(cam.x - f.position.x, cam.z - f.position.z);
    this.mirror.scale.x = mirrored ? -1 : 1;
    // lettering on the chest (a SWAT vest) must not read backwards: flip the torso back inside the mirrored rig
    this.card.mesh.scale.x = Math.abs(this.card.mesh.scale.x) * (mirrored && this.torsoNoMirror ? -1 : 1);
    this.card.mat.userData.uBand.value = mirrored && this.torsoNoMirror ? -1 : 1;

    if (f.view || asset(this.set, this.def.card).parts?.views) this.showView(f.view ?? "front");
    // from behind, the arms reach away from the lens: they and what they hold pass behind the body
    const behind = f.view === "back";

    // legs: keep the lowest foot on the ground, or use the seat height
    const L = geom.legSeg;
    const hipX = pose.hipX ?? 0.16;
    const foot = (a: [number, number]) => -(L * Math.cos(a[0]) + L * Math.cos(a[0] - a[1]));
    const hipH = pose.seatHip ?? -Math.min(foot(pose.leg.back), foot(pose.leg.front));
    this.body.position.set(pose.rootDx * HD, (hipH + pose.rootDy) * HD, 0);
    this.rocker.rotation.z = pose.rock;
    this.upper.position.y = pose.bob * HD;
    // the spine acts the emotion too: recoil on shock, hunch into rage, slump when tired (face.ts lean)
    const lean = pose.lean + (f.face?.lean ?? 0);
    this.upper.rotation.z = -lean;
    // squash and stretch (area kept), plus a ringing jolt when a startled or shouting face starts
    let sq = pose.squash ?? 0;
    if (f.face && JOLT.has(f.face.expr) && f.face.emoteT < 12) {
      const k = f.face.emoteT / 12;
      sq += 0.1 * Math.exp(-4 * k) * Math.cos(10 * k);
    } else if (f.face && f.face.emoteT < 12) {
      const k = f.face.emoteT / 12;
      sq += 0.04 * Math.exp(-4 * k) * Math.cos(10 * k); // smaller pop on every other face swap
    }
    const sy = Math.min(1.25, Math.max(0.8, 1 + sq));
    this.upper.scale.set(1 / sy, sy, 1);

    // a deep bend (over 50 degrees: seated, kneeling, crouching) gets a real knee; a walk stays a rubber-hose arc
    const kneeRound = (bend: number) => 1 - 0.8 * Math.min(1, Math.max(0, (Math.abs(bend) - 0.87) / 0.7));
    const leg = (limb: "backLeg" | "frontLeg", x: number, a: [number, number], z: number) => {
      const kx = x + L * Math.sin(a[0]), ky = -L * Math.cos(a[0]);
      const ex = kx + L * Math.sin(a[0] - a[1]), ey = ky - L * Math.cos(a[0] - a[1]);
      this.setLimb(limb, x * HD, pose.bob * HD * 0.3, kx * HD, ky * HD, ex * HD, ey * HD, 0.052 * HD, 0.042 * HD, z, kneeRound(a[1]));
    };
    if (pose.seatLegs && pose.seatHip !== null) {
      // seated like the reference: the thighs come out level from the front of the body, a corner at the knee, the
      // shins straight down to small feet flat on the floor (the shin reaches the floor whatever the leg length)
      const fx = geom.shoulderX * 0.85, floor = -(hipH + pose.rootDy) + 0.04;
      const seat = (limb: "backLeg" | "frontLeg", x: number, y: number, out: number, z: number) =>
        this.setLimb(limb, x * HD, y * HD, (x + out) * HD, (y - 0.02) * HD, (x + out + 0.04) * HD, floor * HD, 0.052 * HD, 0.048 * HD, z, 0.18);
      seat("backLeg", fx - 0.16, 0.07, 0.38, Z.backLimb);
      seat("frontLeg", fx, 0.04, 0.5, Z.frontLeg);
    } else {
      leg("backLeg", -hipX, pose.leg.back, Z.backLimb);
      leg("frontLeg", hipX, pose.leg.front, Z.frontLeg);
    }
    this.limbs.backLeg.mesh.visible = !pose.noBackLeg;
    if (this.fill) this.fill.backLeg.mesh.visible = !pose.noBackLeg;

    const A = geom.armSeg;
    const arm = (name: "backArm" | "frontArm", x: number, a: [number, number], z: number): [number, number] => {
      const sy = geom.shoulderY;
      const ex = x + A * Math.sin(a[0]), ey = sy - A * Math.cos(a[0]);
      const [hx, hy] = handPos(x, sy, a, A);
      this.setLimb(name, x * HD, sy * HD, ex * HD, ey * HD, hx * HD, hy * HD, 0.047 * HD, 0.064 * HD, z, 1, !!this.fists);
      if (this.fists) {
        // the steel fist sits past the wrist, turned along the forearm
        const m = name === "backArm" ? this.fists.back : this.fists.front;
        const dx = hx - ex, dy = hy - ey, l = Math.hypot(dx, dy) || 1;
        const w = 0.32 * HD, hh = w * 1.25;
        m.position.set((hx + (dx / l) * 0.1) * HD, (hy + (dy / l) * 0.1) * HD, z + 0.0016);
        m.rotation.z = -Math.atan2(dx, dy);
        m.scale.set(w, hh, 1);
        m.renderOrder = (name === "backArm" ? this.limbs.backArm.mesh.renderOrder : 12) + 1;
        m.visible = !pose.noArms;
      }
      return [hx * HD, hy * HD];
    };
    this.limbs.backArm.mesh.renderOrder = pose.backArmFront ? 11 : 0;
    const handBack = arm("backArm", -geom.shoulderX, pose.arm.back, pose.backArmFront ? Z.frontArm - 0.001 : Z.backLimb);
    this.limbs.frontArm.mesh.renderOrder = behind ? 0 : 12;
    const handFront = arm("frontArm", geom.shoulderX, pose.arm.front, behind ? Z.backLimb : Z.frontArm);
    const palm = f.palm ?? 0;
    if (palm > 0.01 || this.palmMesh) {
      if (!this.palmMesh) {
        const mat = cardMaterial(handTexture("open"));
        mat.color.set("#121212"); // the limb ink
        this.palmMesh = new THREE.Mesh(PLANE, mat);
        this.palmMesh.frustumCulled = false;
        this.upper.add(this.palmMesh);
      }
      const m = this.palmMesh, [ehx, ehy] = handPos(geom.shoulderX, geom.shoulderY, pose.arm.front, A);
      const ex = geom.shoulderX + A * Math.sin(pose.arm.front[0]), ey = geom.shoulderY - A * Math.cos(pose.arm.front[0]);
      const dx = ehx - ex, dy = ehy - ey, l = Math.hypot(dx, dy) || 1;
      // the wrist twist: narrows toward edge-on at 1.5 with the fingers curling (turning a bulb), the back past it (mirrored)
      const pointing = palm >= 3.5, tw = pointing ? 1 : Math.cos(Math.PI * (palm - 1)), w = 0.34 * HD * (this.def.palmScale ?? 1);
      const mat = m.material as THREE.MeshLambertMaterial, tex = handTexture(pointing ? "point" : Math.abs(tw) < 0.55 ? "curl" : "open");
      if (mat.map !== tex) mat.map = tex;
      m.visible = palm > 0.01 && !pose.noArms && !behind;   // a back view hides the front hand's palm
      m.position.set((ehx + (dx / l) * 0.1) * HD, (ehy + (dy / l) * 0.1) * HD, Z.frontArm + 0.0016);
      m.rotation.z = -Math.atan2(dx, dy);
      const sx = Math.max(0.35, Math.abs(tw)) * Math.sign(tw || 1);
      m.scale.set(w * sx, w * 1.25, 1);
      m.renderOrder = 13;
    }
    this.limbs.backArm.mesh.visible = this.limbs.frontArm.mesh.visible = !pose.noArms;
    if (this.fill) {
      this.fill.backArm.mesh.visible = this.fill.frontArm.mesh.visible = !pose.noArms;
      this.fill.backArm.mesh.renderOrder = this.limbs.backArm.mesh.renderOrder + 0.5;
      this.fill.frontArm.mesh.renderOrder = this.limbs.frontArm.mesh.renderOrder + 0.5;
    }
    if (this.fists) this.fists.back.renderOrder = this.limbs.backArm.mesh.renderOrder + 1;
    this.hand = handFront;
    this.handB = handBack;
    this.propGap = null;

    for (const s of this.sprites.values()) s.mesh.visible = false;
    for (const m of this.halos) m.visible = false;
    this.used.clear();

    // face
    const card = asset(this.set, this.def.card);
    const face = card.face;
    // the head takes back half of a body lean, so a leaning character still looks at what it leans toward
    this.head.rotation.z = pose.headTilt + 0.5 * lean;
    const maskOn = f.masked && !!this.def.mask && !this.def.maskShowsFace && pose.maskLift < 0.55;
    if (face && f.face && !maskOn && !behind) {
      const fs = f.face;
      const sc = face.featureScale;
      // faceDx is authored in screen terms (+ = toward screen right); the mirror group flips x for facing -1
      const shift = (f.facing === 0 ? 0 : 0.1) + (pose.faceDx ?? 0) * (mirrored ? -1 : 1) + fs.jitter[0];
      const look = 0.05 * f.look * (mirrored ? -1 : 1);
      const lead = (f.eyeLead ?? 0) * (mirrored ? -1 : 1);
      const dy = (pose.faceDy ?? 0) + fs.jitter[1];
      const eyeY = -face.eyesY + dy, browY = -face.browsY + dy + fs.browLift, mouthY = -face.mouthY + dy;
      // a turned face reads round: eyes closer together, the far eye and brow narrower
      const turn = Math.min(1, Math.abs(shift) / 0.2);
      const far = (side: -1 | 1) => (side * shift < 0 ? 1 - 0.28 * turn : 1);
      // a mask or glasses with eye holes sets the eye spacing; otherwise the expression's own (times eyeSpread)
      const holed = extras.map((id) => this.set.assets[id]).find((x) => x?.holes?.length === 2 && x.widthFrac);
      const spread = holed
        ? (Math.abs(holed.holes![1][0] - holed.holes![0][0]) / 2) * (holed.widthFrac! / holed.w)
        : fs.eyeSpread * (this.def.eyeSpread ?? 1) * (1 - 0.18 * turn);
      // a mask's eye holes do not move, so its eyes never lead (CHARACTERS.md masks)
      const eyesX = look + (holed ? 0 : lead);
      // in profile: the near eye and brow only, and a narrow mouth at the front of the head
      const side = f.view === "side";
      if (!side) this.feature("eyeL", fs.eyeL, shift - spread + eyesX, eyeY, false, sc, Z.face, far(-1));
      this.feature("eyeR", fs.eyeR, shift + spread + eyesX + (side ? 0.16 : 0), eyeY, fs.mirrorEyeR, sc, Z.face, far(1));
      this.glowEyes(f.eyeGlow ?? 0, side ? [shift + spread + eyesX + 0.16] : [shift - spread + eyesX, shift + spread + eyesX], eyeY, sc);
      if (!side) this.feature("browL", fs.browL, shift - spread, browY, false, sc, Z.face, far(-1));
      this.feature("browR", fs.browR, shift + spread + (side ? 0.16 : 0), browY, fs.mirrorBrowR, sc, Z.face, far(1));
      // a mask with a mouth slot: the drawn mouth moves into the slot (the mask is drawn over the face)
      const mh = holed?.mouthHole;
      const per = holed ? holed.widthFrac! / holed.w : 0;
      const a0 = holed?.anchor ?? { x: (holed?.w ?? 0) / 2, y: (holed?.h ?? 0) / 2 };
      const mx = mh ? shift + (mh.x - a0.x) * per : shift + (side ? 0.5 : 0), my = mh ? eyeY - (mh.y - a0.y) * per : mouthY;
      if (fs.talk) this.talkMouth(fs.talk, mx, my, sc, mh && mh.w * per, side ? 0.6 : 1);
      else this.feature("mouth", fs.mouth, mx, my, false, sc, Z.face, side ? 0.6 : 1);
      for (const id of extras) {
        const x = this.set.assets[id];
        if (!x) continue;
        if (x.slot === "glasses") this.extraSprite(id, shift, eyeY, Z.extra);
        else if (x.slot === "beard") this.extraSprite(id, shift * 0.5, -0.95 + dy, Z.extra);
        else this.extraSprite(id, shift, -(face.mouthY - 0.17) + dy, Z.extra, (x.widthFrac ?? 1) * (this.def.mstScale ?? 1));
      }
      this.emotes(fs, mirrored);
    }

    // head mask: on the head, following the lifting hand, then crumpled in the hand
    if (f.masked && this.def.mask) {
      const r = HD / 2;
      if (pose.maskLift < 0.55) {
        const start = poseFor("unmask", 0, 0, geom);
        const [x0, y0] = handPos(geom.shoulderX, geom.shoulderY, start.arm.front, A);
        const dx = pose.maskLift > 0 ? handFront[0] - x0 * HD : 0;
        const dy = pose.maskLift > 0 ? handFront[1] - y0 * HD : 0;
        this.extraSprite(this.def.mask, dx / r, 0.04 + dy / r, Z.extra + 0.001, undefined, -0.5 * pose.maskLift);
      } else {
        this.extraSprite("sack_mask_hand", handFront[0] / r, handFront[1] / r - 0.9, Z.frontArm - 0.001, undefined, 0.15, this.upper);
      }
    }

    // hat off: the hat leaves the head for the front hand, then comes down to the lap
    if (this.hatPart) {
      const art = this.texture(f.hat ?? this.hatId!);
      if (this.hatPart.mat.map !== art) this.hatPart.mat.map = art;
      const m = this.hatPart.mesh, k = f.hatOff ?? 0;
      if (k <= 0) {
        if (m.parent !== this.head) {
          this.head.add(m);
          m.position.copy(this.hatHome);
          m.rotation.z = 0;
        }
      } else {
        if (m.parent !== this.upper) this.upper.add(m);
        const sx = this.head.position.x + this.hatHome.x, sy = this.head.position.y + this.hatHome.y;
        const mx = handFront[0], my = handFront[1] + 0.25 * HD, lx = 0.55 * HD, ly = 0.05 * HD;
        const u = k < 0.5 ? k * 2 : (k - 0.5) * 2, e = u * u * (3 - 2 * u);
        const [ax, ay, bx, by] = k < 0.5 ? [sx, sy, mx, my] : [mx, my, lx, ly];
        m.position.set(ax + (bx - ax) * e, ay + (by - ay) * e, Z.extra + 0.002);
        m.rotation.z = -0.6 * k;
      }
    }
    // held prop
    this.tip = null;
    if (f.prop && !pose.noArms) {
      const a = asset(this.set, f.prop);
      const def = a.axis === "upright_top" ? -Math.PI / 2 : a.axis === "center" ? 0 : -1.05;
      const hold = !pose.prop ? { hand: "front" as const, angle: def } : pose.prop.rel ? { ...pose.prop, angle: def + pose.prop.angle } : pose.prop;
      const [hx, hy] = hold.at ? [hold.at[0] * HD, hold.at[1] * HD] : hold.hand === "front" ? handFront : handBack;
      this.propSprite(f.prop, hx, hy, hold.angle, !!hold.behind || behind, mirrored);
      // contact = a hand anywhere on the prop's shaft (a lute neck, a broom handle), not only at the grip point
      const len = (a.lengthHD ?? 1) * HD, ux = Math.cos(hold.angle), uy = Math.sin(hold.angle);
      const gap = ([x, y]: [number, number]) => {
        const s = Math.min(len, Math.max(-0.2 * len, (x - hx) * ux + (y - hy) * uy));
        return Math.hypot(x - hx - s * ux, y - hy - s * uy);
      };
      this.propGap = Math.min(gap(handFront), gap(handBack)) * this.scale;
    }
    if (pose.lap && !pose.noArms) this.propSprite(pose.lap.id, pose.lap.at[0] * HD, pose.lap.at[1] * HD, pose.lap.angle, false, mirrored);

    const boost = f.boost ?? [1, 1, 1];
    for (const p of [this.card, this.headPart, this.hatPart]) p?.mat.color.setRGB(boost[0], boost[1], boost[2]);
    const tint = f.face?.tint;
    const ut = (this.headPart ?? this.card).mat.userData.uTint.value;
    if (tint && !maskOn) {
      const c = new THREE.Color(tint[0]);
      ut.set(c.r, c.g, c.b, tint[1]);
    } else ut.w = 0;
    for (const s of this.used) s.mat.color.setRGB(boost[0], boost[1], boost[2]);
    this.blobMat.opacity = f.blob;
    this.blobMat.map = f.flat ? discTexture() : blobTexture();
    if (f.flat) this.root.traverse(blendEdges);
  }

  private emotes(fs: FaceState, mirrored: boolean) {
    const t = fs.emoteT;
    const e = fs.emote;
    if (!e) return;
    if (e === "sweat_drop") {
      this.feature("em", e, 0.92, 0.55 - 0.12 * ((t % 20) / 20), false, 1, Z.emote);
    } else if (e === "steam_puff") {
      const u = t % 20;
      const s = u < 14 ? Math.sin((Math.PI * (u + 1)) / 15) : 0;
      if (s > 0.05) {
        const id = Math.floor(t / 20) % 2 ? "steam_puff_2" : "steam_puff";
        this.feature("emL", id, -1.35 - 0.2 * (u / 14), 0.15 + 0.2 * (u / 14), true, s, Z.emote);
        this.feature("emR", id, 1.35 + 0.2 * (u / 14), 0.15 + 0.2 * (u / 14), false, s, Z.emote);
      }
    } else if (e === "tear_stream") {
      const pulse = 1 + 0.08 * Math.sin(t * 0.9);
      this.feature("emL", e, -0.36, -0.42, false, pulse, Z.emote);
      this.feature("emR", e, 0.36, -0.42, true, pulse, Z.emote);
      const u = (t % 12) / 12;
      this.feature("emD", "tear_drop", (Math.floor(t / 12) % 2 ? 1 : -1) * (0.55 + 0.25 * u), -0.55 - 0.7 * u, false, 0.8, Z.emote);
    } else if (e === "zzz") {
      // snores rise straight up in the world and read upright, whichever way the head lies
      const rot = -(this.rocker.rotation.z + this.upper.rotation.z + this.head.rotation.z), c = Math.cos(rot), s = Math.sin(rot);
      for (const i of [0, 1]) {
        const u = ((t + i * 38) % 75) / 75, slot = "em" + i;
        const x = 0.25 * Math.sin(u * 5), y = 1.15 + 1.1 * u;
        this.feature(slot, e, x * c - y * s, x * s + y * c, mirrored, 1.5 * Math.sin(Math.PI * Math.min(1, u * 1.02)), Z.emote);
        this.sprites.get(slot + ":" + e)!.mesh.rotation.z = rot;
      }
    } else {
      this.feature("em", e, 0.95, 1.05, false, Math.min(1, (t + 2) / 4), Z.emote);
    }
  }

  /** world position of a hand (after update; the front one by default): lantern light, handed-over items, a charged fist */
  handWorld(out = new THREE.Vector3(), which: "front" | "back" = "front") {
    this.root.updateMatrixWorld(true);
    const h = which === "back" ? this.handB : this.hand;
    return this.upper.localToWorld(out.set(h[0], h[1], 0.05));
  }

  /** world position of the held prop's working end (after update), or null with empty hands */
  tipWorld(out = new THREE.Vector3()) {
    if (!this.tip) return null;
    this.root.updateMatrixWorld(true);
    return this.tip.pivot.localToWorld(out.copy(this.tip.at));
  }

  /** QA probe points (after update): head centre, bare head top, card top (hat, plume) and chest, world space */
  qaPoints() {
    this.root.updateMatrixWorld(true);
    const card = asset(this.set, this.def.card);
    const mpp = HD / (2 * card.head!.r);
    return {
      head: this.head.localToWorld(new THREE.Vector3()),
      top: this.head.localToWorld(new THREE.Vector3(0, HD / 2, 0)),
      // the ingest trims the card to its alpha box, so the card's top edge is the hat or plume tip
      bounds: this.upper.localToWorld(new THREE.Vector3((card.w / 2 - card.head!.cx) * mpp, card.hipY! * mpp, Z.card)),
      chest: this.upper.localToWorld(new THREE.Vector3(0, 0.6 * this.geom.shoulderY * HD, 0)),
    };
  }

  /** world position of the head centre (after update) */
  headWorld(out = new THREE.Vector3()) {
    this.root.updateMatrixWorld(true);
    return this.head.getWorldPosition(out);
  }
}

/** world feet-to-head height for camera framing before any rig exists */
export const heightOf = (def: CharacterDef, set: AssetSet) => {
  const card = asset(set, def.card);
  const build = def.build ?? card.build ?? "adult";
  return (legsOf(card, build, def.legs) + geomOf(card, build).headY + 0.5) * HD * BUILD_SCALE[build] * (def.scale ?? 1);
};

export const allExpressionNames = Object.keys(expressions.expressions);

/** declarative wrapper for simple one-off scenes (style test, atlas bake) */
export const Cutout2D: React.FC<{ def: CharacterDef; set: AssetSet; bank: TextureBank; frame: RigFrame }> = ({ def, set, bank, frame }) => {
  const rig = useMemo(() => new CutoutRig(def, set, bank), [def, set, bank]);
  rig.update(frame);
  return <primitive object={rig.root} dispose={null} />;
};
