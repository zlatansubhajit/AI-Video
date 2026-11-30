# Handoff: two_cups_both_poisoned

Where this video stands, and what to run next on your Windows machine.

| | |
|---|---|
| Story | Both Cups Were Poisoned (the poisoned-wine duel from the 1987 fairy-tale film, names removed) |
| Branch | `video/two_cups_both_poisoned`, cut from `u/subhajit/faceless-v3` at `497da5e` |
| Narration | 189 words, about 57 s, hook of 10 words, pivot "You see," |
| Shots | 34, mean 1.68 s, `script_build.py` passes with no errors or warnings |
| Voice engine | `elevenlabs` (stored in `faceless-video-v3/config.json`); `voice_id` still empty |
| Phase | 1 (story) and 2 (script) approved; phase 3 (asset request) is next |

## What was done in the cloud session

1. Phase 0, partly: the branch and the episode folders (`new_episode.py`). Not done: the `git status` check on
   your machine and the Docker check (`docker compose run --rm remotion node -v`).
2. Phase 1: the story was fact-checked against the film dialogue on Wikiquote
   (https://en.wikiquote.org/wiki/The_Princess_Bride_(film)), the hook rewritten, then names removed.
   Approved and committed as `story: two_cups_both_poisoned approved`.
3. Phase 2: `SCRIPT.md` and `script.json` written. Approved and committed as
   `script: two_cups_both_poisoned approved`, together with `"engine": "elevenlabs"` in `config.json`.
4. The Python checks (`story_lint.py`, `script_build.py`) ran with plain `python3` in a Linux container, not
   through Docker. Run them once in Docker (step 2 below) to confirm.

## 1. Get the branch

```powershell
cd "C:\Users\subha\source\repos\AI Video"
git status --porcelain            # must print nothing; commit or stash first if it does
git fetch origin
git switch video/two_cups_both_poisoned
git log --oneline -4              # expect the script and story commits on top of 497da5e
```

## 2. Confirm in Docker

```powershell
docker compose run --rm remotion node -v
docker compose run --rm remotion python3 scripts/v3/story_lint.py src/episodes/two_cups_both_poisoned/STORY.md
docker compose run --rm remotion python3 scripts/v3/script_build.py --slug two_cups_both_poisoned
```

Expected: the lint prints `OK`; the build prints `189 words, 34 shots, about 57 s, mean shot 1.68 s, cards 5, props 6`.

## 3. Voice (ElevenLabs)

The voice only reads `script.json`, so you can make it now, before the art, even though the skill lists it as
phase 5.

1. In `faceless-video-v3/config.json`, set `voice.elevenlabs.voice_id` (model `eleven_multilingual_v2` and
   speed `1.08` are already there). The target voice is a bright, energetic American male storyteller.
   Never clone a voice you do not own or license.
2. Put `ELEVENLABS_API_KEY=...` in `.env` at the repo root (it is git-ignored; never commit it).
3. Build the image once, then make the voice and timing:

```powershell
$env:TTS_ENGINE="elevenlabs"; docker compose build tts
docker compose run --rm tts python scripts/v3/synth_voice.py --list-voices       # to pick a voice_id
docker compose run --rm tts python scripts/v3/synth_voice.py --slug two_cups_both_poisoned --engine elevenlabs
docker compose run --rm tts python scripts/v3/align_words.py --slug two_cups_both_poisoned
docker compose run --rm remotion python3 scripts/v3/build_timeline.py --slug two_cups_both_poisoned
```

4. Listen to `public/audio/two_cups_both_poisoned_voice.wav`. Check it stays under 60 s. If it runs long,
   cut "It's called mithridatism." from STORY.md and SCRIPT.md (shot S27; also drop its callout), rebuild
   `script.json`, and synthesise again.
5. Commit `voice: two_cups_both_poisoned approved` (the timing JSON only; the audio stays git-ignored).

Things to listen for: "1987." is said as "nineteen eighty-seven"; "mithridatism" (MITH-ri-day-tiz-um);
"jalapeño"; the quoted lines read as the characters' lines, with a beat after "Morons!".

## 4. Phase 3: asset request

```powershell
docker compose run --rm remotion python3 scripts/v3/assets_request.py --slug two_cups_both_poisoned
```

This writes `assets_src/v3/two_cups_both_poisoned/ASSETS_REQUEST.md` with a prompt per new asset. Attach
`assets_src/v3/lib/raw/style_master.png` as the style reference to every generation. Then add a `## Thumbnail`
section from `faceless-video-v3/templates/THUMBNAIL.md` (idea: the smug stranger calmly sipping, a giant
goblet beside him, the genius's feet sticking up behind a boulder).

New assets (everything else is library):

| type | id | notes |
|---|---|---|
| character | `stranger` | dark hood, black cloak; hero |
| character | `genius` | oversized scholar's cap, mustard robe, ruff collar; cast at scale 0.8 |
| character | `princess` | chestnut hair, silver circlet, sky-blue gown |
| extra | `eye_mask_black` | glasses slot; the eye holes must key out so his eyes show through |
| extra | `blindfold` | glasses slot; solid, covers the eyes |
| prop | `prop_goblet`, `prop_vial`, `prop_thimble_cup`, `prop_marble_bust`, `prop_jalapeno_sliver`, `prop_ghost_pepper` | |
| location | `cliff_top` | concept sheet, textures and a valley backdrop; night version used in S26 |

Copyright care: keep the designs unlike the film's actors and costumes (no bald genius, no red dress, no
pirate shirt). The narration names no characters and not the film.

Then the usual loop: place the files in `assets_src/v3/two_cups_both_poisoned/raw/`, run
`assets_request.py --slug two_cups_both_poisoned --check`, and go on to phase 4 (`prepare_cutouts.py`,
`qa_sheet.py`).

## 5. Engine work for phase 6

The script is valid today, but three shots need engine additions. Commit each as `v3-engine: ...`.

1. **`cliff_top` location** (most work). Follow the set-builder recipe in `faceless-video-v3/references/WORLD.md`
   and add `cliff_top` to `LOCATIONS` in `scripts/v3/script_build.py`. Layout the shots assume (metres,
   camera toward -Z):
   - picnic cloth centre (0, 0, 0.3); stranger's seat boulder (-0.55, 0, 0.3), facing 1; genius's seat
     boulder (0.6, 0, 0.3), facing -1
   - goblet G1 (stranger's) (-0.22, 0, 0.42); G2 (genius's) (0.24, 0, 0.42)
   - princess's boulder (-1.5, 0, -1.3); three bust plinths at x 1.3 / 1.8 / 2.3, z -1.6
   - the empty rock outcrop the genius points at (-2.6, 0, -4.5); cliff edge at z -6; valley backdrop beyond
   - background motion: clouds, grass sway, the lone tree; lantern flicker at night
   - named places worth adding: `cloth`, `seat_left`, `seat_right`, `princess_rock`, `outcrop`
   - cheaper fallback if you want it: stage on the `farm` set with a picnic cloth (loses the cliff look)
2. **A fall for S22** ("Mid-laugh, he drops dead"): no action makes a character fall today, because `lean`
   only bends the upper body. Add a `topple` action (or a whole-rig rotation key) that tips the seated genius
   backward off his boulder, so he ends with his feet up. S31 and later shots keep him there.
3. **A `ko` expression** in `src/engine/v3/cutout/expressions.json`: `eye_x`, `brow_none`, `mouth_tongue_out`
   (all already sliced in the library). Then replace `dizzy` with `ko` in S22 and S31 of SCRIPT.md.

Other shot notes for `shots.ts`:
- The `mark` objects ("?" and red "X") and moving props (the goblet swap in S17, the vial in S01 and S25)
  use the existing `{ type: "mark" }` and `{ type: "prop", to, via, until }` objects.
- Do not use action `unmask` for the blindfold (S32): it adds the yellow paintbrush. The script uses `point`
  with the cast switching from `princess_blind` to `princess` at w174-2.
- Ghost-pepper bite (S30) reuses `sip` with the pepper prop in the hand.

## 6. After that

Phases 6 to 9 as in `faceless-video-v3/SKILL.md`: scaffold (`new_episode.py --scaffold`), build audio,
register, bundle, QA stills and camspeed, render, then the YouTube title, description and hashtags. Your call
then: whether to name the film in the title or description (good for search). The video itself does not.

## Files on this branch

- `src/episodes/two_cups_both_poisoned/STORY.md`: approved story and narration
- `src/episodes/two_cups_both_poisoned/SCRIPT.md`: approved shot list (layout and engine notes in its header comment)
- `src/episodes/two_cups_both_poisoned/script.json`: built from SCRIPT.md
- `src/episodes/two_cups_both_poisoned/HANDOFF.md`: this file
- `faceless-video-v3/config.json`: `engine` set to `elevenlabs`
