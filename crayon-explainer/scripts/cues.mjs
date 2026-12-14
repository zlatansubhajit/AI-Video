// Sound plan from the shots: every prop, slide, chart and card gets its effect at its own anchor, places get an ambience,
// and the music follows "music" in explainer.json. Run in the remotion container (esbuild), after the timeline:
//   node crayon-explainer/scripts/cues.mjs <base> 1 2 3 ...      (sound.sh does it, with the mix)
import fs from "node:fs";
import { createRequire } from "node:module";
import { chapter, json, settings } from "./lib.mjs";
const { buildSync } = createRequire(`${process.cwd()}/package.json`)("esbuild");

const FPS = 30, [base, ...numbers] = process.argv.slice(2), cfg = settings(base);
/** mood -> [Kevin MacLeod track, seconds into it where the used part starts] */
const TRACK = { ...json("crayon-explainer/scripts/moods.json"), ...cfg.tracks };
/** first match wins: prop id -> [sound, dB vs the voice] */
const PROP = [
  ...(cfg.sfx ?? []).map(([re, ...rest]) => [new RegExp(re), ...rest]),
  [/calendar/, "calendar_set", -16], [/penny|coins|dollar/, "coin_clink", -18], [/bulb/, "bulb_ding", -16], [/bubble/, "bubble", -18], [/chat/, "chat_blip_1", -20],
  [/closed/, "sign_tap", -14], [/for_rent|tag|free|board/, "sign_tap", -18], [/worth/, "stamp_press", -16], [/cash_pile|tower/, "heavy_pile", -16], [/cash|bill$/, "notes_slide", -18],
  [/box/, "paper_thump", -16], [/jar|glass/, "glass_tap", -18], [/label/, "pop_1", -16], [/question/, "pop_2", -14],
  [/letter|lease|print|paper|bill_|guarantee|share|stake|receipt|recipe|slice|pie|checklist|fall|notebook/, "page_rustle", -20], [/car_old/, "car_start", -22], [/rain/, null],
];
const AMB = [[/datacenter/, "server_hum", -34], [/rain/, "rain", -27], [/street|sunset|shopfront|carlot|capitol/, "street", -32]];

