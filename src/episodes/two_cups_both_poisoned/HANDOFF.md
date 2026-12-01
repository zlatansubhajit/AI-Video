# Handoff: two_cups_both_poisoned

Where this video stands after the session of 2026-11-30, and what to run next on the Windows machine.
It replaces the earlier cloud-session handoff (that one stopped before the voice).

| | |
|---|---|
| Story | Both Cups Were Poisoned (the poisoned-wine duel; no names said in the narration) |
| Branch | `video/two_cups_both_poisoned` (local; nothing pushed), GPU infra from `u/subhajit/faceless-v3` merged in |
| Narration | 186 words, voice 57.4 s, timeline 1738 frames (57.9 s), 33 shots, mean 1.76 s |
| Voice | ElevenLabs "Liam" (`TX3LPaxmHKxFdv7VOQHJ`), model `eleven_multilingual_v2`, speed 1.08 |
| Phase | Motion pass done (2026-12-01): new character looks and busts ingested, 20 setups with Beats, draft rendered. **Open:** user review of the draft, then the final render (phase 8) and publish copy (phase 9) |

## 0. Motion pass (2026-12-01), read this first

After the first draft the user asked for the look of a reference Short (youtube.com/shorts/PLe2Gu3FDuA): a camera
that always moves, smooth transitions, hand and face moves timed together, smug faces, scene lighting.
- `faceless-video-v3/references/MOTION.md`: the rules, measured frame by frame from that reference.
- SCRIPT.md: the 33 cuts are now **20 setups**; each has a `#### Beats` table (at | s | track | beat) with
  camera, light, environment, effects and per-body-part character tracks. `scripts/v3/beat_times.py` fills the
  seconds; `script_build.py` validates the tables.
- Engine (all on this branch): layered part keys on actors (`handF`/`handB` to named gestures or points, `head`
  tilt/nod/turn, `lean`, `eyes`/`brows`/`mouth` overrides, `blink`, `propHand`/`propTilt`/`propBehind`), easing
  with anticipation and overshoot; no idle rocking; camera `GLIDE` and `ARC`; motion blur on fast moves;
  `ShotDef.out` transitions (dip_black, dip_white, flash, whip); `ShotDef.gusts`; coloured drips; props `gone`.
- Story fixes: the poisoning is now visible (green drops, flash and fumes; the vial tipped behind his back);
  the busts are Plato, Aristotle and Socrates (new assets `prop_bust_*`); eye mask and blindfold sized to the face.
- Light is `golden` on the hilltop. The tabletop flashback is entered and left through dips to dark.
- Plan after approval: move the engine and skill changes into a **v4 skill on a new branch**.

## 1. What was done

### Branch and GPU updates
- Fetched `origin/video/two_cups_both_poisoned` (story and script approved in the cloud) and merged
  `origin/u/subhajit/faceless-v3` into it (`ff869a1`, no conflicts). The GPU work only changes phases 7-8:
  QA stills and renders now run on the `remotion-gpu` service (GTX 1650, `--gl=angle-egl`), finals encode with
  NVENC (`--hardware-acceleration=required --video-bitrate=16M`), `REMOTION_CONCURRENCY=2`. The new commands
  are in `faceless-video-v3/SKILL.md` and `templates/RENDER.md`; `docs/gpu/RUNBOOK.md` has the details.
- The Docker images already carry the pinned versions (`remotion` 4.0.547, `postprocessing` 6.39.6): no rebuild
  was needed. `story_lint.py` and `script_build.py` pass in Docker.

### Voice (phase 5)
- First take ran 60.1 s. As the old handoff planned, "It's called mithridatism." was cut (old shot S27 and its
  callout); later shots and word indices shifted down (S28 became S27, w149 became w146, and so on). New take
  57.4 s. Commits `f717602` (script cut, voice id) and `ebb621d` (timing JSON).

### Assets (phases 3-4)
- `ASSETS_REQUEST.md` written with a `## Thumbnail` section (`e1c6581`); all 13 images generated in Google AI
  Studio and ingested (`ea88f39`): 3 characters, `eye_mask_black`, `blindfold`, 6 props, `cliff_top_concept`,
  `cliff_top_backdrop`. Raw art is git-ignored and lives only in `assets_src/v4/two_cups_both_poisoned/raw/`.
