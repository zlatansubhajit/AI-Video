// Self-check of the caption grouping: node scripts/v4/test_words_srt.mjs
import assert from "node:assert/strict";
import { cues, srt } from "./words_srt.mjs";

const w = (word, start_s, end_s) => ({ word, start_s, end_s });
const list = cues([w("He", 0, 0.2), w("drank.", 0.3, 0.6), w('"Wait!"', 0.7, 1), w("Then", 2, 2.2), w("silence", 2.3, 2.8)], 10);
assert.deepEqual(list.map((c) => c.text), ["He drank.", "Wait!", "Then silence"]); // sentence end, quotes gone, a 1 s pause
assert.equal(list[0].start, 10);
assert.ok(list.every((c, i) => i === 0 || c.start >= list[i - 1].end));
assert.match(srt(list), /^1\n00:00:10,000 --> 00:00:10,600\nHe drank\.\n/);
const said = cues([w("he", 0, 0.2), w("yells,", 0.3, 0.5), w('"Avada', 0.6, 0.9), w('Kedavra!"', 1, 1.3)]);
assert.deepEqual(said.map((c) => c.text), ["he yells,", "Avada Kedavra!"]); // a spoken line starts its own cue
console.log("words_srt OK");
