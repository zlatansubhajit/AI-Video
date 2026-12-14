// The story -> one episode folder per chapter: script.json (narration, voices), index.ts and an empty shots.ts.
//   node crayon-explainer/scripts/split_story.mjs <base>
// Shots in a script.json are kept only while the word count is the same, because they count words.
import fs from "node:fs";
import { chapter, json, settings } from "./lib.mjs";

const base = process.argv[2], cfg = settings(base);
const count = (t) => t?.split(/\s+/).length;
const story = fs.readFileSync(`src/episodes/${base}/${cfg.story ?? "STORY.md"}`, "utf8").split("## Narration")[1]?.split(/^## /m)[0];
if (!story) throw new Error('the story has no "## Narration" section');
const all = [cfg.narrator, ...Object.values(cfg.cast).map(([, v]) => v)];
if (all.filter((v) => v === cfg.narrator).length > 1) throw new Error("a character has the narrator's voice: give one of them another");
story.split(/^### /m).slice(1).forEach((text, i) => {
  const slug = chapter(cfg, i + 1), dir = `src/episodes/${slug}`, used = new Set();
  const lines = [...text.matchAll(/^\*\*(.+?):\*\* (.+)$/gm)].map(([, who, line]) => {
    if (who === "Narrator") return line.replace(/"/g, ""); // a quoted phrase would count as a character's line
    if (!cfg.cast[who]) throw new Error(`${slug}: no voice for "${who}" in explainer.json`);
    used.add(who);
    return `[voice:${cfg.cast[who][0]}] "${line}"`;
  });
  const narration = lines.join("\n\n"), file = `${dir}/script.json`, old = fs.existsSync(file) ? json(file) : {};
  const script = {
    slug,
    voice: {
      voicestudio: { voice: cfg.narrator, speed: cfg.speed, voices: Object.fromEntries([...used].map((who) => cfg.cast[who])) },
      GAP: 0.35, QUOTE_GAP: 0.35, PAUSE_MAX: 0.4, PAUSE_TO: 0.32, PACE_MIN: 2.1, PACE_MAX: 4.2, PACE_TARGET: 3,
      ...cfg.pauses,
    },
    narration,
    shots: count(old.narration) === count(narration) ? old.shots : [],
  };
  if (old.shots?.length && !script.shots.length) console.log(`${slug}: the word count changed, its shots must be set again`);
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(file, JSON.stringify(script, null, 1) + "\n");
  if (!fs.existsSync(`${dir}/index.ts`)) fs.writeFileSync(`${dir}/index.ts`, `// ${text.split("\n")[0].trim()}. Story and state: ../${base}. The JSON files come from scripts/v3 (do not edit them by hand).
import type { EpisodeV3Def } from "../../engine/v3/episode/types";
import timeline from "../../../public/audio/${slug}_timeline.json";
import words from "../../../public/audio/${slug}_words.json";
import env from "../../../public/audio/${slug}_env.json";
import { CAST } from "../../flat2d/kit";
import { SHOTS } from "./shots";

export const ${slug.toUpperCase()}: EpisodeV3Def = {
  slug: "${slug}",
  assetSlug: "${base}",
  id: "${slug.replaceAll("_", "-")}",
  format: "16:9",
  timeline,
  words,
  env,
  cast: CAST,
  shots: SHOTS,
  captions: false,
};
`);
  if (!fs.existsSync(`${dir}/shots.ts`)) fs.writeFileSync(`${dir}/shots.ts`, `// One entry per shot of script.json. Anchors: "w13" = onset of narration word 13 (episode/types.ts).
import type { ShotDef } from "../../engine/v3/episode/types";

export const SHOTS: ShotDef[] = [];
`);
  console.log(slug, lines.length, "lines,", script.shots.length, "shots");
});
