---
name: faceless-video-v4
description: "Produce reference-quality vertical story Shorts (55-75 s): 2D stick-figure cutout characters in a soft-shaded 3D world, a camera that always moves, characters acted part by part on the words, scene lighting, natural narration. Use for any new faceless story video. Starts a git branch per video, finalises story and script with the user, requests image assets and a thumbnail with ready prompts, builds and renders with Remotion + three.js in Docker, then writes the YouTube title, description and hashtags."
---

# faceless-video-v4

**Version 4.** The base branch is `u/subhajit/faceless-v4` (`config.json` → `BASE_BRANCH`).
v4 adds the motion system: setups instead of fast cuts, a
`#### Beats` table per setup, part-by-part character acting, eased camera glides and arcs, transitions, motion
blur and scene lighting (`references/MOTION.md`). The worked v4 example is `src/episodes/two_cups_both_poisoned/`.

One video = one git branch, one folder `src/episodes/<slug>/`, one line in the v3 registry. The engine
(`src/engine/v3/`) is shared; an episode is mostly data. You work through ten phases (0-9) in order and
stop for the user where a phase says STOP: end your turn there and wait.

All paths below are from the repo root. The tracked folder `faceless-video-v4/` is the source of truth: edit
`config.json` there (not in an installed copy under `.agents/`), and note that the scripts read `prompts/` and
`templates/` from it.

Read the reference file for a topic before you do that part of the work (in `faceless-video-v4/`):

| File | Read it before |
|---|---|
| `references/SCRIPT_FORMULA.md` | writing the story (phase 1) |
| `references/MOTION.md` | **writing the shot list and every Beats table; judging motion** (v4 rules) |
| `references/STYLE.md` | writing the shot list and judging stills |
| `references/CAMERA.md` | choosing shots and writing `shots.ts` |
| `references/CHARACTERS.md` | casting, acting (part keys, gestures, props, masks), crowds |
| `references/WORLD.md` | picking locations, lighting, effects, adding set pieces |
| `references/LOOK_TARGETS.md` | QA (phase 7): the pass bands every draft and final must meet (grade and camera numbers measured from the reference) |
| `references/MODELS.md` | 3D kit models: where the model library goes, cataloguing, `sync`, placing with `put()` (no model files in git) |
| `references/AUDIO_VOICE.md` | voice, timing, music, SFX (phases 5-6) |
| `references/AUDIO_LIBRARY.md` | writing a cue sheet: the user's reusable music and SFX (reuse first, ask only for what is missing) |
| `src/episodes/two_cups_both_poisoned/` | the v4 worked example: SCRIPT.md with Beats tables, shots.ts with part keys, glides, transitions, golden_drama |
| `examples/no_treasure_sign/` | the older (v3, fast-cut) example: STORY.md, SCRIPT.md, ASSETS_REQUEST.md, shots.ts |

## Token budget (follow in every phase)

A video is long work, and every turn re-sends the whole conversation. Keep the conversation short and the inputs small:

1. **One phase per session.** At every STOP, update `src/episodes/<slug>/STATE.md` (from `templates/STATE.md`) and
   commit it with the phase's commit. Then end the turn with: the thing to approve, and "after approving, start a
   new session with `/faceless-video-v4 resume <slug>` on <model> (table below)". Small fixes inside the same
   phase stay in the session; if the session still grows long, run `/compact`.
2. **Resume.** Called as `resume <slug>`: `git switch video/<slug>`, read `STATE.md`, then read only the phase
   section it names and the reference files that section's table row requires. Trust STATE.md's decisions; never
   re-read earlier phases' references or re-ask approved choices.
3. **Model per phase** (tell the user in the STOP line; they switch it in the app):

   | Phases | Model, effort |
   |---|---|
   | 1 story, 2 script and shot list | Opus, high |
   | 0, 3 asset request, 4 ingest, 5 voice, 8 handoff, 9 publish copy | Sonnet, medium |
   | 6 build, 7 QA | Sonnet, high (Opus only for an engine piece Sonnet failed at) |

