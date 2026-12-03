# Audio library

Reusable music and SFX made by the user for earlier videos. **Check this list before writing a cue sheet**: reuse
what fits, re-time it, and ask the user only for sounds nothing here covers. At the end of every video, add its new
cue files here (SKILL.md phase 8).

Where the files live (git-ignored: the user's audio stays on disk; this catalog is tracked):

- Music: `public/audio/music/<mood>/<name>.wav`. `build_audio.py` plays the first file (by name) of each mood folder
  named in a script's `## Music arc`; `scripts/v4/cue_mix.py` places any file by hand at cue-sheet times.
- SFX: `public/audio/sfx/<name>.wav`. A file named like a built-in synthesised sound (`scripts/v3/sfx_lib.py`: gasp,
  whoosh, sting, creak, thud, clink, snap, ding, hmph, shimmer, crickets, ...) replaces that sound in every video;
  `script_build.py` accepts every file name here as an SFX name.

## Music

| File | Mood | Length | Sound | Good for | From |
|---|---|---|---|---|---|
| `calm/pipa_calm_melody.wav` | calm | 20.2 s | slow solo pipa (Chinese lute), major pentatonic, 70-80 BPM | a calm hero, an unbothered character, ancient East Asian settings | stopping_150000 |
| `drama/war_drums_suspense.wav` | drama / suspense | 15.0 s | big war drums (taiko) with a low horn, about 100 BPM | an army approaching, rising stakes, any suspense build | stopping_150000 |
| `intrigue/pipa_curious_plucks.wav` | intrigue | 10.0 s | light curious plucked strings with a soft pad | the explainer middle, "how does this work?", puzzles (low-pass it for night) | stopping_150000 |
| `tension/pipa_dread_drone.wav` | tension | 8.0 s | the calm pipa tune over a low uneasy drone | dread, a villain realising something | stopping_150000 |
| `battle/retreat_drums_horn.wav` | battle | 4.0 s | fast war drums and a horn blast | a charge, a retreat, a stampede | stopping_150000 |
| `triumph/pipa_flourish_button.wav` | triumph | 3.0 s | one bright pipa flourish ending on a gong | the ironic last line, a button ending | stopping_150000 |

## SFX

| File | Length | Sound | From |
|---|---|---|---|
| `army_fade_birds` | 2.4 s | a distant army rumble fading away, then birds | stopping_150000 |
| `army_march` | 3.0 s | thousands of footsteps in step, armour rattle, distant drums | stopping_150000 |
| `broom_sweep` | 0.6 s | one bamboo broom stroke on stone (loop it) | stopping_150000 |
| `clink` | 0.8 s | porcelain cup lifted off a saucer (replaces the synth clink) | stopping_150000 |
| `creak` | 1.5 s | heavy wooden gate creak, long and low (replaces the synth creak) | stopping_150000 |
| `ding` | 1.0 s | bright "idea" ding (replaces the synth ding) | stopping_150000 |
| `footsteps_cobble` | 1.0 s | 4-5 quick footsteps on cobbles | stopping_150000 |
| `gasp` | 1.0 s | a sharp gasp (replaces the synth gasp) | stopping_150000 |
| `gasp_small` | 0.8 s | a small surprised gasp | stopping_150000 |
| `heartbeat_sweat` | 1.2 s | 2-3 heartbeats and a sweat drip | stopping_150000 |
| `hmph` | 1.2 s | a low thoughtful male "hmm" (replaces the synth hmph) | stopping_150000 |
| `horse_whinny` | 1.5 s | a horse whinny | stopping_150000 |
| `knee_thud` | 0.8 s | knees hitting stone | stopping_150000 |
| `lute_pluck_muted` | 1.2 s | one lute string plucked, then muted by the hand | stopping_150000 |
| `night_city_ambience` | 8.0 s | night alley: distant city, faint wind (loop it) | stopping_150000 |
| `rock_rattle` | 1.0 s | small rocks rattling on the ground | stopping_150000 |
| `rumble_hooves` | 3.5 s | ground rumble with galloping hooves, swelling | stopping_150000 |
| `shimmer` | 1.0 s | a soft sparkle shimmer (replaces the synth shimmer) | stopping_150000 |
| `snap` | 0.6 s | a hard mechanical trap click (replaces the synth snap) | stopping_150000 |
| `stampede` | 2.0 s | thousands running, armour clatter, panicked crowd | stopping_150000 |
| `sting` | 1.5 s | a dramatic orchestral stab (replaces the synth sting) | stopping_150000 |
| `sword_clink` | 1.0 s | a soft metal tap on a sheathed sword | stopping_150000 |
| `tea_sip` | 1.0 s | a small polite tea sip | stopping_150000 |
| `thud` | 1.0 s | a deep wooden thud, gates hitting their stops (replaces the synth thud) | stopping_150000 |
| `crickets` | 1.8 s | crickets, the comic silence (replaces the synth crickets) | stopping_150000 |
| `war_cry_male` | 1.5 s | one male battle shout, no words | stopping_150000 |
| `whoosh` | 1.0 s | a soft fast whoosh (replaces the synth whoosh) | stopping_150000 |
| `whoosh_dust` | 1.5 s | a wind whoosh carrying dust | stopping_150000 |
| `whoosh_long_airy` | 3.6 s | a long airy fly-over whoosh with a faint murmur | stopping_150000 |
| `wind_gust_dust` | 2.0 s | a light wind gust with a little dust | stopping_150000 |
| `wind_room_tone` | 2.5 s | light wind, room tone for a silence (loop it) | stopping_150000 |