const used = new Set();
for (const n of numbers) {
  const slug = chapter(cfg, n), dir = `src/episodes/${slug}`, out = `/tmp/${slug}.mjs`;
  buildSync({ entryPoints: [`${dir}/shots.ts`], bundle: true, format: "esm", platform: "node", outfile: out, logLevel: "error" });
  const { SHOTS } = await import(`${out}?${n}`);
  const tl = json(`public/audio/${slug}_timeline.json`), words = json(`public/audio/${slug}_words.json`);
  const sfx = [], amb = [];
  tl.shots.forEach((span, i) => {
    const s = SHOTS[i];
    const at = (a) => {
      const m = /^(?:w(\d+)([+-]\d+)?|\+(\d+)|end([+-]\d+)?)$/.exec(a);
      if (!m) throw new Error(`${slug} ${s.id}: anchor ${a}`);
      return (m[1] ? Math.floor(words[m[1]].start_s * FPS + 0.5) + Number(m[2] ?? 0) : m[3] ? span.start + Number(m[3]) : span.end + Number(m[4] ?? 0)) / FPS;
    };
    const hit = (name, t, db, opt = {}) => sfx.push([name, +Math.max(0, t).toFixed(2), null, db, { sync: true, ...opt }]);
    const first = span.start / FPS;
    for (const o of s.objects ?? []) {
      const rule = PROP.find(([re]) => re.test(o.id));
      if (rule && rule[1] === null) continue;
      const [, name, db] = rule ?? [0, "pop_1", -18];
      if (o.from) hit(name, at(o.to ? o.until : o.from), db);
      if (o.to && o.from) hit("swish_1", at(o.from), -22);
    }
    // papers that are already on the table when the shot opens
    if (s.location === "flat_table" && s.objects?.length && !s.objects.some((o) => o.from && at(o.from) - first < 0.3)) hit(/gavel/.test(s.objects[0].id) ? "gavel" : "paper_thump", first + (s.shake ? at(s.shake[0].at) - first : 0.1), s.shake ? -10 : -20);
    for (const u of s.ui ?? []) {
      const t = at(u.at);
      if (u.kind === "card") {
        // the last word needs a moment on screen: a faster voice once cut a quote off
        const need = (u.text.split(/\s+/).length - 1) * (u.pace ?? 8) + 8;
        if (need > span.end - span.start) throw new Error(`${slug} ${s.id}: the card needs ${need} frames, the shot has ${span.end - span.start}: lower its pace`);
        u.text.split(/\s+/).forEach((_, k) => hit(`key_tick_${1 + (k % 5)}`, t + (k * (u.pace ?? 8)) / FPS, -20));
      } else if (u.kind === "circle_arrows") {
        const f = (u.frames ?? 15) / FPS;
        hit("swish_1", t + 0.05, -20); hit("swish_2", t + f + 0.05, -20);
      } else if (u.kind === "bar_chart") u.bars.forEach((b, k) => { const b0 = b.from ? at(b.from) : t + (k * 12) / FPS; hit(k && b.value < u.bars[0].value ? "bar_fall" : "bar_rise", b0 + 0.15, -20); hit("bar_tick", b0 + 0.5, -20); });
    }
    for (const c of s.cast ?? []) {
      for (const k of c.keys ?? []) if (k.prop && k.at) { const r = PROP.find(([re]) => re.test(k.prop)); if (r?.[1] && r[1] !== "page_rustle") hit(r[1], at(k.at), r[2] - 2); }
      if (c.action === "walk") sfx.push(["pass_steps", +first.toFixed(2), +at(c.until ?? "end").toFixed(2), -26, { fin: 0.1, fout: 0.3 }]);
    }
    const own = cfg.shotSounds?.[s.id]; // [sound, seconds from the cut, end ("end" = of the shot, null = once), dB, options]
    if (own) own[2] ? sfx.push([own[0], +(first + own[1]).toFixed(2), +(span.end / FPS).toFixed(2), own[3], own[4] ?? {}]) : hit(own[0], first + own[1], own[3]);
    const a = AMB.find(([re]) => re.test(s.location));
    const last = amb.at(-1);
    if (a && last?.[0] === a[1] && first - last[2] < 0.1) last[2] = span.end / FPS;
    else if (a) amb.push([a[1], first, span.end / FPS, a[2]]);
  });
  for (const [name, a, b, db] of amb) sfx.push([name, +a.toFixed(2), +b.toFixed(2), db, { fin: 0.4, fout: 0.4 }]);
  // music: each entry plays from its word to the next entry's word; null stops it dead
  const end = tl.total_frames / FPS, W = (w) => (w === 0 ? 0 : words[w].start_s - 0.04), table = cfg.music?.[n] ?? [], music = [];
  if (!table.length) console.log(`${slug}: no music in explainer.json`);
  table.forEach(([w, track, db, opt = {}], k) => {
    if (!track) return;
    if (!TRACK[track]) throw new Error(`${slug}: no mood "${track}" in moods.json`);
    used.add(TRACK[track][0]);
    const next = table[k + 1], from = W(w), to = next ? W(next[0]) : end;
    const { len, ...rest } = opt;
    music.push([`../../music/incompetech/${TRACK[track][0]}.mp3`, +from.toFixed(2), +(len ? Math.min(to, from + len) : to + (next?.[1] ? 0.25 : 0)).toFixed(2), db + 1,
      { own_level: true, off: TRACK[track][1], fin: from ? 0.03 : 0.3, fout: len ? len * 0.7 : !next ? 1 : next[1] ? 0.4 : 0.05, ...rest }]);
  });
  fs.writeFileSync(`${dir}/cue_plan.json`, `{"music": [\n${music.map((c) => JSON.stringify(c)).join(",\n")}\n],\n"sfx": [\n${sfx.sort((x, y) => x[1] - y[1]).map((c) => JSON.stringify(c)).join(",\n")}\n]}\n`);
  console.log(slug, music.length, "music,", sfx.length, "effects");
}
console.log(`music credits:\n${[...used].map((t) => `"${t}" Kevin MacLeod (incompetech.com)`).join("\n")}\nLicensed under Creative Commons: By Attribution 4.0 License\nhttp://creativecommons.org/licenses/by/4.0/`);