4. **Quiet commands.** Never let a long log into the conversation. Pipe Docker, Remotion and Python output to its
   tail: `... 2>&1 | Select-Object -Last 20` (PowerShell) or `... 2>&1 | tail -20` (Bash); for anything longer, write
   it to `scratch/<step>.log` and search it for `error|FAIL|WARN`. Add `--log=error` to `remotion render` and
   `remotion bundle`, and `-v error` to ffmpeg.
5. **Numbers before images.** Every image you open costs about 1-2k tokens. Read the JSON or text report first
   (`qa_report.json`, `camspeed.py`, `look_metrics.py`, `script_build.py`, `story_lint.py`); open an image only to
   judge a FAIL/WARN or a check that has no number. Open a sheet once, at a small scale; re-check a fix with a
   still of that one frame, not a new sheet. A sheet or still the user approves, they open themselves: give the
   path, do not view it on their behalf.
6. **Large files by search.** Never read all of `shots.ts`, `SCRIPT.md`, a big reference or the worked example's
   `shots.ts`. Find the setup or section with Grep (`## Shot 4`, a setup id, a heading) and read only those lines;
   change it with targeted edits. Never re-read a file you just edited.
7. **Delegate image work.** Image generation (ai-studio-images) and looking at asset QA sheets run in a subagent
   (`Agent`, model `sonnet`). It gets the file paths and prompts, does the work, and returns only file paths and
   a short list of problems, so the screenshots never enter this conversation.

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
   and audio stay only in `faceless-video-v4/references/private/` (git-ignored).
6. Commit at the points named below, with the given message. Never push unless the user asks. Per-video media
   is git-ignored and stays on disk only: raw and ingested art, thumbnails, voice and mix audio, renders. Commit
   the text files (story, script, shots, asset request, timing JSON); only the shared library art is committed.
7. Stop at every STOP and show the user the thing to approve, with `STATE.md` updated (Token budget 1).
8. Motion (MOTION.md): the camera never stops (every setup has ARC + HOLD_PUSH), characters never idle-rock,
   every gesture and expression lands on a word, every plot action gets a readable coloured effect.

## Phase 0: branch and preflight

1. `git status --porcelain` must print nothing. If it does not, ask the user to commit or stash, and stop.
2. `git switch <BASE_BRANCH>` (from `faceless-video-v4/config.json`), then `git switch -c video/<slug>`.
   `slug`: lowercase words joined by underscores, from the working title (ask the user to confirm the title only
   if none was given). If the branch exists, ask: reuse it, or use `video/<slug>-2`.
3. `docker compose run --rm remotion node -v` checks Docker. If `engine` in `config.json` is already set and the
   `faceless-video-v3-tts` image is missing, build it (see phase 5 step 1).
4. Create the folders. An older (pre-v3) episode with the same slug is moved to `src/episodes/_legacy_v2/` and
   its imports are rewritten; check `git status` afterwards.

   ```powershell
   docker compose run --rm remotion python3 scripts/v3/new_episode.py --slug <slug>
   ```

   Copy `faceless-video-v4/templates/STATE.md` to `src/episodes/<slug>/STATE.md` and fill in the branch and phase.

