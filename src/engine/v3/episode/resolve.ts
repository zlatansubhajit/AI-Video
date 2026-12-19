// Turns the authored episode (anchors, places) into absolute frames and positions. Pure data work.
import { FPS } from "./fps";
import { HD } from "../cutout/types";
import type { ActionName, CharacterDef, PoseParams, View } from "../cutout/types";
import type { ExprName, ExprStep } from "../cutout/face";
import { emptyParts, PartKey, PartStyle, PartTracks } from "../cutout/parts";
import { REST, talkTrack, type MouthShape } from "../cutout/visemes";
import { ACTION_EVENTS, speedOf } from "../cutout/poses";
import type { Hole } from "../world/holes";
import { ANCHORS } from "../world/anchors";
import type { VfxEvent } from "../world/Vfx";
import type { CrowdMember, CrowdActionName } from "../cutout/CrowdAtlas";
import type { ArmyLayout } from "../cutout/Army";
import { DEFAULT_DUR, ResolvedMove, V3 } from "../camera/moves";
import type { ActorDef, Anchor, CameraMove, EpisodeV3Def, ObjectDef, Place, ShotDef, TimelineShot } from "./types";
import { HOUSE_EVENTS } from "./types";

const ANCHOR_RE = /^(?:w(\d+)([+-]\d+)?|\+(\d+)|end([+-]\d+)?|(\d+))$/;

type Span = { start: number; end: number };

export const makeAnchors = (def: EpisodeV3Def) => {
  const onsets = new Map<number, number>();
  def.words.forEach((w, i) => onsets.set(w.idx ?? i, Math.floor(w.start_s * FPS + 0.5)));
  /** anchor -> absolute frame */
  return (a: Anchor, span: Span = { start: 0, end: def.timeline.total_frames }, where = ""): number => {
    const m = ANCHOR_RE.exec(String(a).trim());
    if (!m) throw new Error(`bad anchor "${a}" ${where} (use w13, w13-2, +10, end-4)`);
    const [, w, wo, plus, endo, abs] = m;
    if (w !== undefined) {
      const f = onsets.get(Number(w));
      if (f === undefined) throw new Error(`anchor "${a}" ${where}: word ${w} is not in the words file`);
      return f + Number(wo ?? 0);
    }
    if (plus !== undefined) return span.start + Number(plus);
    if (abs !== undefined) return Number(abs);
    return span.end + Number(endo ?? 0);
  };
};
type At = ReturnType<typeof makeAnchors>;

export type ActorSegment = {
  /** absolute frame the segment starts */
  from: number;
  action: ActionName;
  params: PoseParams;
  /** frames the change from the previous segment blends over (default 4) */
  blend?: number;
};

export type Motion = { from: number; to: number; a: V3; b: V3; stride: "walk" | "run" | "sneak" | null };

export type ResolvedActor = {
  def: ActorDef;
  id: string;
  character: CharacterDef;
  start: V3;
  segments: ActorSegment[];
  motions: Motion[];
  expr: ExprStep[];
  facing: [number, -1 | 0 | 1][];
  view: [number, View | undefined][];
  look: [number, number][];
  prop: [number, string | null][];
  mask: [number, boolean][];
  /** extras drawn on the head (undefined = the cast's own) */
  extras: [number, string[] | undefined][];
  hatOff: [number, boolean][];
  /** hat art swapped in (null = the card's own) */
  hat: [number, string | null][];
  carry: [number, boolean][];
  visible: [number, boolean][];
  /** lip-sync mouth per global frame (null = not speaking; REST around the lines) */
  talk: (MouthShape | null)[] | null;
  /** frame ranges of the spoken lines */
  spoken: [number, number][];
  seed: number;
  /** layered part keys (head, lean, hands, face overrides) */
  parts: PartTracks;
};

export type ResolvedObject = { def: ObjectDef; at: V3; frame?: number; /** prop: hidden from this frame */ gone?: number; /** static prop: shown from this frame */ appear?: number; /** flame: bloom and out frames; prop: move end */ bloom?: number; out?: number; /** prop: path from `at` to `to` */ path?: V3[]; /** thumper, worm_spin: anchor fields as global frames; `to` as a point */ fr?: Record<string, number>; to?: V3 };

