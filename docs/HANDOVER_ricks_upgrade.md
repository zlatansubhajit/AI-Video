# Handover: closing the gap to Ricks Clips (engine upgrade)

Updated 2026-12-05 (after remaining items 1-6). Branch `u/subhajit/faceless-v4`. **Nothing is committed**: all of it
is in the working tree (engine, scripts, docs; about 80 changed or new files). Commit only when the user asks. The 3D
model pipeline and city kits have their own handover: `docs/HANDOVER_city_assets.md`.

**Where it stands:** items 1-7 of "Remaining" are done and checked on test frames or test renders. Next is item 8
(city sets). Open loose ends are listed under "Loose ends" below.

## The rule for whoever continues (from the user)

**Upgrade the engine and the rules. Do not fix old episodes.** The goal is that every *upcoming* episode comes out
right by following the docs. Do not re-render, re-script or patch `two_cups_both_poisoned` or any other finished
episode. Render old frames or test compositions only to *learn* a fix (measure it, see it), then put the fix
in the engine and write the rule into the skill docs (`faceless-video-v4/SKILL.md`, `references/*.md`). That is the
whole job: change, verify on a test frame, document, move on.

Test material, in this order of preference: `V3WorldTest` (`src/engine/v3/qa/WorldTests.tsx`, 12 frames: farm day,
porch close, town square golden, farm night, dig aerial, village, bank, hab, FBI, army, low sun, FBI window), `V3StyleTest` / `V3PoseTest`, and stills of
two_cups only as a golden-light measuring stick (`scratch/tools/iter.sh`).

The original plan (phases 0-9, "Close the gap to Ricks Clips") was pasted in chat; it is not in the repo. Its paths
say `src/engine/v4/...`; the engine is `src/engine/v3/...` plus `src/engine/look/` and `src/engine/composition/`.

## Done

### Measuring (phase 0)
- `scripts/v4/look_metrics.py` (Lab percentiles, vivid share, band hues, camera motion and cuts),
  `scripts/v4/side_sheet.py` (ours vs reference sheet), `scripts/v4/fetch_ricks_refs.py`.
- `faceless-video-v4/references/LOOK_TARGETS.md`: pass bands from 12 Ricks Clips Shorts (reference frames are
  private and git-ignored in `faceless-video-v4/references/private/ricks/`; never publish them).

### Light (phases 1, 3b, golden pass)
- `world/lights.ts`: camera-relative key per setup (`ShotDef.key`, preset `key`); `twoTone()` on every world
  material with lit/shade colours derived per preset; PCF soft shadows with texel snapping; 4-stop sky (`sky`,
  `skyE`) through `untone()`; fog = horizon colour; three-tone clouds; sun disc + halo below 20 deg; moon halo.
- Golden pass: preset fields `haze` (backdrop washed toward the fog colour) and `sat` (world albedo saturation,
  drives twoTone `uSat`, which nothing set before); golden sun `#ffb878`, violet fill `#b0a4e4`; GRADE_GOLDEN2
  curve lifted and saturation eased. Result on the two_cups golden stills: every LOOK_TARGETS pass band met
  (L* 6.1 / 50.2 / 94.4, vivid 0.310, dark hue 342, bright hue 78 / C* 27.0; reference 8.6 / 53.6 / 97.8, 0.263,
  351, 74 / 28.9).
- Rules written to `references/WORLD.md` "Preset palette rules (v4.2)".

### Characters (phase 2)
- `look/cardshade.ts`, `cutout/materials.ts`, `cutout/face.ts`: point/spot lights reach cards, golden rim off at
  night, sheen follows the sun side, `alphaToCoverage`, 3-shape visemes, blinks every 15-69 frames.

### World surfaces and density (phase 3)
- `world/painters.ts`: every world surface is painted in code: planks, barn boards, city-wall stone, cobbles, roof
  tiles (roofHD recipe), grass, brick, plaster (facade walls), dirt path, cracked earth (warped Voronoi), tilled soil.
  `tex_red_lacquer` too since item 6, so no world surface loads an image. Rule in WORLD.md "Surfaces".
