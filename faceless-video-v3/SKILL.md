---
name: faceless-video-v3
description: "Produce reference-quality vertical story Shorts (40-60 s): 2D stick-figure cutout characters in a soft-shaded 3D world, fast cut grammar, one-word captions, natural narration. Use for any new faceless story video. Starts a git branch per video, finalises story and script with the user, requests image assets and a thumbnail with ready prompts, builds and renders with Remotion + three.js in Docker, then writes the YouTube title, description and hashtags."
---

# faceless-video-v3

> **Superseded.** This branch holds the v3 workflow. New videos use **v4** on the branch
> `u/subhajit/faceless-v4` (`config.json` → `BASE_BRANCH` already points there). Before anything else:
> `git switch u/subhajit/faceless-v4`, then read `faceless-video-v3/SKILL.md` again from that branch and follow it.

One video = one git branch, one folder `src/episodes/<slug>/`, one line in the v3 registry. The engine
(`src/engine/v3/`) is shared; an episode is mostly data. You work through ten phases (0-9) in order and
stop for the user where a phase says STOP: end your turn there and wait.

All paths below are from the repo root. The tracked folder `faceless-video-v3/` is the source of truth: edit
`config.json` there (not in an installed copy under `.agents/`), and note that the scripts read `prompts/` and
`templates/` from it.

Read the reference file for a topic before you do that part of the work (in `faceless-video-v3/`):

| File | Read it before |
|---|---|
| `references/SCRIPT_FORMULA.md` | writing the story (phase 1) |
| `references/STYLE.md` | writing the shot list and judging stills |
| `references/CAMERA.md` | choosing shots and writing `shots.ts` |
| `references/CHARACTERS.md` | casting, acting, crowds |
| `references/WORLD.md` | picking locations, adding set pieces |
| `references/AUDIO_VOICE.md` | voice, timing, music, SFX (phases 5-6) |
| `examples/no_treasure_sign/` | the worked example: STORY.md, SCRIPT.md, ASSETS_REQUEST.md, shots.ts |

## Rules (break none of them)

1. Everything that runs Node or Python runs in Docker: `docker compose run --rm remotion ...` (voice and
   alignment: `docker compose run --rm tts ...`). Git runs on the host (PowerShell). Run every command from the
   repo root.
2. Deterministic frames: no `Math.random`, no `Date.now`, no accumulation of `useFrame` deltas. Every motion is a
   pure function of the global frame, fps and a seed.
3. Background motion (windmill, clouds, smoke, plant sway, bunting) uses the global episode frame, so it
   continues across cuts.
4. Composition ids are hyphenated: `<slug-with-hyphens>` (1080x1920) and `<slug-with-hyphens>Draft` (540x960).
   Folder slugs use underscores. Bundle to `./build/site`.
5. Never clone the reference narrator's voice, or any voice the user does not own or license. Reference frames
   and audio stay only in `faceless-video-v3/references/private/` (git-ignored).
6. Commit at the points named below, with the given message. Never push unless the user asks. Per-video media
   is git-ignored and stays on disk only: raw and ingested art, thumbnails, voice and mix audio, renders. Commit
   the text files (story, script, shots, asset request, timing JSON); only the shared library art is committed.
7. Stop at every STOP and show the user the thing to approve.

## Phase 0: branch and preflight

1. `git status --porcelain` must print nothing. If it does not, ask the user to commit or stash, and stop.
2. `git switch <BASE_BRANCH>` (from `faceless-video-v3/config.json`), then `git switch -c video/<slug>`.
   `slug`: lowercase words joined by underscores, from the working title (ask the user to confirm the title only
   if none was given). If the branch exists, ask: reuse it, or use `video/<slug>-2`.
3. `docker compose run --rm remotion node -v` checks Docker. If `engine` in `config.json` is already set and the
   `faceless-video-v3-tts` image is missing, build it (see phase 5 step 1).