5. Library check. If `public/assets/v3/lib/manifest.json` does not exist, the shared art has not been ingested:
   renders use stand-in art with a "PLACEHOLDER ART" watermark. Tell the user. The request is
   `assets_src/v4/lib/ASSETS_REQUEST.md`. When the files are in `assets_src/v4/lib/raw/`:

   ```powershell
   docker compose run --rm remotion python3 scripts/v3/assets_request.py --check assets_src/v4/lib/ASSETS_REQUEST.md
   docker compose run --rm remotion python3 scripts/v3/prepare_cutouts.py --in assets_src/v4/lib/raw --out public/assets/v3/lib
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
2. Narration: 200-280 words (55-75 s at about 3.7 words/s) in the SCRIPT_FORMULA.md structure: hook on the
   strongest act with the reason hidden, a mocker and a calm hero, escalation in threes, "You see," at 60-85 % with
   an everyday analogy, the payoff landing on the mocker and looping to the hook. Comma-joined sentences of about
   8-16 words, 0-1 names, no dates, film dialogue paraphrased.
3. `docker compose run --rm remotion python3 scripts/v3/story_lint.py src/episodes/<slug>/STORY.md`. Fix every
   FAIL; judge each WARN (a hook that shares words with the last line is giving the twist away).
4. Show the narration, the duration estimate, the characters and the locations. If `engine` in `config.json` is
   empty, also ask which voice engine to use (table in `references/AUDIO_VOICE.md`).
   **STOP.** Iterate until approved. Store the engine choice in `config.json`. Commit `story: <slug> approved`.

## Phase 2: script and shot list (STOP)

1. Write `src/episodes/<slug>/SCRIPT.md` in the format of `templates/SCRIPT.md`. Each `## Shot` is a **setup**: one
   place and one moving camera; at most 7 setups (6 hard cuts) in a Short, joined by FLY_THROUGH travels where the
   places connect. Reframe inside a setup with about 3 eased GLIDEs per 10 s over a steady base drift; cut only for a new place or time. Setups cover the narration word
   for word, with no gaps. Every setup has Look, Location (with Light), Imitates, Camera (move names from
   `references/CAMERA.md`), Cast with actions and word-anchored expressions, World, Motion, VFX, SFX, Callouts, and
   a `#### Beats` table (MOTION.md): one row per event on one track (CAM, LIGHT, ENV, VFX, SFX, OUT, and
   `<id>.body|head|eyes|brows|mouth|hand_f|hand_b|legs|prop`), in time order. Every setup has a CAM row and the
   base drift; every plot action has a VFX row; the listener's reaction has its own row.
   Direction is written out, not left to the build (required; `script_build.py` warns when a line is missing):
   - `Acting:` every action verb in the narration is done by a character's hand on the prop (wind-up -> action
     -> recoil, a 30-45 degree lean into work; MOTION.md "Act the verb"), never a prop moving by itself while
     its owner is in the story; plus the 2-3 faces the setup chains through. Each becomes `.hand_f`/`.body`/
     `.prop` and face rows in the Beats.
   - `Continuity:` each character's state at the start and at the end of the setup: standing, seated or
     kneeling; what each hand holds; where its props are. The start picks up from the previous setup's end.
     **Open in the "before" state and act the change on camera.** When a line contrasts what a character does
     with what he does not do, or turns from one thing to another, the viewer sees both: "He beat an invasion
     without drawing a single sword" opens on him holding the sheathed sword, he sets it down beside him on
     "without drawing", then takes up the lute. Never open on the end state with the change only implied. Every
     object the line names is on screen in that setup, even a negated one (`script_build.py` warns when a
     library prop's noun is said but never staged).
   - **Every beat must be buildable.** Next to each Acting / Continuity change, name the action or part keys
     that do it (`action sit_rock`, `handB` to the scabbard, `prop` swap at w6). A change no action or key can
     show yet (setting a sword down, picking up a lute, standing up from a seat) goes under `## Engine needs`
     and is built in phase 6 step 3; it is never dropped silently at build time.
   - `Sightlines:` who looks at whom or what; `facing: 0` (the lens) only for a deliberate wink.
   - `Depth:` foreground detail, the characters with human-scale props, a tall element in the top third;
     character height in frame (35-50 % in medium beats, tighter only for a punch-in; CAMERA.md); how the world
     reacts (gust, dust, flash light, light fade) instead of a floating icon; explanation cutaways staged on a
     surface of the same set (WORLD.md). A missing set piece goes on the asset list now, not at build time.
   - Places: 3 spaces where the story allows (approach / duel / cutaway); `script_build.py` warns when one
     location takes over 70 % of the setups. A world prop that moves must be held, thrown or falling.
   - One `## Music arc` section: `mood@wN` lines (intrigue / tension / drama / comedy / triumph) and one
     `cut@wN 0.5` silence drop before the payoff (AUDIO_VOICE.md).
   - One `## Light arc` section for the whole script: which light each act uses and where it fades
     (`then: { light, fade }`), sinking as the stakes rise.
2. `docker compose run --rm remotion python3 scripts/v3/script_build.py --slug <slug>` writes `script.json` and
   checks narration coverage, word indices, ids, move names and estimated shot lengths. Fix errors; judge
   warnings.
3. Decide the assets: reuse a library character, prop or location wherever one fits the role; list only what is
   new under `## Assets`. Characters are v4.2 recipes (`references/CHARACTERS.md` "Modular characters"): write
   `assets_src/v4/<slug>/recipes.json` for the cast and `parts.json` for the torsos, hair and hats the library lacks.
4. Show the setup table (setup, words, camera, cast, location, light, transition) and the asset list marked reuse
   or new. Include props a beat needs in a second state (a bitten pepper, an empty cup).
   **STOP.** Iterate. Commit `script: <slug> approved`.

## Phase 3: asset request (STOP until the files are in place)

1. `docker compose run --rm remotion python3 scripts/v3/assets_request.py --slug <slug>` writes
   `assets_src/v4/<slug>/ASSETS_REQUEST.md`: rules, then one entry per new asset (prompt, background, size, file
   name), then a checklist. New locations get a concept sheet (a layout and colour reference for you, never
   rendered) and, outdoors, a `<location>_backdrop`. Never request image textures for world surfaces: they are
   painted in code (`world/painters.ts`; WORLD.md "Surfaces"). A new location is built to WORLD.md: painted
   surfaces, "Indoor light" for interiors, one light shaft where the eye should go, no world ink, and gets a
   V3WorldTest frame.
2. Append a `## Thumbnail` section to that file, filled in from `templates/THUMBNAIL.md` for this story: the
   hook's action, the hero card, and one or two things wildly out of proportion or out of place, taken from the
   story's twist. The hero stays calm (bored, smug) against the chaos. It is optional and `--check` ignores it.
3. If it says nothing new is needed, say so, still give the thumbnail prompt, and go to phase 5.
4. Tell the user where the file is, and to attach `assets_src/v4/lib/raw/style_master.png` as the style
   reference to every generation. **STOP.** (You can generate them when the user asks, always in a subagent
   (Token budget 7): `Agent` with model `sonnet`, told to use the `ai-studio-images` skill on
   `assets_src/v4/<slug>/ASSETS_REQUEST.md`, save each file under its `Save as:` path, and return only the saved
   paths and any entry that failed. Characters at 2:3 1K with a library card as a second, shape reference; props
   1:1; a second state of a prop with the first state attached. Do not view the results yourself; phase 4's QA
   does that.)
5. When they say the assets are placed:
   `docker compose run --rm remotion python3 scripts/v3/assets_request.py --slug <slug> --check`.
   If files are missing, list them and **STOP** again.

## Phase 4: ingest and asset QA (STOP)

1. ```powershell
   docker compose run --rm remotion python3 scripts/v3/prepare_cutouts.py --in assets_src/v4/<slug>/raw --out public/assets/v3/<slug>
   docker compose run --rm remotion python3 scripts/v4/compose_card.py make --slug <slug>
   docker compose run --rm remotion python3 scripts/v3/qa_sheet.py --manifest public/assets/v3/lib/manifest.json --manifest public/assets/v3/<slug>/manifest.json --out scratch/qa_<slug>.png
   ```

2. Judge the sheet in a subagent (`Agent`, model `sonnet`): give it `scratch/qa_<slug>.png`, the card and prop
   rules from `references/CHARACTERS.md` ("Modular characters"; bust cards sleeveless, no cuffs or side capes) and ask for one line per
   asset that fails or looks wrong, with the reason. If a card fails, say which one and why, and give a corrected
   prompt. **STOP** until it is replaced. Small measurement errors can be fixed in
   `assets_src/v4/<slug>/overrides.json` instead (see `references/CHARACTERS.md`).
3. Give the user the QA sheet's path. **STOP** for approval. Commit `assets: <slug> ingested`.
4. Before requesting anything new, check the library (`prompts/library.json`, `assets_src/v4/lib/recipes.json`):
   reuse its props, textures, part sheets and recipes. New assets are promoted at the end (phase 8 step 2).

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
   docker compose run --rm remotion python3 scripts/v3/beat_times.py --slug <slug>
   ```

   `beat_times.py` fills the seconds column of every Beats table from the voice timing.

3. Report duration, words per second, shot count, mean shot length and any merged shots. Ask the user to listen
   to `public/audio/<slug>_voice.wav`. **Deadpan check:** play every quoted line on its own (`[voice:... style:...]`
   tags in the script, AUDIO_VOICE.md). A shout, panic or whisper that sounds like the narrator is a re-take, not
   a pass. **STOP.** On approval, commit `voice: <slug> approved`.

`--engine placeholder` makes a beep-like stand-in with realistic timing, for testing the build without a voice.
Never ship it, and say so when you use it.

## Phase 6: build

1. `docker compose run --rm remotion python3 scripts/v3/new_episode.py --slug <slug> --scaffold` writes
   `index.ts`, `cast.ts` and a `shots.ts` skeleton from `script.json` (the script text is copied into comments).
2. Write `shots.ts` for real, row by row from the Beats tables: positions, actions, expressions, **part keys**
   (`handF`/`handB`, `head`, `lean`, `eyes`/`brows`/`mouth`, `blink`, `prop` + `propHand`/`propTilt`), camera
   (`GLIDE`, `ARC`, `HOLD_PUSH`, ...), `out` transitions, `gusts`, `light` and `vignette`, VFX with `color`, objects,
   callouts. Every `Acting`, `Continuity`, `Sightlines` and `Depth` line and the `## Light arc` become real keys here: the hand
   reaches the prop (hand targets are in the leaning body's frame; render a still to check contact), `facing`/
   `look` point at the subject, `then.fade` carries the light arc, world reactions are `gusts` and VFX. Expressions
   already add their own lean, jolt, tint and shake (CHARACTERS.md); key `lean` only for the action itself, and
   leave room in a close-up for a forward lean. Use word anchors, never raw frame numbers, so a new voice take does not break the timing (anchors
   cannot chain; compute offsets in code). For a pattern, Grep `src/episodes/two_cups_both_poisoned/shots.ts` for
   the key you need (`handF`, `GLIDE`, `out:`) and read only those lines. Write `shots.ts` one setup per edit; do not
   re-read the file between setups.
3. New locations: build set pieces in `src/engine/v3/world/` with the set-builder recipe in
   `references/WORLD.md`. New actions or props likewise, and every item of the script's `## Engine needs`. Commit engine files on their own as
   `v4-engine: <piece>`.
4. ```powershell
   docker compose run --rm remotion python3 scripts/v3/build_audio.py --slug <slug>
   docker compose run --rm remotion python3 scripts/v3/new_episode.py --slug <slug> --register
   docker compose run --rm remotion npx tsc --noEmit
   docker compose run --rm remotion npx remotion bundle src/index.ts --out-dir=./build/site --log=error
   ```

## Phase 7: QA

Order matters for cost (Token budget 5): numbers first, stills before the draft, images only where a number or a
check with no number sends you. Fix every step's misses before moving on, so the draft renders once.

1. Render stills at every shot midpoint and every camera landing, callout and VFX peak, then make one sheet:

   ```powershell
   docker compose run --rm remotion python3 scripts/v3/contact_sheet.py --slug <slug> --frames
   docker compose --profile gpu run --rm remotion-gpu node scripts/v3/qa_stills.mjs <id>Draft out/qa/<slug> <frame,frame,...>
   docker compose run --rm remotion python3 scripts/v3/contact_sheet.py out/qa/<slug> --slug <slug>
   ```

   First read `out/qa/<slug>/qa_report.json` (Grep it for `FAIL|WARN`) and fix every telemetry FAIL (step 3 lists
   them); re-render only those frames. Then run the camera sweep from step 3 the same way, report first.

2. Open the sheet once, then a full-size still only for a frame the sheet or the report flags. Check each:
   - faces readable, not hidden by hats, props, set pieces or each other;
   - hats and hair sit low on the heads (no plates floating on top);
   - characters and key props are inside the frame; the subject of the line is what you see first;
   - holes grow and stay; the windmill hub does not move; no ink lines on the world;
   - no captions or callouts (every number is spoken); camera shake only as a
     `shake` on a heavy hit (fall, slam, explosion), at most 8 frames; props move only when held, thrown or falling;
   - crowd shots show at least 10 different variants (`qa_stills.mjs` reads them from the `crowd` event);
   - shot lengths are within the rules (12 frames minimum);
   - continuity: each setup's first frame matches its `Continuity:` start state (pose, what is held, where
     props lie) and every state change shows on screen at its anchor (render a still there); nothing named
     in the line is missing;
   - seated and kneeling legs: thighs level out of the front of the body with a knee corner and feet on the
     floor (seated); knees on the ground, shins flat behind (kneel); no legs hanging in the air;
   - acting: every action verb shows a hand on its prop (no prop moving by itself while its owner is in the
     story); spines bend into work and recoil on surprise; a shot over 2 s shows 2-3 different faces;
   - sightlines: characters look at each other or the prop, not the lens (except a deliberate wink);
   - depth: medium beats keep the character at about 35-50 % of the frame height with the set around them; wide
     shots have foreground detail and something tall in the top third, not half the frame bare ground;
   - world: reactions come from the set (gust, dust, coloured flash light, light fade) before floating icons;
     cutaways sit in the same set; the light follows the `## Light arc`.
   - look (LOOK_TARGETS.md, STYLE.md, WORLD.md): white heads tinted by the scene light, never grey and never pure
     white at night; the rim sheen bends round the light-side outline; darks violet-magenta, never olive or
     brown; no surface beside a lamp burnt to white; close-ups and inserts have depth of field; a low-sun shot
     frames the sun over a low horizon (rays show); interiors have a light shaft where the eye should go;
     standing adults look at least 3.3 heads tall; crowds are lit and shadowed like the cast.
3. Motion QA (v4, required). Stills cannot show timing. Render the draft only once steps 1-2 are clean. Run the
   numeric checks below (`camspeed.py`, `look_metrics.py`) before any strip. Then pull dense strips (6-8 frames per
   second) of at most the 2 busiest setups plus any setup a number flagged, and check each beat lands on its word,
   the anticipation and settle are there, and nothing snaps or swings:

   ```powershell
   docker compose run --rm remotion ffmpeg -v error -y -ss <start s> -t <len s> -i out/<slug>_draft.mp4 -vf "fps=8,scale=200:-1,tile=10x3" -frames:v 1 scratch/strip.jpg
   ```

   `qa_stills.mjs` reads engine telemetry (`window.__qa`) and fails on: a visible actor's full top (hat, plume)
   above NDC 0.94 or bare head above 0.90, a head outside x +-0.85, an actor's head or chest hidden behind the set
   (`occluded`), the camera inside a mesh (`cameraInside`), a held prop more than 4 cm from its hand
   (`detached`), and a crowd with fewer than 10 variants. A camera can clip between sampled frames, so sweep:

   ```powershell
   docker compose --profile gpu run --rm remotion-gpu node scripts/v3/qa_stills.mjs <id>Draft out/qa/<slug>_sweep --every 5 --scale 0.25 --strict
   ```

   It writes `qa_report.json` (PASS/WARN/FAIL per frame). `script_build.py` also warns when an `Acting:` verb has no
   cue in `AUDIO_CUES.md` and when one actor repeats the same scale and angle more than twice in a row.
   Also check the light arc: the light changes across acts as the `## Light arc` says.
   Also check: close-ups keep the whole head in frame (a standing head centre is about y 1.4-1.5 m); eyes sit in
   a mask's holes; effects are big enough to read on a phone; the main line has the most dramatic light.
   Then the camera check on the whole draft:

   ```powershell
   docker compose --profile gpu run --rm remotion-gpu npx remotion render ./build/site <id>Draft out/qa/<slug>/preview.mp4 --frames=0-449 --gl=angle-egl --log=error
   docker compose run --rm remotion python3 scripts/v3/camspeed.py out/qa/<slug>/preview.mp4 --slug <slug>
   ```

   `camspeed.py` flags frozen holds and direction flips. v4 holds (ARC 5 deg/s + push 0.004) measure about 0.13-0.25
   thumbnail px per frame on a still set, more with acting; under 0.1 means the drift is missing or too small. Whips and pans may flip direction on purpose.
   Then the numbers against the reference, on the whole draft (and again on the final in phase 8):

   ```powershell
   docker compose run --rm remotion python3 scripts/v4/look_metrics.py out/<slug>_draft.mp4 --camera --json out/look/<slug>_draft.json
   docker compose run --rm remotion python3 scripts/v4/side_sheet.py out/qa/<slug> faceless-video-v4/references/private/ricks --tag day
   ```

   Every row of LOOK_TARGETS "Pass bands" must pass for the episode's lights: L* p2/p50/p98 and vivid share in
   band, dark band not olive, camera moving at least 55 % of frames, 2-4 eased moves per 10 s, at most 6 hard
   cuts. A miss is fixed in the shots (more drift, fewer glides, fewer cuts) or reported to the user with the
   number; never ship a miss silently. The side sheet (`--tag` sunset or night to match the light) is for your
   eye only: reference frames are private and never shown in published work. Open it only when a look number
   misses its band.
4. Fix and repeat until the report and the numbers are clean; re-check each fix with a still of that frame, not a
   new sheet or draft. Give the user the sheet's path. Commit `qa: <slug>`.

## Phase 8: handoff

1. Write `src/episodes/<slug>/RENDER.md` from `templates/RENDER.md` with the real slug, id and frame count
   (`total_frames` in `public/audio/<slug>_timeline.json`). Commit `render: <slug> ready`.
2. **Promote this video's reusable assets to the library** (always, so the library keeps growing and later videos
   generate less): every prop and texture that is not strictly one-off, every part sheet and every character recipe.
   - Props, textures, extras: `docker compose run --rm remotion python3 scripts/v3/prepare_cutouts.py --slug <slug> --promote <id>`
     (moves the cut-out, the raw art and the definition).
   - Part sheets: copy `assets_src/v4/<slug>/raw/parts_<kind>_N.png` to `assets_src/v4/lib/raw/` under the next free
     library sheet id and add the sheet (same item order) to `prompts/library.json` `partSheets`.
   - Recipes: move them to `assets_src/v4/lib/recipes.json` under generic ids (`strategist`, not `general`), point
     `cast.ts` at the new ids, and empty the video's `recipes.json` / `parts.json`.
   - Then `compose_card.py make --lib`, `bake_crowd.py` and `assets_request.py --lib`. Commit with the `v4-engine:` work
     so it reaches `<BASE_BRANCH>`.
   - Audio: copy every new music and SFX file the user made for this video into the audio library (music to
     `public/audio/music/<mood>/<descriptive_name>.wav`, SFX to `public/audio/sfx/<name>.wav`; give a sound the name
     of the built-in synth sound it replaces where one matches) and add a row per file to
     `references/AUDIO_LIBRARY.md` (the files stay git-ignored; the catalog is committed).
