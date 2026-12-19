// The 3D picture of one frame: location set, cutout actors, far crowd, objects, particles, camera, light, post.
// All scene objects are cached and re-posed during render; nothing accumulates between frames.
import React, { useMemo } from "react";
import * as THREE from "three";
import { getInputProps, useVideoConfig } from "remotion";
import { useThree } from "@react-three/fiber";
import { PostChain } from "../../composition/PostChain";
import type { Tier } from "../../shot/types";
import { CutoutRig, characterTextures, featureTextures, RigFrame } from "../cutout/Cutout2D";
import { CrowdAtlasData, CrowdField } from "../cutout/CrowdAtlas";
import { ArmyField } from "../cutout/Army";
import { blendPose, poseFor, speedOf, withCarry } from "../cutout/poses";
import { blinkFace, faceAt } from "../cutout/face";
import { moodMouth } from "../cutout/visemes";
import { applyFaceParts, applyParts, eyeLeadAt, numAt } from "../cutout/parts";
import { HD, AssetSet, Pose } from "../cutout/types";
import { cardDepthMaterial } from "../cutout/materials";
import { blobTexture, discTexture } from "../cutout/textures";
import { createMaterials, Mats, Piece, WIND, WorldCtx, WorldState, WORLD_TEXTURES } from "../world/materials";
import { buildLocation, SET_CARDS, setOf } from "../world/WorldKit";
import { flatLayerIds } from "../world/FlatStage";
import { SET_MODELS } from "../world/models";
import { applyLight3, createRig3, keyed, LIGHTS3, mixLight3 } from "../world/lights";
import { twoTone } from "../../look/shade";
import { buildVfx, createLantern, VfxEvent } from "../world/Vfx";
import { buildCoinRain, buildGlobe, buildGoldRock, buildMark, PathAt, trailDashes } from "../world/inserts";
import { buildPlow } from "../world/Plow";
import { buildDrip, buildFlame } from "../world/Flame";
import { buildBomb } from "../world/Bomb";
import { buildPortal } from "../world/Portal";
import { buildCidObject, CID_TYPES } from "../world/CidObjects";
import { buildBeam } from "../world/Beam";
import { buildMagicObject, MAGIC_TYPES } from "../world/HaveliObjects";
import { buildLamp } from "../world/Lamp";
import { buildDesertObject, DESERT_TEXTURES } from "../world/DesertObjects";
import { ANCHORS } from "../world/anchors";
import { evalCamera, placeCamera } from "../camera/moves";
import { ACTION_PROPS, AUTO_PROP, glanceAt, motionAt, overlayAt, ResolvedActor, ResolvedEpisode, ResolvedShot, shotAtFrame, trackAt, whipYawAt } from "./resolve";
import { cameraInside, occluderOf, qaLog } from "../qa/telemetry";

const UP = new THREE.Vector3(0, 1, 0);
/** `--props='{"qa":true}'` (qa_stills.mjs) logs each speaking actor's head position per frame */
const QA = !!(getInputProps() as { qa?: boolean }).qa;
/** scratch camera for motion-blur probes */
const probe = new THREE.PerspectiveCamera();
import type { V3Assets } from "./useAssets";

/** every texture the episode can show */
export const episodeTextures = (ep: ResolvedEpisode, set: AssetSet): string[] => {
  const ids = [...WORLD_TEXTURES, ...featureTextures(set), "farm_backdrop", "town_square_backdrop", "mars_surface_backdrop", ...Object.values(ACTION_PROPS) as string[]];
  for (const c of Object.values(ep.def.cast)) ids.push(...characterTextures(c, set));
  for (const s of ep.shots) {
    ids.push(`${s.def.location}_backdrop`); // a new location's painted panorama (kept only if the asset exists)
    if (s.def.location.startsWith("flat_")) ids.push(...flatLayerIds(s.def.location));
    ids.push(...(SET_MODELS[setOf(s.def.location)] ?? []), ...(SET_CARDS[setOf(s.def.location)] ?? []));
    for (const a of s.actors) for (const [, p] of a.prop) if (p && p !== AUTO_PROP) ids.push(p);
    for (const a of s.actors) for (const [, h] of a.hat) if (h) ids.push(h);
    for (const a of s.actors) for (const [, e] of a.extras) if (e) ids.push(...e);
    for (const o of s.objects) if (o.def.type === "prop") ids.push(o.def.id, ...(o.def.swap ? [o.def.swap.id] : []));
    if (s.army) ids.push(...s.army.cards, ...(s.army.banners ? ["prop_banner"] : []));
    if (s.objects.some((o) => o.def.type === "lantern")) ids.push("prop_lantern");
    if (s.objects.some((o) => o.def.type === "worm_chair")) ids.push("prop_worm_chair_sad", "prop_worm_chair_spit", "prop_worm_chair_empty");
    if (s.objects.some((o) => o.def.type === "worm_spin" || o.def.type === "worm_rise")) ids.push(...DESERT_TEXTURES);
  }
  return ids.filter((id) => set.assets[id]);
};