export type ResolvedShot = {
  def: ShotDef;
  id: string;
  start: number;
  end: number;
  moves: ResolvedMove[];
  actors: ResolvedActor[];
  objects: ResolvedObject[];
  vfx: VfxEvent[];
  /** frames on which a hammer hits near the sign */
  signHits: number[];
  crowd: CrowdMember[];
  army?: ArmyLayout & { cards: string[] };
  callouts: { text: string; from: number; to: number }[];
  /** frame of the `then` switch */
  thenAt?: number;
  /** frames of the wind gust peaks */
  gusts: number[];
  shakes: { frame: number; amp: number; frames: number }[];
};

/** desert state anchors (ripples, bulge, shadow) become global frames, in the shot state and in then.state */
const desertState = (st: ShotDef["state"], span: TimelineShot, at: (a: Anchor, span: TimelineShot, where: string) => number, where: string): ShotDef["state"] => {
  if (!st || (st.ripples === undefined && !st.bulge && !st.shadow && !HOUSE_EVENTS.some((k) => typeof st[k] === "string"))) return st;
  const { ripples, bulge, shadow, ...rest } = st;
  const out: Record<string, unknown> = { ...rest };
  for (const k of HOUSE_EVENTS) if (typeof st[k] === "string") out[k] = at(st[k] as string, span, where);
  if (ripples !== undefined) out.ripples = at(ripples, span, where);
  if (bulge) out.bulge = { from: at(bulge.from, span, where), to: bulge.to, dur: bulge.dur ?? 60, start: bulge.start };
  if (shadow) out.shadow = { from: at(shadow.from, span, where), dur: shadow.dur ?? 45, x: shadow.x };
  return out as ShotDef["state"];
};
const withDesertState = (shot: ShotDef, span: TimelineShot, at: (a: Anchor, span: TimelineShot, where: string) => number, where: string): ShotDef => {
  const st = desertState(shot.state, span, at, where);
  const th = shot.then && desertState(shot.then.state, span, at, where);
  return st === shot.state && th === shot.then?.state ? shot : { ...shot, state: st, then: shot.then && { ...shot.then, state: th } };
};

export type ResolvedEpisode = { def: EpisodeV3Def; total: number; shots: ResolvedShot[]; holes: Hole[] };

/** value of a step track at a frame (first entry before it starts) */
export const trackAt = <T>(track: [number, T][], frame: number): T => {
  let v = track[0][1];
  for (const [f, x] of track) if (f <= frame) v = x;
  return v;
};

/** the glance before a facing flip (eyes lead the body by up to `lead` frames): the look value to blend toward and
 *  the blend share. Toward the new side: from a side facing that is "behind" (-1); from facing 0 it is the screen side. */
export const glanceAt = (facing: [number, -1 | 0 | 1][], frame: number, lead = 3): { target: number; k: number } => {
  const cur = trackAt(facing, frame);
  for (const [f, v] of facing) {
    if (f <= frame || v === cur) continue;
    if (f - frame > lead) break;
    const target = cur === 0 ? v : v === -cur ? -1 : 0;
    return { target, k: target ? (lead + 1 - (f - frame)) / lead : 0 };
  }
  return { target: 0, k: 0 };
};

const resolveHoles = (def: EpisodeV3Def, at: At): Hole[] =>
  (def.holes ?? []).map((h) => {
    const digStart = at(h.digStart, undefined, `(hole ${h.id})`);
    return {
      id: h.id, x: h.at[0], z: h.at[1], r: h.r, digStart,
      digEnd: h.digEnd ? at(h.digEnd, undefined, `(hole ${h.id})`) : digStart + (h.dur ?? 120),
      hideFrom: h.hideFrom ? at(h.hideFrom, undefined, `(hole ${h.id})`) : undefined,
    };
  });

