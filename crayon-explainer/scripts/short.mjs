// Vertical Shorts, cut from the finished long video with its own sound: nothing is rendered or recorded again.
//   node crayon-explainer/scripts/short.mjs <base>             script, length and music credits of every Short in src/episodes/<base>/shorts.json
//   node crayon-explainer/scripts/short.mjs <base> s1 sheet    the shots it uses, with names and a tick every tenth of the width, to choose crops
//   node crayon-explainer/scripts/short.mjs <base> s1          out/<base>_s1.mp4, _s1_thumb1.png ... and _s1_sheet.jpg
// What to put in shorts.json: references/SHORTS.md.
import { execFileSync, spawnSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { chapter, chapters, frames, json, settings } from "./lib.mjs";

const [, , base, short, sheet] = process.argv, cfg = settings(base), all = json(`src/episodes/${base}/shorts.json`);
const LONG = `out/${base}_final.mp4`, COVER = `out/${base}_thumbnail.png`, TMP = `scratch/short/${base}_${short}`, OUT = `out/${base}_${short}`;
const BAND = "#f0d850", INK = "#141414";

/** "4.offer" or "4.offer..buy" -> the shots of chapter 4 from offer to buy, with their frames in the long video */
function shots(range) {
  const [, n, a, b = a] = /^(\d+)\.(\w+)(?:\.\.(\w+))?$/.exec(range) ?? [], slug = n && chapter(cfg, n);
  const list = slug ? json(`public/audio/${slug}_timeline.json`).shots : [], i = list.findIndex((s) => s.id === a), k = list.findIndex((s) => s.id === b);
  if (i < 0 || k < i) throw new Error(`${range}: write "4.offer" or "4.offer..buy"; the shots are listed by words.mjs`);
  const at = chapters(cfg).filter((c) => c < Number(n)).reduce((t, c) => t + frames(chapter(cfg, c)), 0), words = json(`public/audio/${slug}_words.json`), { music } = json(`src/episodes/${slug}/cue_plan.json`);
  return list.slice(i, k + 1).map((s) => ({ id: `${n}.${s.id}`, at: at + s.start, n: s.end - s.start, music: music.filter(([, from, to]) => from < s.end / 30 && to > s.start / 30).map(([f]) => path.basename(f, ".mp3")), says: words.slice(s.firstWord, s.lastWord + 1).map((w) => w.word).join(" ") }));
}
const sum = (list) => list.reduce((t, s) => t + s.n, 0);

if (!short) {
  for (const [id, s] of Object.entries(all)) {
    const play = s.play.flatMap(shots), end = shots(s.end);
    console.log(`\n${id}, ${((sum(play) + sum(end)) / 30).toFixed(0)} s, on screen "${s.hook.replace("|", " ")}"\n${play.map((x) => x.says).join(" ")}\n[end card] ${end.map((x) => x.says).join(" ")}\nMusic: ${[...new Set([...play, ...end].flatMap((x) => x.music))].map((m) => `"${m}"`).join(", ")} by Kevin MacLeod (incompetech.com), CC BY 4.0 http://creativecommons.org/licenses/by/4.0/`);
  }
  process.exit();
}

const S = all[short];
if (!S) throw new Error(`shorts.json has ${Object.keys(all).join(", ")}`);
for (const f of [LONG, COVER]) if (!fs.existsSync(f)) throw new Error(`no ${f}: finish the long video first`);
const total = chapters(cfg).reduce((t, n) => t + frames(chapter(cfg, n)), 0);
const got = Number(execFileSync("ffprobe", ["-v", "error", "-select_streams", "v", "-show_entries", "stream=nb_frames", "-of", "csv=p=0", LONG], { encoding: "utf8" }));
if (got !== total) throw new Error(`${LONG} has ${got} frames, its chapters have ${total}: every cut would be off`);
fs.rmSync(TMP, { recursive: true, force: true });
fs.mkdirSync(TMP, { recursive: true });

const ffmpeg = (...a) => execFileSync("ffmpeg", ["-v", "error", "-y", ...a.flat()], { stdio: ["ignore", "inherit", "inherit"] });
/** an input that begins on exactly this frame */
const seek = (frame) => ["-ss", String(Math.max(0, (frame - 0.5) / 30)), "-i", LONG];
/** pages [name, width, height, html] -> <name>.png with a clear background. Chromium writes all letters: ffmpeg crashes on our woff2 font. */
function draw(pages) {
  for (const [name, , , html] of pages) fs.writeFileSync(`${TMP}/${name}.html`, `<meta charset="utf8"><style>@font-face{font-family:F;src:url(/app/public/fonts/fredoka-latin-700-normal.woff2)}
*{margin:0;box-sizing:border-box}body{font-family:F;color:${INK};overflow:hidden}
.fat{position:absolute;left:0;width:1080px;text-align:center;font-size:190px;line-height:1.02;white-space:pre;color:#fff;-webkit-text-stroke:.2em ${INK};paint-order:stroke fill}.fat b{color:#ffd92e}</style>${html}
<script>document.fonts.load("10px F").then(()=>{for(const e of document.querySelectorAll(".fat"))for(const r=document.createRange();r.selectNodeContents(e),r.getBoundingClientRect().width>920;)e.style.fontSize=parseFloat(getComputedStyle(e).fontSize)-4+"px"})</script>`);
  execFileSync("docker", ["compose", "run", "--rm", "remotion", "bash", "-c", `cd /app/${TMP} && while [ $# -gt 0 ]; do chromium --headless=new --no-sandbox --hide-scrollbars --allow-file-access-from-files --virtual-time-budget=4000 --default-background-color=00000000 --window-size=$2,$3 --screenshot=$PWD/$1.png file://$PWD/$1.html >/dev/null 2>&1; [ -s $1.png ] || { echo "no $1.png"; exit 1; }; shift 3; done`, "x", ...pages.flatMap(([n, w, h]) => [n, String(w), String(h)])], { stdio: ["ignore", "inherit", "pipe"] });
}
/** "TWO|LINES": the last line is yellow */
const fat = (text, top) => `<div class="fat" style="top:${top}px">${text.split("|").map((l, i, a) => (i && i === a.length - 1 ? `<b>${l}</b>` : l)).join("\n")}</div>`;
/** x (0 to 1, or [from, to] for a pan) is the centre of the crop, w its width in the 1920-wide video: 607 fills the screen, more
    leaves bands, less is a close-up around height y. Scaled before the crop, so that a slow pan has no steps. */
function crop(n, x = 0.5, w = 607.5, y = 0.5) {
  const sw = 2 * Math.round((1080 / w) * 960), sh = 2 * Math.round((1080 / w) * 540), h = Math.min(1920, sh), top = 2 * Math.round((1920 - h) / 4);
  const [a, b] = [x].flat(), p = `min(n/${n},1)`, at = b === undefined ? a : `(${a}+${b - a}*${p}*${p}*(3-2*${p}))`;
  return `trim=end_frame=${n},setpts=PTS-STARTPTS,format=yuv444p,scale=${sw}:${sh}:flags=lanczos,crop=1080:${h}:'min(max(iw*${at}-540,0),iw-1080)':'min(max(ih*${y}-${h / 2},0),ih-${h})'`
    + (h < 1920 ? `,pad=1080:1920:0:${top}:color=${BAND},drawbox=0:${top - 8}:1080:8:${INK}:fill,drawbox=0:${top + h}:1080:8:${INK}:fill` : "") + ",setsar=1";
}
const RGB = "scale=out_color_matrix=bt709:out_range=tv,format=yuva444p";

const parts = S.play.map(shots), play = parts.flat(), end = shots(S.end);
if (sheet) {
  play.forEach((s, i) => ffmpeg(seek(s.at + Math.round(s.n * 0.85)), "-frames:v", "1", "-vf", "scale=480:-1", `${TMP}/${i}.jpg`));
  draw([["shots", 1920, Math.ceil(play.length / 4) * 302, `<style>div{float:left;width:480px;height:302px;background:#fff;font:700 22px F}img{display:block}i{display:block;height:6px;background:repeating-linear-gradient(90deg,#e2564a 0 2px,#fff 2px 48px)}</style>${play.map((s, i) => `<div><img src="${i}.jpg"><i></i>${s.id} ${(s.n / 30).toFixed(1)}s</div>`).join("")}`]]);
  fs.copyFileSync(`${TMP}/shots.png`, `${OUT}_shots.png`);
  console.log(`${OUT}_shots.png`);
  process.exit();
}

const thumbs = S.thumbs ?? [], crops = S.crop ?? {};
for (const id of Object.keys(crops)) if (!play.some((s) => s.id === id)) throw new Error(`crop: ${id} is not in this Short`);
thumbs.forEach(({ from, x, w, y }, i) => { const [id, plus = 0] = from.split("+"); ffmpeg(seek(shots(id)[0].at + Number(plus)), "-vf", crop(1, x, w, y), "-frames:v", "1", `${TMP}/art${i}.png`); });
draw([
  ["hook", 1080, 1920, fat(S.hook, 190)],
  ["card", 1080, 1920, `<body style="background:${BAND}">${fat("FULL STORY", 190)}<img src="/app/${COVER}" style="position:absolute;left:60px;top:640px;width:960px;border:12px solid ${INK};border-radius:28px">`],
  // YouTube puts the link to the long video at the lower left, under the channel name
  ["arrow", 300, 360, `<svg width="300" height="360"><path d="M100,20H200V190H280L150,340L20,190H100Z" fill="#e2564a" stroke="${INK}" stroke-width="16" stroke-linejoin="round"/></svg>`],
  ...thumbs.map((t, i) => [`thumb${i + 1}`, 1080, 1920, `<img src="art${i}.png">${fat(t.text, 170)}`]),
]);
thumbs.forEach((_, i) => fs.copyFileSync(`${TMP}/thumb${i + 1}.png`, `${OUT}_thumb${i + 1}.png`));

const inputs = [], graph = [], input = (...a) => inputs.push(a) - 1, png = (f) => input("-i", path.resolve(TMP, f));
const hook = png("hook.png"), arrow = png("arrow.png"), card = input("-loop", "1", "-framerate", "30", "-i", path.resolve(TMP, "card.png"));
graph.push(`[${hook}:v]${RGB},split=${parts[0].length}${parts[0].map((_, i) => `[h${i}]`).join("")}`);
play.forEach((s, i) => {
  // without a crop: the middle three quarters of the picture, where this look keeps its people and words
  const c = crop(s.n, ...(crops[s.id] === undefined ? [0.5, 1440] : [crops[s.id]].flat().length === 1 ? [crops[s.id]] : crops[s.id])), v = input(...seek(s.at));
  graph.push(i < parts[0].length ? `[${v}:v]${c}[p${i}];[p${i}][h${i}]overlay=0:0:format=yuv444,setsar=1[v${i}]` : `[${v}:v]${c}[v${i}]`);
});
graph.push(`[${card}:v]trim=end_frame=${sum(end)},setpts=PTS-STARTPTS,${RGB}[c];[${arrow}:v]${RGB}[a];[c][a]overlay=90:'1215+30*abs(sin(t*5))':format=yuv444,setsar=1[v${play.length}]`);
graph.push(`${[...play, 0].map((_, i) => `[v${i}]`).join("")}concat=n=${play.length + 1}:v=1:a=0,fps=30,format=yuv420p,setparams=color_primaries=bt709:color_trc=bt709:colorspace=bt709:range=tv[v]`);
// the sound of each piece, with 10 ms fades so that no join clicks
[...parts, end].forEach((p, i) => { const d = sum(p) / 30, a = input("-ss", String(p[0].at / 30), "-t", String(d), "-i", LONG); graph.push(`[${a}:a]apad=whole_dur=${d},atrim=0:${d},asetpts=PTS-STARTPTS,afade=d=0.01,afade=t=out:st=${d - 0.01}:d=0.01[s${i}]`); });
graph.push(`${[...parts, 0].map((_, i) => `[s${i}]`).join("")}concat=n=${parts.length + 1}:v=0:a=1[s]`);
ffmpeg(inputs.flat(), "-filter_complex", graph.join(";"), "-map", "[v]", "-map", "[s]", "-c:v", "libx264", "-preset", "medium", "-crf", "18", "-c:a", "aac", "-b:a", "256k", "-movflags", "+faststart", `${OUT}.mp4`);

// one still per shot; grey = covered by YouTube's own buttons and text
let t = 0;
const mid = [...play, { n: sum(end) }].map((s) => { const f = t + Math.round(s.n * 0.7); t += s.n; return `eq(n,${f})`; }).join("+");
ffmpeg("-i", `${OUT}.mp4`, "-vf", `select='${mid}',drawbox=0:1570:1080:350:gray@0.55:fill,drawbox=930:900:150:670:gray@0.55:fill,scale=216:-1,tile=10x${Math.ceil((play.length + 1) / 10)}:padding=6`, "-fps_mode", "vfr", "-frames:v", "1", `${OUT}_sheet.jpg`);
const info = execFileSync("ffprobe", ["-v", "error", "-show_entries", "stream=codec_type,width,height,nb_frames,duration", "-of", "json", `${OUT}.mp4`], { encoding: "utf8" }), [v, a] = ["video", "audio"].map((k) => JSON.parse(info).streams.find((s) => s.codec_type === k));
const lufs = Number(/I:\s+(-[\d.]+) LUFS/.exec(spawnSync("ffmpeg", ["-hide_banner", "-nostats", "-i", `${OUT}.mp4`, "-af", "ebur128=framelog=quiet", "-vn", "-f", "null", "-"], { encoding: "utf8" }).stderr)?.[1]);
console.log(`${OUT}.mp4: ${v.width}x${v.height}, ${(t / 30).toFixed(1)} s, ${play.length + 1} shots, ${lufs} LUFS`);
if (Number(v.nb_frames) !== t || Math.abs(a.duration - t / 30) > 0.05 || !(Math.abs(lufs + 14) < 2)) { console.error(`FAIL: ${v.nb_frames} frames of ${t}, sound ${a.duration} s of ${(t / 30).toFixed(2)}, or the loudness is off -14`); process.exit(1); }
console.log(`OK. Look at ${OUT}_sheet.jpg`);