type ActorState = { pos: THREE.Vector3; pose: Pose; rig: Omit<RigFrame, "camera" | "renderHeight" | "blob"> };

/** 0..1 hat travel: 12 frames after the latest hatOff key (1 = in the lap), 0 while it is on */
const hatOffAt = (track: [number, boolean][], frame: number): number => {
  let k = 0;
  for (const [f, on] of track) if (f <= frame) k = on ? Math.min(1, (frame - f) / 12) : 0;
  return k;
};

const actorState = (a: ResolvedActor, frame: number, rig: CutoutRig): ActorState => {
  let i = 0;
  while (i + 1 < a.segments.length && a.segments[i + 1].from <= frame) i++;
  const seg = a.segments[i];
  const t = Math.max(0, frame - seg.from);
  const move = motionAt(a.start, a.motions, frame);
  const carrying = trackAt(a.carry, frame);
  const pose = (idx: number, at: number): Pose => {
    const s = a.segments[idx];
    const local = Math.max(0, at - s.from);
    const stride = s.action === "walk" || s.action === "run" || s.action === "sneak" ? s.action : null;
    const m = motionAt(a.start, a.motions, at);
    const dist = stride ? m.travelled / (HD * rig.scale) + (m.moving ? 0 : local * speedOf(stride)) : 0;
    const params = stride && trackAt(a.facing, at) === 0 ? { ...s.params, frontal: true } : s.params;
    const p = poseFor(s.action, local, a.seed, rig.geom, params, dist);
    return carrying && stride ? withCarry(p, local, a.seed, rig.geom) : p;
  };
  let p = pose(i, frame);
  const blend = seg.blend ?? 4;
  if (i > 0 && t < blend && seg.action !== "unmask") p = blendPose(pose(i - 1, seg.from - 1), p, (t + 1) / (blend + 1), rig.geom.legSeg);
  applyParts(p, a.parts, frame, rig.geom);
  const face = faceAt(a.expr, frame, a.seed);
  applyFaceParts(face, a.parts, frame);
  const talk = a.talk?.[frame];
  if (talk) face.talk = moodMouth(talk, face.expr);
  blinkFace(face, a.expr, a.parts.blink, frame, a.seed);

  const authored = trackAt(a.prop, frame);
  const prop = authored === AUTO_PROP ? (carrying ? "prop_shovel" : ACTION_PROPS[seg.action] ?? null) : authored;
  const pos = new THREE.Vector3(...move.pos);
  const look = trackAt(a.look, frame), glance = glanceAt(a.facing, frame);
  return {
    pos,
    pose: p,
    rig: {
      position: pos,
      facing: trackAt(a.facing, frame),
      view: trackAt(a.view, frame),
      pose: p,
      face,
      masked: trackAt(a.mask, frame),
      extras: trackAt(a.extras, frame),
      hatOff: hatOffAt(a.hatOff, frame),
      hat: trackAt(a.hat, frame),
      prop,
      look: look + (glance.target - look) * glance.k,
      eyeLead: eyeLeadAt(a.parts, frame),
      eyeGlow: numAt(a.parts.glow, frame),
      palm: numAt(a.parts.palm, frame),
      boost: null,
    },
  };
};

/** a library prop as a free card in the world (lies flat or faces the camera) */
/** contact-blob materials of grounded props: Stage sets their opacity from the light preset each frame */
const PROP_BLOBS: THREE.MeshBasicMaterial[] = [];

