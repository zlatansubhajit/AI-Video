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
(`src/engine/v3/`) is shared; an episode is mostly data. You work through eleven phases (0-10) in order and
stop for the user where a phase says STOP: end your turn there and wait. The main session orchestrates and
subagents execute (next section).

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

## Orchestrator, subagents and state (token budget; follow in every phase)

A video is long work, and every turn re-sends the whole conversation. Two tools keep that cheap, and you use
both: **STATE.md** hands the work from one session to the next, and **subagents** do the bulk work inside a
session, so the logs, files and images it reads never enter the main conversation. The main session is the
**orchestrator**: it plans, judges, decides and talks to the user. Cheaper subagents execute. They work from a
written brief and return a short report.

1. **Subagents** (project agents in `.claude/agents/`, launched with `Agent` and `subagent_type`). Pick the
   cheapest one that can do the job:

   | Agent | Model | Use it for |
   |---|---|---|
   | `fv-git` | Haiku | status, switch, worktree, add the named files, commit with the given message, cherry-pick, merge, push (only when the brief says so). Returns SHAs. |
   | `fv-runner` | Haiku | runs the given Docker commands: bundle, draft or final render, `qa_stills.mjs`, `camspeed.py`, `look_metrics.py`, ffprobe and loudness checks, `build_timeline.py` and the like. Logs go to `scratch/`. It never edits a file and never opens an image. Returns exit codes, summary lines and output paths. |
   | `fv-qa-reader` | Haiku | reads `qa_report.json`, `camspeed.py`, `look_metrics.py`, `script_build.py` or `story_lint.py` output and returns only the FAIL/WARN lines and the misses against their bands. |
   | `fv-image-judge` | Sonnet | looks at QA sheets, stills and before/after pairs against the rules you quote, and returns one line per problem. Screenshots never enter the orchestrator. |
   | `fv-fixer` | Sonnet | one scoped build or fix item: a `shots.ts` setup, a set piece, an engine fix, a light or look change. It edits, verifies with numbers and stills of the frames it changed, and commits. Returns the values it changed, before→after numbers, still paths and the SHA. |
   | `fv-audio` | Sonnet | the sound: cue plan, ElevenLabs generation (`gen_cues.mjs --plan`), `cue_mix.py --plan`, `AUDIO_CUES.md`, library promotion. |
   | `fv-asset-gen` | Sonnet | image generation with the `ai-studio-images` skill from an `ASSETS_REQUEST.md`. Returns the saved paths and the entries that failed. |

   If `.claude/agents/` is missing, use `general-purpose` with `model` set as in the table.

2. **What stays with the orchestrator.** Planning and judging: the story, the script, the shot list, the fix
   plan, reading a subagent's numbers and looking at one small comparison image. Quick reads, greps and one-line
   edits also stay here, because a subagent starts cold and has to re-read what you already know. Delegate
   anything that would pour logs, large files or several images into the conversation, or that needs more than
   about five tool calls.

3. **Briefs.** A subagent knows nothing of this conversation, so every brief stands alone:
   - repo path, branch and the Docker rule;
   - the goal in the user's words;
   - what you already found (the cause, with `file:line`);
   - the files it may touch and the ones it must not;
   - measurable targets (a mean-luma box before→after, a frame-to-frame diff, LUFS, an NDC limit);
   - how to verify, and the frames to check;
   - the commit message and its Co-Authored-By line;
   - "reply in under N words with …".

   Targets are numbers, never adjectives. "Dim the walls a tiny bit" became "wall-box mean luma −20 to −25 %
   against the before still", and only then did the change show.

4. **Follow-ups go back to the same agent** (`SendMessage` to its id): it keeps its context. A new agent is only
   for a new task.

5. **Concurrency.** Two agents never write the same files. Only one agent at a time bundles `build/site` or
   renders, because the GPU and the bundle are shared. **Only one heavy agent runs at a time** (`fv-fixer`,
   `fv-audio`, `fv-asset-gen`, `fv-image-judge`, or any Docker render, bundle or ingest, the orchestrator's own
   included): parallel heavy agents crashed the user's machine. At most one lightweight agent (`fv-git`,
   `fv-qa-reader`) may run beside it. Subagents are for saving tokens, not for parallelism: queue heavy items
   one after another. Background agents report back by themselves, so never poll them.