export const placeOf = (p: Place, holes: Hole[], facing: number, where: string): V3 => {
  if (Array.isArray(p)) return [p[0], p[1], p[2]];
  const hole = /^hole:(.+)$/.exec(p);
  if (hole) {
    const h = holes.find((x) => x.id === hole[1]);
    if (!h) throw new Error(`${where}: unknown hole "${hole[1]}"`);
    return [h.x - (facing || 1) * (h.r + 0.42), 0, h.z + 0.05];
  }
  const a = ANCHORS[p];
  if (!a) throw new Error(`${where}: unknown place "${p}" (use [x,y,z], hole:<id> or ${Object.keys(ANCHORS).join(", ")})`);
  return [...a];
};

export const motionAt = (start: V3, motions: Motion[], frame: number): { pos: V3; moving: Motion | null; travelled: number } => {
  let pos: V3 = start;
  let travelled = 0;
  for (const m of motions) {
    if (frame < m.from) break;
    const u = Math.min(1, (frame - m.from) / Math.max(1, m.to - m.from));
    pos = [m.a[0] + (m.b[0] - m.a[0]) * u, m.a[1] + (m.b[1] - m.a[1]) * u, m.a[2] + (m.b[2] - m.a[2]) * u];
    travelled += Math.hypot(m.b[0] - m.a[0], m.b[2] - m.a[2]) * u;
    if (u < 1) return { pos, moving: m, travelled };
  }
  return { pos, moving: null, travelled };
};

const BUILD_SCALE = { adult: 1, stout: 1, kid: 0.8 } as const;

/** "no prop given": the action's usual tool is used */
export const AUTO_PROP = "auto";
export const ACTION_PROPS: Partial<Record<ActionName, string>> = {
  dig: "prop_shovel", swing_pick: "prop_pickaxe", spoon_dig: "prop_spoon", hammer: "prop_hammer",
  megaphone_yell: "prop_megaphone", lantern_hold: "prop_lantern", sneak: "prop_lantern", count_coins: "prop_coin",
  unmask: "prop_paintbrush_yellow", sweep: "prop_broom",
};
const isStride = (a: ActionName): a is "walk" | "run" | "sneak" => a === "walk" || a === "run" || a === "sneak";

