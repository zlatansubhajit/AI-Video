// Draft sound plan from the shots: every pop, slide, chart and card gets its effect at its own anchor, places get an
// ambience. The music follows the story by the MUSIC table (moods chosen in CHANGES_DRAFT2.md). Run in the remotion container (esbuild), after the timeline:
//   node src/episodes/ai_money_circle/auto_cues.mjs 1 2 3 ...   then scripts/v4/cue_mix.py --plan <slug>/cue_plan.json
import fs from "node:fs";
import { createRequire } from "node:module";
const { buildSync } = createRequire(import.meta.url)("esbuild");

const FPS = 30, json = (f) => JSON.parse(fs.readFileSync(f, "utf8"));
/** first match wins: prop id -> [sound, dB vs the voice] */
const PROP = [
  [/calendar/, "calendar_set", -16], [/penny|coins|dollar/, "coin_clink", -18], [/bulb/, "bulb_ding", -16], [/bubble/, "bubble", -18], [/chat/, "chat_blip_1", -20],
  [/closed/, "sign_tap", -14], [/for_rent|tag|free|board/, "sign_tap", -18], [/worth/, "stamp_press", -16], [/cash_pile|tower/, "heavy_pile", -16], [/cash|bill$/, "notes_slide", -18],
  [/box/, "paper_thump", -16], [/jar|glass/, "glass_tap", -18], [/label/, "pop_1", -16], [/question/, "pop_2", -14],
  [/letter|lease|print|paper|bill_|guarantee|share|stake|receipt|recipe|slice|pie|checklist|fall|notebook/, "page_rustle", -20], [/car_old/, "car_start", -22], [/rain/, null],
];
const AMB = [[/datacenter/, "server_hum", -34], [/rain/, "rain", -27], [/street|sunset|shopfront|carlot|capitol/, "street", -32]];

/** mood -> [Kevin MacLeod track, seconds into it where the used part starts] */
const TRACK = {
  low: ["Dark Walk", 24], street: ["Carefree", 0], fishy: ["Sneaky Snitch", 0], nonsense: ["Scheming Weasel slower", 0.4], hook: ["Hidden Agenda", 0.4], explain: ["Investigations", 0],
  joins: ["Marty Gots a Plan", 0], hype: ["Fluffing a Duck", 0.45], old: ["Merry Go Slower", 0], smooth: ["Deadly Roulette", 0], confident: ["Local Forecast - Elevator", 0],
  sums: ["Thinking Music", 0], tension: ["Rising Tide", 0], dread: ["Dark Walk", 24], fall: ["Oppressive Gloom", 0], hope: ["Heartwarming", 0],
};
const LOW = ["low", -5, { len: 3 }]; // one low note
/** chapter -> [word, mood or null = dead silence, dB (0 = normal, -6 = quiet talk), options of cue_mix; len = seconds, a short note] */
const MUSIC = {
  1: [[0, "hook", 0], [39, null], [52, ...LOW], [58, "street", 0], [101, null], [104, "fishy", 0], [150, "hype", 0, { swell: [-3, 3] }], [165, null], [177, "street", -5, { lp: 1800 }]],
  2: [[0, "fishy", -5], [25, "old", 0], [89, "street", 0], [102, null], [114, "nonsense", -3, { len: 1.2 }]],
  3: [[0, "explain", 0], [23, null], [29, "explain", -2, { off: 30 }], [45, "tension", 0, { swell: [-5, 2] }], [62, "fishy", 0], [94, null], [98, "tension", -3]],
  4: [[0, "joins", 0], [28, null], [34, "joins", 2, { off: 30 }], [68, "nonsense", 0], [100, null], [105, "explain", 0], [121, "tension", 0, { swell: [-4, 2] }]],
  5: [[0, "smooth", 0], [78, "smooth", -5, { off: 45, lp: 2500 }], [84, null], [92, "dread", 0], [130, "fall", 1], [181, "hope", -4]],
  6: [[0, "confident", 0], [89, "street", 2], [120, null]],
  7: [[0, "sums", 0], [55, "tension", 0, { swell: [-5, 4] }], [92, null], [97, "tension", 0, { swell: [-4, 1] }], [137, "dread", 0]],
  8: [[0, "fall", -3], [31, null], [41, "fall", 0, { off: 30 }], [64, "fall", 4, { off: 60 }], [76, "hype", 1], [92, "hype", -1, { rate: 0.72, lp: 1600 }], [105, null], [128, ...LOW]],
  9: [[0, null], [7, ...LOW], [23, "explain", 0], [89, "hope", 0, { swell: [-12, 1] }], [110, null], [114, "hope", 0, { off: 30 }], [146, "street", 2]],
};