6. **STATE.md (between sessions).** At every STOP and after every revision round, update
   `src/episodes/<slug>/STATE.md` (from `templates/STATE.md`) and commit it with the phase's commit. Start a new
   session at the boundaries in the table below, or when a session grows long (then `/compact`). End the turn
   with the thing to approve, plus "after approving, start a new session with `/faceless-video-v4 resume <slug>`
   on <model>". Subagents absorb the bulk, so one orchestrator session can carry several phases.
   **Resume.** Called as `resume <slug>`: `git switch video/<slug>`, read `STATE.md`, then read only the phase
   section it names and the reference files that section's table row requires. Trust STATE.md's decisions; never
   re-read earlier phases' references or re-ask approved choices.

7. **Orchestrator model per session** (tell the user in the STOP line; they switch it in the app):

   | Session | Orchestrator | Executors |
   |---|---|---|
   | 0 preflight | Sonnet, medium | `fv-git` |
   | 1 story, 2 script and shot list (new session after each approval) | Opus, high | none: creative work stays in the orchestrator |
   | 3 asset request + 4 ingest | Sonnet, medium | `fv-asset-gen`, `fv-runner`, `fv-image-judge` |
   | 5 voice | Sonnet, medium | `fv-runner` |
   | 6 build + 7 QA + 8 revision rounds | Opus, high | `fv-fixer` (one setup or engine piece each), `fv-audio`, `fv-runner`, `fv-qa-reader`, `fv-image-judge`, `fv-git` |
   | 9 handoff + 10 publish copy | Sonnet, medium | `fv-runner` (final render), `fv-git` (base branch, push) |

8. **Quiet commands.** Never let a long log into the conversation, whether yours or a subagent's. Pipe Docker,
   Remotion and Python output to its tail: `... 2>&1 | Select-Object -Last 20` (PowerShell) or
   `... 2>&1 | tail -20` (Bash). For anything longer, write it to `scratch/<step>.log` and search it for
   `error|FAIL|WARN`. Add `--log=error` to `remotion render` and `remotion bundle`, and `-v error` to ffmpeg.

9. **Numbers before images.** Every image costs about 1-2k tokens. Read the JSON or text report first
   (`qa_report.json`, `camspeed.py`, `look_metrics.py`, `script_build.py`, `story_lint.py`), and open an image only
   to judge a FAIL/WARN or a check that has no number. To check a subagent's visual fix, the orchestrator opens one
   small side-by-side (`ffmpeg ... -filter_complex "[0]scale=240:-1[a];[1]scale=240:-1[b];[a][b]hstack"`), never
   the full stills. A sheet or still the user approves, they open themselves: give the path, do not view it on
   their behalf.

10. **Large files by search.** Never read all of `shots.ts`, `SCRIPT.md`, a big reference or the worked example's
    `shots.ts`. Find the setup or section with Grep (`## Shot 4`, a setup id, a heading) and read only those lines;
    change it with targeted edits. Never re-read a file you just edited.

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
7. Stop at every STOP and show the user the thing to approve, with `STATE.md` updated (Orchestrator 6).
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
   `<id>.body|head|eyes|brows|mouth|hand_f|hand_b|legs|prop`), in time order. A spoken line plans its eyes and brows
   (1-3 changes, on the key words) and never its mouth: the engine lip-syncs it (CHARACTERS.md "Faces"). Every setup has a CAM row and the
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
   (Orchestrator 1: `fv-asset-gen`): `Agent` with model `sonnet`, told to use the `ai-studio-images` skill on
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
   reuse its props, textures, part sheets and recipes. New assets are promoted at the end (phase 9 step 2).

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
4. Sound (`fv-audio`). Real recordings, never synth stand-ins in a draft for the user:
   - reuse `references/AUDIO_LIBRARY.md` first;
   - generate what is missing with ElevenLabs (`node scripts/v4/gen_cues.mjs --plan <list.json> --out
     public/audio/cues/<slug>`). Music comes from the same sound-generation endpoint: clips of at most 22 s, music-only
     instrumental prompts, `prompt_influence` about 0.85, looped and crossfaded by the mixer. The Music API needs a
     paid plan.
   - mix with `scripts/v4/cue_mix.py --slug <slug> --cues public/audio/cues/<slug> --plan <cue_plan.json>`. Keep copies
     of the list, the plan and `AUDIO_CUES.md` in the episode folder. Once a cue set exists, never run `build_audio.py`
     again: it would overwrite the mix with synths.
   - `build_audio.py` is only for a timing stand-in before the cue set exists.

   Then:

   ```powershell
   docker compose run --rm remotion python3 scripts/v3/new_episode.py --slug <slug> --register
   docker compose run --rm remotion npx tsc --noEmit
   docker compose run --rm remotion npx remotion bundle src/index.ts --out-dir=./build/site --log=error
   ```