- Fixes made on the way:
  - The first character cards had full-length robes and failed `prepare_cutouts.py` (torso 4.6 head radii, max
    3.2). Regenerated with a library card (`farmer.png`) as a second reference and a "short bean torso" line.
    The first versions are in `scratch/two_cups_v1/`.
  - The 5 props made on Nano Banana 2 Lite carried a small pink Gemini sparkle in the corner; the corner was
    painted over with the background colour before ingest.
  - The backdrop was generated 16:9 (4:1 is greyed out for Nano Banana 2.1) and cropped to 4096x1024; its magenta
    sky was keyed to transparent in the raw file, because the ingest keys by the border colour and this strip's
    bottom edge is grass.

### Engine (phase 6), two commits to cherry-pick onto `u/subhajit/faceless-v3`
- `c3b0290` **cliff_top location** (`src/engine/v3/world/CliffTop.tsx`): grass plateau ending in a rock cliff at
  z = -6, valley floor far below, the painted backdrop lowered under the horizon, checked picnic cloth, seat
  boulders behind `seat_left` / `seat_right`, `princess_rock`, three plinths (`CLIFF.plinths`, top y 0.96), the
  bare `outcrop`, a crooked tree that sways on the global frame. Anchors in `anchors.ts` (`CLIFF`), registered in
  `WorldKit.tsx` and `script_build.py`, documented in `references/WORLD.md`. Also: `episodeTextures` in
  `Stage.tsx` now loads `<location>_backdrop` for every location an episode uses (it was a hard-coded list).
- `f90166b` **topple action and ko expression**: `topple` tips a seated character backward off the seat in 9
  frames and leaves them lying with feet up; `params: { down: true }` starts already fallen (for later shots).
  `ko` = `eye_x`, `brow_none`, `mouth_tongue_out`. Documented in `references/CHARACTERS.md`.

### Episode build and QA (phases 6-7)
- `99794b6` **qa**: `index.ts` (word captions off: on-screen text only for what the voice does not say), `cast.ts`,
  `shots.ts` (all 33 shots, word anchors only), registry entry. The spoken "1987" callout was dropped; the "?"
  and red "X" marks stay. Audio mix built (`build_audio.py`, 57.9 s, -14.3 LUFS).
- QA stills render on the GPU in about 45 s for 72 frames. Problems found and fixed: torn rock geometry,
  TRACK_SLIDE carrying the look-at point off the goblets, marks anchored at their bottom-left corner, held props
  invisible on a camera-facing (`facing: 0`) rig, the S23 tilt from a low lens, crops in S02/S07/S21.
- Known soft spots: S30 shows the genius's legs over the rock rather than clearly "feet up"; S31 is a tight frame
  where the princess and the stranger overlap. The optional 15 s motion check (`camspeed.py`) was not run.

## 2. Open: new character looks (requested after QA)

The QA sheet's characters did not match the scene the user wants:
- **princess**: red gown, long hair, blindfold (not a blue gown with a circlet)
- **stranger**: black bandana and black eye mask, black laced shirt (not a hood and cloak)
- **genius**: bald with a dark fringe, brown embroidered doublet (not a mortarboard and mustard robe)

New prompts are in `assets_src/v4/two_cups_both_poisoned/ASSETS_REQUEST.md` (entries `stranger`, `genius`,
`princess`); `SCRIPT.md`, `STORY.md` and the thumbnail prompt were updated to match. Faces stay blank cartoon
heads; the prompts name no film or actor. The `blindfold` description now says pale grey-white cloth; the
current off-white card is close enough, so regenerating it is optional.

Generate (ai-studio-images skill, built-in browser): model **Nano Banana 2.1** (fall back to 2 Lite on a rate
limit), Images only, **2:3, 1K**, attach `style_master.png` first and a small JPEG of `lib/raw/farmer.png`
second, then save as 1024x1536 PNG over the three files in `raw/` (move the old ones aside first; the receiver
never overwrites). Then:

