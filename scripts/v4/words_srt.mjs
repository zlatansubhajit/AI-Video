// Closed captions for YouTube from the voice's word timings: node scripts/v4/words_srt.mjs <out.srt> <slug> [<slug> ...]
// Reads public/audio/<slug>_words.json. Several slugs (the chapters of a long video, in order) are joined, each one starting
// where the previous one's timeline ends (total_frames at 30 fps). The file is uploaded in YouTube Studio (Subtitles);
// it is never burned into the picture.
import fs from "node:fs";

const FPS = 30, CHARS = 42, SECONDS = 4, GAP = 0.6;

/** Words [{ word, start_s, end_s }] -> cues [{ start, end, text }], shifted by offset seconds. */
export function cues(words, offset = 0) {
  const out = [];
  let cur = [];
  const flush = () => {
    if (!cur.length) return;
    out.push({ start: cur[0].start_s + offset, end: cur.at(-1).end_s + offset, text: cur.map((w) => w.word).join(" ") });
    cur = [];
  };
  for (const w0 of words) {
    const w = { ...w0, word: w0.word.replace(/["“”]/g, "") };
    if (!w.word) continue;
    const last = cur.at(-1), text = [...cur, w].map((x) => x.word).join(" ");
    if (/^["“]/.test(w0.word) && /[,:]$/.test(last?.word ?? "")) flush(); // a spoken line starts its own cue
    else if (last && (text.length > CHARS || w.start_s - last.end_s > GAP || w.end_s - cur[0].start_s > SECONDS)) flush();
    cur.push(w);
    if (/[.!?…]$/.test(w.word) && cur.length > 1) flush(); // a sentence end closes the cue
  }
  flush();
  for (let i = 0; i < out.length - 1; i++) out[i].end = Math.min(out[i].end, out[i + 1].start); // no overlaps
  return out;
}

const stamp = (s) => {
  const ms = Math.round(s * 1000), h = Math.floor(ms / 3.6e6), m = Math.floor(ms / 6e4) % 60, sec = Math.floor(ms / 1000) % 60;
  return `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}:${String(sec).padStart(2, "0")},${String(ms % 1000).padStart(3, "0")}`;
};
export const srt = (list) => list.map((c, i) => `${i + 1}\n${stamp(c.start)} --> ${stamp(c.end)}\n${c.text}\n`).join("\n");

if (/[\\/]words_srt\.mjs$/.test(process.argv[1] ?? "")) {
  const [out, ...slugs] = process.argv.slice(2);
  if (!out || !slugs.length) throw new Error("usage: node scripts/v4/words_srt.mjs <out.srt> <slug> [<slug> ...]");
  let at = 0;
  const all = slugs.flatMap((s) => {
    const list = cues(JSON.parse(fs.readFileSync(`public/audio/${s}_words.json`, "utf8")), at);
    at += JSON.parse(fs.readFileSync(`public/audio/${s}_timeline.json`, "utf8")).total_frames / FPS;
    return list;
  });
  fs.writeFileSync(out, srt(all));
  console.log(`${out}: ${all.length} captions, ${slugs.length} part(s), ends at ${stamp(all.at(-1)?.end ?? 0)}`);
}