const resolveActor = (def: EpisodeV3Def, actor: ActorDef, span: TimelineShot, at: At, holes: Hole[], index: number): ResolvedActor => {
  const where = `shot ${span.id}, ${actor.id}`;
  const character = def.cast[actor.id];
  if (!character) throw new Error(`${where}: "${actor.id}" is not in the cast`);
  const first = actor.facing ?? 0;
  const out: ResolvedActor = {
    def: actor, id: actor.id, character,
    start: placeOf(actor.at, holes, first, where),
    segments: [], motions: [], expr: [], facing: [], view: [], look: [], prop: [], mask: [], extras: [], hatOff: [], hat: [], carry: [], visible: [],
    talk: null, spoken: [],
    parts: emptyParts(),
    seed: actor.seed ?? [...actor.id].reduce((s, c) => (s * 31 + c.charCodeAt(0)) % 9973, 7) + index,
  };
  const keys = [
    { ...actor, at: undefined as unknown as Anchor, frame: span.start },
    ...(actor.keys ?? []).map((k) => ({ ...k, frame: at(k.at, span, where) })),
  ].sort((a, b) => a.frame - b.frame);

  let action: ActionName = "idle";
  let facing: -1 | 0 | 1 = first;
  const params = (p: ActorDef["params"], from: number): PoseParams => {
    if (!p) return {};
    const { pumps, hopAt, ...rest } = p;
    return {
      ...rest,
      pumps: pumps?.map((a) => at(a, span, where) - from),
      hopAt: hopAt !== undefined ? at(hopAt, span, where) - from : undefined,
    };
  };
  keys.forEach((k, i) => {
    const frame = k.frame;
    const initial = i === 0;
    let next = k.action;
    if (k.to !== undefined && !next && !isStride(action) && k.until === undefined) next = "walk";
    if (next || initial) {
      action = next ?? action;
      out.segments.push({ from: frame, action, params: params(k.params, frame), blend: k.blend });
    } else if (k.params) {
      const last = out.segments[out.segments.length - 1];
      last.params = { ...last.params, ...params(k.params, last.from) };
    }
    if (k.to !== undefined) {
      const here = motionAt(out.start, out.motions, frame).pos;
      const target = placeOf(k.to, holes, k.facing ?? facing, where);
      const dist = Math.hypot(target[0] - here[0], target[2] - here[2]);
      const stride = isStride(action) ? action : null;
      const scale = (character.scale ?? 1) * BUILD_SCALE[character.build ?? "adult"];
      const natural = stride ? dist / (speedOf(stride) * HD * scale) : 12;
      const until = k.until ? at(k.until, span, where) : frame + Math.max(1, Math.round(natural));
      out.motions.push({ from: frame, to: Math.max(frame + 1, until), a: here, b: target, stride });
      if (stride) {
        if (k.facing === undefined && Math.abs(target[0] - here[0]) > 0.05) facing = target[0] > here[0] ? 1 : -1;
        const arrive = Math.max(frame + 1, until);
        const laterAction = keys.slice(i + 1).some((x) => x.frame <= arrive && x.action);
        if (arrive < span.end && !laterAction) out.segments.push({ from: arrive, action: "idle", params: {} });
      }
    }
    if (k.facing !== undefined) facing = k.facing;
    if (initial || k.facing !== undefined || k.to !== undefined) out.facing.push([frame, facing]);
    if (k.expr || initial) out.expr.push({ frame, expr: (k.expr ?? "neutral") as ExprName });
    if (k.view !== undefined || initial) out.view.push([frame, k.view]);
    if (k.look !== undefined || initial) out.look.push([frame, k.look ?? 0]);
    if (k.prop !== undefined || initial) out.prop.push([frame, k.prop === undefined ? (actor.lantern ? "prop_lantern" : AUTO_PROP) : k.prop]);
    if (k.mask !== undefined || initial) out.mask.push([frame, k.mask ?? !!character.mask]);
    if (k.extras !== undefined || initial) out.extras.push([frame, k.extras]);
    if (k.hatOff !== undefined || initial) out.hatOff.push([frame, k.hatOff ?? false]);
    if (k.hat !== undefined || initial) out.hat.push([frame, k.hat ?? null]);
    if (k.carry !== undefined || initial) out.carry.push([frame, !!k.carry]);
    if (k.visible !== undefined || initial) out.visible.push([frame, k.visible ?? true]);
    // part keys: the initial values hold from the start; later keys arrive at their frame
    const P = out.parts;
    const ease = (d: number) => (initial ? 0 : k.ease ?? d);
    const style = (d: PartStyle): PartStyle => (initial ? "snap" : k.style ?? d);
    const num = (list: PartTracks["lean"], v: number | undefined) => {
      if (v !== undefined) list.push({ frame, value: v, ease: ease(6), style: style("smooth") });
    };
    num(P.lean, k.lean);
    num(P.tilt, k.head?.tilt);
    num(P.nod, k.head?.nod);
    num(P.turn, k.head?.turn);
    num(P.glow, k.glow);
    num(P.kick, k.kick);
    num(P.palm, k.palm);
    if (k.handF !== undefined) P.handF.push({ frame, value: k.handF, ease: ease(8), style: style("gesture") });
    if (k.handB !== undefined) P.handB.push({ frame, value: k.handB, ease: ease(8), style: style("gesture") });
    // a new expression drops the earlier feature overrides it did not set again
    if (k.expr && !initial) {
      const clear = (list: PartKey<string | null>[], v: string | null | undefined) => {
        if (v === undefined && list.length && list[list.length - 1].value !== null) list.push({ frame, value: null, ease: 0, style: "snap" });
      };
      clear(P.eyes, k.eyes); clear(P.brows, k.brows); clear(P.mouth, k.mouth);
    }
    if (k.eyes !== undefined) P.eyes.push({ frame, value: k.eyes, ease: 0, style: "snap" });
    if (k.brows !== undefined) P.brows.push({ frame, value: k.brows, ease: 0, style: "snap" });
    if (k.mouth !== undefined) P.mouth.push({ frame, value: k.mouth, ease: 0, style: "snap" });
    if (k.blink) P.blink.push(frame);
    if (k.propHand !== undefined) P.propHand.push({ frame, value: k.propHand, ease: 0, style: "snap" });
    if (k.propBehind !== undefined) P.propBehind.push({ frame, value: k.propBehind, ease: 0, style: "snap" });
    num(P.propTilt, k.propTilt);
  });
  out.segments.sort((a, b) => a.from - b.from);
  if (actor.speaks?.length) {
    const total = def.timeline.total_frames;
    const wordAt = (idx: number) => def.words.findIndex((w, n) => (w.idx ?? n) === idx);
    const lines = actor.speaks.map(([a, b]) => {
      const ia = wordAt(a), ib = wordAt(b);
      if (ia < 0 || ib < 0) throw new Error(`${where}: speaks words ${a}-${b} not found`);
      return [ia, ib] as [number, number];
    });
    out.spoken = lines.map(([a, b]): [number, number] => [Math.round(def.words[a].start_s * FPS), Math.round(def.words[b].end_s * FPS)]);
    const talk = talkTrack(def.words, def.env, lines, total, FPS);
    // around a line the mouth rests shut: 3 frames before, and after until the next key that sets expr or mouth
    const stop = keys.filter((k) => k.expr || k.mouth !== undefined).map((k) => k.frame);
    for (const [lo, hi] of out.spoken) {
      const until = Math.min(span.end, stop.find((f) => f >= hi) ?? span.end, total);
      for (let f = Math.max(span.start, lo - 3); f < until; f++) if (!talk[f]) talk[f] = REST;
    }
    out.talk = talk;
  }
  return out;
};

