// Lip sync: the letters of a spoken word (with the voice engine's times) -> one mouth shape per frame.
// Speech owns the mouth; the expression only colours it (moodMouth). Numbers measured on the reference Shorts:
// a new shape about every 1.6 frames, lips shut on every m/b/p (references/LOOK_TARGETS.md "Faces").
import data from "./expressions.json";

/** w, h in head radii; teeth 0 none, 1 upper row, 2 clenched; curve = corners up (+) or down (-); skew = one corner up */
export type MouthShape = { w: number; h: number; teeth: number; curve: number; skew: number };
export type SpokenWord = { word: string; start_s: number; end_s: number; letters?: string; letter_s?: number[] };

type Viseme = "M" | "F" | "W" | "O" | "A" | "E" | "T" | "L";
const s = (w: number, h: number, teeth = 0): MouthShape => ({ w, h, teeth, curve: 0, skew: 0 });
const SHAPE: Record<Viseme, MouthShape> = {
  M: s(0.32, 0), // m b p: shut
  F: s(0.34, 0.08, 1), // f v: teeth on the lip
  W: s(0.2, 0.14), // w oo u: pucker
  O: s(0.32, 0.34),
  A: s(0.52, 0.38, 1),
  E: s(0.58, 0.17, 2), // e i y: wide, teeth together
  T: s(0.44, 0.13, 2), // t d s z n k g ...
  L: s(0.42, 0.21, 1), // l r th
};
/** the closed mouth of a speaker between words */
export const REST: MouthShape = SHAPE.M;

const PAIRS: Record<string, Viseme> = { th: "L", sh: "T", ch: "T", ph: "F", wh: "W", qu: "W", oo: "W", ou: "O", ow: "O", au: "O", aw: "O", ee: "E", ea: "E", ai: "E", ay: "E", ck: "T", ng: "T" };
const SINGLE: Record<string, Viseme> = { a: "A", e: "E", i: "E", y: "E", o: "O", u: "W", w: "W", m: "M", b: "M", p: "M", f: "F", v: "F", l: "L", r: "L" };
const RANK: Record<Viseme, number> = { M: 3, F: 2, A: 1, E: 1, O: 1, W: 1, L: 0, T: 0 };

/** the mouth arrives this many frames before its sound */
const LEAD = 1;

/** [viseme, start second] of one word */
export const visemesOf = (w: SpokenWord): [Viseme, number][] => {
  let letters = (w.letters ?? w.word).toLowerCase().replace(/[^a-z]/g, "");
  let times = w.letters && w.letter_s?.length === letters.length ? w.letter_s : null;
  if (!letters) {
    // shortcut: digits and non-Latin script just open and close at speaking rate; add a transliteration when an episode needs it
    letters = "ad".repeat(Math.max(1, Math.round((w.end_s - w.start_s) / 0.16)));
    times = null;
  }
  const at = (i: number) => times?.[i] ?? w.start_s + ((w.end_s - w.start_s) * i) / letters.length;
  const out: [Viseme, number][] = [];
  for (let i = 0; i < letters.length; i++) {
    const pair = PAIRS[letters.slice(i, i + 2)], c = letters[i];
    // a final e after a consonant is silent when the word has another vowel ("made"); h takes the next letter's shape
    // shortcut: Hinglish "mere" loses its last vowel too; add a language flag if it shows
    const silent = c === "h" || (c === "e" && i === letters.length - 1 && /[aeiouy].*[^aeiouy]$/.test(letters.slice(0, i)));
    if (pair) out.push([pair, at(i++)]);
    else if (!silent) out.push([SINGLE[c] ?? "T", at(i)]);
  }
  return out;
};

/** per-frame mouth of the spoken word ranges (indexes into `words`), null = not speaking */
export const talkTrack = (words: SpokenWord[], env: number[], ranges: [number, number][], total: number, fps: number): (MouthShape | null)[] => {
  const track: (MouthShape | null)[] = new Array(total).fill(null);
  for (const [a, b] of ranges) {
    const line = words.slice(a, b + 1);
    const lo = Math.max(0, Math.round(line[0].start_s * fps) - LEAD), hi = Math.min(total, Math.round(line[line.length - 1].end_s * fps));
    const keys = new Map<number, Viseme>();
    line.forEach((w, i) => {
      for (const [v, sec] of visemesOf(w)) {
        const f = Math.max(lo, Math.round(sec * fps) - LEAD);
        const old = keys.get(f);
        // two sounds on one frame: lip closures always show, and the vowel they push out takes the next frame
        if (!old || RANK[v] > RANK[old]) {
          keys.set(f, v);
          if (old && RANK[old] > 0) keys.set(f + 1, old);
        } else if (RANK[v] > 0 && !keys.has(f + 1)) keys.set(f + 1, v);
      }
      // a pause of 4 frames or more shuts the mouth
      const end = Math.round(w.end_s * fps), next = line[i + 1] ? Math.round(line[i + 1].start_s * fps) : end;
      if (next - end >= 4) keys.set(end, "M");
    });
    let peak = 1e-6;
    for (let f = lo; f < hi; f++) peak = Math.max(peak, env[f] ?? 0);
    let cur = REST, v: Viseme = "M";
    for (let f = lo; f < hi; f++) {
      v = keys.get(f) ?? v;
      const to = SHAPE[v], k = 0.7;
      const h = to.h * (0.65 + 0.5 * Math.min(1, (env[f] ?? 0) / peak));
      // the jaw glides between shapes, but lips shut at once
      cur = v === "M" ? REST : { ...to, w: cur.w + (to.w - cur.w) * k, h: cur.h + (h - cur.h) * k, teeth: cur.teeth + (to.teeth - cur.teeth) * k };
      track[f] = cur;
    }
  }
  return track;
};

const MOODS = data.moods as Record<string, { curve: number; skew: number; w: number; h: number; teeth: number }>;
const MOOD = data.mood as Record<string, string>;
/** the spoken shape in the mood of the current expression */
export const moodMouth = (m: MouthShape, expr: string): MouthShape => {
  const k = MOODS[MOOD[expr] ?? "flat"];
  return { w: m.w * k.w, h: m.h * k.h, teeth: m.h > 0 ? Math.min(2, m.teeth + k.teeth) : 0, curve: k.curve, skew: k.skew };
};
