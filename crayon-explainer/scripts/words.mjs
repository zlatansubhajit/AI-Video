// The narration with its word numbers, to set shots and anchors: node crayon-explainer/scripts/words.mjs <base> [chapter numbers]
import { chapter, chapters, json, settings } from "./lib.mjs";

const [base, ...n] = process.argv.slice(2), cfg = settings(base);
for (const c of n.length ? n : chapters(cfg)) {
  const slug = chapter(cfg, c), words = json(`public/audio/${slug}_words.json`), shots = json(`src/episodes/${slug}/script.json`).shots;
  const say = (a, b) => words.slice(a, b + 1).map((w, i) => (i % 4 ? "" : `${a + i}|`) + w.word).join(" ");
  console.log(`\n== ${slug}, ${words.length} words`);
  if (shots.length) for (const s of shots) console.log(`${s.id}: ${say(...s.words)}`);
  else console.log(say(0, words.length - 1));
}