const propCard = (mats: Mats, id: string, length: number | undefined, turn: number, flat: boolean, grounded = false, unlit = false) => {
  const rec = mats.set.assets[id];
  const tex = mats.bank.get(id);
  const root = new THREE.Group();
  if (!rec || !tex) return root;
  const mpp = (length ?? (rec.lengthHD ?? 1) * HD) / (rec.lengthPx ?? Math.max(rec.w, rec.h));
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(rec.w * mpp, rec.h * mpp), unlit
    ? new THREE.MeshBasicMaterial({ map: tex, transparent: true, alphaTest: 0.02, side: THREE.DoubleSide, fog: false, toneMapped: false })
    : new THREE.MeshStandardMaterial({ map: tex, alphaTest: 0.5, side: THREE.DoubleSide, roughness: 0.9 }));
  mesh.customDepthMaterial = cardDepthMaterial(tex);
  mesh.castShadow = true;
  mesh.rotation.z = (turn * Math.PI) / 180;
  if (flat) {
    mesh.rotation.x = -Math.PI / 2;
    mesh.position.y = 0.012;
  } else mesh.position.y = (rec.h * mpp) / 2;
  root.add(mesh);
  if (grounded && !flat) {
    const mat = new THREE.MeshBasicMaterial({ map: unlit ? discTexture() : blobTexture(), color: "#000000", transparent: true, depthWrite: false, opacity: 0.3 });
    PROP_BLOBS.push(mat);
    const blob = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), mat);
    blob.rotation.x = -Math.PI / 2;
    blob.position.y = 0.006;
    blob.scale.set(rec.w * mpp * 0.8, rec.w * mpp * 0.3, 1);
    root.add(blob);
  }
  return root;
};

type ShotThing = { piece: Piece; billboard?: boolean; lantern?: THREE.Vector3 };