/** particle events produced by the actors' actions */
const actionEvents = (actor: ResolvedActor, end: number, vfx: VfxEvent[], signHits: number[]) => {
  actor.segments.forEach((seg, i) => {
    const ev = ACTION_EVENTS[seg.action];
    if (!ev || !["hammer", "dig", "spoon_dig", "swing_pick", "plow_push"].includes(seg.action)) return;
    const until = Math.min(end, actor.segments[i + 1]?.from ?? end);
    const offset = seg.action === "hammer" ? ev.impact : ev.clod ?? ev.impact;
    for (let f = seg.from + offset; f < until; f += ev.period) {
      const p = motionAt(actor.start, actor.motions, f).pos;
      const face = trackAt(actor.facing, f) || 1;
      if (seg.action === "hammer") {
        if (Math.hypot(p[0], p[2]) < 1.9) signHits.push(f);
        if (actor.def.fx !== false) vfx.push({ kind: "nails", frame: f, at: [p[0] + face * 0.55, p[1] + 1.0, p[2] + 0.1], dir: [-face * 0.3, 0.5] });
        continue;
      }
      if (actor.def.fx === false) continue;
      const front: V3 = [p[0] + face * (seg.action === "plow_push" ? 0.95 : 0.55), Math.max(0, p[1]) + 0.05, p[2] + 0.08];
      if (seg.action === "dig") vfx.push({ kind: "clods", frame: f, at: front, dir: [face * 0.5, 0.2] });
      else if (seg.action === "spoon_dig") vfx.push({ kind: "clods", frame: f, at: front, scale: 0.4 });
      else if (seg.action === "swing_pick") vfx.push({ kind: "rocks", frame: f, at: front }, { kind: "dust", frame: f, at: front, scale: 0.6 });
      else vfx.push({ kind: "dust", frame: f, at: front });
    }
  });
};

const CROWD_ACTIONS: CrowdActionName[] = ["dig", "dig", "swing_pick", "spoon_dig"];

