// Checks the story against references/STORY.md before recording: node crayon-explainer/scripts/lint_story.mjs <base>
// Chapter length, dialogue length, the gap between jokes, AI tells (scripts/v3/ai_tells.json) and every number the narration
// says against the fact tables ("## Facts ..." or "## Sources" sections of the STORY*.md files). Prints WARN lines; exit 0.
// A made-up street number (Lenny's $100) gets a fact-table row with "analogy" as its source, so it passes too.
import fs from "node:fs";
import { json, settings } from "./lib.mjs";

const WPM = 195, CHAPTER = [120, 200], LINE = 10, JOKE_GAP = 110; // words; JOKE_GAP is about 34 s at WPM

const SMALL = Object.fromEntries("zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen".split(" ").map((w, i) => [w, i]));
const TENS = Object.fromEntries("twenty thirty forty fifty sixty seventy eighty ninety".split(" ").map((w, i) => [w, 20 + 10 * i]));
const SCALE = { thousand: 1e3, million: 1e6, billion: 1e9, trillion: 1e12, k: 1e3, m: 1e6, bn: 1e9, b: 1e9, t: 1e12 };

/** Every number in a text, spelled or in digits: [{ value, text, spelled }]. "a hundred and five billion" -> 105e9. */
export function numbers(text) {
  const toks = text.replace(/https?:\/\/\S+/g, " ").toLowerCase().match(/\$?\d[\d,]*(?:\.\d+)?(?:bn|[kmbt])?\b|[a-z]+(?:-[a-z]+)?/g) ?? [];
  const out = [];
  let cur = null, total = 0, words = [], spelled = false;
  const end = () => { if (cur !== null) out.push({ value: total + cur, text: words.join(" "), spelled }); cur = null; total = 0; words = []; spelled = false; };
  for (let i = 0; i < toks.length; i++) {
    const t = toks[i], next = toks[i + 1] ?? "";
    const parts = t.split("-"), small = parts.every((p) => p in SMALL || p in TENS);
    const digits = /^\$?\d/.test(t) && /^\$?([\d,]+(?:\.\d+)?)(bn|[kmbt])?$/.exec(t);
    if (digits) {
      end();
      cur = Number(digits[1].replace(/,/g, "")) * (digits[2] ? SCALE[digits[2]] : 1);
      words.push(t);
    } else if (small) {
      if (cur === null) cur = 0;
      cur += parts.reduce((a, p) => a + (SMALL[p] ?? TENS[p]), 0);
      words.push(t); spelled = true;
    } else if (t === "hundred" && cur !== null) {
      cur = (cur || 1) * 100; words.push(t); spelled = true;
    } else if (t in SCALE && t.length > 1 && cur !== null) {
      total += (cur || 1) * SCALE[t]; cur = 0; words.push(t); spelled = true;
    } else if (t === "a" && (next === "hundred" || (next in SCALE && next.length > 1))) {
      end(); cur = 1; words.push(t);
    } else if (t === "and" && cur !== null && (next in SMALL || next in TENS || next.split("-").every((p) => p in SMALL || p in TENS))) {
      words.push(t);
    } else end();
  }
  end();
  return out;
}

const near = (a, b) => a === b || (b !== 0 && Math.abs(a - b) / Math.abs(b) <= 0.1); // narration rounds ("around eighty")

function main(base) {
  const cfg = settings(base), dir = `src/episodes/${base}`;
  const story = fs.readFileSync(`${dir}/${cfg.story ?? "STORY.md"}`, "utf8").replace(/\r\n/g, "\n");
  const narration = story.split("## Narration")[1]?.split(/^## /m)[0];
  if (!narration) throw new Error('the story has no "## Narration" section');
  const facts = fs.readdirSync(dir).filter((f) => /^STORY.*\.md$/.test(f)).flatMap((f) =>
    fs.readFileSync(`${dir}/${f}`, "utf8").split(/^## /m).filter((s) => /^(facts|sources)/i.test(s)));
  const known = facts.flatMap(numbers).map((n) => n.value);
  const tells = json("scripts/v3/ai_tells.json").tells.map(([p, fix]) => [new RegExp(p, "gi"), fix]);
  const warns = [];
  let all = 0;
  narration.split(/^### /m).slice(1).forEach((text, i) => {
    const ch = `ch${i + 1}`, lines = [...text.matchAll(/^\*\*(.+?):\*\* (.+)$/gm)].map(([, who, line]) => [who, line]);
    const count = (t) => t.split(/\s+/).filter(Boolean).length, n = lines.reduce((a, [, l]) => a + count(l), 0);
    all += n;
    if (n < CHAPTER[0] || n > CHAPTER[1]) warns.push(`${ch}: ${n} words (${CHAPTER.join("-")}, about 45-60 s each)`);
    let gap = 0;
    for (const [who, line] of lines) {
      if (who === "Narrator") {
        gap += count(line);
        if (gap > JOKE_GAP) { warns.push(`${ch}: ${gap} narrator words without a line from the street (a joke or a turn every 20-30 s): "${line.slice(0, 50)}..."`); gap = -1e9; }
      } else {
        gap = 0;
        if (count(line) > LINE) warns.push(`${ch}: ${who} speaks ${count(line)} words (at most about ${LINE}): "${line.slice(0, 50)}..."`);
      }
      for (const [re, fix] of tells) for (const m of line.matchAll(re)) warns.push(`${ch}: "${m[0]}": ${fix}`);
      for (const num of numbers(line)) {
        if (num.spelled && num.value < 10) continue; // "one question", "two cups": counts, not facts
        if (!known.some((k) => near(num.value, k))) warns.push(`${ch}: "${num.text}" is not in the fact table (add its row with a source, or "analogy" for a made-up street number)`);
      }
    }
  });
  console.log(`${base}: ${all} words, about ${(all / WPM).toFixed(1)} min at ${WPM} words a minute, ${known.length} numbers in the fact tables`);
  for (const w of warns) console.log(`WARN ${w}`);
  if (!warns.length) console.log("OK");
}

if (/[\\/]lint_story\.mjs$/.test(process.argv[1] ?? "")) main(process.argv[2]);
