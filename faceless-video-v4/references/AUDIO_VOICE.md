# Voice, timing and audio

## The target voice

One male narrator, American English, a bright energetic storyteller with wide intonation; pitch median about
150-170 Hz; fast and continuous (3.5-4.5 words/s, about 3.7; the pace comes from the script, never from atempo); compressed, always over a light music bed.

**Never clone the reference narrator.** Clone only a voice the user owns or has licensed.

## Engines (ask once, store in `config.json` as `engine`)

| engine | cost, licence | set in `config.json` → `voice.<engine>` | notes |
|---|---|---|---|
| elevenlabs | paid, best quality | `voice_id`, `model_id`, `speed` 1.05-1.10 | `ELEVENLABS_API_KEY` in `.env`; pick a library voice matching the description above; returns exact timings |
| chatterbox | free, local, MIT, English | `reference` (a clean recording over 5 s that the user owns), `device` | tags such as `[chuckle]`; CPU works, a GPU is faster; output carries an inaudible watermark |
| qwen | free, local, Apache-2.0, heavier | `description`, `device` | designs a voice from the description, then reuses that clip for consistency |
| kokoro | free, local, Apache-2.0, fast on CPU | `voice` (e.g. `am_michael`), `voices` (characters), `speed` | preset voices, less expressive; a good stand-in while shots are built |
| placeholder | none | | wordless stand-in with realistic timing, for pipeline tests only |

Build the image for the chosen engine: `$env:TTS_ENGINE="<engine>"; docker compose build tts`. Local engines
download model weights into `.tts_cache/` on first use (several GB for Qwen).

## Commands

```powershell
docker compose run --rm tts python scripts/v3/synth_voice.py --slug <slug> [--engine e] [--voice v] [--speed s]
docker compose run --rm tts python scripts/v3/synth_voice.py --list-voices        # ElevenLabs
docker compose run --rm tts python scripts/v3/align_words.py --slug <slug> [--model small.en]
docker compose run --rm remotion python3 scripts/v3/build_timeline.py --slug <slug>
docker compose run --rm remotion python3 scripts/v3/build_audio.py --slug <slug> [--no-music]
```

| step | reads | writes (in `public/audio/`) |
|---|---|---|
| synth_voice | `script.json` narration | `<slug>_voice.wav` (48 kHz mono, -16 LUFS), `<slug>_align.json` |
| align_words | voice, align | `<slug>_words.json` (with each word's letter times when the engine reports them: they shape the mouths), `<slug>_env.json` (loudness per frame: how far the mouths open) |
| build_timeline | words, `script.json` | `<slug>_timeline.json` (`total_frames`, shot start/end) |
| build_audio | voice, words, timeline, `script.json` | `<slug>_mix.mp3` |

Pacing: synth_voice synthesises paragraph chunks, shortens pauses over 0.30 s to 0.20 s, and holds the rate at
3.15-3.6 words/s (engine speed first, then tempo up to 1.12). If it still warns, pass `--speed` or edit the
narration. A shot starts 2 frames before its first word; a shot under 12 frames is merged with the one before
(reported). After any new voice take, run all steps again.

## Mix

Music bed ducked 6 dB under speech (about 13 dB speech-to-music), SFX, sparse ambience (birds by day, crickets
at night, nothing on the tabletop), gentle 2:1 compression, master -14 LUFS, true peak at most -1 dBTP.

**Music arc.** In SCRIPT.md add `## Music arc` with one line per cue: `intrigue@w0`, `tension@w60`,
`cut@w150 0.5` (silence drop, 0.3-0.8 s), `drama@w152`. Each mood plays the first file in
`public/audio/music/<mood>/` (moods: intrigue, tension, drama, comedy, triumph, plus calm and battle; see
`AUDIO_LIBRARY.md` for what each folder holds; reuse it before asking the user for new music), joined by 0.4 s crossfades; a
missing folder falls back to the synthesised loop with a warning. Use tracks with clear Shorts / Content ID terms
(YouTube Audio Library). The timeline ends 0.6 s after the last word and the music fades over 0.5 s, so never end
the arc on a `cut`: the outro is added later.

**Ambience.** A file `public/audio/sfx/amb_<location>_<day|night>.wav` loops about 26 dB under the voice for
that location; without one the sparse birds / crickets events stay.

**Acted quotes.** Quoted lines are their own TTS chunk (ElevenLabs stability 0.30, style 0.55; narration 0.40 /
0.30), with a 120 ms gap on each side (narration chunks: 167 ms). A shout, a panic or a whisper must not sound like
the narrator (MOTION.md), so tag it in the narration, right before the quote:

    His advisors drop to their knees. [voice:advisor style:shouting] "Are you insane?"

- `voice:<name>` reads the quote with `voice.elevenlabs.voices.<name>` from `config.json` (a voice id the user
  picks; an unknown name falls back to the narrator with a warning). `style:` is `shouting`, `panicked`,
  `whispers` or `sarcastic`.
- On `eleven_multilingual_v2` a style sets livelier or calmer voice settings. With `voice.elevenlabs.quote_model:
  "eleven_v3"` quotes go to v3, which acts the style as an inline audio tag (`[shouting]`); narration stays on the
  main model. v3 changes the timbre: compare a take before switching a whole episode.
- Tags are never spoken and never counted as words (`common.VOICE_TAG`). Self-check: `scripts/v3/test_voice_tags.py`.
- ElevenLabs clips are kept in `.tts_cache/elevenlabs/` (by voice, text and settings), so a rerun costs nothing. For a fresh take of
  the same line, change its settings or delete its file.
- Phase 5 deadpan check: listen to each quote on its own before `voice: approved`.

Music: put licensed loops in `public/audio/music/` and name one in SCRIPT.md (`Music: file.mp3`). With
`Music: auto` the first file there is used, or a synthesised pluck-and-bass loop if the folder is empty.
`--no-music` leaves it out.

## SFX

Name concrete foley (pour, gulp, clink, thud, cloth), not just pop / ding / whoosh (`script_build.py` warns above
40 %); a `public/audio/sfx/<name>.wav` replaces the synthesised sound.

In SCRIPT.md: `SFX: name@anchor [xN/period] [gain +-N]`, comma separated. Example:
`SFX: hammer@+10 x3/14, pop@w13-2, owl@+0 gain -4`.

Names: birds, cheer, clink, cloth, coin, coins, crackle, creak, crickets, dig, ding, gasp, hammer, hmph, owl,
pickaxe, pop, shimmer, snap, spoon, sting, swell, thud, walla, whoosh. A WAV at `public/audio/sfx/<name>.wav`
replaces the synthesised sound, and any new file name there becomes a valid name.

To put a sound on an action's impacts (action starting at frame F: first impact at F + impact, then every
period):

| action | period | impact |
|---|---|---|
| hammer | 14 | 10 |
| dig | 24 | 9 |
| spoon_dig | 14 | 5 |
| swing_pick | 26 | 14 |
| plow_push | 30 | 14 |
| count_coins | 20 | 10 |

SFX come from `script.json`: after editing an `SFX:` line run `script_build.py`, then `build_audio.py`.
