# Voice, music, effects

## Voice: VoiceStudio on this PC, not ElevenLabs

KittenTTS stock voices from the user's own VoiceStudio (Docker, `../VoiceStudio`). Free, local, no account.
ElevenLabs' free plan forbids commercial use and has a monthly limit, so it was dropped. Never clone a voice without the person's permission.

| | Choice |
|---|---|
| Narrator | `expr-voice-4-m`, speed 1.3 (the user chose it from eight samples) |
| Characters | the other seven: `expr-voice-2-m`, `3-m`, `5-m`, `2-f`, `3-f`, `4-f`, `5-f`. Nobody may share the narrator's |
| Pauses | 0.35 s between paragraphs and speakers, none over 0.4 s (`pauses` in `explainer.json` overrides) |
| Result | about 3.3 words a second, -16 LUFS |

Why so fast: the first take had the reference's words per minute but felt slow. Measured, the reference speaks in faster bursts
(median 3.4 words a second, up to 5) with twice as many, shorter pauses (median 0.44 s against our 0.66 s).

- KittenTTS garbles some names. Spellings it needs ("Open AI", "Chat Gee Pee Tee") are in `SAY`, class `VoiceStudio`,
  `scripts/v3/tts_engines.py`. `voice.sh` ends with what a recogniser heard: check every new name there.
- The server crashes now and then. `voice.sh` restarts it, keeps finished clips in `.tts_cache/`, and stops it at the end.
- A changed line re-records only its own clip, but the word times of the whole chapter move: run `sound.sh` and `stills.sh` again.

## Music follows the story

The first mix alternated two similar loops every 30 s and sounded dull. The reference, measured on 10 minutes from three videos:

| | Reference | First mix |
|---|---|---|
| Music changes or steps | every 19 s, on a story beat | every 30 s |
| Loudness of the music | swings 5 to 18 dB in a minute | 2 dB |
| Material | many tracks | two 22-second loops |

Rules:

1. Every scene has a mood; the music changes when the mood changes, on the word.
2. The same idea keeps the same tune: the street, "something is fishy", "this makes no sense".
3. The music **stops dead** before a punchline and stays out for one or two seconds.
4. Level follows the story: -6 quiet talk, 0 normal, +2 to +4 loud, `swell` for a rise.

`music` in `explainer.json`, per chapter: `[word, mood, dB, options]`, each playing until the next entry; `[word, null]` is silence.

```json
"1": [[0, "hook", 0], [39, null], [52, "low", -5, { "len": 3 }], [58, "street", 0], [150, "hype", 0, { "swell": [-3, 3] }], [165, null]]
```

| Mood | Use | Mood | Use |
|---|---|---|---|
| `street` | all is well, the ending | `confident` | "this time is different" |
| `fishy` | a clever offer | `sums` | hard numbers |
| `nonsense` | this makes no sense | `tension` | rising stakes (add `swell`) |
| `hook` | the opening, secret plans | `dread` | just before the fall |
| `explain` | digging, how it works | `fall` | bankruptcy, rain |
| `joins` | everybody takes part | `hope` | the turn at the end |
| `hype` | a boom | `low` | one low note (`len` 3) in a silence |
| `old`, `smooth` | 1919; the nineties | | |

Options: `len` (seconds, a short note), `swell` [from, to] dB, `lp` (Hz, dull and far away), `rate` (0.72 = slower and lower: the same
tune on the way down), `off` (seconds into the track, for another part of it).
Tracks are in `scripts/moods.json`; `tracks` in `explainer.json` replaces or adds some. All are by Kevin MacLeod, incompetech.com,
CC BY 4.0: monetising is allowed, and every used track must be credited. `sound.sh` prints the credit block.
Choose a start second by measuring: a steady stretch that begins on a strong hit.

## Effects

`cues.mjs` places them from the shots: a prop that appears, a slide, a chart, a card, footsteps, the ambience of a place.

- All are made with Earshot, in `public/audio/cues/ai_money_long/`, the shared folder for flat videos. Put new ones there too.
- A new prop sounds like `pop_1` until `sfx` in `explainer.json` gives it a sound: `["door", "knock", -14]` (pattern, file, dB).
- A sound for one shot: `shotSounds`, `"the_bill": ["knock", -0.45, null, -12]` (file, seconds from the cut, `null` or `"end"`, dB).
- The reference has about 16 small hits a minute; ours has 18, without the typing ticks.
- Few pops: no sound for speech text, arrow labels or page swaps. The music needs the room.
- Earshot without its plugin: `sh ../docker-plugins/earshot/bin/run python -m earshot make "a rubber stamp pressed on paper" -o x.wav`.

The mix lands at -14.3 LUFS, peak -1.5 dB, music 12 to 14 dB under the speech (`scripts/v4/cue_mix.py`).