const buildStage = (ep: ResolvedEpisode, assets: V3Assets, atlas: CrowdAtlasData | null, tier: Tier) => {
  const world = new THREE.Group();
  const mats = createMaterials(assets.set, assets.bank, assets.models);
  const light = createRig3(tier === "draft" ? "draft" : "final");
  world.add(light.group);
  const lantern = createLantern();
  world.add(lantern.root);

  const current = { events: [] as VfxEvent[] };
  const vfx = buildVfx(() => current.events);
  world.add(vfx.root);

  const sets = new Map<string, Piece>();
  const location = (id: string) => {
    const key = setOf(id);
    let p = sets.get(key);
    if (!p) {
      p = buildLocation(mats, key, { signText: ep.def.signText, priceText: ep.def.priceText, holes: () => ep.holes });
      // two-tone light on every lit set material (shade.ts): coloured shade at half the lit value, soft terminator
      p.root.traverse((o) => {
        const mesh = o as THREE.Mesh;
        if (!mesh.isMesh) return;
        for (const m of Array.isArray(mesh.material) ? mesh.material : [mesh.material])
          if (m instanceof THREE.MeshStandardMaterial || m instanceof THREE.MeshLambertMaterial || m instanceof THREE.MeshPhongMaterial) twoTone(m);
      });
      sets.set(key, p);
      world.add(p.root);
    }
    return p;
  };

  const rigs = new Map<string, CutoutRig>();
  const rig = (a: ResolvedActor) => {
    let r = rigs.get(a.id);
    if (!r) {
      r = new CutoutRig(ep.def.relight && a.character.relight === undefined ? { ...a.character, relight: true } : a.character, assets.set, assets.bank);
      rigs.set(a.id, r);
      world.add(r.root);
    }
    return r;
  };

  const crowds = new Map<string, CrowdField>();
  const crowd = (shot: ResolvedShot) => {
    if (!atlas || !shot.crowd.length) return null;
    let c = crowds.get(shot.id);
    if (!c) {
      c = new CrowdField(atlas, shot.crowd);
      crowds.set(shot.id, c);
      world.add(c.mesh);
    }
    return c;
  };

  const armies = new Map<string, ArmyField>();
  const army = (shot: ResolvedShot) => {
    if (!shot.army) return null;
    let a = armies.get(shot.id);
    if (!a) {
      const cards = shot.army.cards.map((id) => {
        const tex = assets.bank.get(id);
        if (!tex) throw new Error(`shot ${shot.id}: army card "${id}" was not preloaded`);
        return { rec: assets.set.assets[id], image: tex.image as CanvasImageSource };
      });
      const flag = assets.bank.get("prop_banner");
      const banner = flag && assets.set.assets.prop_banner ? { rec: assets.set.assets.prop_banner, image: flag.image as CanvasImageSource } : undefined;
      a = new ArmyField(shot.army, cards, banner);
      armies.set(shot.id, a);
      world.add(a.root);
    }
    return a;
  };

  /** world position of each actor's hands this frame (beams start there); set by the actor loop */
  const hands = new Map<string, { front: THREE.Vector3; back: THREE.Vector3; tip: THREE.Vector3 }>();
  const things = new Map<string, ShotThing[]>();
  const objects = (shot: ResolvedShot) => {
    let list = things.get(shot.id);
    if (list) return list;
    const unlit = shot.def.light === "flat";
    list = shot.objects.map((o): ShotThing => {
      const def = o.def;
      const root = new THREE.Group();
      root.position.set(...o.at);
      let inner: Piece;
      let thing: Partial<ShotThing> = {};
      if (def.type === "gold_rock") {
        inner = buildGoldRock(() => ({ peelAt: o.frame }));
        inner.root.scale.setScalar(def.scale ?? 1);
      } else if (def.type === "coin_rain") {
        inner = buildCoinRain(mats, () => ({ from: o.frame ?? shot.start, count: def.count, height: def.height, spread: def.spread, boxes: def.boxes, mouth: def.mouth, every: def.every }));
      } else if (def.type === "plow") {
        inner = buildPlow(mats, () => ({ breakAt: o.frame, bounce: def.bounce }));
        root.scale.x = def.facing ?? 1;
      } else if (def.type === "prop" && o.path) {
        // the card moves inside a group that stays at the origin, so the trail can stay put
        root.position.set(0, 0, 0);
        const card = new THREE.Group();
        card.add(propCard(mats, def.id, def.length, def.turn ?? 0, !!def.flat, false, unlit));
        const step = def.swap ? propCard(mats, def.swap.id, def.length, def.turn ?? 0, !!def.flat, false, unlit) : null;
        if (step) card.add(step);
        if (def.flip) card.scale.x = -1;
        root.add(card);
        const path = new PathAt(o.path);
        const dashes = def.trail ? trailDashes(path) : null;
        if (dashes) root.add(dashes.root);
        const from = o.frame!, to = o.out!;
        inner = {
          root: new THREE.Group(),
          update: (ctx) => {
            const u = Math.min(1, Math.max(0, (ctx.frame - from) / Math.max(1, to - from)));
            const e = def.linear ? u : u * u * (3 - 2 * u);
            card.position.copy(path.at(e));
            if (step) {
              step.visible = u < 1 && Math.floor((ctx.frame - from) / def.swap!.every) % 2 === 1;
              card.children[0].visible = !step.visible;
            }
            if (def.spin) for (const c of card.children) c.children[0].rotation.z = ((def.turn ?? 0) * Math.PI) / 180 - 2 * Math.PI * def.spin * u;
            if (!def.flat) card.rotation.y = Math.atan2(ctx.camera.position.x - card.position.x, ctx.camera.position.z - card.position.z);
            dashes?.show(e);
          },
        };
      } else if (def.type === "prop") {
        const card = propCard(mats, def.id, def.length, def.turn ?? 0, !!def.flat, o.at[1] < 0.05, unlit);
        if (def.flip) card.scale.x = -1;
        inner = { root: card };
        if (def.sway) {
          const ph = o.at[0] * 0.7 + o.at[2] * 0.4;
          inner.update = (ctx) => { card.rotation.z = 0.05 * Math.sin(ctx.frame / 22 + ph) + 0.02 * Math.sin(ctx.frame / 9 + ph * 2) - 0.12 * (ctx.state.gust ?? 0); };
        }
        thing = { billboard: !def.flat };
      } else if (def.type === "mark") {
        inner = buildMark(def, o.frame ?? shot.start, o.out);
        thing = { billboard: !def.flat };
      } else if (def.type === "globe") {
        inner = buildGlobe(mats, def.radius ?? 0.2);
      } else if (def.type === "flame") {
        inner = buildFlame(() => ({ from: o.frame, bloom: o.bloom, out: o.out, scale: def.scale, color: def.color }));
      } else if (def.type === "drip") {
        inner = buildDrip(() => ({ from: o.frame ?? shot.start, every: def.every ?? 12, fall: def.fall ?? 0.3, color: def.color, count: def.count }));
      } else if (def.type === "bomb") {
        inner = buildBomb(() => ({ from: o.frame, scale: def.scale }));
      } else if (def.type === "portal") {
        inner = buildPortal(def, o.fr!, shot.end);
      } else if (def.type === "beam") {
        inner = buildBeam(def, o.fr!, () => (hands.get(def.actor) ? hands.get(def.actor)![def.hand ?? "front"] : null), o.to);
      } else if ((MAGIC_TYPES as readonly string[]).includes(def.type)) {
        inner = buildMagicObject(o);
      } else if ((CID_TYPES as readonly string[]).includes(def.type)) {
        inner = buildCidObject(mats, o)!;
      } else if (def.type === "lamp") {
        const rel = (p: number[]) => new THREE.Vector3(p[0] - o.at[0], p[1] - o.at[1], p[2] - o.at[2]);
        inner = buildLamp({
          path: (o.path ?? [o.at]).map(rel), from: o.fr!.from, until: o.fr!.until, on: o.fr!.on,
          color: def.color ?? "#ffcf8a", intensity: def.intensity ?? 12, distance: def.distance ?? 9, shadow: def.shadow ?? true,
          swing: def.swing, bulb: def.bulb ?? 0.09, post: !!def.post && !def.to,
        });
      } else if (def.type === "thumper" || def.type === "worm_spin" || def.type === "worm_rise") {
        inner = buildDesertObject(mats, o)!;
      } else {
        inner = { root: propCard(mats, "prop_lantern", undefined, 0, false) };
        thing = { billboard: true, lantern: new THREE.Vector3(o.at[0], o.at[1] + 0.22, o.at[2] + 0.12) };
      }
      root.add(inner.root);
      world.add(root);
      return { piece: { root, update: inner.update }, ...thing };
    });
    things.set(shot.id, list);
    return list;
  };

  return { world, light, lantern, vfx, current, sets, location, rig, rigs, crowd, crowds, army, armies, objects, things, hands };
};