const buildCrowd = (shot: ShotDef, holes: Hole[], span: { start: number; end: number }, at: At, where: string): CrowdMember[] => {
  const out: CrowdMember[] = [];
  (shot.crowd ?? []).forEach((c, ci) => {
    const actions = c.actions ?? CROWD_ACTIONS;
    const seed = c.seed ?? 5 + ci;
    const rnd = (i: number, k: number) => {
      const s = Math.sin(i * 127.1 + k * 311.7 + seed * 74.7) * 43758.5453;
      return s - Math.floor(s);
    };
    const member = (i: number, x: number, z: number, from?: number): CrowdMember => ({
      x, z, outfit: Math.floor(rnd(i, 1) * 1000), action: actions[Math.floor(rnd(i, 2) * actions.length)],
      phase: Math.floor(rnd(i, 3) * 97), facing: rnd(i, 4) < 0.5 ? 1 : -1, from,
      ...(c.outfits ? { outfitName: c.outfits[Math.floor(rnd(i, 7) * c.outfits.length)] } : {}),
      ...(c.march ? { vel: [c.march.vel[0] / FPS, c.march.vel[1] / FPS] as [number, number], from: span.start, action: (c.march.vel[0] || c.march.vel[1] ? "march" : "stand") as CrowdActionName } : {}),
      ...(c.march?.turnAt ? { turn: { at: at(c.march.turnAt, span, where), vel: (c.march.fleeVel ?? [0, 0]).map((q) => q / FPS) as [number, number] } } : {}),
    });
    if (c.holes) {
      holes.filter((h) => h.id.startsWith(c.holes!)).forEach((h, i) => {
        const m = member(i, h.x, h.z, h.digStart - 20);
        m.x = h.x - m.facing * (h.r + 0.45);
        out.push(m);
      });
      return;
    }
    const area = c.area ?? { x: [-14, 14], z: [-2, 20] };
    if (c.ranks) {
      const n = c.count ?? 40, rows = Math.ceil(n / c.ranks.cols);
      for (let i = 0; i < n; i++) {
        const x = area.x[0] + (((i % c.ranks.cols) + 0.5 + (rnd(i, 5) - 0.5) * 0.5) / c.ranks.cols) * (area.x[1] - area.x[0]);
        const z = area.z[0] + ((Math.floor(i / c.ranks.cols) + 0.5 + (rnd(i, 6) - 0.5) * 0.5) / rows) * (area.z[1] - area.z[0]);
        out.push(member(i, x, z));
      }
      return;
    }
    const placed: [number, number][] = [];
    for (let i = 0; placed.length < (c.count ?? 40) && i < 4000; i++) {
      const x = area.x[0] + rnd(i, 5) * (area.x[1] - area.x[0]), z = area.z[0] + rnd(i, 6) * (area.z[1] - area.z[0]);
      if (Math.hypot(x, z) < 2.4 || (x > 3 && x < 13 && z < 0.5) || placed.some(([a, b]) => Math.hypot(a - x, b - z) < 1.1)) continue;
      placed.push([x, z]);
      out.push(member(i, x, z));
    }
  });
  return out;
};