```powershell
docker compose run --rm remotion python3 scripts/v3/assets_request.py --slug two_cups_both_poisoned --check
docker compose run --rm remotion python3 scripts/v3/prepare_cutouts.py --in assets_src/v4/two_cups_both_poisoned/raw --out public/assets/v3/two_cups_both_poisoned
docker compose run --rm remotion python3 scripts/v3/qa_sheet.py --manifest public/assets/v3/two_cups_both_poisoned/manifest.json --out scratch/qa_two_cups_both_poisoned.png
```

Watch for: torso height FAILED (regenerate with the shape reference), the stranger's black shirt losing its
inner lines, the genius's bald top staying a clean white circle (the ingest finds the head by it).

After the new cards, re-check these shots in QA (they were framed around the old silhouettes): S05/S06/S11/S14
(genius MCU: the cap is gone, the head sits lower), S21 (genius seated MCU), S31/S32 (princess), S24/S29/S33
(stranger MCU). The stranger's arms stay black-on-black: keep held props on `facing: 1` and away from the torso.

## 3. Then: re-QA, render, publish

```powershell
docker compose run --rm remotion npx tsc --noEmit
docker compose run --rm remotion npx remotion bundle src/index.ts --out-dir=./build/site
docker compose run --rm remotion python3 scripts/v3/contact_sheet.py --slug two_cups_both_poisoned --frames
docker compose --profile gpu run --rm remotion-gpu node scripts/v3/qa_stills.mjs two-cups-both-poisonedDraft out/qa/two_cups_both_poisoned <frames from the line above>
docker compose run --rm remotion python3 scripts/v3/contact_sheet.py out/qa/two_cups_both_poisoned --slug two_cups_both_poisoned
```

Phase 8 (render, GPU), `total_frames` 1738:

```powershell
docker compose --profile gpu run --rm remotion-gpu npx remotion render ./build/site two-cups-both-poisonedDraft out/two_cups_both_poisoned_draft.mp4 --gl=angle-egl
docker compose --profile gpu run --rm remotion-gpu npx remotion render ./build/site two-cups-both-poisoned out/two_cups_both_poisoned_final.mp4 --gl=angle-egl --codec h264 --hardware-acceleration=required --video-bitrate=16M
```

Write `src/episodes/two_cups_both_poisoned/RENDER.md` from `faceless-video-v3/templates/RENDER.md` and commit
`render: two_cups_both_poisoned ready`. Phase 9: `PUBLISH.md` from `templates/PUBLISH.md` (no film or actor names
in the title, tags or hashtags, per the skill).

## 4. Lessons from this session

- **AI Studio**: the free account rate-limits Nano Banana 2 Lite after about 10 images (about one success every
  2 minutes after that); a second Google account on 2.1 had no limit for 14 images. Temporary chats are lost on
  any navigation (saving, account switch), so save each batch before moving on. AI Studio now shows images as
  `data:` PNGs; `collect.js` in the ai-studio-images skill was updated to accept them. 4:1 is greyed out on 2.1.
- **Shots**: anchors cannot chain (`w151+6-4` is an error); TRACK_SLIDE moves the camera and its target, so start
  the slide offset by the slide length; QUICK_TILT only turns the lens, so use SNAP_IN with a `pos` to lift a low
  camera; `mark` objects are anchored at their bottom-left corner; props held by a `facing: 0` rig are hidden
  behind the torso.
- **Seated actors**: the seat height is the pose's (hip at 0.47 m); put the boulder just behind the actor's z so
  the card is not cut by it.

## 5. Files

- `STORY.md`, `SCRIPT.md`, `script.json`: approved story and shot list (S27 cut; new character looks)
- `shots.ts`, `cast.ts`, `index.ts`: the episode
- `assets_src/v4/two_cups_both_poisoned/ASSETS_REQUEST.md`: prompts (new character entries) and thumbnail
- `public/audio/two_cups_both_poisoned_*.json`: timing (committed); voice and mix audio are git-ignored
- `out/qa/two_cups_both_poisoned/contact_sheet.png`: last QA sheet (old character looks)