4. Create the folders. An older (pre-v3) episode with the same slug is moved to `src/episodes/_legacy_v2/` and
   its imports are rewritten; check `git status` afterwards.

   ```powershell
   docker compose run --rm remotion python3 scripts/v3/new_episode.py --slug <slug>
   ```

5. Library check. If `public/assets/v3/lib/manifest.json` does not exist, the shared art has not been ingested:
   renders use stand-in art with a "PLACEHOLDER ART" watermark. Tell the user. The request is
   `assets_src/v3/lib/ASSETS_REQUEST.md`. When the files are in `assets_src/v3/lib/raw/`:

   ```powershell
   docker compose run --rm remotion python3 scripts/v3/assets_request.py --check assets_src/v3/lib/ASSETS_REQUEST.md
   docker compose run --rm remotion python3 scripts/v3/prepare_cutouts.py --in assets_src/v3/lib/raw --out public/assets/v3/lib
   docker compose run --rm remotion python3 scripts/v3/slice_features.py
   docker compose run --rm remotion python3 scripts/v3/qa_sheet.py --manifest public/assets/v3/lib/manifest.json --out scratch/qa_lib.png
   docker compose run --rm remotion python3 scripts/v3/bake_crowd.py
   ```

   Show `scratch/qa_lib.png`. STOP for approval, then commit the library on `<BASE_BRANCH>` (not on the video
   branch) so later videos get it, and rebase or merge the video branch onto it.

   You can write the story and script before the library exists. Visual approval needs it.

## Phase 1: story (STOP)

1. The input can be one line or a detailed story. Write `src/episodes/<slug>/STORY.md` from
   `templates/STORY.md`, following `references/SCRIPT_FORMULA.md`.
2. Narration: 130-190 words (40-60 s at 3.3 words/s), plain spoken English, contractions, sentences of about
   8-16 words, numbers that can become callouts.
3. `docker compose run --rm remotion python3 scripts/v3/story_lint.py src/episodes/<slug>/STORY.md`. Fix every
   FAIL; judge each WARN.
4. Show the narration, the duration estimate, the characters and the locations. If `engine` in `config.json` is
   empty, also ask which voice engine to use (table in `references/AUDIO_VOICE.md`).
   **STOP.** Iterate until approved. Store the engine choice in `config.json`. Commit `story: <slug> approved`.

## Phase 2: script and shot list (STOP)

1. Write `src/episodes/<slug>/SCRIPT.md` in the format of `templates/SCRIPT.md`. Shots cover the narration
   word for word, with no gaps. Mean shot 1.5-2.2 s (about one shot per 5-7 words; single-word punch shots are
   fine). Every shot has Look, Location, Imitates, Camera (move names from `references/CAMERA.md`), Cast with
   actions and word-anchored expressions, World, Motion, VFX, SFX and Callouts.
2. `docker compose run --rm remotion python3 scripts/v3/script_build.py --slug <slug>` writes `script.json` and
   checks narration coverage, word indices, ids, move names and estimated shot lengths. Fix errors; judge
   warnings.
3. Decide the assets: reuse a library character, prop or location wherever one fits the role; list only what is
   new under `## Assets`.
4. Show the shot table (shot, words, camera, cast, location) and the asset list marked reuse or new.
   **STOP.** Iterate. Commit `script: <slug> approved`.

## Phase 3: asset request (STOP until the files are in place)

1. `docker compose run --rm remotion python3 scripts/v3/assets_request.py --slug <slug>` writes
   `assets_src/v3/<slug>/ASSETS_REQUEST.md`: rules, then one entry per new asset (prompt, background, size, file
   name), then a checklist. New locations get a concept sheet (a layout and colour reference for you, never
   rendered), their textures, and optionally a backdrop strip.
2. Append a `## Thumbnail` section to that file, filled in from `templates/THUMBNAIL.md` for this story: the
   hook's action, the hero card, and one or two things wildly out of proportion or out of place, taken from the
   story's twist. The hero stays calm (bored, smug) against the chaos. It is optional and `--check` ignores it.