/** the camera of `shot` on its local frame `lf`: moves, impact shake and whip pans */
export const cameraAt = (ep: ResolvedEpisode, shot: ResolvedShot, lf: number, aspect: number, fps: number) => {
  const s = evalCamera(shot.def.camera, shot.moves, {
    frame: lf,
    shotLength: shot.end - shot.start,
    fps,
    aspect,
    actorX: (id, f) => {
      const a = shot.actors.find((x) => x.id === id);
      if (a) return motionAt(a.start, a.motions, shot.start + f).pos[0];
      const o = shot.objects.find((x) => x.def.type === "prop" && x.def.id === id);
      if (!o) return 0;
      if (!o.path) return o.at[0];
      const u = Math.min(1, Math.max(0, (shot.start + f - o.frame!) / Math.max(1, o.out! - o.frame!)));
      return new PathAt(o.path).at(o.def.type === "prop" && o.def.linear ? u : u * u * (3 - 2 * u)).x;
    },
  });
  // impact shake: flips direction every frame for 6-8 frames, damped, deterministic, and part of camAt so the
  // motion blur sees it
  for (const k of shot.shakes) {
    const n = shot.start + lf - k.frame;
    if (n < 0 || n >= k.frames) continue;
    const m = k.amp * (1 - n / k.frames) * (Math.floor(n) % 2 ? -1 : 1);
    const right = s.target.clone().sub(s.pos).cross(UP).normalize();
    const off = right.multiplyScalar(m).add(new THREE.Vector3(0, m * 0.6 * (Math.floor(n / 2) % 2 ? -1 : 1), 0));
    s.pos.add(off);
    s.target.add(off);
  }
  const yaw = whipYawAt(ep, shot.start + lf);
  if (yaw) s.target.sub(s.pos).applyAxisAngle(UP, (-yaw * Math.PI) / 180).add(s.pos);
  return s;
};