- Clouds with soft rims (two passes: opaque core, blended rim). Near-camera grass tufts (`Ground.tsx` `nearGrass`),
  leaf-card trees (`Trees.tsx`), `<location>_backdrop` for any outdoor set, backdrop repeat follows its size.
- GLB models: `world/models.ts` (`put()`, `SET_MODELS`), library catalogue and `scripts/v4/models.mjs`, model files
  out of git (`references/MODELS.md`).

### Post, camera, script, voice (phases 4-7)
- Grain, lens blur in every tier, DOF by shot size, grade blending per light (`composition/PostChain.tsx`,
  `look/grade.ts`); final renders as PNG frames (`templates/RENDER.md`).
- Camera moves start when the framing move lands, impact shake per frame; `script_build.py` warns above 6 hard cuts.
- `SCRIPT_FORMULA.md` (200-280 words, 3.7 w/s), `story_lint.py`, `PACE_WPS` 3.7, no atempo speed-up in
  `synth_voice.py`; SKILL / MOTION / CAMERA / STYLE / AUDIO_VOICE / STORY / PUBLISH docs updated.

### Other light presets (remaining item 1, 2026-12-05)
- Day, night and sunrise fitted on V3WorldTest; golden_drama and dusk measured and left. New preset field `cool`
  (shade pull toward the fill hue). Day and night grades refit (`look/grade.ts`). Golden untouched. Numbers in
  LOOK_TARGETS "Other presets", rules in WORLD.md "Per-preset fit", preset table skies updated, dusk row added.
  `scratch/tools/iter_world.sh <tag>` bundles, renders V3WorldTest + V3StyleTest and prints per-light numbers.

### Interiors (remaining item 2, 2026-12-05)
- V3WorldTest frames 6 bank lobby, 7 hab, 8 FBI office (Root duration 9). Soft knee on lamp light for the world
  (`shade.ts`) and the cards (`cardshade.ts`); `interior_warm` dimmed with a lilac fill; hab key 30 -> 20 cd,
  bank chandeliers 14 -> 10. Rule: WORLD.md "Indoor light". Faces were never blown in these frames; burnt-out world
  surfaces beside lamps were the real problem. Side effect: the night lantern pool is a little softer (night L* p98
  68.5 -> 65.9). Not done: window light cookies; other interiors (mailroom, cabin, mission control, alarm,
  control_room) not measured, though the knee now caps their strong lights (mission control spill 40, alley spot 110).

### Lit crowds and a bent sheen (remaining item 3, 2026-12-05)
- `cutout/crowdShade.ts`: crowd atlas, army and banners are Lambert billboards reading the card uniforms (tint,
  norm, shadow floor, sun-side gradient, side tint) and receive shadows. V3WorldTest 9 added (army, golden; Root
  duration 10). Rule: CHARACTERS.md "Crowds".
- User feedback: the straight torso sheen looked too bright and flat. `cutout/materials.ts` now finds the light-side
  outline by stepping through the card alpha toward the light and draws the highlight at a fixed inset, so it bends
  over the shoulder, torso side, hair, hat and cheek; peak 0.7 of the old one. Rule: STYLE.md. Checked on two_cups
  420 (golden) and 1355 (night).

### Proportions and eye lead (remaining item 4, 2026-12-05)
- Library cards measured: older cards about 3.45 heads, v4.2 cards 2.6-3.3 (servant_boy 2.63). `MIN_HD` in
  `cutout/Cutout2D.tsx` lengthens card legs to 3.3 heads (adult) / 3.1 (stout); explicit cast `legs` wins.
  Visible on V3WorldTest 9 (army front row); the two_cups cast was already near the minimum.
- Eye lead: `eyeLeadAt` (parts.ts) puts the eyes 3 frames ahead of a keyed head turn; `glanceAt` (resolve.ts)
  glances toward the new side 3 frames before a facing flip. Self-check `episode/gaze.check.ts`. Not checked on a
  rendered turn sequence (no test composition has a turn). Rules: CHARACTERS.md (standing height), MOTION.md.