## Phase 7: QA

Order matters for cost (Orchestrator 9): numbers first, stills before the draft, images only where a number or a
check with no number sends you. Fix every step's misses before moving on, so the draft renders once. `fv-runner`
renders, `fv-qa-reader` returns the FAIL/WARN lines, `fv-image-judge` looks at the flagged frames, the
orchestrator decides the fixes and `fv-fixer` applies them.

**Sampling rule.**
- Never check every frame or every 5th frame.
- Check the chosen frames: shot midpoints, camera landings, VFX peaks, continuity anchors.
- Sweep one frame every 0.5 s (`--every 15` at 30 fps).
- Never check a frame during a rapid camera move or a transition. `qa_stills.mjs` reports such a frame as `SKIP`
  from the engine's `camSpeed` telemetry (default `--fast 0.02`: two percent of the frame width, or of the subject
  distance, per frame) and a transition veil above 0.5.
- Whips, fast glides and fly-throughs are judged in the draft, with the strips in step 3.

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

   Faces: strip one spoken line at full rate (`fps=30`, cropped to the head, `tile=10x5`). The mouth changes shape almost
   every frame and shuts on m/b/p, the eyes hold and change on the key word, and blinks leave the mouth alone.

   `qa_stills.mjs` reads engine telemetry (`window.__qa`) and fails on: a visible actor's full top (hat, plume)
   above NDC 0.94 or bare head above 0.90, a head outside x +-0.85, an actor's head or chest hidden behind the set
   (`occluded`), the camera inside a mesh (`cameraInside`), a held prop more than 4 cm from its hand
   (`detached`), and a crowd with fewer than 10 variants. A camera can clip between the chosen frames, so sweep one frame every 0.5 s (rapid moves SKIP):

   ```powershell
   docker compose --profile gpu run --rm remotion-gpu node scripts/v3/qa_stills.mjs <id>Draft out/qa/<slug>_sweep --every 15 --scale 0.25 --strict
   ```

   It writes `qa_report.json` (PASS/WARN/FAIL/SKIP per frame). `script_build.py` also warns when an `Acting:` verb has no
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
   Then the numbers against the reference, on the whole draft (and again on the final in phase 9):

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
   new sheet or draft. Give the user the sheet's path. Commit `qa: <slug>`, then go to phase 8: the draft goes to
   the user.

## Phase 8: draft review and revision (loop; STOP each round)

The user watches the draft, and you turn their notes into a fix plan that subagents carry out. This phase loops
until the user approves the draft. The orchestrator is Opus (Orchestrator 7).

1. **Draft.** `fv-runner` rebuilds the bundle and renders `out/<slug>_draft.mp4`, then checks the frame count and
   loudness. Update STATE.md, commit, and **STOP**. Give the path and ask the user to watch and listen, and to send
   notes with times (screenshots welcome).
2. **Investigate every note before planning.** Find the cause; a symptom is not enough.
   - Map each time to its setup and frames: `public/audio/<slug>_timeline.json` and `_words.json`.
   - For sound, list what plays at that time. With a cue set, read `cue_plan.json`. Otherwise read the
     `script.json` sfx, the music arc and the ambience beds (a short resolve script in Docker prints every cue
     with its second).
   - For a visual note, open only the user's screenshot or one still of that frame, then Grep the set or engine
     code for the mechanism.

   Causes found this way in earlier rounds:
   - "the same odd sound everywhere": one synth file reused on five words;
   - "a lute plays": `build_audio.py` takes the first file of a mood folder alphabetically;
   - "a board flickers": a plane coplanar with its frame face, z-fighting;
   - "the room is too bright": the shared light preset's fill flattens the practicals.
3. **Fix plan.** Write `scratch/<slug>_review<N>_plan.md`. For each note it gives:
   - the finding (the cause, with `file:line`);
   - the fix, and which files it may touch;
   - a measurable target and how it is verified (the frames, the number);
   - the agent that does it (`fv-fixer`, `fv-audio`, …) and the commit message.

   Ask the user before you start only when a fix changes an approved decision (story, narration, voice, cast,
   an approved look) or costs money (generation credits for a large set). Otherwise go straight on.
4. **Execute one item per subagent** (Orchestrator 3-5). Items that share files or the bundle run one after
   another; disjoint ones may run in parallel. When an agent reports:
   - check its numbers;
   - check one small before/after side-by-side for a visual fix;
   - check the commit exists.

   If the result is too subtle, overshoots or breaks a look rule (olive darks, burnt whites), send that same
   agent back with measured targets. Engine fixes are committed as `v4-engine: …` so phase 9 can move them to the
   base branch.
