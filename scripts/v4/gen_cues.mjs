// Generates AUDIO_CUES.md sounds via ElevenLabs sound-generation / music APIs. Usage: node gen_cues.mjs [--plan list.json --out dir] [name...]
import fs from "fs"; import path from "path"; import { execFileSync } from "child_process";
const ROOT = path.resolve(import.meta.dirname, "../..");
const key = (process.env.ELEVENLABS_API_KEY || fs.readFileSync(path.join(ROOT, ".env"), "utf8").match(/^\s*ELEVENLABS_API_KEY\s*=\s*(.+)$/m)?.[1] || "").trim().replace(/^["']|["']$/g, "");
if (!key) throw new Error("no ELEVENLABS_API_KEY");
const argv = process.argv.slice(2);
const opt = (f) => { const i = argv.indexOf(f); return i < 0 ? null : argv.splice(i, 2)[1]; };
const planFile = opt("--plan"), outDir = opt("--out");  // --plan <json list of [name, secs, prompt, kind?]> --out <dir>
const OUT = outDir ? path.resolve(outDir) : path.join(ROOT, "public/audio/cues/stopping_150000"); fs.mkdirSync(OUT, { recursive: true });
// [name, seconds, prompt, kind]  kind: sfx (default) | music
let J = [
["m4_pipa_dread", 8, "Slow solo pipa Chinese lute melody, calm pentatonic tune, with a low uneasy drone and string tremolo underneath, tense dread, instrumental"],
["m4b_retreat_drums_horn", 4, "Big taiko war drums driving hard with a loud low horn blast, panicked army retreat, cinematic, instrumental"],
["m5_button", 3, "Short light triumphant comic button: one bright pipa flourish ending on a gong hit, plucked strings, instrumental"],
["sfx01_sword_clink", 1, "Soft metal tap on a sheathed sword, a single hilt clink"],
["sfx02_wind_dust", 2, "Light wind gust blowing dust across an empty stone street"],
["sfx03_army_march", 3, "Thousands of soldiers marching in step, armour rattle, distant war drums"],
["sfx04_commander_shout", 1.5, "A single male commander shouting a battle cry 'Hyah!' with no words, raising his arm"],
["sfx05_gate_creak", 1.5, "Heavy wooden city gate creaking open, long low groan"],
["sfx06_wind_whoosh_dust", 1.5, "Wind whoosh with dust pouring through an opening"],
["sfx07_gate_thud", 1, "Deep heavy wooden thud of huge gates hitting their stops"],
["sfx08_whoosh", 1, "Soft fast whoosh, camera sweep upward"],
["sfx09_knee_thud", 0.8, "A single knee dropping onto stone, dull thud"],
["sfx10_gasp", 1, "Sharp startled male gasp"],
["sfx11_rumble_hooves", 3.5, "Ground rumble and galloping horse hooves growing louder, swelling, earth shaking"],
["sfx12_rock_rattle", 1, "Small rocks rattling and clattering on a road"],
["sfx13_broom_sweep", 0.6, "A single broom bristle swish sweeping on stone"],
["sfx14_airy_whoosh", 3.6, "Long airy fly-over whoosh with a faint crowd murmur underneath"],
["sfx15_idea_ding", 1, "Bright idea ding, a short clear tick bell"],
["sfx16_commander_hmm", 1.2, "A low male 'hmm' thoughtful grunt, no words"],
["sfx17_crickets", 1.8, "Crickets chirping in comic awkward silence"],
["sfx18_orchestral_sting", 1.5, "Dramatic orchestral stab sting, sudden tense hit"],
["sfx19_alley_ambience", 8, "Night alley ambience, distant city hum and faint wind, low volume"],
["sfx20_shimmer", 1, "Soft magical shimmer sparkle glint"],
["sfx21_small_gasp", 0.8, "A small short gasp of surprise"],
["sfx22_footsteps", 1, "Four or five quick footsteps on cobblestones, backing away"],
["sfx23_trap_snap", 0.6, "Hard mechanical trap snap click"],
["sfx25_heartbeat_drip", 1.2, "Heartbeat, three slow thumps, then a single small water drip"],
["sfx26_horse_whinny", 1.5, "A horse whinny"],
["sfx27_stampede", 2, "Stampede of thousands of soldiers running, armour clatter, panicked crowd walla"],
["sfx28_lute_pluck_mute", 1.2, "One last lute string plucked then muted by a hand"],
["sfx29_wind_room_tone", 2.5, "Very light wind on a stone wall, quiet room tone"],
["sfx30_porcelain_clink", 0.8, "Porcelain tea cup lifted from its saucer, small clink"],
["sfx31_tea_sip", 1, "Small polite tea sip slurp"],
["sfx32_army_fade_birds", 2.4, "Distant fleeing army rumble fading away, one or two birds chirping"],
];
if (planFile) J = JSON.parse(fs.readFileSync(planFile, "utf8"));
const only = argv;
for (const [name, secs, prompt, kind, infl] of J) {
  if (only.length && !only.includes(name)) continue;
  const mp3 = path.join(OUT, name + ".mp3"); if (fs.existsSync(mp3) && !only.length) continue;
  const isMusic = kind === "music";
  const url = isMusic ? "https://api.elevenlabs.io/v1/music" : "https://api.elevenlabs.io/v1/sound-generation";
  const body = isMusic ? { prompt, music_length_ms: Math.max(3000, secs * 1000), force_instrumental: true }
    : { text: prompt, duration_seconds: Math.max(0.5, secs), prompt_influence: infl ?? 0.5 };
  const r = await fetch(url, { method: "POST", headers: { "xi-api-key": key, "content-type": "application/json" }, body: JSON.stringify(body) });
  if (!r.ok) { console.log("FAIL", name, r.status, (await r.text()).slice(0, 200)); continue; }
  fs.writeFileSync(mp3, Buffer.from(await r.arrayBuffer()));
  execFileSync("ffmpeg", ["-y", "-loglevel", "error", "-i", mp3, "-ar", "44100", path.join(OUT, name + ".wav")]);
  console.log("ok", name);
}