### Light shafts and the world-ink A/B (remaining item 5, 2026-12-05)
- Sun rays: an irregular fan drawn with the low-sun disc and halo (`world/lights.ts` `rays`), automatic below 20
  degrees. `lightShaft()` in `world/Vfx.tsx` (lamp cones, 4-sided window beams with soft flat sides); the dark
  alley cone uses it, the FBI office has a moonlight beam through the blinds. V3WorldTest 10 (low sun over the
  farm) and 11 (FBI toward the window) added, Root duration 12. Golden two_cups stills unchanged (L* 5.9 / 50.0 /
  94.4, vivid 0.311). Sheet `out/look/shafts_before_after.png`.
- World ink A/B on V3WorldTest 0-9: worse (scratchy foliage and cloud rims, L* p2 7.8 -> 3.8 against reference
  8.6), stays off. `qa_stills.mjs --props '<json>'` passes QA switches; `Stage` reads `ink`.
  Rules: WORLD.md "Light shafts" and "No ink outlines on the world", STYLE.md.
- Known: V3WorldTest 7 (hab) fails QA "camera inside SphereGeometry": the hab dome surrounds the camera by design.
- Not done: a screen-space god-ray pass (rays through trees and in front of objects); the rays sit behind the world.

### Last image texture (remaining item 6, 2026-12-05)
- `lacquer()` in `world/painters.ts` paints `tex_red_lacquer`: red field, soft streaks and faint grain along the
  wood, three small worn patches per tile. Checked on a temporary view up at the city gate tower (not kept as a
  test frame): the image's blotchy speckle is gone, mean colour 155/30/46 against 145/27/48. Sheet
  `out/look/lacquer_before_after.png`. The library image and its prompt stay, like the other painted ids.