5. **Check only what changed.** Look at stills of the changed frames and `qa_stills.mjs` on those frames. Skip
   the full phase-7 QA, unless a change to shared engine code (Stage, lights, the camera) can affect other
   setups. Then run the 0.5 s sweep on those setups only. Sound cannot be checked by a subagent, so it is checked
   by numbers: duration, not silent, not clipped, LUFS and peak. The user is the ear.
6. **Round end.** `fv-runner` rebuilds the bundle and renders the draft. Add a `## Draft review round <N>` section
   to STATE.md: what changed, the commits, and what was not verified. Commit it. **STOP** and ask the user to check
   the draft. On new notes, go to step 2. On approval, go to phase 9.

## Phase 9: final render and handoff

0. `fv-runner` renders the final (the commands from `templates/RENDER.md`, in the background) and verifies it: 1080x1920, the
   frame count, about -14 LUFS, true peak at most -1 dBTP. Run `look_metrics.py` on it.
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
   - Audio: copy every new music and SFX file made for this video (by the user or `fv-audio`) into the audio library (music to
     `public/audio/music/<mood>/<descriptive_name>.wav`, SFX to `public/audio/sfx/<name>.wav`; give a sound the name
     of the built-in synth sound it replaces where one matches) and add a row per file to
     `references/AUDIO_LIBRARY.md` (the files stay git-ignored; the catalog is committed).
3. **Base branch** (`fv-git`). Engine, library, script and skill changes go to `<BASE_BRANCH>`; episode files never
   do. Work in a worktree, so the video checkout keeps its branch: `git worktree add ../<repo>-base <BASE_BRANCH>`.
   - Cherry-pick the pure `v4-engine:` commits.
   - When a commit mixes episode files with shared ones, check out only the shared paths from the video branch
     (`git checkout video/<slug> -- <paths>`) and commit them as one `v4-engine:` commit.
   - Push only when the user asks.
4. Tell the user: the branch name, the final's path and checks, and the base-branch SHAs.

## Phase 10: YouTube title, description and tags

1. **Research first** (WebSearch, plus YouTube's own search suggestions). Never write the copy from memory.
   - List the video's seeds: the characters, places, quoted lines, objects and format that are really in it.
   - WebSearch what is in the news about them now, for the audience's country: releases, seasons, matches, festivals, memes
     ("<subject> release date <month year>", "<subject> viral meme <month year>"). Note each date: a trend with a date
     gives an upload deadline.
   - `COUNTRY=IN bash scripts/v4/yt_suggest.sh "<seed>" "<seed> funny" "<seed> in <place>" ...` (20-30 seeds) prints
     the phrases people type into YouTube. These are the keyword source; an empty result means nobody searches it.
   - Keep a phrase only if the video delivers it. Searched but not delivered ("trailer", "full movie", a season the video
     is not from) is misleading metadata, and YouTube can remove a video for it.
2. Write `src/episodes/<slug>/PUBLISH.md` from `templates/PUBLISH.md`, in the audience's language (Hinglish for India
   stories):
   - **Titles:** three, recommended one first. Under 60 characters, no hashtags. The strongest trending keyword sits in the
     first 30 characters (the Shorts feed cuts the rest), then the video's most absurd concrete action or its most quoted
     line, then one or two emoji. A curiosity gap: tell what happened, never the payoff.
   - **Description:** the first line repeats the main keywords inside a natural sentence (YouTube shows it in search), one
     line that teases without giving the payoff, one question that starts an argument in the comments, then 3-5 hashtags, the most
     searched first (YouTube shows up to three) and `#Shorts` last. A parody or fan video says so in one line.
   - **Tags:** 15-25, **one tag per line** in a code block (no commas, no `#`), under 500 characters in all: exact suggestion
     phrases first, then the format.
   - **Pinned comment:** one question with a one-word answer, tied to the trend where there is one; for a film or book
     adaptation, "Guess the movie?" (never in the video: no title card at frame 0, no end card).
   - **Why these words:** a short table (trend, evidence, where it is used), the phrases left out and why, the sources and the date
     checked. Trends go stale: redo step 1 if the upload slips by more than a week.
3. **Names.** A film, show, character or person may be named only when the video itself names or shows it (a parody). A story
   that only resembles or retells one never names it; borrowing its name for search traffic is misleading.
4. Send the user the PUBLISH.md file. On approval, commit `publish: <slug> copy`.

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