3. Tell the user: the branch name, the commands, expected render time (measure a few frames first and multiply),
   and the SHAs of any `v4-engine:` commits to cherry-pick onto `<BASE_BRANCH>`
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
   - **Pinned comment:** one question that invites a one-word answer; for a film or book adaptation, "Guess the
     movie?" (never in the video: no title card at frame 0, no end card; the cover is a payoff frame).
2. Never name a film, show, book or real person the story resembles in the title, tags or hashtags; borrowing
   another work's name for search traffic reads as misleading.
3. Show the copy. On approval, commit `publish: <slug> copy`.

## When something goes wrong

| Symptom | Cause and fix |
|---|---|
| "PLACEHOLDER ART" watermark | library not ingested (phase 0 step 5) |
| `bad anchor` or `word N is not in the words file` | anchor grammar is `w13`, `w13-2`, `+10`, `end-4` (no chaining like `w1-3+6`); rebuild the timeline after a new voice take |
| a close-up shows the chest, or the head is cut off | aim a standing MCU at y 1.4-1.5 m, about 2.3 m away at fov 30 |
| a pan to a far subject lands on a nearer character | raise the camera so the line of sight passes over the heads |
| a held prop is invisible | it is behind another character or held flat by `hold`: use the far hand (`propHand: "back"`) or `idle` + `handF` |
| pupils vanish in a mask | no `look` or `head.turn` on a masked character; re-ingest the mask so its holes are found |
| everything looks flat | exteriors in `golden`; the key line in `golden_drama` + `vignette` |
| `"x" is not in the cast` | add it to `cast.ts` |
| `unknown sfx` | use a name from `references/AUDIO_VOICE.md` or add `public/audio/sfx/<name>.wav` |
| Render runs out of memory | use `scripts/render_segments.ps1` (see `templates/RENDER.md`) |
| GPU render fails (WebGL error, "GPU process exited") | run "docker compose --profile gpu run --rm remotion-gpu npm run gpu:check" (docs/gpu/RUNBOOK.md step 3); CPU fallback: "docker compose run --rm remotion ..." with "--crf 16"; keep one backend for the whole video |
