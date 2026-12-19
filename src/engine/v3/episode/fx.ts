// Shot-level effects resolved from anchors (plate, letterbox, freeze, ui, rewind). Pure functions of the frame.
import { makeAnchors, ResolvedShot } from "./resolve";
import type { V3 } from "../camera/moves";
import type { EpisodeV3Def, FlatUiDef } from "./types";

type Timed<T> = T extends unknown ? Omit<T, "at" | "until" | "bars"> & { at: number; until: number } & (T extends { bars: (infer B)[] } ? { bars: (Omit<B, "from"> & { from: number })[] } : unknown) : never;
export type FlatFxUi = Timed<FlatUiDef>;

export type FxUi =
  | FlatFxUi
  | { kind: "phone_ui"; at: number; until: number; title: string; y: number }
  | { kind: "volume_bar"; at: number; steps: { at: number; pct: number }[]; until: number; y: number }
  | { kind: "rec_ui"; at: number; until: number; x: number; y: number; w: number; h: number }
  | { kind: "wireless_icon"; at: number; until: number; x: number; y: number; size: number }
  | { kind: "banner"; at: number; until: number; text: string }
  | { kind: "checklist"; at: number; until: number; x: number; y: number; rows: { at: number; text: string }[] }
  | { kind: "name_tag"; at: number; until: number; text: string; pos: V3 }
  | { kind: "subtitle"; at: number; until: number; text: string; y: number }
  | { kind: "stamp"; at: number; until: number; text: string; color?: string; tilt?: number; slam?: boolean; y?: number };

export type ShotFx = {
  plate?: { src: string; from: number; scale: [number, number]; punchAt?: number; punchScale: number; flash?: number; topText?: { text: string; at: number } };
  letterbox?: { in?: number; out?: number; frames: number; bars?: boolean; text?: { text: string; at: number } };
  flash?: number;
  freezeAt?: number;
  grey: number;
  /** the vignette fades in from `at` over `fade` frames (absent: it covers the whole shot) */
  vignetteFrom?: { at: number; fade: number };
  ui: FxUi[];
  rewind?: { start: number; frames: number };
};

export const makeFx = (def: EpisodeV3Def) => {
  const at = makeAnchors(def);
  return (shot: ResolvedShot): ShotFx => {
    const d = shot.def, span = { start: shot.start, end: shot.end }, where = `shot ${shot.id}`;
    const A = (a: string) => at(a, span, where);
    const p = d.plate;
    const lb = d.letterbox;
    return {
      plate: p && { src: p.src, from: p.from ?? 0, scale: p.scale ?? [1, 1], punchAt: p.punch && A(p.punch.at), punchScale: p.punch?.scale ?? 1, flash: p.flash ? A(p.flash) : undefined, topText: p.topText && { text: p.topText.text, at: A(p.topText.at) } },
      letterbox: lb && { in: lb.in ? A(lb.in) : undefined, out: lb.out ? A(lb.out) : undefined, frames: lb.frames ?? 8, bars: lb.bars, text: lb.text && { text: lb.text.text, at: A(lb.text.at) } },
      flash: d.flash ? A(d.flash) : undefined,
      freezeAt: d.freeze ? A(d.freeze.at) : undefined,
      grey: d.freeze?.grey ?? 0.1,
      vignetteFrom: d.vignetteFrom && { at: A(d.vignetteFrom.at), fade: d.vignetteFrom.fade ?? 12 },
      ui: (d.ui ?? []).map((u): FxUi => {
        const until = "until" in u && u.until ? A(u.until) : shot.end;
        switch (u.kind) {
          case "phone_ui": return { kind: u.kind, at: A(u.at), until, title: u.title, y: u.y ?? 0.17 };
          case "volume_bar": const steps = u.steps.map((s) => ({ at: A(s.at), pct: s.pct })); return { kind: u.kind, at: steps[0].at, steps, until, y: u.y ?? 0.36 };
          case "rec_ui": return { kind: u.kind, at: A(u.at), until, x: u.x ?? 0.08, y: u.y ?? 0.22, w: u.w ?? 0.84, h: u.h ?? 0.5 };
          case "wireless_icon": return { kind: u.kind, at: A(u.at), until, x: u.x, y: u.y, size: u.size ?? 220 };
          case "banner": return { kind: u.kind, at: A(u.at), until, text: u.text };
          case "checklist": return { kind: u.kind, at: A(u.at), until, x: u.x, y: u.y, rows: u.rows.map((r) => ({ at: A(r.at), text: r.text })) };
          case "name_tag": return { kind: u.kind, at: A(u.at), until, text: u.text, pos: u.pos };
          case "subtitle": return { kind: u.kind, at: A(u.at), until, text: u.text, y: u.y ?? 0.72 };
          case "speech": case "card": case "circle_arrows": return { ...u, at: A(u.at), until };
          case "bar_chart": return { ...u, at: A(u.at), until, bars: u.bars.map((b, i) => ({ ...b, from: b.from ? A(b.from) : A(u.at) + 6 + i * 12 })) };
          case "stamp": return { kind: u.kind, at: A(u.at), until, text: u.text, color: u.color, tilt: u.tilt, slam: u.slam, y: u.y };
        }
      }),
      rewind: d.out?.type === "rewind" ? { start: shot.end - (d.out.frames ?? 15), frames: d.out.frames ?? 15 } : undefined,
    };
  };
};

/** the frame every 3D clock reads: freeze pins it, rewind plays the shot's earlier frames backwards at 4x */
export const clockFrame = (frame: number, shot: ResolvedShot, fx: ShotFx): number => {
  let c = frame;
  if (fx.rewind && frame >= fx.rewind.start) c = Math.max(shot.start, fx.rewind.start - 4 * (frame - fx.rewind.start));
  if (fx.freezeAt !== undefined) c = Math.min(c, fx.freezeAt);
  return c;
};

/** bar coverage 0..1 of a 3D shot's letterbox */
export const barsAt = (lb: NonNullable<ShotFx["letterbox"]>, frame: number): number => {
  const e = (x: number) => { const u = Math.min(1, Math.max(0, x)); return u * u * (3 - 2 * u); };
  const a = lb.in === undefined ? 1 : e((frame - lb.in) / lb.frames);
  const b = lb.out === undefined ? 1 : 1 - e((frame - lb.out) / lb.frames);
  return a * b;
};