### Camera reference numbers (remaining item 7, 2026-12-05)
- Three Shorts downloaded (with the user's OK) to `references/private/ricks/video/` (git-ignored, never publish):
  camera moving 60-69 % (the guessed 65 % holds), 1.8-3.7 eased moves per 10 s (the guess of 6 was double), cuts
  0 / 1 / 8, hold drift median 0.36 px/f. Ours (lute final): 57 %, 4.9 moves, 18 cuts, median 0.24.
- Engine: the base drift (ARC, HOLD_PUSH left at the shot start) used to wait until the last glide landed, so a
  setup sat frozen before its glide. `driftFrame` in `camera/moves.ts` runs it from frame 0, fades it out during
  each framing move (glides still land exactly) and restarts it after; self-check `camera/drift.check.ts`.
- `V3CamTest` (Root, 600 frames: four 5 s setups, two with a GLIDE; `--props '{"arc":A,"push":P}'`) for
  measuring drift. Numbers in LOOK_TARGETS "Camera". Defaults now: ARC about 5 deg per second of setup + HOLD_PUSH
  0.004, a glide every 3-4 s. `script_build.py` warns under about 2 or over 5 eased moves per 10 s;
  `new_episode.py` stub push 0.004. Rules: MOTION.md, CAMERA.md, SKILL.md, SCRIPT_FORMULA.md, STYLE.md.
- Not reached: orbit drift alone on an empty set tops out at 0.16-0.19 px/f (reference 0.36 includes acting and
  foreground parallax). The first new episode's final should be measured with `look_metrics.py --camera` to
  confirm moving >= 55 %.

## Remaining (engine + rules only)

For each item: implement in the engine, check on a test frame, write the rule in the named doc. Items 1-7 are
done: see "Done".

8. **City sets (next)** for the coming episodes (skyscrapers, streets, police, casino): see
   `docs/HANDOVER_city_assets.md`. Build them as reusable locations, not for a specific old episode. Follow
   WORLD.md: painted surfaces (no image textures), "Indoor light" for interiors, one light shaft where the eye
   should go, no world ink, a backdrop for outdoor sets, and add a V3WorldTest frame per new location.

## Loose ends (known, not blocking)

- **Unmeasured presets:** overcast_bright, the mars presets and interiors other than bank / hab / FBI (mailroom,
  cabin, mission control, alarm, control_room). Measure when an episode first uses one.
- **Window light cookies** for interiors: not done.
- **Eye lead** (item 4) passes its self-check but has not been watched on a rendered head turn: no test composition
  has one. A turn added to V3PoseTest would show it.
- **Sun rays sit behind the world** (drawn with the sun disc). Rays through trees or in front of objects would need
  a screen-space god-ray pass; not built. A low-sun shot must frame the sun over a low horizon, or a backdrop hides it.
- **V3WorldTest 7 (hab) fails QA** "camera inside SphereGeometry": the hab dome surrounds the camera by design.
  Every other frame passes. Do not "fix" the camera; teach the check about the dome if it gets in the way.
- **Camera drift on a real episode** (item 7): the new defaults are measured on empty sets only.
- `scratch/tools/iter_world.sh` renders V3WorldTest 0-9 only; frames 10 (low sun) and 11 (FBI window) need
  `qa_stills.mjs V3WorldTest <out> 10,11`.

Dropped on purpose: the "phase 8 pilot" (re-scripting and rebuilding two_cups). Per the rule above, the next new
episode is the pilot: it follows the updated docs from the start.

## How to verify

Node and Python run in Docker (the host has no Python). In Git Bash prefix `MSYS_NO_PATHCONV=1`.

```
docker compose run --rm -T remotion npx tsc --noEmit -p .
docker compose run --rm -T remotion npx remotion bundle src/index.ts --out-dir ./build/site
docker compose --profile gpu run --rm -T -e BUNDLE=./build/site remotion-gpu node scripts/v3/qa_stills.mjs V3WorldTest out/look/<name> 0,1,2,3,4 --scale 0.5
```

`scratch/tools/iter.sh` bundles, renders 7 two_cups stills to `out/look/after/`, prints the golden metrics and
writes `side_sunset.png` (ours over the reference). The bundle copies `public/`, so re-bundle after changing
assets. QA switches go in with `--props '<json>'` (for example `{"ink":true}` for world outlines).

Before/after sheets from items 1-6, in `out/look/`: `presets_before_after.png`, `interiors_before_after.png`,
`sheen_before_after.png`, `crowds_before_after.png`, `legs_before_after.png`, `shafts_before_after.png`,
`ink_ab.png`, `lacquer_before_after.png`. Older: `out/look/clouds/`, `out/look/plaster/`, `out/look/ground/`.

## Working notes

- Most engine files are CRLF. Edit with the Edit tool, or `scratch/tools/ed.cjs` (`node scratch/tools/ed.cjs
  edits.cjs`, exact replacements keeping line endings). `scratch/` and `references/private/` are git-ignored.
- Do not use `sed -i` on CRLF files in Git Bash: it rewrites them as LF. Check with `file <path>`.
- Never run git inside the Docker containers; run it on the host.
- Self-checks run with esbuild: `npx esbuild <file>.check.ts --bundle --platform=node | node` (`episode/gaze.check.ts`,
  `world/lights.check.ts`).
- To try a change on a view that is not a test frame, edit `WorldTests.tsx` temporarily, render, and restore it
  from a copy (item 6 did this for the gate tower).
- `ShaderMaterial.clone()` copies uniform values: re-assign shared uniform objects (see `Clouds.tsx`).
- Canvas painters: draw every random element through `wrapX`/`wrap2` with its random values drawn *before* the
  wrap callback, or the wrapped copies differ at the seam.
- User preferences (memory): captions only for unspoken info, the user places audio from a cue sheet, reusable
  assets go to the library, images via the ai-studio-images skill, model files never in git, no sleeves on cards.
- The user follows along over Remote Control: send before/after sheets as files, and after each item ask whether
  to continue or commit first.