3. If it says nothing new is needed, say so, still give the thumbnail prompt, and go to phase 5.
4. Tell the user where the file is, and to attach `assets_src/v3/lib/raw/style_master.png` as the style
   reference to every generation. **STOP.**
5. When they say the assets are placed:
   `docker compose run --rm remotion python3 scripts/v3/assets_request.py --slug <slug> --check`.
   If files are missing, list them and **STOP** again.

## Phase 4: ingest and asset QA (STOP)

1. ```powershell
   docker compose run --rm remotion python3 scripts/v3/prepare_cutouts.py --in assets_src/v3/<slug>/raw --out public/assets/v3/<slug>
   docker compose run --rm remotion python3 scripts/v3/qa_sheet.py --manifest public/assets/v3/lib/manifest.json --manifest public/assets/v3/<slug>/manifest.json --out scratch/qa_<slug>.png
   ```

2. If a card fails or looks wrong, say which one and why, and give a corrected prompt. **STOP** until it is
   replaced. Small measurement errors can be fixed in `assets_src/v3/<slug>/overrides.json` instead
   (see `references/CHARACTERS.md`).
3. Show the QA sheet. **STOP** for approval. Commit `assets: <slug> ingested`.
4. If a new asset will be used again, ask whether to promote it to the library:
   `docker compose run --rm remotion python3 scripts/v3/prepare_cutouts.py --slug <slug> --promote <id>`,
   then, for a character, `docker compose run --rm remotion python3 scripts/v3/bake_crowd.py`.

## Phase 5: voice and timeline (STOP for a listen)

1. Build the voice image once per engine (PowerShell):

   ```powershell
   $env:TTS_ENGINE="<engine>"; docker compose build tts
   ```

   ElevenLabs needs `ELEVENLABS_API_KEY=...` in `.env` (git-ignored; ask the user to add it, never ask them to
   paste it in chat) and a `voice_id` in `config.json` (`synth_voice.py --list-voices` lists them).
2. ```powershell
   docker compose run --rm tts python scripts/v3/synth_voice.py --slug <slug> --engine <engine>
   docker compose run --rm tts python scripts/v3/align_words.py --slug <slug>
   docker compose run --rm remotion python3 scripts/v3/build_timeline.py --slug <slug>
   ```

3. Report duration, words per second, shot count, mean shot length and any merged shots. Ask the user to listen
   to `public/audio/<slug>_voice.wav`. **STOP.** On approval, commit `voice: <slug> approved`.

`--engine placeholder` makes a beep-like stand-in with realistic timing, for testing the build without a voice.
Never ship it, and say so when you use it.

## Phase 6: build

1. `docker compose run --rm remotion python3 scripts/v3/new_episode.py --slug <slug> --scaffold` writes
   `index.ts`, `cast.ts` and a `shots.ts` skeleton from `script.json` (the script text is copied into comments).
2. Write `shots.ts` for real: positions, actions, expressions, camera, holes, VFX, objects, callouts. Use word
   anchors, never raw frame numbers, so a new voice take does not break the timing. Compare with
   `examples/no_treasure_sign/shots.ts`.
3. New locations: build set pieces in `src/engine/v3/world/` with the set-builder recipe in
   `references/WORLD.md`. New actions or props likewise. Commit engine files on their own as
   `v3-engine: <piece>`.
4. ```powershell
   docker compose run --rm remotion python3 scripts/v3/build_audio.py --slug <slug>
   docker compose run --rm remotion python3 scripts/v3/new_episode.py --slug <slug> --register
   docker compose run --rm remotion npx tsc --noEmit
   docker compose run --rm remotion npx remotion bundle src/index.ts --out-dir=./build/site
   ```

## Phase 7: QA

