// Self-check of lip sync and blinks (run: npx esbuild src/engine/v3/cutout/visemes.check.ts --bundle --platform=node --loader:.json=json | node)
import assert from "node:assert/strict";
import fixture from "../qa/talkFixture.json";
import { talkTrack, visemesOf, type SpokenWord } from "./visemes";
import { BLINK, blinkFace, faceAt, type ExprStep } from "./face";

const FPS = 30, total = fixture.setups[fixture.setups.length - 1][1];
const words = fixture.words as SpokenWord[];
const ranges: [number, number][] = [[0, 3], [4, 19]];
const moves = (track: ReturnType<typeof talkTrack>, lo: number, hi: number) => {
  let n = 0;
  for (let f = lo + 1; f < hi; f++) {
    const a = track[f - 1], b = track[f];
    if (a && b && (Math.abs(a.w - b.w) > 0.02 || Math.abs(a.h - b.h) > 0.02)) n++;
  }
  return n;
};
const spans = ranges.map(([a, b]) => [Math.round(words[a].start_s * FPS) - 1, Math.round(words[b].end_s * FPS)]);

const track = talkTrack(words, fixture.env, ranges, total, FPS);
assert.equal(track.length, total);

// every m/b/p shuts the lips within one frame of its time
let shut = 0;
for (const w of words) {
  const letters = w.letters!;
  for (let i = 0; i < letters.length; i++) {
    if (!"mbp".includes(letters[i]) || letters.slice(i, i + 2) === "ph") continue;
    const f = Math.round(w.letter_s![i] * FPS);
    assert.ok([f - 1, f, f + 1].some((g) => track[g]?.h === 0), `${w.word}: ${letters[i]} at frame ${f} is open`);
    shut++;
  }
}
assert.ok(shut >= 8, "the fixture has lip sounds");

// a moving mouth: at least 10 visible changes per second, with and without letters
const noLetters = words.map(({ letters, letter_s, ...w }) => w);
const bare = talkTrack(noLetters, fixture.env, ranges, total, FPS);
const rates: number[] = [];
spans.forEach(([lo, hi], i) => {
  const rate = (moves(track, lo, hi) * FPS) / (hi - lo);
  rates.push(rate);
  assert.ok(rate >= 10, `line ${i}: ${rate.toFixed(1)} shape changes per second`);
  assert.ok((moves(bare, lo, hi) * FPS) / (hi - lo) >= 5, `line ${i} without letters barely moves`);
  for (let f = lo; f < hi; f++) assert.ok(track[f] && bare[f], `line ${i}: no mouth at frame ${f}`);
});

// silent outside the lines
track.forEach((m, f) => assert.ok(m !== null || !spans.some(([lo, hi]) => f >= lo && f < hi)));
for (let f = 0; f < total; f++) if (!spans.some(([lo, hi]) => f >= lo && f < hi)) assert.equal(track[f], null, `frame ${f} should be silent`);

// a word with letters gets one shape per sound; digits fall back to a steady open-close
assert.deepEqual(visemesOf({ word: "mama", start_s: 0, end_s: 0.4 }).map((v) => v[0]), ["M", "A", "M", "A"]);
assert.ok(visemesOf({ word: "2024", start_s: 0, end_s: 0.64 }).length >= 4);

// eyes and brows do not depend on talking; a calm change hides behind a blink, a snap change does not
const eyes = (steps: ExprStep[], keyed: number[], f: number, seed: number, talking: boolean) => {
  const face = faceAt(steps, f, seed);
  if (talking) face.talk = { w: 0.5, h: 0.3, teeth: 1, curve: 0, skew: 0 };
  blinkFace(face, steps, keyed, f, seed);
  return face;
};
const calm: ExprStep[] = [{ frame: 0, expr: "neutral" }, { frame: 100, expr: "smug" }];
const snap: ExprStep[] = [{ frame: 0, expr: "neutral" }, { frame: 100, expr: "shock" }];
const quiet = (seed: number) => Array.from({ length: 41 }, (_, k) => eyes([calm[0]], [], 80 + k, seed, false)).every((f) => !BLINK.includes(f.eyeL));
const seed = [...Array(60).keys()].find((s) => s > 0 && quiet(s))!;
assert.ok(seed, "a seed without spontaneous blinks near the change");
for (const steps of [calm, snap]) {
  for (let f = 0; f < 180; f++) {
    const a = eyes(steps, [], f, seed, false), b = eyes(steps, [], f, seed, true);
    assert.deepEqual([a.eyeL, a.eyeR, a.mirrorEyeR, a.browL, a.browR, a.mirrorBrowR], [b.eyeL, b.eyeR, b.mirrorEyeR, b.browL, b.browR, b.mirrorBrowR]);
  }
}
const at = (steps: ExprStep[], f: number) => eyes(steps, [], f, seed, false).eyeL;
assert.deepEqual([98, 99, 100, 101].map((f) => at(calm, f)), ["eye_half", "eye_closed_line", "eye_closed_line", "eye_half"]);
assert.equal(at(calm, 102), "eye_lidded");
for (const f of [98, 99, 100, 101]) assert.equal(at(snap, f), f < 100 ? "eye_dot" : "eye_shock", `snap change blinked at ${f}`);
// a keyed blink plays the 4 blink frames
assert.deepEqual([50, 51, 52, 53, 54].map((f) => eyes([calm[0]], [50], f, seed, false).eyeL), ["eye_half", "eye_closed_line", "eye_closed_line", "eye_half", "eye_dot"]);

console.log("visemes.check ok; shape changes per second", rates.map((r) => r.toFixed(1)).join(", "), "; lip closures", shut);
