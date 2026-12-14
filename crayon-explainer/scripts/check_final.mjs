// Measures the joined video: node crayon-explainer/scripts/check_final.mjs <base>
// Frames, loudness, sync of every chapter against its own mix, black and frozen spots, and the YouTube chapter times.
import { execFileSync, spawnSync } from "node:child_process";
import { chapter, chapters, frames, settings } from "./lib.mjs";

const base = process.argv[2], cfg = settings(base), file = process.argv[3] ?? `out/${base}_final.mp4`, slugs = chapters(cfg).map((n) => chapter(cfg, n));
const total = slugs.reduce((a, s) => a + frames(s), 0);
const probe = execFileSync("ffprobe", ["-v", "error", "-select_streams", "v", "-show_entries", "stream=width,height,nb_frames,color_space", "-of", "json", file], { encoding: "utf8" });
const video = JSON.parse(probe).streams[0];
const bad = [], got = Number(video.nb_frames);
if (got !== total) bad.push(`${got} frames, the chapters have ${total}`);
console.log(`${file}: ${video.width}x${video.height} ${video.color_space}, ${got} frames, ${(total / 30).toFixed(1)} s`);
const log = spawnSync("ffmpeg", ["-hide_banner", "-nostats", "-i", file, "-af", "ebur128=peak=true:framelog=quiet", "-vf", "blackdetect=d=0.2:pix_th=0.02,freezedetect=n=0.0005:d=2", "-f", "null", "-"], { encoding: "utf8", maxBuffer: 1e9 }).stderr;
const lufs = Number(/I:\s+(-[\d.]+) LUFS/.exec(log)?.[1]), peak = Number(/Peak:\s+(-?[\d.]+) dBFS/.exec(log)?.[1]);
console.log(`loudness ${lufs} LUFS, true peak ${peak} dBFS`);
if (!(Math.abs(lufs + 14) < 1 && peak <= -1)) bad.push("loudness is off -14 LUFS, or the peak is above -1 dB");
for (const l of log.match(/black_start.*|freeze_start.*|freeze_duration.*/g) ?? []) console.log(`  look: ${l}`);
const pcm = (f) => { const b = execFileSync("ffmpeg", ["-v", "error", "-i", f, "-ac", "1", "-ar", "8000", "-f", "s16le", "-"], { maxBuffer: 1e9 }); return new Int16Array(b.buffer.slice(b.byteOffset, b.byteOffset + b.length)); };
const all = pcm(file);
let at = 0;
for (const s of slugs) {
  const mix = pcm(`public/audio/${s}_mix.mp3`), o = Math.round((at / 30) * 8000), a0 = Math.min(80000, mix.length >> 2), a1 = Math.min(a0 + 80000, mix.length - 800);
  let best = [-2, 0];
  for (let lag = -800; lag <= 800; lag += 2) {
    let c = 0, p = 0, q = 0;
    for (let i = a0; i < a1; i += 2) { const x = all[o + i + lag] ?? 0, y = mix[i]; c += x * y; p += x * x; q += y * y; }
    const r = c / Math.sqrt(p * q);
    if (r > best[0]) best = [r, lag];
  }
  const t = Math.round(at / 30), ms = best[1] / 8;
  console.log(`${Math.floor(t / 60)}:${String(t % 60).padStart(2, "0")} ${s}: sound ${ms} ms off, match ${best[0].toFixed(2)}`);
  if (Math.abs(ms) > 40 || best[0] < 0.9) bad.push(`${s} is out of sync or has another mix`);
  at += frames(s);
}
if (bad.length) { console.error(`FAIL: ${bad.join("; ")}`); process.exit(1); }
console.log("OK");