1. Render stills at every shot midpoint and every camera landing, callout and VFX peak, then make one sheet:

   ```powershell
   docker compose run --rm remotion python3 scripts/v3/contact_sheet.py --slug <slug> --frames
   docker compose --profile gpu run --rm remotion-gpu node scripts/v3/qa_stills.mjs <id>Draft out/qa/<slug> <frame,frame,...>
   docker compose run --rm remotion python3 scripts/v3/contact_sheet.py out/qa/<slug> --slug <slug>
   ```

2. Look at the sheet, then at any suspicious still at full size. Check each:
   - faces readable, not hidden by hats, props or each other, and above the caption band;
   - hats and hair sit low on the heads (no plates floating on top);
   - characters and key props are inside the frame; the subject of the line is what you see first;
   - holes grow and stay; the windmill hub does not move; no ink lines on the world;
   - captions are one word; callouts are plain white text; no camera shake;
   - crowd shots show at least 10 different outfits;
   - shot lengths are within the rules (12 frames minimum).
3. Optional motion check on the first 15 s:

   ```powershell
   docker compose --profile gpu run --rm remotion-gpu npx remotion render ./build/site <id>Draft out/qa/<slug>/preview.mp4 --frames=0-449 --gl=angle-egl
   docker compose run --rm remotion python3 scripts/v3/camspeed.py out/qa/<slug>/preview.mp4 --slug <slug>
   ```

   `camspeed.py` flags frozen holds and direction flips. Holds with only the slow push often measure under
   0.2 thumbnail px per frame; that is normal. Frozen (no push at all) is not.
4. Fix and repeat until the sheet is clean. Show it to the user. Commit `qa: <slug>`.

## Phase 8: handoff

1. Write `src/episodes/<slug>/RENDER.md` from `templates/RENDER.md` with the real slug, id and frame count
   (`total_frames` in `public/audio/<slug>_timeline.json`). Commit `render: <slug> ready`.
2. Tell the user: the branch name, the commands, expected render time (measure a few frames first and multiply),
   and the SHAs of any `v3-engine:` commits to cherry-pick onto `<BASE_BRANCH>`
   (`git switch <BASE_BRANCH>; git cherry-pick <sha>`).

## Phase 9: YouTube title, description and hashtags

1. Write `src/episodes/<slug>/PUBLISH.md` from `templates/PUBLISH.md`, using STORY.md, the narration and the
   `## Thumbnail` section of the asset request (fill in its Thumbnail steps):
   - **Titles:** three, recommended one first. Under 60 characters, no hashtags. Lead with the hook's most shocking
     concrete action (what the character did, not the topic), then a hint of why, with one or two emoji.
     Write it as a curiosity gap: tell what happened, never the payoff.
   - **Description:** 2-3 short sentences (setup, absurd action, payoff), then the fact or number the video
     teaches, then 3-5 hashtags with `#shorts` first.
   - **Tags field:** 10-15 comma-separated, from broad topic to the exact phrases people search.
   - **Pinned comment:** one question that invites a one-word answer.
2. Never name a film, show, book or real person the story resembles in the title, tags or hashtags; borrowing
   another work's name for search traffic reads as misleading.
3. Show the copy. On approval, commit `publish: <slug> copy`.

## When something goes wrong

| Symptom | Cause and fix |
|---|---|
| "PLACEHOLDER ART" watermark | library not ingested (phase 0 step 5) |
| `bad anchor` or `word N is not in the words file` | anchor grammar is `w13`, `w13-2`, `+10`, `end-4`; rebuild the timeline after a new voice take |
| `"x" is not in the cast` | add it to `cast.ts` |
| `unknown sfx` | use a name from `references/AUDIO_VOICE.md` or add `public/audio/sfx/<name>.wav` |
| Render runs out of memory | use `scripts/render_segments.ps1` (see `templates/RENDER.md`) |
| GPU render fails (WebGL error, "GPU process exited") | run "docker compose --profile gpu run --rm remotion-gpu npm run gpu:check" (docs/gpu/RUNBOOK.md step 3); CPU fallback: "docker compose run --rm remotion ..." with "--crf 16"; keep one backend for the whole video |