export const resolveEpisode = (def: EpisodeV3Def): ResolvedEpisode => {
  const at = makeAnchors(def);
  const holes = resolveHoles(def, at);
  const byId = new Map(def.shots.map((s) => [s.id, s]));
  const shots = def.timeline.shots.map((span): ResolvedShot => {
    const shot = byId.get(span.id);
    if (!shot) throw new Error(`timeline shot ${span.id} has no entry in shots.ts`);
    const where = `shot ${span.id}`;
    const length = span.end - span.start;
    const moves = (shot.camera.moves ?? []).map((m: CameraMove): ResolvedMove => {
      const { at: start, ending, ...rest } = m;
      const dur = rest.dur ?? DEFAULT_DUR[rest.type];
      let from = start ? at(start, span, where) - span.start : 0;
      if (ending) from = at(ending, span, where) - span.start - (dur ?? 0);
      return { ...rest, from: Math.max(0, Math.min(from, length - 1)) } as ResolvedMove;
    });
    const actors = (shot.cast ?? []).map((a, i) => resolveActor(def, a, span, at, holes, i));
    const vfx: VfxEvent[] = [];
    const signHits: number[] = [];
    for (const a of actors) actionEvents(a, span.end, vfx, signHits);
    for (const v of shot.vfx ?? []) {
      const first = at(v.at, span, where);
      const pos = placeOf(v.pos, holes, 0, where);
      const n = v.every ? v.count ?? Math.ceil((span.end - first) / v.every) : 1;
      for (let k = 0; k < n; k++) vfx.push({ kind: v.kind, frame: first + k * (v.every ?? 0), at: pos, scale: v.scale, dir: v.dir, color: v.color, span: v.span, until: v.until });
    }
    const objects = (shot.objects ?? []).map((o): ResolvedObject => {
      const anchor =
        o.type === "gold_rock" ? o.peelAt : o.type === "coin_rain" ? o.from ?? "+0" : o.type === "plow" ? o.breakAt
        : o.type === "flame" ? o.from : o.type === "drip" ? o.from ?? "+0" : o.type === "bomb" ? o.from : undefined;
      const r: ResolvedObject = { def: o, at: o.type === "beam" ? [0, 0, 0] : placeOf(o.at, holes, o.type === "plow" ? o.facing ?? 1 : 0, where), frame: anchor ? at(anchor, span, where) : undefined };
      if (o.type === "prop" && o.to) {
        r.path = [r.at, ...(o.via ?? []).map((v) => placeOf(v, holes, 0, where)), placeOf(o.to, holes, 0, where)];
        r.frame = at(o.from ?? "+0", span, where);
        r.out = at(o.until ?? "end", span, where);
        if (o.hideBefore) r.appear = r.frame;
      }
      if (o.type === "prop" && o.gone) r.gone = at(o.gone, span, where);
      if (o.type === "prop" && !o.to && o.from) r.appear = at(o.from, span, where);
      if (o.type === "mark") {
        if (/^[?X!]$/i.test(o.text.trim())) console.warn(`shot ${span.id}: mark "${o.text}" is a banned callout glyph (WORLD.md): paint a world sign or drop it`);
        r.frame = at(o.from ?? "+0", span, where);
        if (o.until) r.out = at(o.until, span, where);
      }
      if (o.type === "thumper" || o.type === "worm_spin" || o.type === "worm_rise") {
        const fr: Record<string, number> = {};
        for (const k of ["openAt", "pressAt", "beatFrom", "dim", "freezeAt", "spinAgainAt", "pretzelAt", "pretzelUntil", "riseAt", "capAt", "dropAt"] as const) { const a = (o as Record<string, unknown>)[k]; if (typeof a === "string") fr[k] = at(a, span, where); }
        fr.from = at((o as { from?: Anchor }).from ?? "+0", span, where);
        if (o.type === "thumper") {
          fr.until = at(o.until ?? "end", span, where);
          if (o.to) r.to = placeOf(o.to, holes, 0, where);
        }
        r.fr = fr;
      }
      if (o.type === "lamp") {
        r.fr = { from: at(o.from ?? "+0", span, where), until: at(o.until ?? "end", span, where), ...(o.on ? { on: at(o.on, span, where) } : {}) };
        if (o.to) {
          r.to = placeOf(o.to, holes, 0, where);
          r.path = [r.at, ...(o.via ?? []).map((x) => placeOf(x, holes, 0, where)), r.to];
        }
      }
      if (["spice_heap", "qualis", "harvester", "bunker", "door_fly", "worm_chair", "worm_rise", "apparate", "flying_carpet"].includes(o.type)) {
        // every anchor field (a string, or a list of strings: sniffAt -> sniffAt0, sniffAt1 ...) to a global frame
        const fr: Record<string, number> = { ...r.fr };
        for (const [k, a] of Object.entries(o)) {
          if (k === "type" || k === "at" || k === "to" || k === "via") continue;
          if (typeof a === "string") fr[k] = at(a, span, where);
          else if (Array.isArray(a) && a.every((x) => typeof x === "string")) a.forEach((x, i) => { fr[k + i] = at(x as string, span, where); });
        }
        const pl = o as { to?: Place; via?: Place[] };
        if (pl.to) {
          r.to = placeOf(pl.to, holes, 0, where);
          r.path = [r.at, ...(pl.via ?? []).map((x) => placeOf(x, holes, 0, where)), r.to];
        }
        if (o.type === "apparate") { fr.from ??= span.start; fr.until ??= span.end; }
        r.fr = fr;
      }
      if (o.type === "portal" || o.type === "beam") {
        const fr: Record<string, number> = {};
        for (const k of ["openAt", "closeAt", "glowFrom", "chargeFrom", "from", "until", "turnAt", "fizzleAt"] as const) { const a = (o as Record<string, unknown>)[k]; if (typeof a === "string") fr[k] = at(a, span, where); }
        if (o.type === "beam" && o.aim) r.to = placeOf(o.aim, holes, 0, where);
        r.fr = fr;
      }
      if (o.type === "flame") {
        if (o.bloom) r.bloom = at(o.bloom, span, where);
        if (o.out) r.out = at(o.out, span, where);
      }
      return r;
    });
    const callouts = (shot.callouts ?? []).map((c) => ({ text: c.text, from: Math.max(span.start, at(c.at, span, where) - 2), to: span.end }));
    const thenAt = shot.then ? at(shot.then.at, span, where) : undefined;
    const gusts = (shot.gusts ?? []).map((g) => at(g, span, where));
    const shakes = (shot.shake ?? []).map((k) => ({ frame: at(k.at, span, where), amp: k.amp ?? 0.04, frames: Math.min(8, k.frames ?? 8) }));
    const A = shot.army;
    const army = A && {
      area: A.area, spacing: A.spacing ?? [0.85, 1.2], from: span.start, march: A.march ?? 0,
      turnAt: A.turnAt ? at(A.turnAt, span, where) : undefined, flee: A.flee ?? 0, cards: [A.card ?? "soldier"].flat(), banners: A.banners ?? 0,
    };
    return { def: withDesertState(shot, span, at, where), id: span.id, start: span.start, end: span.end, moves, actors, objects, vfx, signHits, crowd: buildCrowd(shot, holes, span, at, where), army, callouts, thenAt, gusts, shakes };
  });
  return { def, total: def.timeline.total_frames, shots, holes };
};

