// STORY_LONG.md -> src/episodes/ai_money_long_ch0N/script.json (narration and voices). Shots already in a script.json
// are kept only while its word count is unchanged, because they count words. Run: node src/episodes/ai_money_circle/split_story.mjs
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const HERE = path.dirname(fileURLToPath(import.meta.url));
/** speaker in the story -> [tag, ElevenLabs voice id, KittenTTS voice in VoiceStudio (used)]. The narrator is expr-voice-4-m: nobody else may have it */
const CAST = {
  Lenny: ["lenny", "iP95p4xoKVk53GoZ742B", "expr-voice-2-m"],
  Mia: ["mia", "cgSgspJ2msm6clMCkdW9", "expr-voice-2-f"],
  Neighbour: ["neighbour", "FGY2WhTYpPnrIDTdsKH5", "expr-voice-3-f"],
  "Robot customer": ["robot", "SAz9YHcvj6GT2YYXdXww", "expr-voice-5-m"],
  "Chip seller": ["seller", "N2lVS1w4EtoT3dr4eOWO", "expr-voice-3-m"],
  "Car buyer": ["buyer", "bIHbv24MWmeRgasZH58o", "expr-voice-5-m"],
  "Car seller": ["dealer", "nPczCjzI2devNBz1zQrb", "expr-voice-3-m"],
  Landlord: ["landlord", "JBFqnCBsd6RMkjVDRZzb", "expr-voice-3-m"],
  Rita: ["rita", "EXAVITQu4vr4xnSDxMaL", "expr-voice-4-f"],
  Winstar: ["winstar", "cjVigY5qzO86Huf0OWal", "expr-voice-5-m"],
  Lucent: ["lucent", "pqHfZKP75CvOlQylNhV4", "expr-voice-3-m"],
  Stranger: ["stranger", "Xb7hH8MSUJpSbSDYk0k2", "expr-voice-5-f"],
};

const count = (t) => t?.split(/\s+/).length;

const story = fs.readFileSync(path.join(HERE, "STORY_LONG.md"), "utf8").split("## Narration")[1].split("## Storyboard")[0];
story.split("### ").slice(1).forEach((chapter, i) => {
  const slug = `ai_money_long_ch0${i + 1}`;
  const used = new Set();
  const lines = [...chapter.matchAll(/^\*\*(.+?):\*\* (.+)$/gm)].map(([, who, text]) => {
    if (who === "Narrator") return text.replace(/"/g, ""); // a quoted phrase would count as a character's line
    if (!CAST[who]) throw new Error(`${slug}: no voice for "${who}"`);
    used.add(who);
    return `[voice:${CAST[who][0]}] "${text}"`;
  });
  const narration = lines.join("\n\n");
  const file = path.join(HERE, "..", slug, "script.json");
  const old = fs.existsSync(file) ? JSON.parse(fs.readFileSync(file, "utf8")) : {};
  const voices = (k) => Object.fromEntries([...used].map((who) => [CAST[who][0], CAST[who][k]]));
  const script = {
    slug,
    voice: {
      elevenlabs: { speed: 0.95, voices: voices(1) },
      voicestudio: { voice: "expr-voice-4-m", speed: 1.3, voices: voices(2) },
      GAP: 0.35, QUOTE_GAP: 0.35, PAUSE_MAX: 0.4, PAUSE_TO: 0.32, PACE_MIN: 2.1, PACE_MAX: 4.2, PACE_TARGET: 3,
    },
    narration,
    shots: count(old.narration) === count(narration) ? old.shots : [],
  };
  if (old.shots?.length && !script.shots.length) console.log(`${slug}: the narration changed, its shots must be set again`);
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, JSON.stringify(script, null, 1) + "\n");
  console.log(slug, lines.length, "lines");
});