export const Stage: React.FC<{ ep: ResolvedEpisode; assets: V3Assets; atlas: CrowdAtlasData | null; frame: number; tier: Tier }> = ({ ep, assets, atlas, frame, tier }) => {
  const { width, height, fps } = useVideoConfig();
  const { camera, scene } = useThree();
  const stage = useMemo(() => buildStage(ep, assets, atlas, tier), [ep, assets, atlas, tier]);
  const cam = camera as THREE.PerspectiveCamera;

  const shot = shotAtFrame(ep, frame);
  const def = shot.def;
  const local = frame - shot.start;
  const switched = def.then && shot.thenAt !== undefined && frame >= shot.thenAt ? def.then : null;
  if (!LIGHTS3[def.light]) throw new Error(`shot ${shot.id}: unknown light "${def.light}"`);
  // the key light is turned to this setup's base camera before any blend, so an orbit or a fade never swings it
  const key0 = def.key ?? LIGHTS3[def.light].key;
  const kt = def.keyTo && key0 ? Math.min(1, Math.max(0, local / Math.max(1, shot.end - shot.start - 1))) : 0;
  const key = def.keyTo && key0 ? { az: key0.az + (def.keyTo.az - key0.az) * kt * kt * (3 - 2 * kt), el: key0.el + (def.keyTo.el - key0.el) * kt * kt * (3 - 2 * kt) } : key0;
  const base = keyed(LIGHTS3[def.light], def.camera, key);
  let preset = base;
  let nightK = base.night ? 1 : 0;
  let gradeTo: { light: typeof base.grade; t: number } | undefined;
  if (def.then?.light && shot.thenAt !== undefined && frame >= shot.thenAt) {
    if (!LIGHTS3[def.then.light]) throw new Error(`shot ${shot.id}: unknown light "${def.then.light}"`);
    const to = keyed(LIGHTS3[def.then.light], def.camera, def.key ?? LIGHTS3[def.then.light].key);
    const k = def.then.fade ? Math.min(1, (frame - shot.thenAt) / def.then.fade) : 1;
    const e = k * k * (3 - 2 * k);
    preset = k >= 1 ? to : mixLight3(base, to, e);
    nightK += ((to.night ? 1 : 0) - nightK) * e;
    // the grade blends across the fade instead of switching half-way (the mixed preset carries base's grade)
    if (k < 1) { preset = { ...preset, grade: base.grade, gradeAmount: base.gradeAmount + (to.gradeAmount - base.gradeAmount) * e }; gradeTo = { light: to.grade, t: e }; }
  }

  const flat = !!preset.char.flat;

  // camera
  const camAt = (lf: number) => cameraAt(ep, shot, lf, width / height, fps);
  const camState = camAt(local);
  // motion blur: screen travel of the aim point over a 180-degree shutter (half a frame), never across a cut
  const ndc = (lf: number) => {
    placeCamera(probe, camAt(lf));
    probe.aspect = width / height;
    probe.updateProjectionMatrix();
    const p = camState.target.clone().project(probe);
    return new THREE.Vector2(p.x, p.y);
  };
  const t0 = Math.max(0, local - 0.25), t1 = Math.min(shot.end - shot.start - 0.001, local + 0.25);
  // NDC -> UV is x0.5; the probes span (t1 - t0) frames, rescaled to the half-frame shutter
  const blur = t1 > t0 ? ndc(t1).sub(ndc(t0)).multiplyScalar((0.5 * 0.5) / (t1 - t0)) : new THREE.Vector2();
  placeCamera(cam, camState);
  cam.aspect = width / height;
  cam.updateProjectionMatrix();

  // actors
  for (const r of stage.rigs.values()) r.root.visible = false;
  let lanternAt: THREE.Vector3 | null = null;
  let chairRock: number | undefined;
  const beamActors = new Set(shot.objects.flatMap((o) => (o.def.type === "beam" ? [o.def.actor] : [])));
  const qaActors: { id: string; speaking: boolean; fg: boolean; pts: ReturnType<CutoutRig["qaPoints"]>; gap: number | null }[] = [];
  for (const a of shot.actors) {
    const rig = stage.rig(a);
    rig.root.visible = trackAt(a.visible, frame);
    if (!rig.root.visible) continue;
    const s = actorState(a, frame, rig);
    // lantern light reaches the card through the card shader's point-light loop (cardshade.ts), not a flat boost
    // an actor in flight (moved by `to` high above the ground) casts no contact blob
    rig.update({ ...s.rig, camera: cam, blob: s.pos.y > 0.3 ? 0 : preset.blob, flat, renderHeight: height, boost: null });
    if (beamActors.has(a.id)) {
      const h = stage.hands.get(a.id) ?? { front: new THREE.Vector3(), back: new THREE.Vector3(), tip: new THREE.Vector3() };
      rig.handWorld(h.front, "front");
      rig.handWorld(h.back, "back");
      if (!rig.tipWorld(h.tip)) h.tip.copy(h.front);
      stage.hands.set(a.id, h);
    }
    if (QA) qaActors.push({ id: a.id, speaking: a.spoken.some(([lo, hi]) => frame >= lo && frame < hi), fg: !!a.def.fg, pts: rig.qaPoints(), gap: rig.propGap });
    if (a.def.lantern) lanternAt = rig.handWorld().add(new THREE.Vector3(0, -0.16, 0.12));
    const chair = ANCHORS.porch_chair;
    if (s.pose.seatHip !== null && Math.hypot(s.pos.x - chair[0], s.pos.z - chair[2]) < 0.6) chairRock = s.pose.rock * (s.rig.facing || 1);
  }

  // world state
  let signShake = 0;
  for (const hit of shot.signHits) {
    const d = frame - hit;
    if (d >= 0 && d < 6) signShake = 1.5 * (1 - d / 6) * Math.cos(d * 1.8);
  }
  // gust envelope: rises over 6 frames to the anchor, then dies away over about 40
  let gust = 0;
  for (const g of shot.gusts) {
    const d = frame - g;
    const e = d < -6 ? 0 : d < 0 ? 1 - (d / -6) ** 2 : Math.exp(-d / 18);
    gust = Math.max(gust, e);
  }
  // a looping video (frame `total` = frame 0): the ambient clocks ping-pong; actors, camera, vfx and gusts keep the real frame
  const ambient = ep.def.loop ? Math.min(frame, ep.total - frame) : frame;
  WIND.value.set(ambient / fps, gust);
  // numeric world state (gateOpen) eases over then.fade like the light, so a gate swings instead of cutting
  const kState = switched?.fade ? Math.min(1, (frame - shot.thenAt!) / switched.fade) : 1;
  const thenState: Record<string, unknown> = { ...switched?.state };
  for (const [n, v] of Object.entries(thenState)) {
    const from = (def.state as Record<string, unknown> | undefined)?.[n];
    if (typeof v === "number" && typeof from === "number") thenState[n] = from + (v - from) * kState * kState * (3 - 2 * kState);
  }
  const state: WorldState = { ...def.state, ...thenState, signShake, chairRock, gust };
  const ctx: WorldCtx = { frame, camera: cam, night: preset.night, glow: preset.glow, fog: preset.fog.color, haze: preset.haze ?? 0, state };

  for (const p of stage.sets.values()) p.root.visible = false;
  const loc = stage.location(def.location);
  loc.root.visible = true;
  loc.update?.(ambient === frame ? ctx : { ...ctx, frame: ambient });
  if (QA) {
    // telemetry for scripts/v3/qa_stills.mjs: every visible actor's framing and line of sight, a camera inside
    // the set, held-prop contact; raycasts only against the set, never against the cutouts
    loc.root.updateMatrixWorld(true);
    const veil = overlayAt(ep, frame);
    const inside = cameraInside(cam, loc.root);
    // camera speed for the QA sampler (skips rapid moves): max of the aim point's screen travel (fraction of the
    // frame per frame) and the camera's own travel as a fraction of its distance to the aim point, per frame
    const pa = camAt(t0).pos, pb = camAt(t1).pos;
    const camSpeed = t1 > t0 ? Math.max(blur.length() * 2, pa.distanceTo(pb) / (t1 - t0) / Math.max(0.1, camState.pos.distanceTo(camState.target))) : 0;
    qaLog({ type: "frame", frame, shot: shot.id, cameraInside: inside.inside, insideMesh: inside.mesh, insideDist: inside.dist, isDipBlack: veil.alpha > 0.85 && veil.color !== "#ffffff", camSpeed: +camSpeed.toFixed(4), veil: +veil.alpha.toFixed(2) });
    const r3 = (v: number) => +v.toFixed(3);
    for (const q of qaActors) {
      const c = q.pts.head.clone().project(cam);
      if (c.z > 1 || Math.abs(c.x) > 1.4 || Math.abs(c.y) > 1.4) continue; // off screen: not in this picture
      const head = occluderOf(cam.position, q.pts.head, loc.root);
      const chest = head ? null : occluderOf(cam.position, q.pts.chest, loc.root);
      qaLog({
        type: "actor", frame, id: q.id, speaking: q.speaking, fg: q.fg, x: r3(c.x), y: r3(c.y),
        top: r3(q.pts.top.clone().project(cam).y), boundsTop: r3(q.pts.bounds.clone().project(cam).y),
        occluded: head ? "head" : chest ? "chest" : null, occluder: head ?? chest,
      });
      if (q.gap !== null) qaLog({ type: "prop", frame, id: q.id, owner: q.id, gap: r3(q.gap), detached: q.gap > 0.04 });
    }
  }

  // far crowd, objects, particles
  for (const c of stage.crowds.values()) c.mesh.visible = false;
  const field = stage.crowd(shot);
  if (field) {
    field.mesh.visible = true;
    field.update(frame, cam); // lit like the cards (crowdShade.ts)
  }
  for (const a of stage.armies.values()) a.root.visible = false;
  const host = stage.army(shot);
  if (host) {
    host.root.visible = true;
    host.update(frame, cam, gust);
    if (QA) qaLog({ type: "crowd", frame, id: shot.id + ":army", variants: host.variants, count: host.count });
  }
  for (const m of PROP_BLOBS) m.opacity = preset.blob;
  for (const list of stage.things.values()) for (const t of list) t.piece.root.visible = false;
  stage.objects(shot).forEach((t, i) => {
    const o = shot.objects[i];
    t.piece.root.visible = (o.gone === undefined || frame < o.gone) && (o.appear === undefined || frame >= o.appear);
    if (o.def.type === "plow" && o.def.with) {
      const a = shot.actors.find((x) => x.id === (o.def as { with?: string }).with);
      if (a) {
        const p = motionAt(a.start, a.motions, frame).pos;
        const broken = o.frame !== undefined && frame >= o.frame;
        const p0 = broken ? motionAt(a.start, a.motions, o.frame!).pos : p;
        t.piece.root.position.set(p0[0] + 0.02, 0, p0[2] + 0.04);
      }
    }
    // flat look: a prop that appears pops in over 5 frames
    if (flat && o.appear !== undefined && !o.path) { const u = Math.min(1, Math.max(0, (frame - o.appear + 1) / 5)) - 1; t.piece.root.scale.setScalar(1 + 2.7 * u * u * u + 1.7 * u * u); }
    if (t.billboard) t.piece.root.rotation.y = Math.atan2(cam.position.x - t.piece.root.position.x, cam.position.z - t.piece.root.position.z);
    t.piece.update?.(ctx);
    if (t.lantern) lanternAt = t.lantern;
  });
  stage.current.events = shot.vfx;
  stage.vfx.update?.(ctx);
  stage.lantern.set(preset.night ? lanternAt : null, frame);

  // light
  const distance = camState.pos.distanceTo(camState.target);
  const radius = Math.min(32, Math.max(6, Math.round(distance * 1.1)));
  applyLight3(stage.light, preset, cam, camState.target.clone().setY(0), radius, nightK);
  scene.fog = stage.light.fog;

  // focus: distance along the view axis
  const focus = def.focus ?? distance;

  return (
    <>
      <primitive object={stage.world} dispose={null} />
      <PostChain
        scene={scene}
        camera={cam}
        light={preset.grade}
        gradeTo={gradeTo}
        dof={def.dof ?? defaultDof(def.camera)}
        focus={focus}
        tier={tier}
        toggles={flat ? { ink: false, lens: false, bloom: false, tone: false, grade: false } : { ink: !!(getInputProps() as { ink?: boolean }).ink, lens: true, bloom: true, grade: true, ao: true, grain: tier !== "draft" }}
        world={stage.world}
        gradeAmount={preset.gradeAmount}
        motionBlur={blur}
      />
    </>
  );
};

/** depth of field by shot size (LOOK_TARGETS: about a third of shots): close-ups and inserts, whose frame is under
 *  ~1.4 m tall at the subject, get a soft background; medium and wide shots stay sharp */
export const defaultDof = (c: { pos: number[]; target: number[]; fov: number }) => {
  const d = Math.hypot(c.pos[0] - c.target[0], c.pos[1] - c.target[1], c.pos[2] - c.target[2]);
  return 2 * d * Math.tan((c.fov * Math.PI) / 360) < 1.4 ? 5 : 0;
};

export const crowdNeeded = (ep: ResolvedEpisode) => ep.shots.some((s) => s.crowd.length > 0);