const TRANSITION_FRAMES = { dip_black: 7, dip_white: 6, flash: 5, whip: 6 } as const;

/** colour overlay of a dip or flash at this frame (alpha 0 = none) */
export const overlayAt = (ep: ResolvedEpisode, frame: number): { color: string; alpha: number } => {
  for (const s of ep.shots) {
    const t = s.def.out;
    if (!t || t.type === "whip" || t.type === "rewind") continue;
    const n = t.frames ?? TRANSITION_FRAMES[t.type];
    const d = frame - s.end;
    if (t.type === "flash") {
      if (d >= 0 && d < n) return { color: "#fff8e8", alpha: 0.85 * Math.pow(1 - d / n, 2) };
      continue;
    }
    const a = 1 - Math.abs(d + 0.5) / (n + 0.5);
    if (a > 0) return { color: t.type === "dip_black" ? "#05060a" : "#ffffff", alpha: a * a * (3 - 2 * a) };
  }
  return { color: "#000", alpha: 0 };
};

/** whip pan yaw in degrees at this frame: out of a shot whose `out` is a whip, and into the shot after it */
export const whipYawAt = (ep: ResolvedEpisode, frame: number): number => {
  const i = ep.shots.findIndex((s) => s.start <= frame && frame < s.end);
  if (i < 0) return 0;
  const s = ep.shots[i], prev = ep.shots[i - 1];
  const MAX = 55;
  const out = s.def.out?.type === "whip" ? s.def.out : null;
  if (out) {
    const n = out.frames ?? TRANSITION_FRAMES.whip;
    const u = (frame - (s.end - n)) / n;
    if (u > 0) return (out.dir ?? 1) * MAX * Math.pow(Math.min(1, u), 3);
  }
  const inn = prev?.def.out?.type === "whip" ? prev.def.out : null;
  if (inn) {
    const n = inn.frames ?? TRANSITION_FRAMES.whip;
    const u = (frame - s.start + 1) / n;
    if (u < 1) return -(inn.dir ?? 1) * MAX * Math.pow(1 - Math.max(0, u), 3);
  }
  return 0;
};

export const shotAtFrame = (ep: ResolvedEpisode, frame: number): ResolvedShot => {
  let cur = ep.shots[0];
  for (const s of ep.shots) if (s.start <= frame) cur = s;
  return cur;
};