for (const n of process.argv.slice(2)) {
  const slug = `ai_money_long_ch0${n}`, dir = `src/episodes/${slug}`, out = `/tmp/${slug}.mjs`;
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
        u.text.split(/\s+/).forEach((_, k) => hit(`key_tick_${1 + (k % 5)}`, t + (k * (u.pace ?? 8)) / FPS, -20));
      } else if (u.kind === "circle_arrows") {
        const f = (u.frames ?? 15) / FPS;
        hit("swish_1", t + 0.05, -20); hit("swish_2", t + f + 0.05, -20);
      } else if (u.kind === "bar_chart") u.bars.forEach((b, k) => { const b0 = b.from ? at(b.from) : t + (k * 12) / FPS; hit(k && b.value < u.bars[0].value ? "bar_fall" : "bar_rise", b0 + 0.15, -20); hit("bar_tick", b0 + 0.5, -20); });
    }
    for (const c of s.cast ?? []) {
      if (c.prop && c.id === "coreweave") continue;
      for (const k of c.keys ?? []) if (k.prop && k.at) { const r = PROP.find(([re]) => re.test(k.prop)); if (r?.[1] && r[1] !== "page_rustle") hit(r[1], at(k.at), r[2] - 2); }
      if (c.action === "walk") sfx.push(["pass_steps", +first.toFixed(2), +at(c.until ?? "end").toFixed(2), -26, { fin: 0.1, fout: 0.3 }]);
    }
    if (s.id === "the_bill") hit("knock", first - 0.45, -12);
    if (s.id === "neighbours") sfx.push(["angry", +first.toFixed(2), +(span.end / FPS).toFixed(2), -22, { off: 1, fin: 0.2, fout: 0.4 }]);
    const a = AMB.find(([re]) => re.test(s.location));
    const last = amb.at(-1);
    if (a && last?.[0] === a[1] && first - last[2] < 0.1) last[2] = span.end / FPS;
    else if (a) amb.push([a[1], first, span.end / FPS, a[2]]);
  });
  for (const [name, a, b, db] of amb) sfx.push([name, +a.toFixed(2), +b.toFixed(2), db, { fin: 0.4, fout: 0.4 }]);
  // music: each entry plays from its word to the next entry's word; null stops it dead
  const end = tl.total_frames / FPS, W = (w) => (w === 0 ? 0 : words[w].start_s - 0.04), table = MUSIC[n], music = [];
  table.forEach(([w, track, db, opt = {}], k) => {
    if (!track) return;
    const next = table[k + 1], from = W(w), to = next ? W(next[0]) : end;
    const { len, ...rest } = opt;
    music.push([`../../music/incompetech/${TRACK[track][0]}.mp3`, +from.toFixed(2), +(len ? Math.min(to, from + len) : to + (next?.[1] ? 0.25 : 0)).toFixed(2), db + 1,
      { own_level: true, off: TRACK[track][1], fin: from ? 0.03 : 0.3, fout: len ? len * 0.7 : !next ? 1 : next[1] ? 0.4 : 0.05, ...rest }]);
  });
  fs.writeFileSync(`${dir}/cue_plan.json`, `{"music": [\n${music.map((c) => JSON.stringify(c)).join(",\n")}\n],\n"sfx": [\n${sfx.sort((x, y) => x[1] - y[1]).map((c) => JSON.stringify(c)).join(",\n")}\n]}\n`);
  console.log(slug, music.length, "music,", sfx.length, "effects");
}
