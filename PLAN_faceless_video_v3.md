# PLAN: faceless-video-v3, reference-quality 2D-cutout story Shorts (pilot: "No Treasure Buried Here")

- Reference quality target: <https://youtube.com/shorts/ovdgKd3v7wA> (channel "Dex Explains", 47.76 s, 1080x1920, 30 fps). It tells the same fable as our pilot episode.
- Current state: branch `u/subhajit/faceless-v2`, draft `out/no_treasure_sign_draft.mp4` (70.25 s). Frames of that draft: `scratch/plan_frames_draft/`.
- Repo: `C:\Users\subha\source\repos\AI Video` (git; branches `main`, `u/subhajit/faceless-v2`). Rewriting or deleting files is allowed: everything is under version control.
- Written 2026-11-26. "Reference facts" were measured frame by frame from the 1080p stream; timecodes are seconds in the reference.

## 0. Goal and how this plan is organised

End goal: a reusable skill, `faceless-video-v3`. You give it a story (one line or a detailed draft) and it:
1. creates a new git branch for the video;
2. finalises the story (stops for your approval);
3. writes the script and shot list (stops for your approval);
4. asks you to generate the static image assets (character sheets, environment sheets, props, textures) with ready-to-paste prompts and exact file names and folders, then waits until you have placed them;
5. ingests and checks the assets (shows you a QA sheet);
6. generates the voice, word timings and timeline;
7. writes the episode code (data-driven, on top of a shared engine);
8. renders QA stills, fixes problems, commits, and gives you the commands for the draft and the final render.

The plan has three parts:
- Part A: build the shared v3 platform once (engine, scripts, shared asset library, voice and audio pipelines) on a new branch.
- Part B: write the `faceless-video-v3` skill (workflow, stop points, templates, prompt library).
- Part C: pilot: run "No Treasure Buried Here" through the skill exactly as a new video would go. This is the acceptance test of Parts A and B.

Pacing decision (changed from the earlier plan): v3 follows the reference's word pacing and scene durations: ~3.3 words per second, sentence gaps of 0.12-0.25 s, a cut every ~1.75 s. Total length comes from the voice audio; nothing is pinned to the old 2107-frame timeline. For the pilot this means ~52-55 s instead of 70 s.

### Executor rules (break none of them)
1. Docker for everything that runs Node or Python (`docker compose run --rm remotion ...`, plus the new `tts` service). Git commands run on the host (PowerShell), not in Docker.
2. Deterministic frames: no `Math.random`, no `Date.now`, no `useFrame` delta accumulation. Every motion is a pure function of `(globalFrame, fps, seed)`.
3. Background motion (windmill, clouds, smoke, plant sway) uses the GLOBAL episode frame so it continues across cuts.
4. Composition IDs are hyphenated: `<slug-with-hyphens>` (1080x1920) and `<slug-with-hyphens>Draft` (540x960). Folder slugs use underscores. Bundle to `./build/site`.
5. Never clone the reference narrator's voice. Keep reference frames and audio only in `faceless-video-v3/references/private/` and add that folder to `.gitignore`.
6. After each work package: `docker compose run --rm remotion npx tsc --noEmit`, re-bundle, render that package's QA stills, compare with the listed reference timecodes, commit.
7. Stop at every gate and show the user the stills before continuing.

---

## 1. Branching

### 1.1 One-time: platform branch (run before Part A)

```powershell
cd "C:\Users\subha\source\repos\AI Video"
git status
git add -A
git commit -m "faceless-v2: no_treasure_sign fix pass (WIP before v3)"
git switch -c u/subhajit/faceless-v3
```

Commit Part A and Part B work on `u/subhajit/faceless-v3`, one commit per work package (`v3: A3 cutout rig`, ...).

Repo housekeeping in the first commit on the new branch:
- `.gitignore`: add `faceless-video-v3/references/private/`, `scratch/`, `public/audio/*_prev*.mp3`, `.tts_cache/`.
- Optional, recommended if the repo will hold many PNG/WAV files: Git LFS: `git lfs install`, then `git lfs track "assets_src/**/*.png" "public/assets/v3/**/*.png" "public/audio/*.wav"` and commit `.gitattributes`.
- `.agents/` is git-ignored. It holds the local installed copy of skills. Part B installs the v3 skill there.

### 1.2 Per video (the skill does this in Phase 0, see Part B)

The skill reads `BASE_BRANCH` from `faceless-video-v3/config.json` (default `u/subhajit/faceless-v3`; change it to `main` once v3 is merged into main).

```powershell
git status --porcelain            # must print nothing; otherwise ask the user to commit or stash, then stop
git switch <BASE_BRANCH>
git switch -c video/<slug>        # e.g. video/no_treasure_sign; if it exists, ask: reuse it or use video/<slug>-2
```

All of the video's files (story, script, raw assets, ingested assets, audio, episode code, any new set pieces) are committed on `video/<slug>`. Engine improvements made during a video are committed separately with the prefix `v3-engine:` so they can be cherry-picked back to `BASE_BRANCH` (`git cherry-pick <sha>` on the base branch). The skill reminds the user of this at the end.

---

## 2. Reference facts (what v3 must reproduce)

### 2.1 Format and pacing (v3 adopts these)

| Property | Reference | v3 rule |
|---|---|---|
| Length | 47.76 s for 158 words | `words / 3.3 + 0.6 s`; target 40-60 s |
| Speech rate | 3.3 words/s, near-continuous (only 8 gaps >= 0.12 s, longest 0.32 s) | 3.2-3.5 words/s; sentence gaps 0.12-0.25 s; comma pauses natural |
| Cuts | 27 hard cuts in 47.7 s (mean shot 1.75 s, shortest ~0.45 s on single punch words) | mean shot 1.5-2.2 s; minimum 12 frames; maximum 3.5 s unless it holds a continuous camera move |
| Camera | holds with slow push-in, punctuated by 6-frame snap-ins, 4-6 frame quick pans/tilts, ~40-frame reveals, fly-throughs and cranes; no shake | section 2.3 |
| Captions | one word at a time, hard swap, white rounded bold sans, black outline, centred ~71 % of frame height, punctuation kept | WP A8 |
| Callouts | "$1", "7 DAYS": big white text, black outline, upper third, no badge | WP A8 |
| Audio | continuous light music bed under the voice, compressed speech on top, SFX on actions | WP A10 |
| Script formula | paradox hook as sentence 1; setting in 1-2 lines; escalation with a repeated tag line ("just to check"); a mystery beat; "You see," pivot to the mechanism; ironic last line that lands the twist; video ends on the last word | Phase 1 |

### 2.2 Shot log of the reference

| # | Time (s) | Shot | Camera | Words |
|---|---|---|---|---|
| R1 | 0.00-1.68 | MS farmer hammering the sign (nails and wood chips fly, sign shakes); cottage with chimney smoke, sunflowers | static, slight push | "One farmer put up a sign" |
| R1b | 1.68-3.28 | same shot continues: dolly back to a wide of house, windmill and cracked field | reveal-out ~40 f, peak speed early, long deceleration | "that said there is no gold buried here" |
| R2 | 3.28-5.15 | farmer by sign MS, snap-in to MCU at 3.95-4.10 (6 f), hold | snap-in 6 f | "And it made him the richest man in town" |
| R3 | 5.15-6.55 | fence line: lady in red and gent in boater walk past, red-jacket man exits | static | "At first, nobody cared." |
| R4 | 6.55-8.35 | neighbour (green cap) digs; the hole appears and grows | slow push | "Then one neighbor dug a little hole" |
| R5 | 8.35-8.95 | CU low angle, dirt clods fly at the camera | static | "just to check" |
| R6 | 8.95-10.55 | WS field, man walks with a shovel past the sign | slow lateral drift | "By the next day, a few more" |
| R7 | 10.55-11.22 | MS red-cap digger, 3D hole with rim; bowler man with pickaxe behind | slow drift | "were digging just to check" |
| R8 | 11.22-12.08 | town square: gazebo, mayor with megaphone, brick buildings, bunting | static | "The mayor shouted" |
| R9 | 12.08-13.88 | gazebo closer, snap-in 12.82-13.00 onto the shouting mayor | snap-in 6 f | "Only a fool would believe a sign" |
| R10 | 13.88-15.22 | night: mayor sneaking with lantern, barn with lit window | static/slow | "That night, he snuck in with a lantern" |
| R11 | 15.22-16.22 | MCU mayor, terrified, trembling | hand-held sway ±2 % frame width | "just to check" |
| R12 | 16.22-18.22 | night WS: hooded figure (burlap sack head) and mayor; quick pan 17.35-17.50 | quick pan 5 f | "And then someone screamed gold" |
| R13 | 18.22-20.35 | macro: camera slides past the sign lettering (foreground, soft) onto the gleaming rock | track-slide ~25 f, fast start | "One shiny rock right under the sign" |
| R14 | 20.35-22.55 | sunrise aerial, dozens of diggers, many holes | crane down ~45 f | "By sunrise, the whole town was digging" |
| R15 | 22.55-23.02 | MCU red-cap digger, grin | static | "Shovels" |
| R16 | 23.02-23.62 | MCU bowler man with pickaxe, rock chunk flies, effort puffs | static | "pickaxes" |
| R17 | 23.62-24.48 | MCU grandma with spoon, gritted grin | static | "even spoons" |
| R18 | 24.48-27.15 | fly-through from the field across fence and sunflowers to the porch; farmer in rocking chair counting coins | fly-through ~38 f | "And the farmer, he sat on his porch renting shovels" |
| R19 | 27.15-27.82 | MS villager carrying a shovel, "$1" | static | "$1 each" |
| R20 | 27.82-30.75 | aerial: hundreds of diggers, "7 DAYS" | very slow push | "For 7 days they dug up every inch of that field" |
| R21 | 30.75-32.68 | ground level, tired diggers; top hat in a hole; quick tilt-down 31.75-31.88 to the mayor in the hole | quick tilt 4 f | "Nobody found another rock. Not one." |
| R22 | 32.68-34.68 | macro gold rock; snap-in 33.95-34.10; paint flakes off to grey stone | snap-in 5 f | "Because that rock wasn't gold. It was painted." |
| R23 | 34.68-37.22 | night: hooded figure; quick pan left then back; the sack comes off: the farmer | quick pans | "And the man who screamed gold that night, it was the farmer." |
| R24 | 37.22-40.28 | farmer with a wooden plow on hard ground; punch-in 39.82-39.95 | static + punch-in | "You see, his field was so hard, no plow could break it." |
| R25 | 40.28-42.15 | field full of people, crane-pan 40.6-41.8; mayor crying in a hole | crane-pan ~36 f | "So he got the whole town to break it for him" |
| R26 | 42.15-43.35 | macro: gold coins piling on a wooden table | static | "And they paid him to do it." |
| R27 | 43.35-45.62 | harvest: corn, pumpkins, sunflowers, cottage, windmill | crane forward over crops ~45 f | "That spring, he grew the biggest crop in the county." |
| R28 | 45.62-47.76 | farmer by the sign; quick push-in 46.62-46.75; ends on a wink | punch-in 4 f | "And the best part, the sign never lies." |

### 2.3 Camera grammar (measured)

| Move | Duration | Easing / profile | Size | Seen at |
|---|---|---|---|---|
| HOLD_PUSH (default during holds) | whole shot | log-linear | subject grows 0.15-0.35 % per frame | most shots |
| SNAP_IN | 6 frames (5-6) | ease-out cubic, no overshoot, no motion blur | MS to MCU, x1.6-2.0 | 3.95, 12.82, 33.95 |
| PUNCH_IN_SMALL | 3-4 frames | ease-out | +10-15 % | 39.82, 46.62 |
| REVEAL_OUT | ~40 frames | fast start (peak ~20 % into the move), long deceleration | subject shrinks ~4x | 1.68-3.0 |
| QUICK_PAN | 4-6 frames | smootherstep | 20-35 degrees yaw | 17.35, 35.35, 35.68 |
| QUICK_TILT | 4-5 frames | smootherstep | 10-15 degrees pitch | 31.75 |
| TRACK_SLIDE | ~25 frames | full speed at the first frame, ease-out quad | 1.0-1.5 m lateral past a foreground object | 18.22-19.0 |
| CRANE_DOWN | ~45 frames | ease-in-out sine | descend 6-8 m, tilt up 20-30 degrees | 20.55-22.0 |
| FLY_THROUGH | ~38 frames | ease-in-out, slightly front-loaded | 8-12 m, passing within 1 m of fences/plants | 24.62-25.90 |
| HANDHELD_SWAY | whole shot | smooth sine sum 0.4-0.7 Hz | ±2 % frame width, ±0.5 degree roll | 15.5-16.2 |
| Shake/kick | none | | | |

Also: low camera heights for character shots (1.1-1.6 m), long lens in CU/MCU, wide lens in aerials, mild depth of field only in CU/MCU/macro, no visible motion blur.

### 2.4 Characters: construction

2D flat stick figures standing in the 3D world, always facing the camera, lit by the scene, casting ground shadows. Proportions in head diameters (HD):
- Head: perfect circle, white #f4f4f2, a very soft grey-lavender shade on the side away from the light; no nose, ears or cheeks; black outline ~0.045 HD.
- Torso: rounded bean/capsule with the drawn outfit, ~1.25 HD tall, 0.85-0.95 HD wide (stout 1.05); the head overlaps the torso top by ~0.1 HD (no neck).
- Legs: thin black lines ~0.05 HD, ~1.4 HD long, slight A-stance, no feet or tiny round ends.
- Arms: thin black lines ~0.045 HD from the top sides of the torso, ~1.1 HD long; hands are black dots ~0.12 HD.
- Total ~3.65 HD plus hat; kids ~2.8 HD.
- Hats sit LOW, covering the top 25-40 % of the head and following its curve. Many characters wear hair (buns, curls, side tufts, bald top) instead of hats.
- Outline near-black #121212; inner seam/pocket lines ~0.4x the outline; saturated flat colours with one soft shade; patches, stripes, polka dots and buttons give detail.

### 2.5 Outfit variety (reference)

About 16-17 distinct outfit designs; the far crowd repeats them with colour swaps: farmer (straw hat, red handlebar moustache, polka-dot bandana, striped shirt, patched overalls); mayor (top hat with red band, grey moustache, pinstripe suit, red tie, sash); hooded figure (burlap sack head, black cloak); neighbour (green cap, yellow shirt, green overalls); red-cap digger (blue overalls); bowler man (feather, green vest, pickaxe); grandma (grey bun, glasses, purple dress, pearls); lady in red; boater gent (teal jacket); red-jacket townsman; woman in blue dress with teal bonnet; ginger kid; boy in red cap and overalls; man in brown hat and orange shirt; woman in orange dress and headscarf; man in straw hat and cream clothes; villager in flat cap.

### 2.6 Facial expressions (reference)

| Expression | Eyes | Brows | Mouth | Extras |
|---|---|---|---|---|
| smug | half-lidded (flat lid over a black half-oval) | flat | small smile | |
| determined | lidded, slanted inward | V | flat/slight frown | |
| grin_teeth | lidded or dot | raised | wide rectangle with teeth grid | |
| happy_closed | ^ ^ arcs | raised | open smile | |
| wink | one ^ arc, one dot | one raised | smile | |
| calm_closed | flat lines | relaxed | small smile | |
| neutral | black dot (vertical oval) | small/none | small smile | |
| skeptical | dots looking sideways | one raised | flat dash | |
| small_surprise | dots | raised | small o | |
| shock | big white circles, small pupils | high arcs | open O | |
| scared | big white circles, small pupils | worried | gritted teeth grid | sweat drop |
| angry_yell | lidded, V | V | open shouting mouth with top teeth | steam puffs |
| sad_cry | closed downward arcs | worried | frown | tear streams |
| tired | droopy lids | worried | flat/wavy | sweat drop |
| effort | squeezed > < | V | gritted teeth | steam puffs |
| yell_happy | big dots | raised | big open D | |
| scheming | lidded, sideways | one raised | wide closed smile | |

Emotes: sweat drop, steam puffs, tears, sparkles/twinkles, dust puffs, wood chips/nails, coin sparkle.

### 2.7 Facial and body animation (reference)

- Expressions swap instantly, landing 0-2 frames before the stressed word; during emphasis they change every 4-10 frames.
- Blinks: half, shut, half (3 frames) every 1.5-3 s and on most expression swaps.
- The narrator is off screen: no lip-sync to narration. Characters with an in-story line flap their mouth on the voice loudness (open when loud), holding each shape at least 3 frames.
- Bodies animate every frame, smoothly. Held characters breathe/bob 1-2 %. Walk: 10-12 frames per step, 3-5 % bob. Sneak: slow high-knee tiptoe, lean, lantern swinging like a pendulum. Tremble: small fast sway (5-6 Hz, ~1 % height). Dig: ~24-frame cycle (raise, plunge, lever, throw; a clod flies; the hole grows).
- Hats move with the head; props are held at the dot hand; seated characters rock ±3-4 degrees.

### 2.8 Environment and lighting (reference)

- The 3D world is soft-shaded and textured with NO ink outlines (checked at full resolution at 12.4 s and 26.0 s). Only the 2D characters carry black outlines. v3 therefore runs with the world ink pass off.
- Clean stylised 3D: grey roof tiles, white plaster, wood planks, red brick, painted sign; soft shadows; ambient occlusion; bright saturated colours; bloom on lit windows and lanterns.
- Ground: sun-baked cracked earth (tan #c8a468, dark polygonal cracks #7d5a34) with white dead-grass tufts. Dug ground: darker soil with 3D holes (dark disc, darkest in the centre, ringed by a lumpy raised rim) plus loose clods.
- Set dressing: white cottage with chimney smoke and a porch (rocking chair, table, pumpkins), American farm windmill (lattice tower, multi-blade wheel turning steadily, tail vane), rail fences, sunflower rows, corn (harvest), red barn, silo, trees, rolling green hills, big fluffy cumulus clouds, clothesline, town square with gazebo, bunting and brick buildings.
- Sky: day #3d8fe0 (top) to #a9d6f5 (horizon); night #0e1a4a with stars and moon, blue-grey buildings, warm windows #ffd27a, warm lantern pools.
- Background motion: windmill wheel, chimney smoke, drifting clouds, slight plant sway, crowd actions. Nothing else.

### 2.9 Voice (measured from the audio track)

One male narrator, American English, bright energetic storyteller with wide intonation, fast and continuous; pitch median roughly 150-170 Hz (estimate, measured under music). Heavily compressed, always on top of a continuous music bed. The upload carries 19 dubbed audio tracks; English is the original.

---

## 3. Gap analysis: current v2 draft vs reference

| Area | Reference | v2 draft | Root cause | Fixed by |
|---|---|---|---|---|
| Characters | 2D stick figures, white circle heads, thin limbs, drawn outfits | 3D capsule "pill people" with tube limbs | `src/engine/cast3d/Character3D.tsx` | A3, A4 |
| Hats | drawn, sitting low; many hair styles | crowd wears a flat disc on top of the head | `InstancedCrowd.tsx`: hat = `cylinderGeometry(0.38, 0.42, 0.16)` | A5 (crowd uses outfit cards) |
| Outfit variety | ~17 designs | 4-5 colour swaps | | asset library (A1, Phase 3) |
| Faces | 17 expressions, swaps on words, blinks, emotes | few, slow | | A4 |
| World look | soft-shaded textured 3D, no lines | ink lines on everything, flat colours, untextured glb pack | InkPass on; glb pack has no textures | A6 |
| Holes | 3D holes with rims, grow while digging, persist | flat dark circles + half-sphere mounds popping in per shot | `FieldDigCraters` (`circleGeometry`, stepped `holesCount`) | A6.4 |
| Windmill | wheel spins about its hub | blades rotate oddly | `FarmValleyStage.tsx` ~line 971 rotates the first object matching `/blade\|rotor/` (`TowerWindmill_Blades_Cylinder.006`) about its own origin, which is not the hub | A6.5 |
| Background | only steady slow motion | wobble and jitter | shot-local timing, rotor bug | A6.8 |
| Cut density | every 1.75 s | every 4.4 s | 17 shots | script rules (Phase 2) |
| Camera | holds + snaps + quick pans + ~40 f moves, no shake | crane/truck/whip + kicks | `fastCamera.ts` | A7 |
| Captions/callouts | 1 word white; plain big text callouts | 2 words uppercase coloured; badges | `WordCaptions.tsx` | A8 |
| Voice | natural, energetic, fast | edge-tts `en-US-ChristopherNeural`, robotic | `align_voice_timing.py` | A9 |
| Music | continuous light bed | synthetic score | | A10 |

---

## 4. Architecture

1. Characters are 2D cutout rigs (`Cutout2D`): camera-facing planes in the 3D scene: a generated "bust card" (head with a blank face + hat/hair + clothed torso), shared face-feature sprites, per-character extras (moustache, glasses, masks), procedural ink-line arms and legs with dot hands, held prop sprites. Cylindrical billboard, lit with the existing `cardShade()` (`src/engine/look/cardshade.ts`), card shadow + contact blob (`blobMaterial`).
2. Crowd: near crowd = full rigs (max 14 per shot); far crowd = instanced quads sampling a baked sprite atlas of every library outfit doing the dig/work cycles.
3. World: a reusable "world kit" of procedural, textured set pieces (cottage, porch, windmill, fences, vegetation, ground with holes, town square, sky, clouds, smoke, backdrop) plus a set-builder recipe for new locations. Soft shading, AO, no world ink.
4. Data-driven episodes: an episode is mostly data (`SCRIPT.md` → `script.json`, `shots.ts`, `cast.ts`) rendered by a generic `EpisodeV3` composition. Durations come from the voice timeline JSON at bundle time.
5. Asset library: shared assets (style master, face features, emotes, common props, textures, library characters) live in `public/assets/v3/lib/`; video-specific assets in `public/assets/v3/<slug>/`. Each video can promote its new characters/props into the library.
6. Voice: natural TTS engine in a `tts` Docker service, reference pacing, forced alignment for word timings.

Directory layout (create):

```
faceless-video-v3/                 # the skill (tracked); installed copy in .agents/skills/faceless-video-v3
  SKILL.md  config.json  README.md
  references/STYLE.md CAMERA.md CHARACTERS.md WORLD.md AUDIO_VOICE.md SCRIPT_FORMULA.md
  references/private/              # git-ignored: reference frames for side-by-side QA
  prompts/style_master.md bust_card.md extras.md face_features.md props.md textures.md environment_sheets.md
  templates/STORY.md SCRIPT.md ASSETS_REQUEST.md RENDER.md episode/{index.tsx,shots.ts,cast.ts}
  examples/no_treasure_sign/       # filled STORY.md, SCRIPT.md, ASSETS_REQUEST.md from the pilot
src/engine/v3/
  cutout/   types.ts manifest.ts textures.ts limbs.ts poses.ts face.ts Cutout2D.tsx CrowdAtlas.tsx CrowdAtlasBake.tsx
  camera/   moves.ts
  world/    WorldKit.tsx Ground.tsx DigHoles.tsx Windmill.tsx Cottage.tsx Porch.tsx Fences.tsx Sunflowers.tsx
            Corn.tsx Pumpkins.tsx Trees.tsx Hills.tsx Clouds.tsx Smoke.tsx Backdrop.tsx TownSquare.tsx Sign.tsx
            Plow.tsx Barn.tsx lights.ts materials.ts holes.ts
  overlays/ Captions.tsx Callouts.tsx
  episode/  EpisodeV3.tsx timeline.ts registry.ts types.ts
scripts/v3/
  story_lint.py  script_build.py  assets_request.py  prepare_cutouts.py  slice_features.py  qa_sheet.py
  synth_voice.py  align_words.py  build_timeline.py  build_audio.py  camspeed.py  contact_sheet.py
assets_src/v3/lib/raw/   assets_src/v3/<slug>/raw/            # raw generations (tracked, LFS optional)
public/assets/v3/lib/    public/assets/v3/<slug>/             # ingested assets + manifest.json
src/episodes/<slug>/     STORY.md SCRIPT.md script.json shots.ts cast.ts index.ts
public/audio/<slug>_voice.wav _words.json _timeline.json _env.json _mix.mp3
```

---

## PART A: build the v3 platform (branch `u/subhajit/faceless-v3`)

### A0. Branch and housekeeping
Do section 1.1. Acceptance: `git branch --show-current` prints `u/subhajit/faceless-v3`; `.gitignore` updated.

### A1. Shared assets (user step, STOP)
The agent writes `assets_src/v3/lib/ASSETS_REQUEST.md` containing, ready to paste: the style master prompt (Appendix A.0), the four face-feature sheets (Appendix B), common props (Appendix C.1), common textures (Appendix C.3), and the 18 library characters (Appendix A.2). It lists for each asset: id, prompt, background colour, size, and the exact save path `assets_src/v3/lib/raw/<id>.png`. Then it stops and asks the user to generate and place the files.

Rules for the user (also written at the top of every ASSETS_REQUEST.md):
1. Generate the style master first, approve it, attach it as the style/character reference to every other generation; keep the same model, aspect ratio and seed if the tool has one.
2. Transparent PNG if the tool supports it; otherwise a perfectly flat background: magenta #FF00FF by default, green #00FF00 when the asset says so (purple/pink/magenta assets).
3. Characters 1024x1536; features, props and extras 1024x1024; textures 2048x2048.
4. Generate 4 candidates, pick the one closest to the master in line weight, white circle head, flat colours and thin limbs.
5. Save with the exact file name. Reply "assets placed" when done.

Acceptance: `python3 scripts/v3/assets_request.py --check assets_src/v3/lib/ASSETS_REQUEST.md` reports every listed file present.

### A2. Asset ingestion scripts (Python in Docker; numpy, scipy, PIL already installed)

`scripts/v3/prepare_cutouts.py --in <raw dir> --out <public dir> [--override overrides.json]` (bust cards, extras, props, effect sprites):
1. Alpha: use real alpha if more than 1 % of pixels have alpha < 250. Otherwise key: `bg` = median of the four 20x20 corners; alpha 0 where RGB distance to bg < 60, linear ramp to 255 at 110. Despill edge pixels: magenta bg → `r = min(r, g + 40)`, `b = min(b, g + 40)`; green bg → `g = min(g, max(r, b) + 20)`. Erode alpha 1 px, blur alpha 0.6 px.
2. Keep components whose area is > 0.2 % of the largest (scipy.ndimage.label).
3. Trim to the alpha bbox, pad 16 px; long side 1024 px (cards) or 512 px (props/extras), Lanczos.
4. Bust cards: head circle = the connected component of white pixels (min(R,G,B) > 225, alpha > 200) with the largest area whose centroid lies in the top 55 % of the card; centre = centroid, r = sqrt(area/pi) x 1.02. Shoulder line y = cy + r + 0.35 x (torsoBottom - (cy + r)); shoulder x = opaque extent on that row; hipY = torsoBottom - 0.04 x (torsoBottom - cy). Fail with a message if r is outside 14-32 % of card width, the head centre is more than 15 % off-centre, or the torso height is outside 0.9-3.2 r. Outline check: measure the dark ring width on 16 rays from the head centre; rescale the card so the ring is 4.5 % of the head diameter ±15 %.
5. Manifest entry in `<out>/manifest.json`:
```json
{ "farmer": { "file": "farmer.png", "w": 683, "h": 1024, "kind": "bust", "build": "adult",
  "head": { "cx": 341, "cy": 300, "r": 150 }, "shoulders": { "y": 560, "left": 210, "right": 472 }, "hipY": 960,
  "face": { "eyesY": 0.0, "browsY": -0.28, "mouthY": 0.55, "featureScale": 1.0 },
  "extras": ["mst_farmer_red"] } }
```
   Face anchors (fractions of r from the head centre, + = down) come from the asset's `headwear` field in the request: `none/hair` → eyes -0.10, brows -0.40, mouth 0.38; `low_hat` → eyes 0.00, brows -0.28, mouth 0.45; with a moustache mouth 0.55. Overrides adjust after QA.
6. Extras: `anchor` = bbox centre, `widthFrac` (sprite width as a fraction of head r) from the request.
7. Props: drawn diagonally with the grip at the bottom-left; grip = 12 % along the bbox diagonal from the bottom-left corner; `noMirror: true` for props with text.

`scripts/v3/slice_features.py` (face-feature sheets):
1. Key the background as above. Foreground = alpha > 0; dilate 6 px; label; drop components < 0.3 % of the median area.
2. Sort into rows (cluster centroids by y, gap > 0.5 x median component height), then by x.
3. The count must equal the sheet's item count (Appendix B); else fail and write `scratch/feature_debug_<sheet>.png` with numbered boxes.
4. Crop each from the undilated alpha, pad 8 px, save `public/assets/v3/lib/features/<feature_id>.png`, manifest `{ file, w, h, cx, cy, sheet }`.
5. Per sheet `refSize` (eyes: height of `eye_dot`; brows: width of `brow_flat`; mouths: width of `mouth_smile`; emotes: height of `sweat_drop`). Runtime scale = `headR x K / refSize` with K: eyes 0.24, brows 0.36, mouths 0.50, emotes 0.45.

`scripts/v3/qa_sheet.py --manifest <json> [--manifest <json> ...] --out scratch/qa_<name>.png`: every bust card at the same head size with the detected head circle (cyan) and shoulder/hip lines (red); every expression (Appendix E) on a plain head; every prop at its grip.

Acceptance: both ingest scripts exit 0 on the library; the QA sheet shows correct circles and all 17 expressions read like section 2.6.

### A3. Cutout2D rig (`src/engine/v3/cutout/`)

Scale: adult total height 1.80 m (feet to head top, no hat) → HD = 0.493 m. `CharacterDef.build`: adult 3.65 HD, stout 3.55, kid 2.8 (scale 0.8).

Layers (one local 2D frame, +Y up, origin between the feet; z offsets toward the camera and matching `renderOrder`; alphaTest 0.5, depthWrite true):
| z (m) | layer |
|---|---|
| 0.000 | back arm + back leg |
| 0.002 | front leg |
| 0.004 | bust card |
| 0.006 | eyes, brows, mouth |
| 0.008 | extras (moustache, glasses, masks) |
| 0.010 | prop (or -0.001 when `prop.behind`) |
| 0.012 | front arm + dot hand |
| 0.014 | emotes |

Placement: scale the card so head r (px) = HD/2 m; put the hip point at local (0, legLength), legLength 1.40 HD (adult) / 1.0 HD (kid).
Limbs (`limbs.ts`): hips at ±0.16 HD; thigh and shin 0.72 HD each, thickness 0.05 HD; shoulders 0.06 HD inside the torso edge on the manifest shoulder line; upper arm and forearm 0.55 HD, thickness 0.045 HD; hand = filled circle r 0.06 HD. Each limb is a triangle-strip ribbon with round joints (10-segment circles), rebuilt every frame from the pose (under 100 vertices). Material: MeshLambertMaterial with a 1x1 white map, colour #121212, `cardShade()` so limbs get the same light tint.
Billboard: rotate the rig around world Y toward the camera position projected on XZ every frame. `facing: -1` mirrors (scale.x = -1); props with `noMirror` counter-mirror.
Lighting: `cardShade()` on card, features, extras and limbs; CHAR uniforms from `src/engine/look/shade.ts` driven by the shot light preset (read `src/episodes/bridge/` to see how it is wired). Targets for face luma: day 0.90-0.95, night 0.45-0.55 (blue), lantern-lit 0.70 (warm).
Shadows: `castShadow` + `customDepthMaterial = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, map, alphaTest: 0.5 })`; contact blob 0.9 x 0.25 HD with `blobMaterial` (opacity 0.35 day, 0.2 night).

Poses (`poses.ts`): `(tLocal, seed, params) => Pose` with `{ hip, bodyLean, bodyBob, arms: { back, front }: [shoulderAngle, elbowAngle], legs: { back, front }: [hipAngle, kneeAngle], prop: { id, angle, offset }, headTilt (max ±0.06 rad, features/extras only) }`. Library:
| action | cycle | details |
|---|---|---|
| idle | 3 s | bob ±0.01 HD, arms 8-12 degrees out |
| walk | 22 f/stride | legs ±28 degrees, knee 0-35, bob 0.04 HD (lowest at contact), lean 2-5 degrees, arms ±18 opposite; root speed = stride length / stride time (no foot skating) |
| sneak | 36 f/stride | thigh up to 60 degrees, lean 10, arms bent up front; lantern pendulum lagging the root |
| dig | 24 f | f0-7 raise over the back shoulder, f8-11 plunge, f12-17 lever, f18-23 throw; clod spawns at f19; hole progress +1/N per cycle |
| swing_pick | 26 f | overhead swing, impact f14, rock chunk spawns |
| spoon_dig | 14 f | small scoops, crouched (knees 50 degrees) |
| hammer | 14 f | raise f0-8, strike f9-10, recoil f11-13; impact event at f10 |
| shrug | 12 in, hold, 10 out | forearms up, hands out, shoulders +0.05 HD |
| megaphone_yell | hold | megaphone at the mouth, lean back 6 degrees, free arm pumps on stressed words |
| lantern_hold | hold | arm forward, lantern ±6 degrees at 0.9 Hz |
| tremble | continuous | x offset 0.012 HD x (sin(2π·5.3t) + 0.6 sin(2π·7.1t + 1)); never alternate sign every frame |
| sit_rock | 2 s | hips at 0.95 HD, thighs horizontal, rig rotates ±3.5 degrees about the runner contact |
| count_coins | 20 f | hands at the lap, coin passes hand to hand |
| plow_push | 30 f | lean 20 degrees, arms on the handles, legs push alternately |
| unmask | 18 f | front hand lifts the mask extra up and off; face visible from f10 |
| point, wave, cheer, peek (lean over a hole, eyes down), crouch | standard | |

Gate A: composition `V3StyleTest` (1080x1920, 1 frame): farmer (smug), baker (neutral), banker (angry_yell, megaphone) by the sign on cracked ground, camera 1.4 m high. Side by side with reference 0.60 s, 5.00 s, 15.70 s (`faceless-video-v2/templates/scripts/sbs_sheet.py`). Line weight, head shape, limb thickness and proportions within ~10 % of section 2.4. STOP for user approval.

### A4. Faces (`face.ts`)

1. Placement (units of r, origin head centre, +y down): eyes x = ±0.32 (shock ±0.36) at `face.eyesY`; brows above each eye at `face.browsY`; mouth at x 0, `face.mouthY`; moustache at mouthY - 0.17; glasses at eyesY.
2. `facing` ≠ 0 shifts features 0.10 r toward the facing side; `look` [-1, 1] shifts eye sprites 0.05 r.
3. Expression table (Appendix E) maps to `{ eyeL, eyeR, browL, browR, mouth, emote }`; mirror left features for the right unless the table names a different right feature.
4. Expression timelines are word-anchored: `[{ w: <wordIndex>, expr, lead: 2 }]`, resolved with the episode's words JSON. Swaps are instant.
5. Blinks: gap = 45 + hash(seed, n) x 45 frames; frames `eye_half`, `eye_closed_line`, `eye_half`; forced 1 frame before every swap (skipped when the new expression has closed eyes).
6. Mouth flap for in-story speech only: `public/audio/<slug>_env.json` (RMS per frame, 25 ms window, from `align_words.py`); open shape when env > 0.35 x the line's max, closed otherwise; minimum hold 3 frames. The script marks spoken lines with `Speaks: <character> w#-w#`.
7. Emotes: sweat drop (top-right of head, slides 0.05 r over 20 f, loops), steam puffs (both sides, scale 0→1→0 over 14 f, every 20 f), tears (falling streams, 3-sprite cycle), sparkles.

### A5. Crowd

Near crowd: full `Cutout2D` rigs placed per shot (max 14).
Far crowd (`CrowdAtlas.tsx`):
1. `CrowdAtlasBake.tsx` (a still composition) renders every library outfit doing dig (8 phases: frames 0,3,...,21 of 24), spoon_dig (4), swing_pick (4) = 16 cells per outfit, cell 128x192 px, transparent, front view, orthographic, day tint. One row per outfit (18 rows) → 2048x3456 px. Layout in `crowd_atlas.json`. Re-run whenever library characters are added:
   `docker compose run --rm remotion npx remotion still ./build/site V3CrowdAtlasBake public/assets/v3/lib/crowd_atlas.png --frame=0 --gl=angle-egl --browser-executable=/usr/bin/chromium`
2. Runtime: one `InstancedMesh` (plane 1 x 1.5 m scaled to character height) with instance attributes `aRow`, `aPhase`; column = floor(((globalFrame + phase) mod cycle) / 3); cylindrical billboard in the vertex shader; `cardShade` tint; alphaTest 0.5; depth material with the same UVs for shadows.
3. Placement: Poisson disc (seeded) in the shot's field bounds, min spacing 1.3 m, avoid zones; each far digger is linked to a hole (A6.4), stands at its south edge facing the camera ±30 degrees.
Acceptance: an aerial still with 120 diggers renders at 540p in at most 2x the time of a v2 draft frame on CPU (`--gl=angle-egl`); no plate hats; at least 12 different outfits visible.

### A6. World kit (`src/engine/v3/world/`)

6.1 Post: mount `PostChain` with `toggles={{ ink: false, lens: tier === "final", bloom: true, grade: true }}`. Add ambient occlusion: if `grep -rl "N8AO" node_modules/@react-three/postprocessing/dist` finds it, add an optional `ao` toggle to `PostChain` that inserts `<N8AO aoRadius={1.2} intensity={2.2} distanceFalloff={1} halfRes />` before tone mapping; otherwise use `SSAOEffect` from `postprocessing` with a `NormalPass` (radius 0.08, intensity 18, luminanceInfluence 0.6, samples 11 draft / 16 final). Default `ao` off so v1/v2 episodes do not change.

6.2 Materials: `MeshStandardMaterial({ map, roughness: 0.9, metalness: 0 })`, sRGB textures from the library, anisotropy 8. Old glb models (barn, silo, coop, fence, tree) may be used only as far background with world-space triplanar texturing; do not use `windmill.glb` or `farmhouse.glb`.

6.3 Ground: 120 x 120 m plane, cracked earth (1 repeat / 4 m) blended with tilled soil (1 / 3 m) by a mask that grows around holes (1.6 x hole radius, 0.4 m soft edge) and over the whole field when `fieldTilled = 1`; 400 instanced white dead-grass tufts; green grass sprite tufts along fences and yards.

6.4 Holes (`DigHoles.tsx`, `holes.ts`): a hole = `{ id, x, z, r 0.35-0.6, digStart, digEnd }` in global frames, defined in the episode with word anchors (resolved at load). `progress(f) = smoothstep(clamp((f - digStart)/(digEnd - digStart), 0, 1))`. Geometry: (a) interior decal disc 2 mm above the ground with a radial gradient (centre #2a1a10, 60 % #4a3020, edge #6b4a2c), radius r·(0.3 + 0.7p); (b) rim: `TorusGeometry(1, 0.28, 8, 24)` flattened y x0.45, vertices displaced ±18 % by seeded noise, radius r·(0.35 + 0.75p), tube x p, tilled-soil texture, casts and receives shadows; (c) 3-6 low-poly clods (4-9 cm) appearing at p 0.3/0.5/0.7. InstancedMesh, max 200 each. Holes persist until an episode event hides them (for example a harvest switch).

6.5 Windmill (procedural, replaces the glb rotor): lattice tower 9 m (4 legs tapering 2.2 m → 0.5 m square, cross braces, 0.06 m cylinders, #9aa3a8), platform 8.6 m, hub 9.2 m, wheel radius 1.6 m with 18 slightly twisted blades (0.7 x 0.22 x 0.01 m, #c9cfd3) between two rings, 1.8 m tail vane. Hierarchy `tower > hubPivot (at the hub centre) > wheel (rotation.z = 2π · 0.4 · globalFrame / 30) > blades`. Acceptance: 30 consecutive CU frames, hub centre stays within ±1 px.

6.6 Set pieces: `Cottage` (8 x 6 m white plaster, 40-degree gable roof with grey tiles at ~0.3 m, round attic window, 4 sash windows with warm emissive at night, plank door, brick chimney + `Smoke`), `Porch` (2.5 m deck, posts, railings, 3 steps, rocking chair, table, cash box, shovel rack with a canvas-text price board, pumpkins), `Sign` (1.6 x 1.0 m board on two posts; face = blank wood texture + Canvas2D text in a bundled OFL western font such as "Rye", golden #f3c33c with #b8860b edges and 6-10 seeded drips; text comes from the episode), `TownSquare` (octagonal gazebo with 8 white posts, green roof, raised floor and steps, swaying triangle bunting, 3 red-brick buildings, picket fence, lawn), `Plow` (with a break state), `Barn` (red boards texture, white trim), `Fences`, `Trees` (existing `HillTrees` + broadleaf clusters), `Hills` (textured), `Sunflowers`, `Corn`, `Pumpkins` (8-rib lathe), `Clouds` (8-12 clusters of icospheres, white with grey-blue undersides, drift 0.15 m/s on the global frame, wrap), `Smoke` (a puff every 18 f, rises 0.5 m/s, grows 0.3→1.2 m, fades over 90 f), `Backdrop` (optional painted panorama strip on a far cylinder behind the hills, from an environment sheet).
   Each set piece takes `{ seed, timeOfDay, ...state }` and is placed by a location preset (`WorldKit` locations: `farm`, `porch`, `town_square`, `macro_tabletop`, `macro_ground`). New locations follow the set-builder recipe in `references/WORLD.md` (Part B).

6.7 Light presets (`lights.ts`):
| preset | key light | hemisphere sky / ground | sky gradient | notes |
|---|---|---|---|---|
| day | #fff1d8, 3.2, elev 50 | #b9d8ff / #a08860, 1.3 | #3d8fe0 → #a9d6f5 | PCF soft, 2048 final / 1024 draft |
| sunrise | #ffcf9a, 2.8, elev 18 | #c3c8ff / #8e7058, 1.2 | #7fb6ea → #ffd9a8 | long shadows |
| golden | #ffd29c, 3.0, elev 25 | #a6a8e6 / #86705e, 1.3 | #5aa0e6 → #ffe0b0 | |
| overcast_bright | #f3f6ff, 1.8 | #dfe6f2 / #9a8f7e, 1.9 | #9fbfe0 → #e6eef7 | |
| night | moon #9fbaff, 1.6, elev 40 | #3d5cb8 / #1f2547, 1.35 | #0b1640 → #24407a + stars + moon | windows #ffd27a emissive; lantern point #ffb14a, 6, distance 6, decay 2 |
| interior_warm | #ffe2b8 spot + fill | #fff0dd / #6b5444, 1.2 | n/a | for indoor locations |

6.8 Background motion inventory: only the windmill wheel, clouds, smoke, plant sway, bunting sway, lantern flicker (3-sine sum, ±8 %), crowd actions and hole growth move, all on the global frame.

Gate B: stills of the farm (day wide), porch, town square, night farm, dug-field aerial, compared with reference 2.97 s, 26.0 s, 11.6 s, 14.3 s, 29.0 s. STOP for user approval.

### A7. Camera library (`src/engine/v3/camera/moves.ts`)

Shot camera = base `{ pos, target, fov, roll }` + ordered moves `{ type, at, dur, params }`, where `at` is a word anchor (`w#`, lead) or an offset from the shot start (`+N`). Moves whose `dur` exceeds the remaining shot length are clamped to it.

```ts
const clamp01 = (x: number) => Math.min(1, Math.max(0, x));
export const smootherstep = (u: number) => { const x = clamp01(u); return x * x * x * (x * (6 * x - 15) + 10); };
export const easeOutCubic = (u: number) => 1 - Math.pow(1 - clamp01(u), 3);
export const easeOutQuad = (u: number) => 1 - Math.pow(1 - clamp01(u), 2);
export const easeInOutSine = (u: number) => 0.5 - 0.5 * Math.cos(Math.PI * clamp01(u));
/** front-loaded: peak speed at ~20-30 % of the move (REVEAL_OUT, FLY_THROUGH) */
export const easeFront = (u: number) => { const x = clamp01(u); return 1 - Math.pow(1 - x, 2.2) * (1 - 0.35 * x); };
```

| type | params | implementation |
|---|---|---|
| HOLD_PUSH | rate 0.0015-0.0035 | distance to target x (1 - rate)^(f - start) |
| SNAP_IN | to {pos, target, fov}, dur 6 | lerp with easeOutCubic; ends 0-2 frames before its word |
| PUNCH_IN_SMALL | scale 1.10-1.15, dur 4 | fov = baseFov / lerp(1, scale, easeOutCubic) |
| REVEAL_OUT | to {pos, target}, dur 40 | easeFront |
| QUICK_PAN | toTarget, dur 5 | slerp the view direction with smootherstep; position fixed; starts 4-5 frames before the revealed word |
| QUICK_TILT | toTarget, dur 4 | same on pitch |
| TRACK_SLIDE | offset, dur 25 | pos and target + offset x easeOutQuad |
| CRANE_DOWN | to {pos, target}, dur 45 | easeInOutSine along Catmull-Rom [pos, mid (+1.5 m), to] |
| FLY_THROUGH | path (4-5 points), targets, dur 38 | centripetal Catmull-Rom, arc-length parameterised, parameter easeFront(u) |
| HANDHELD_SWAY | amp 0.02, roll 0.5 degrees | camera-right offset amp·W·(0.6 sin(2π·0.45t) + 0.4 sin(2π·0.71t + 1.3)); roll likewise |
| FOLLOW | target character id, lag 0.7 | camera x follows the character x x lag (linear) |

Rules: every hold gets HOLD_PUSH; no shakes; fov CU/MCU 24-30, MS 32-38, WS 40-48, aerial 50-55 (vertical); camera height 1.1-1.6 m for character shots, 3-6 m wides, 14-25 m aerials.
`scripts/v3/camspeed.py <video>`: phase-correlation shift per frame on a 64x114 grey thumbnail; reports hold speed (expect 0.2-1.0 thumbnail px/f), snap peaks in their first 2 frames, and any frame-to-frame sign flip (must be none).

### A8. Captions and callouts (`src/engine/v3/overlays/`)

Captions: one word per caption from its onset to the next word's onset (hold through gaps up to 20 frames, then hide); original case and punctuation re-attached from the script text; no colours, no pop (hard swap). Font "Fredoka" SemiBold (SIL OFL) in `public/fonts/`, loaded with `@font-face` + `delayRender`; 64 px at 1080 wide (scaled), white, black outline 7 px (`-webkit-text-stroke` + `paint-order: stroke fill`), shadow `0 3px 0 rgba(0,0,0,0.35)`, centre at 71 % height.
Callouts: Fredoka Bold 120 px, white, 9 px black outline, centred at 24 % height, appear 2 frames before their word and hold to the end of the shot; no badge, no tilt.

### A9. Voice pipeline (reference pacing)

Engines (the skill asks the user which one once and stores it in `faceless-video-v3/config.json`):
1. ElevenLabs (paid, best): a library voice matching "energetic, warm, young-adult American male storyteller" (no clone of the reference narrator); model `eleven_multilingual_v2` or newer; stability 0.40, similarity 0.75, style 0.30, speaker boost on, speed 1.05-1.10. Use `POST /v1/text-to-speech/{voice_id}/with-timestamps` (character-level timings → word timings). Key in `.env` as `ELEVENLABS_API_KEY` (git-ignored).
2. Chatterbox Turbo (free, local, MIT, English, 350M; tags like `[chuckle]`; zero-shot from 5-10 s reference audio you own or licensed; CPU works, a 4 GB+ NVIDIA GPU is faster; output carries an imperceptible watermark).
3. Qwen3-TTS (free, Apache-2.0): VoiceDesign 1.7B creates a voice from a description; then clone that clip with the Base model for consistency. Heavier.
4. Kokoro (82M, Apache-2.0): fast CPU, preset voices, less expressive.

Implementation:
- `Dockerfile.tts` (`python:3.11-slim`, ffmpeg, CPU torch, `faster-whisper`, `requests`, plus the chosen engine package) and a `tts` service in `docker-compose.yml` (repo mounted at `/app`, volume `.tts_cache` for model weights, `env_file: .env`).
- `scripts/v3/synth_voice.py --slug <slug> --engine <engine>`: reads the narration from `src/episodes/<slug>/script.json`; synthesises in paragraph chunks of up to ~600 characters (whole sentences) for natural prose flow; joins chunks with 5-frame gaps; trims leading silence to 3 frames; loudness -16 LUFS; writes `public/audio/<slug>_voice.wav` (48 kHz mono).
- Pacing check: words/second over the narration. If < 3.15, raise the engine speed (ElevenLabs `speed`, Chatterbox/Kokoro speed param) or apply `atempo` up to 1.12; if > 3.6, lower it. Any single pause longer than 0.30 s is shortened to 0.20 s (cut silence, 10 ms crossfade). Report the final rate.
- `scripts/v3/align_words.py --slug <slug>`: ElevenLabs alignment, or `faster-whisper small.en` with `word_timestamps=True` (CPU int8) mapped to script tokens with difflib (unmatched words interpolated). Writes `<slug>_words.json` (`word, start_s, end_s, duration_s`, plus `idx` = script word index) and `<slug>_env.json`.
- `scripts/v3/build_timeline.py --slug <slug>`: shot start = `round(onset(firstWord) x 30) - 2` (shot 1 starts at 0); last shot ends at `ceil((lastWordEnd + 0.6) x 30)`; checks every shot is >= 12 frames (else merges with the previous shot and reports); writes `<slug>_timeline.json` (`total_frames`, `shots: [{ id, start, end, firstWord, lastWord }]`).

### A10. Audio mix (`scripts/v3/build_audio.py --slug <slug>`)

- Continuous light music bed (licensed loop from `public/audio/music/` if the user supplies one; otherwise synthesised with `faceless-video-v2/templates/audio/music.py` + `instruments.py`: pluck/marimba + bass + light percussion, 112-120 BPM, major key; no filtered-noise shakers or beds). Speech-to-music 12-15 dB; music ducks 6 dB under speech (attack 20 ms, release 250 ms).
- SFX from the script's `SFX:` lines (word-anchored), using `templates/audio/sfx.py` / `sfx_gen.py` generators plus any user-supplied WAVs in `public/audio/sfx/`. Ambience is sparse events (crickets chirps, birds), never a continuous noise bed.
- Master: -14 LUFS integrated, -1.0 dBTP, gentle bus compression (2:1, ~3 dB). Output `public/audio/<slug>_mix.mp3`.

### A11. Generic episode renderer (`src/engine/v3/episode/`)

- `EpisodeV3.tsx` renders an `EpisodeV3Def = { slug, script, timeline, words, env, cast, shots, callouts, holes }`: per shot it mounts the location's `WorldKit` (or a macro set), the cast rigs, near/far crowd, VFX, camera; then `PostChain`, `Captions`, `Callouts`, `<Audio src={staticFile(`audio/${slug}_mix.mp3`)} />`.
- `registry.ts` exports `V3_EPISODES`; `src/Root.tsx` registers each twice (`<id>` 1080x1920 and `<id>Draft` 540x960) with `durationInFrames = timeline.total_frames`.
- `src/episodes/<slug>/index.ts` imports its JSON files (bundled), `cast.ts`, `shots.ts` and exports the def. Adding a video = adding one folder + one line in the registry.
- Shots in `shots.ts` reference words by index (`w(13)`), timeline shots by id, and holes/VFX/expressions with word anchors.

### A12. Write the skill (Part B) and install it
- Create `faceless-video-v3/` per Part B; copy `references/` facts from sections 2.1-2.9 of this plan; `prompts/` from Appendices A-C; templates.
- Install the local copy: `docker compose run --rm remotion sh -c "rm -rf .agents/skills/faceless-video-v3 && cp -r faceless-video-v3 .agents/skills/faceless-video-v3"`. Mark `faceless-video-v2/SKILL.md` as legacy in its description line ("legacy 3D-capsule style; use faceless-video-v3 for new videos") and remove `.agents/skills/faceless-video-v2` so agents pick v3.

### A13. Pilot (Part C) on `video/no_treasure_sign`
Run the skill end to end. Fix engine gaps on the video branch as `v3-engine:` commits, then cherry-pick them to `u/subhajit/faceless-v3`.

### A14. Clean-up (after the pilot is approved)
On `u/subhajit/faceless-v3`: delete `src/engine/cast3d/`, `src/engine/stages/FarmValleyStage.tsx`, `src/engine/camera/fastCamera.ts`, `public/assets/models/farm/windmill.glb` and `farmhouse.glb` if `git grep` shows no remaining imports (the old `no_treasure_sign` v2 episode is replaced by the v3 pilot; also remove `preloadFarmValleyAssets()` from `src/Root.tsx`). Re-run typecheck and a still of one v1 episode (e.g. `shawshank_hope`) to confirm nothing else broke.

---

## PART B: the `faceless-video-v3` skill

### B1. `SKILL.md` frontmatter

```
---
name: faceless-video-v3
description: Produce reference-quality vertical story Shorts (40-60 s): 2D stick-figure cutout characters in a soft-shaded 3D world, fast cut grammar, one-word captions, natural narration. Use for any new faceless story video. Starts a git branch per video, finalises story and script with the user, requests image assets with ready prompts, then builds and renders with Remotion + three.js in Docker.
---
```

### B2. Workflow in `SKILL.md` (the agent must follow these phases in order; STOP means end the turn and wait for the user)

Phase 0: Branch and preflight
1. Run section 1.2 (clean tree check, `git switch <BASE_BRANCH>`, `git switch -c video/<slug>`). `slug`: lowercase, underscores, from the working title (ask the user to confirm the title only if none was given).
2. Check Docker: `docker compose run --rm remotion node -v`. If the `tts` service image is missing, build it: `docker compose build tts`.
3. Create `src/episodes/<slug>/` and `assets_src/v3/<slug>/raw/`.

Phase 1: Story (STOP)
1. Input can be a one-liner or a detailed story. Write `src/episodes/<slug>/STORY.md` from `templates/STORY.md`: title, logline, the beat list following `references/SCRIPT_FORMULA.md` (paradox hook as sentence 1; setting in 1-2 lines; 3-6 escalation beats with a repeated tag line; one mystery beat; "You see," pivot; ironic last line), characters (role, look in one line each), locations, time-of-day per beat, the twist.
2. Draft the narration: 130-190 words (40-60 s at 3.3 words/s), plain spoken English, contractions, sentences ~8-16 words, numbers that can become callouts.
3. Run `python3 scripts/v3/story_lint.py src/episodes/<slug>/STORY.md` (word count, estimated duration, hook length, sentence lengths, "You see" pivot present or deliberately omitted).
4. Show the user the narration, duration estimate, characters and locations. STOP. Iterate until the user approves. Then commit `story: <slug> approved`.

Phase 2: Script and shot list (STOP)
1. Write `src/episodes/<slug>/SCRIPT.md` from `templates/SCRIPT.md` (format in B3). Rules: shots cover the narration contiguously; mean shot 1.5-2.2 s (about one shot per 5-7 words, single-word punch shots allowed); every shot has Look, Location, Camera (from `references/CAMERA.md`), Cast with actions and word-anchored expressions, World state, Motion (what moves in the background), VFX, SFX, Callouts, and the reference-style shot type it imitates.
2. Build `script.json` with `python3 scripts/v3/script_build.py --slug <slug>` (validates narration coverage, word indices, character ids, location ids, move names, estimated shot lengths ≥ 12 frames at 3.3 words/s).
3. Derive the asset list: characters (reuse from the library where a library character fits the role, otherwise new), props, locations (reuse kit locations or new ones), textures, environment sheets.
4. Show the user the shot table (shot, words, camera, cast, location) and the asset list with "reuse"/"new". STOP. Iterate. Commit `script: <slug> approved`.

Phase 3: Asset request (STOP until the user says the assets are placed)
1. `python3 scripts/v3/assets_request.py --slug <slug>` writes `assets_src/v3/<slug>/ASSETS_REQUEST.md` from `templates/ASSETS_REQUEST.md`: the user rules (A1), then for every NEW asset: id, type, prompt (assembled from `prompts/*.md` with the character/prop/location description filled in), background colour, size, save path `assets_src/v3/<slug>/raw/<id>.png`, plus a checklist. Library assets are listed as "already available, no action".
2. Environment sheets for every new location (prompts in Appendix C.4): one concept sheet (layout/colour reference for the agent, not rendered), the textures it needs, and optionally a backdrop panorama strip.
3. Tell the user where the request file is and that the style master image is `assets_src/v3/lib/raw/style_master.png` (attach it as the style reference). STOP.
4. When the user replies, run `python3 scripts/v3/assets_request.py --slug <slug> --check`; list missing files and STOP again if any are missing.

Phase 4: Ingest and asset QA (STOP)
1. `prepare_cutouts.py --in assets_src/v3/<slug>/raw --out public/assets/v3/<slug>`; `qa_sheet.py --manifest public/assets/v3/lib/manifest.json --manifest public/assets/v3/<slug>/manifest.json --out scratch/qa_<slug>.png`.
2. If a card fails a check, tell the user which asset and why, and give the corrected prompt. STOP until it is replaced.
3. Show the QA sheet. STOP for approval. Commit `assets: <slug> ingested`.
4. If new characters were added and will be reused, ask whether to promote them to the library (`--promote <id>` moves them to `public/assets/v3/lib/` and rebakes the crowd atlas).

Phase 5: Voice and timeline (STOP for a listen)
1. `docker compose run --rm tts python scripts/v3/synth_voice.py --slug <slug> --engine <config.engine>`
2. `docker compose run --rm tts python scripts/v3/align_words.py --slug <slug>`
3. `docker compose run --rm remotion python3 scripts/v3/build_timeline.py --slug <slug>`
4. Report duration, words/second, shot count, mean shot length. Ask the user to listen to `public/audio/<slug>_voice.wav`. STOP. On "voice approved", commit.

Phase 6: Build
1. Write `cast.ts` and `shots.ts` from `script.json` using the engine API (`references/CHARACTERS.md`, `CAMERA.md`, `WORLD.md`). New locations: build new set pieces in `src/engine/v3/world/` following the set-builder recipe and the location's concept sheet (commit those files separately as `v3-engine: <piece>`). New actions or props likewise.
2. `docker compose run --rm remotion python3 scripts/v3/build_audio.py --slug <slug>`
3. Register in `src/engine/v3/episode/registry.ts`; typecheck; bundle.

Phase 7: QA
1. Stills at every shot midpoint plus every snap/pan landing, callout frame and VFX peak: `docker compose run --rm remotion npx remotion still ./build/site <id>Draft out/qa/<slug>/f<frame>.png --frame=<frame> --gl=angle-egl --browser-executable=/usr/bin/chromium`; contact sheet `python3 scripts/v3/contact_sheet.py out/qa/<slug>`.
2. Self-check list: faces readable, hats/hair low on heads, no plate hats, holes grow, windmill hub steady, no world ink, one-word captions, callouts plain, no shake, at least 10 distinct outfits in crowd shots, faces above the caption band, cut lengths within rules.
3. Optional 540p preview of the first 15 s for motion checks; run `camspeed.py` on it.
4. Fix and repeat. Commit `qa: <slug>`.

Phase 8: Handoff
1. Write `src/episodes/<slug>/RENDER.md` from `templates/RENDER.md` with the exact commands (B4), then commit `render: <slug> ready`.
2. Tell the user: the branch name, the commands, expected render times, and which `v3-engine:` commits should be cherry-picked to the base branch.

### B3. `SCRIPT.md` v3 format

```markdown
# Episode: <slug>
Title: <title>
Voice: <engine>:<voice name or id>
Pace: 3.3
Captions: single_word
Locations: farm, porch, town_square, macro_ground, macro_tabletop

## Shot S01
Words: w0-w8
Narration: One farmer posted a sign: "No treasure buried here."
Location: farm | Light: day
Imitates: R1/R1b (MS with action, then reveal-out)
Camera: base MS sign+farmer (dist 2.4, h 1.35, fov 34) | REVEAL_OUT at w5-6 dur 40 to WS (dist 11, h 3.2) | HOLD_PUSH 0.0015
Cast: farmer @sign+1.2 action hammer from +0, point at w5; expr determined@+0, smug@w4
World: holes none | field cracked | sign "NO TREASURE\nBURIED HERE"
Motion: windmill, smoke, clouds, sunflower sway
VFX: nails+chips on each hammer impact
SFX: hammer x3 on impacts
Callouts: none
Speaks: none
```

### B4. `RENDER.md` template (commands the user runs)

```powershell
cd "C:\Users\subha\source\repos\AI Video"
git switch video/<slug>
docker compose run --rm remotion npx remotion bundle src/index.ts --out-dir ./build/site
# Draft 540x960
docker compose run --rm remotion npx remotion render ./build/site <id>Draft out/<slug>_draft.mp4 --gl=angle-egl --browser-executable=/usr/bin/chromium --concurrency=1
# Final 1080x1920
docker compose run --rm remotion npx remotion render ./build/site <id> out/<slug>_final.mp4 --codec h264 --crf 16 --gl=angle-egl --browser-executable=/usr/bin/chromium --concurrency=1
# If Docker runs out of memory, render in segments:
powershell -NoProfile -ExecutionPolicy Bypass -File scripts/render_segments.ps1 -Composition <id> -OutFile out/<slug>_final.mp4 -TotalFrames <total_frames> -SegmentSize 250 -Codec h264 -Crf 16
# Verify
docker compose run --rm remotion ffprobe -v error -select_streams v:0 -count_frames -show_entries stream=width,height,r_frame_rate,nb_read_frames -of default=nw=1 out/<slug>_final.mp4
docker compose run --rm remotion ffmpeg -hide_banner -i out/<slug>_final.mp4 -af ebur128=peak=true -f null - 2>&1 | Select-String "I:|Peak:"
```
Expected: 1080x1920 (final) / 540x960 (draft), 30/1, `<total_frames>` frames, about -14 LUFS, true peak ≤ -1 dBTP.

### B5. Reference files in the skill
- `references/STYLE.md`: sections 2.1, 2.8 and the gap list of section 3 (as "don'ts").
- `references/CHARACTERS.md`: 2.4-2.7, rig API (A3), face API (A4), crowd (A5), Appendix E.
- `references/CAMERA.md`: 2.2 (shot log as examples), 2.3, A7 with the move API.
- `references/WORLD.md`: A6 + the set-builder recipe: for a new location, (1) read its concept sheet; (2) block it out with primitives in metres (character 1.8 m tall); (3) texture every surface with library or new textures at real-world scale; (4) soft-shaded `MeshStandardMaterial`, no outlines; (5) add 2-3 slow background motions on the global frame; (6) add a location preset with camera anchors (hero spot, wide spot, aerial spot) and light presets; (7) render a test still and compare with the concept sheet.
- `references/AUDIO_VOICE.md`: 2.9, A9, A10.
- `references/SCRIPT_FORMULA.md`: 2.1 script formula row expanded, with the pilot narration as an example.

---

## PART C: pilot "No Treasure Buried Here" (branch `video/no_treasure_sign`)

Run Phases 0-8. Phase 1 is short: the narration in the current `src/episodes/no_treasure_sign/SCRIPT.md` is the approved story (172 words → about 52-54 s at reference pacing); keep the text, ask the user only to confirm the pacing change. Phase 3 requests the pilot assets listed below that are not already in the library. The shot list (Phase 2) is Appendix D.

Pilot cast (library ids from Appendix A.2): farmer, baker, banker (with the hooded mask extra), neighbor_redcap, neighbor_greencap, bowler_man, grandma, lady_red, boater_gent, redcoat_townsman, flatcap_man, bonnet_woman, kerchief_woman, kid_ginger, oldman_bald, girl_pigtails, blacksmith (crowd only). Pilot props: shovel, pickaxe, spoon, hammer, lantern (+glow), megaphone, paintbrush_yellow, cashbox, coin, sack_mask_hand. Locations: farm, porch, town_square, macro_ground (rock), macro_tabletop (coins).

Pilot gates: Gate C = 540p preview of S01-S05; Gate D = full draft; then final.

---

## Appendix A. Character prompts

### A.0 Style master (generate first; every later generation attaches it as the style reference)

```
2D flat vector cartoon, children's animated-story style. A farmer stick figure standing straight, full body, front view, centred.
HEAD: a perfectly round plain white circle (#f4f4f2) with a bold black outline; no nose, no ears, no cheeks, no blush.
FACE: two small black half-lidded eyes (a straight lid line over a black half-oval), a bushy red handlebar moustache, a small smile under it.
HAT: a straw hat with a red band and a slightly dented crown, sitting LOW on the head and covering the top third of the head, brim wider than the head, straw weave drawn with thin lines.
BODY: a rounded bean-shaped torso slightly narrower at the top, wearing blue denim overalls with two yellow buttons, a bib pocket, an orange square patch with dashed stitching and a small red patch, a blue-and-white vertically striped shirt, a red bandana with white polka dots knotted at the neck.
LIMBS: arms and legs are thin straight black lines (stick figure), arms hanging slightly away from the body ending in small solid black dot hands, legs long thin black lines with no shoes.
PROPORTIONS: head 1 unit wide, torso 1.25 units tall and 0.9 units wide, legs 1.4 units long. The head slightly overlaps the top of the torso, no neck.
LINE: uniform bold black outline (about 4 % of the head width) on head, hat and torso; thinner inner detail lines; flat saturated colours with one soft shading tone on the right side.
BACKGROUND: perfectly flat solid magenta #FF00FF, no shadow, no ground, no text, no gradient.
```
Save as `assets_src/v3/lib/raw/style_master.png`.

### A.1 Bust card template (`prompts/bust_card.md`; the skill fills `<CHARACTER>` and `<BG>`)

```
Same art style, line weight and colours as the attached reference image. 2D flat vector cartoon stick-figure character, FRONT VIEW, centred, portrait canvas 1024x1536.
Draw ONLY the head and the clothed torso: NO arms, NO legs, NO hands, NO feet (they are added later as separate lines).
HEAD: perfectly round plain white circle with a bold black outline. The face must be COMPLETELY BLANK: no eyes, no eyebrows, no mouth, no nose, no moustache, no glasses (they are added later).
Head about 30 % of the canvas width, top of the head (or hat) about 8 % from the top of the canvas, torso directly below, the head overlapping the top of the torso slightly, no neck.
Bold uniform black outline about 4 % of the head width; thinner inner lines for seams, pockets and patches; flat saturated colours with one soft shade on the right side; no texture noise.
<CHARACTER>
BACKGROUND: perfectly flat solid <BG> with nothing else; no shadow, no ground, no text, no watermark.
```
`<BG>` = `magenta #FF00FF` unless the asset says `green #00FF00`. Each request entry also states `headwear` (none / hair / low_hat), `moustache` (extra id or none), `build` (adult / stout / kid).

### A.2 Library characters (18). id | headwear | moustache extra | build | `<CHARACTER>` text

1. `farmer` | low_hat | mst_farmer_red | adult
```
CHARACTER: middle-aged farmer. HAT: straw hat with a red band and a dented crown, sitting low, covering the top third of the head, wide brim, straw weave lines. TORSO: blue denim overalls with a bib pocket, two yellow buttons, an orange square patch with dashed white stitching on the lower left and a small red patch on the right, blue-and-white vertical striped shirt visible at the shoulders, red bandana with white polka dots knotted at the neck.
```
2. `baker` | low_hat | mst_baker_brown | adult
```
CHARACTER: village baker. HAT: tall puffy white chef's toque with a pleated band, sitting low and snug on the head (covers the top third), the puff leaning slightly to one side, dashed seam line on the band. TORSO: light blue shirt with a rolled collar, long white apron with a front pocket and a few flour smudges, apron strings tied at the waist.
```
3. `banker` | low_hat | mst_banker_grey | stout
```
CHARACTER: rich town banker. HAT: tall black silk top hat with a red band and a subtle highlight stripe, sitting low on the head (covers the top quarter), brim slightly curved. TORSO: black pinstripe three-piece suit with lapels, white shirt collar, red tie, white folded pocket square, a gold pocket-watch chain across a dark waistcoat, slightly round belly.
```
4. `hooded` | n/a (sack) | none | adult (used as a full-head extra over any rig; see A.3 `sack_mask_head`)
```
CHARACTER: mysterious hooded figure at night. HEAD: covered by a brown burlap sack tied at the neck with rope, coarse weave lines, two stitched dark eye holes and a stitched crooked mouth line, the sack top folded and floppy. TORSO: long black hooded cloak falling straight to the bottom of the torso, deep folds drawn with thin lines. (For this asset ignore the blank-white-head rule: the whole head is the sack.)
```
5. `neighbor_redcap` | low_hat | none | adult
```
CHARACTER: young farmhand. HAT: red baseball-style cap with a short brim, sitting low, curly ginger hair sticking out at both sides. TORSO: yellow shirt under blue denim overalls with one white button on each strap and a bib pocket.
```
6. `neighbor_greencap` | low_hat | mst_greencap_brown | adult
```
CHARACTER: neighbour farmer. HAT: dark green flat-brim cap sitting low with a button on top. TORSO: mustard-yellow shirt, dark green overalls with a large square bib pocket outlined with stitching.
```
7. `bowler_man` | low_hat | mst_bowler_red | adult
```
CHARACTER: town handyman. HAT: brown bowler hat with a red band and a small grey feather tucked in the band, sitting low. TORSO: cream shirt, bright green vest with four small buttons and two little pockets.
```
8. `grandma` | hair | none (extra glasses_round) | adult | BG green
```
CHARACTER: feisty grandmother. HAIR: grey hair pulled up into a round bun on top, an orange headband across the hair. TORSO: purple long dress with puffed shoulders, a pearl necklace at the neckline, a pink belt at the waist, darker purple skirt folds.
```
9. `lady_red` | hair | none | adult
```
CHARACTER: elegant town lady. HAIR: dark red hair in a neat bun on top, smooth fringe. TORSO: long red dress with a white trim band at the waist and white cuffs at the shoulders, flared skirt at the bottom of the torso.
```
10. `boater_gent` | low_hat | none | adult
```
CHARACTER: town gentleman. HAT: flat straw boater hat with a blue band, sitting low. TORSO: teal jacket with lapels, white shirt, red tie.
```
11. `redcoat_townsman` | low_hat | none | adult
```
CHARACTER: townsman in a red coat. HAT: red flat cap with a short brim. TORSO: red coat with white trim along the front edge, a row of white buttons, white cuffs.
```
12. `bonnet_woman` | low_hat | none | adult
```
CHARACTER: farm woman. HEADWEAR: teal bonnet framing the head, tied with a ribbon under the chin, sitting low. TORSO: blue long dress with a white apron and a small collar.
```
13. `kid_ginger` | hair | none | kid
```
CHARACTER: small kid (child proportions: torso 0.9 units tall). HAIR: messy curly orange hair. TORSO: red t-shirt with a white star, blue shorts visible at the bottom.
```
14. `oldman_bald` | hair | mst_white_walrus | adult
```
CHARACTER: old farmer. HAIR: bald top with white side tufts at both sides of the circle. TORSO: brown waistcoat over a white shirt with rolled sleeves, a red neckerchief.
```
15. `kerchief_woman` | low_hat | none | adult
```
CHARACTER: market woman. HEADWEAR: yellow headscarf tied at the back with a knot, covering the top third of the head. TORSO: orange dress with a brown laced bodice, a white blouse collar.
```
16. `flatcap_man` | low_hat | mst_black_handlebar | adult
```
CHARACTER: labourer. HAT: grey tweed flat cap, sitting low. TORSO: white shirt with rolled sleeves, brown trousers top visible, dark brown suspenders.
```
17. `blacksmith` | hair | mst_black_handlebar | stout
```
CHARACTER: blacksmith. HAIR: short spiky black hair. TORSO: grey shirt, thick brown leather apron with rivets and a hammer loop.
```
18. `girl_pigtails` | hair | none | kid
```
CHARACTER: small girl (child proportions). HAIR: two brown pigtails with green ribbons. TORSO: green dress with a white collar and three white buttons.
```

### A.3 Extras template: "Same art style as the attached reference. A single isolated element, centred, flat solid magenta #FF00FF background, no shadow, bold black outline, 1024x1024." + body:

| id | body | widthFrac (of head r) |
|---|---|---|
| `mst_farmer_red` | bushy handlebar moustache, dark red with lighter red hair strokes, ends curling up slightly | 1.30 |
| `mst_banker_grey` | huge bushy walrus-handlebar moustache, grey-brown with lighter strokes, wider than tall | 1.50 |
| `mst_baker_brown` | small neat brown moustache, two rounded halves | 0.70 |
| `mst_bowler_red` | thin red chevron moustache | 0.75 |
| `mst_greencap_brown` | small thin brown moustache | 0.60 |
| `mst_white_walrus` | white droopy walrus moustache | 1.10 |
| `mst_black_handlebar` | black handlebar moustache with curled tips | 1.20 |
| `glasses_round` (BG green) | round wire glasses, two black circles with a bridge, lenses left as background colour | 1.15 |
| `beard_white` | white fluffy chin beard shaped to hang below a circle | 1.20 |
| `sack_mask_head` | brown burlap sack shaped to fit over a round head, rope tie at the bottom, stitched eye holes and stitched crooked mouth, floppy top | 2.30 |
| `sack_mask_hand` | the same burlap sack crumpled, held up by its top corner | 1.60 |

---

## Appendix B. Face-feature sheet prompts (shared library, generated once in A1)

Preamble:
```
Same art style as the attached reference image. A sprite sheet of isolated cartoon face features for a plain white round head, drawn in solid black (and white where stated) with the same bold line weight as the reference. Arrange the items in a clean grid of <ROWS> rows and <COLS> columns with LARGE empty space between items (at least half an item size), every item at the same scale as it would appear on the same head, each item a separate shape that does not touch any other. Flat solid magenta #FF00FF background, no text, no labels, no numbers, no shadows, no face circle.
```

B.1 `features_eyes` (4 x 5 = 20; single LEFT eyes; right eyes are mirrored in code): 1 `eye_dot` black vertical oval; 2 `eye_dot_small`; 3 `eye_lidded` straight lid line over a black half-oval; 4 `eye_lidded_angry` lid slanted down toward the nose; 5 `eye_lidded_tired` droopy curved lid over a small half-oval; 6 `eye_half` dot cut by a lid line (blink in-between); 7 `eye_closed_line` short straight line; 8 `eye_happy_arc` upside-down U; 9 `eye_sad_arc` downward U; 10 `eye_squeeze` > chevron; 11 `eye_shock` white circle, black outline, small centred pupil (2x dot height); 12 `eye_shock_small_pupil` same with a tiny pupil; 13 `eye_scared` white circle, small pupil near the top; 14 `eye_side` white eye with the pupil pushed to one side; 15 `eye_spiral`; 16 `eye_star`; 17 `eye_heart`; 18 `eye_x`; 19 `eye_wide_dot` larger round dot; 20 `eye_sly` lid line with the half-oval pushed to one side.

B.2 `features_brows` (3 x 4 = 11 items; leave the last cell empty): 1 `brow_flat`; 2 `brow_raised`; 3 `brow_angry` (slanted down to the inside); 4 `brow_worried` (slanted up to the inside); 5 `brow_high_arc`; 6 `brow_skeptical` (raised hook); 7 `brow_thick_flat`; 8 `brow_thick_angry`; 9 `brow_short`; 10 `brow_wavy`; 11 `brow_droop`. (`brow_none` = 1x1 transparent sprite created in code.)

B.3 `features_mouths` (4 x 6 = 24; outlines black, interior dark red #5c222b, teeth white, tongue pink #e86e78): 1 `mouth_smile`; 2 `mouth_smile_wide`; 3 `mouth_smirk`; 4 `mouth_dash`; 5 `mouth_frown`; 6 `mouth_wavy`; 7 `mouth_o_small`; 8 `mouth_O_big`; 9 `mouth_open_happy` (D shape, white top-teeth band, tongue); 10 `mouth_grin_teeth` (wide rounded rectangle, white teeth grid); 11 `mouth_gritted_small`; 12 `mouth_yell` (big trapezoid, top teeth, tongue); 13 `mouth_yell_small`; 14 `mouth_laugh`; 15 `mouth_sad_open`; 16 `mouth_tongue_out`; 17 `mouth_whistle`; 18 `mouth_closed_smile_wide`; 19 `mouth_talk_a`; 20 `mouth_talk_e`; 21 `mouth_talk_o`; 22 `mouth_chew`; 23 `mouth_gasp`; 24 `mouth_flat_long`.

B.4 `features_emotes` (3 x 4 = 12): 1 `sweat_drop` (light blue, outlined, white highlight); 2 `steam_puff`; 3 `steam_puff_2`; 4 `tear_stream`; 5 `tear_drop`; 6 `sparkle_4pt` (white four-point twinkle); 7 `sparkle_small`; 8 `anger_mark` (red); 9 `question_mark`; 10 `exclaim_mark`; 11 `dust_puff` (beige); 12 `zzz`.

B.5 QA reference (not ingested): 18 plain white heads in a 3 x 6 grid, each showing one expression from section 2.6 plus "dizzy with spiral eyes"; magenta background; no text. Save `assets_src/v3/lib/raw/ref_expressions.png`.

---

## Appendix C. Props, textures and environment sheets

C.1 Prop template: "Same art style as the reference (2D flat vector, bold black outline, flat colours, one soft shade). One isolated object drawn DIAGONALLY with its grip end at the bottom-left and the working end at the top-right, centred, flat solid magenta #FF00FF background, no shadow, no text, 1024x1024." + description.
Library props: `prop_shovel` (wooden handle, grey blade, D-grip), `prop_pickaxe`, `prop_spoon` (large silver soup spoon), `prop_hammer`, `prop_lantern` (old orange oil lantern, upright, grip = wire handle on top), `prop_lantern_glow` (soft warm round halo), `prop_megaphone` (brass cone), `prop_paintbrush_yellow` (yellow paint, drip), `prop_cane`, `prop_coin` (front), `prop_coin_side`, `prop_cashbox` (small green open cash box with coins), `prop_moneybag` (burlap with $), `prop_nail`, `prop_woodchip`, `prop_rake`, `prop_bucket`.

C.2 3D VFX are code (clods, rock chunks, coins as cylinders with gold MeshStandardMaterial metalness 0.6 roughness 0.35); sprite VFX come from B.4.

C.3 Textures: "Seamless tileable texture, top-down orthographic, evenly lit, no object shadows, no perspective, stylised hand-painted look for a bright cartoon 3D animation, saturated but natural colours, crisp, 2048x2048." + body.
Library: `tex_cracked_earth` (sun-baked tan-ochre clay plates 10-30 cm with dark brown polygonal cracks, few pebbles), `tex_tilled_soil` (crumbly brown soil, darker moist patches, small stones), `tex_grass`, `tex_roof_tiles_grey`, `tex_plaster_white`, `tex_wood_planks` (honey-brown floor planks), `tex_red_brick`, `tex_barn_boards_red` (vertical red boards, white-washed wear), `tex_cobblestone`, `tex_dirt_path`; non-tiling: `tex_sign_wood_blank` (2048x1280, dark weathered 3-plank board with frame and 4 nail heads, no text), `tex_sunflower_head` (1024, magenta bg), `tex_leaf` (magenta bg), `tex_grass_tuft` (sprite, magenta bg), `tex_dead_grass_tuft` (white-ish dry grass sprite, magenta bg).

C.4 Environment sheets (per new location, requested in Phase 3):
- Concept sheet (reference only, not rendered): "Bright stylised 3D cartoon environment concept art for a vertical short, soft-shaded like a modern animated film with clean simple textures and NO black outlines on the environment, saturated colours, soft shadows, a wide establishing view of <LOCATION DESCRIPTION>, eye level 1.5 m, plus three small inset views: a close detail, a top-down layout sketch with labelled zones (no other text), and the same place at <SECOND TIME OF DAY>. 16:9, 2048x1152." Save `<location>_concept.png`.
- Backdrop panorama (optional, rendered on a far cylinder): "Seamless horizontal panorama strip of distant <HILLS/FOREST/CITY SKYLINE> as seen from 200-500 m away, soft painterly stylised 3D look, the sky area above the horizon completely flat magenta #FF00FF (it will be removed), the bottom edge fading into flat grass colour, 4096x1024, left and right edges must tile." Save `<location>_backdrop.png`.
- Location textures: the concept sheet's surfaces, using the C.3 template.

---

## Appendix D. Pilot shot list (word-anchored; durations estimated at 3.3 words/s)

Narration and word indices are the current `SCRIPT.md` text (172 words, w0-w171; index list in Appendix F). Each shot starts 2 frames before its first word (S01 at frame 0). Estimated total ~53 s (~1590 frames); exact frames come from `build_timeline.py`. "Ref" = reference timecode for side-by-side QA. Every exterior shot runs the background motion of A6.8.

Hole anchors (frames resolved from words): H1 baker: digStart w23-2, digEnd w23+100 f; H2-H4 neighbours: start w32-2, end +150 f, staggered 0/8/16 f; H5 banker scratch hole (r 0.3): start w59, end +60 f; H6 banker's stuck hole: complete by S21; M1-M60: start between w74 and w80, end start + 144 f; M61-M160: start between w86 and w98, end start + 144 f; all holes hidden from S31 (harvest). S27-S28 (flashback) hide all holes.

| Shot | Words (est. s) | Location / light | Ref | Camera | Cast and action (expr@anchor) | World / VFX / SFX / callout |
|---|---|---|---|---|---|---|
| S01 | w0-w8 "One farmer posted a sign: 'No treasure buried here.'" (~2.9) | farm / day | R1, R1b | base MS (2.4 m, h 1.35, fov 34) on farmer + sign; REVEAL_OUT at w5-6 dur 40 to WS (11 m back, h 3.2, pan right to cottage + windmill); HOLD_PUSH 0.0015 | farmer `hammer` from +0 (impacts at +10, +24, +38... until w5-6), then `point` at the sign; determined@+0, smug@w4 | sign shakes 1.5 degrees for 6 f per impact, nails/chips sprites; SFX hammer per impact |
| S02 | w9-w15 "It made him the richest man around." (~2.1) | farm / day | R2 | MS (2.2 m, h 1.3, fov 32); SNAP_IN dur 6 ending at w13-2 to MCU (fov 22); HOLD_PUSH 0.002 | farmer idle, proud lean back 3 degrees from w13; smug@w9, grin_teeth@w13, happy_closed@w14, wink@w14+6, smug@w15 | pop SFX on snap |
| S03 | w16-w19 "At first, nobody cared." (~1.3) | farm fence / day | R3 | 6 m, h 1.4, fov 38; linear drift right 0.3 m; HOLD_PUSH 0.0015 | redcoat_townsman walks L→R in the back; lady_red + boater_gent walk in, glance at the sign (look +1) at w17; skeptical / small_surprise@w18; both `shrug`@w19 | |
| S04 | w20-w25 "Then a baker dug one small" (~1.8) | farm / day | R4 | 3.5 m, h 1.3, fov 34; HOLD_PUSH 0.003 | baker idle, look -1@w20, +1@w21, 0@w22; `dig` on H1 from w23-2; neutral@w20, determined@w23-2 | dig SFX on cycle impacts |
| S05 | w26-w29 "hole, just to check." (~1.2) | farm / day | R5 | CU low (1.2 m from H1, h 0.45, fov 30); static + HOLD_PUSH 0.002 | baker digging; `peek` into H1 at w29-2; small_surprise@w29, smug@w29+12 | clods thrown at the lens each cycle |
| S06 | w30-w31 "Next day," (~0.6) | farm / golden | R6 | WS (9 m, h 2.2, fov 42); linear drift right 0.5 m | neighbor_redcap walks R→L with shovel on shoulder in front of the sign | |
| S07 | w32-w38 "three neighbors dug too, just to check." (~2.1) | farm / golden | R7 | MS (4 m, h 1.4, fov 34); HOLD_PUSH 0.0025; PUNCH_IN_SMALL 1.12 ending at w38-2 | neighbor_redcap (H2 dig), neighbor_greencap (H3 dig), bowler_man (H4 swing_pick); determined@w32; all `peek` + small_surprise@w38-2 | |
| S08 | w39-w41 "The town banker" (~0.9) | town_square / golden | R8 | WS (8 m, h 1.6, fov 40); HOLD_PUSH 0.002 | banker on the gazebo, megaphone low, smug; bonnet_woman, flatcap_man, kerchief_woman, kid_ginger idle at the lawn edges | bunting sway |
| S09 | w42-w48 "scoffed: 'Only a fool trusts a sign.'" (~2.1) | town_square / golden | R9 | MS (4.5 m, h 1.7, fov 32); SNAP_IN 6 ending at w43-2 to MCU (fov 22); HOLD_PUSH 0.002 | banker: calm_closed + head tilt back@w42 ("hmph"); `megaphone_yell` + angry_yell@w43, arm pumps@w45 and w48; Speaks: banker w43-w48 (mouth flap) | steam puffs w44-w48; "hmph" SFX@w42 |
| S10 | w49-w55 "That night, he crept back with a" (~2.1) | farm / night | R10 | WS (6 m, h 1.5, fov 38); FOLLOW banker lag 0.7; HOLD_PUSH 0.0015 | banker `sneak` L→R with lit lantern (point light follows); scared | moon, stars, lit barn windows; owl SFX@w49 |
| S11 | w56-w59 "lantern, just to check." (~1.2) | farm / night | R11 | MCU (2 m, h 1.5, fov 26); HANDHELD_SWAY | banker `sneak` in place + `tremble`, lantern swinging; scared (sweat drop); `crouch` + look +1@w59, scratches H5 | warm lantern light on the face |
| S12 | w60-w65 "Then someone yelled in the dark:" (~1.8) | farm / night | R12 | WS on banker + sign (6 m, h 1.4, fov 36); QUICK_PAN dur 5 starting w62-5 to the hooded figure | hooded figure (standard rig with the `hooded` bust card) 3 m left of the sign; arms up (`cheer` pose held)@w62; banker look -1 + shock@w62+2 | |
| S13 | w66 "Gold!" (~0.5) | farm / night | R12 end | MCU banker (fov 24); HOLD_PUSH 0.003 | banker shock; hat jumps +0.08 HD for 4 f; lantern jolts | callout "GOLD!"@w66; sting SFX |
| S14 | w67-w73 "One gleaming stone sat beneath the sign." (~2.1) | macro_ground (at the sign) / night, lantern-lit | R13 | 0.9 m from the sign base, h 0.35, sign lettering soft in the foreground (dof on); TRACK_SLIDE dur 25 from +0 (1.2 m right/down past the post); HOLD_PUSH 0.003 | none | gold rock (`PropInsertRock` gleam); sparkles from w68 every 24 f; shimmer SFX@w68 |
| S15 | w74-w80 "By sunrise, the whole town was digging." (~2.1) | farm / sunrise | R14 | aerial 22 m, looking down 60 degrees; CRANE_DOWN dur 45 from +0 to h 7 m, 14 m back, 25 degrees down; HOLD_PUSH 0.0015 | far crowd 60 (M1-M60) + near: grandma, kid_ginger, flatcap_man, kerchief_woman, oldman_bald, girl_pigtails digging | walla swell@w80 |
| S16 | w81 "Shovels," (~0.6) | farm / day | R15 | MCU (2 m, h 1.2, fov 26); HOLD_PUSH 0.003 | neighbor_redcap `dig`, grin_teeth, throw toward the lens at +6 | |
| S17 | w82 "pickaxes," (~0.6) | farm / day | R16 | MCU; HOLD_PUSH 0.003 | bowler_man `swing_pick`, impact at +8, effort + steam puffs | rock chunk flies at the lens; clink SFX |
| S18 | w83-w85 "even soup spoons." (~0.9) | farm / day | R17 | MCU; HOLD_PUSH 0.003 | grandma `spoon_dig`, grin_teeth (glasses); lifts the spoon with a pebble and looks at the camera, smug@w85 | spoon tink |
| S19 | w86-w97 "The farmer sat on his porch, renting shovels for two dollars each." (~3.6, one continuous shot) | farm → porch / day | R18, R19 | WS from the field toward the cottage; FLY_THROUGH dur 38 from +2 (8 m out h 2.2 → over the fence top 0.8 m from posts → through the sunflower row h 1.4 → porch view 3.2 m, h 1.3, fov 34); HOLD_PUSH 0.002 | farmer `sit_rock` in the rocking chair, smug; flatcap_man walks in@w92, hands a coin, takes a shovel from the rack, leaves@w97; farmer `count_coins`, happy_closed@w95-2 | callout "$2"@w95; coin clinks; chair creak |
| S20 | w98-w106 "For five days, they turned every inch of dirt." (~2.7) | farm / overcast_bright | R20 | high aerial 25 m, 18 m back, 50 degrees down, fov 50; HOLD_PUSH 0.0012 | far crowd 120 + holes M1-M160 | callout "5 DAYS"@w99; walla |
| S21 | w107-w110 "Nobody found another stone." (~1.2) | farm / overcast_bright | R21 | ground level h 0.8, fov 34; QUICK_TILT dur 5 starting w109-4 down to H6 | tired diggers mid-ground (idle, tired, sweat); banker's top hat at H6, head rises 0.2 HD over 6 f after the tilt; tired → sad_cry@w110 | |
| S22 | w111-w116 "Because that stone was not gold." (~1.8) | macro_ground / day | R22 | CU rock, sign blurred behind; HOLD_PUSH 0.003; SNAP_IN 6 ending at w116-2 to extreme CU | none | `PropInsertRock` gleam; sparkles |
| S23 | w117-w120 "It was painted yellow." (~1.2) | macro_ground / day | R22 | extreme CU; HOLD_PUSH 0.002 | none | paint flakes peel from w119 over 24 f revealing grey stone with brush streaks; crackle SFX |
| S24 | w121-w126 "And the voice that yelled 'Gold!'?" (~1.8) | farm / night | R23 | WS (5 m, h 1.4, fov 34) on the hooded figure by the sign, lantern on the ground; QUICK_PAN left dur 5 at w123, QUICK_PAN back dur 6 at w125-5 | hooded figure (`hooded` bust card), reaches to the sack top at w126 | |
| S25 | w127-w130 "That was the farmer." (~1.2) | farm / night | R23 end | MS; PUNCH_IN_SMALL 1.12 ending at w130-2 | farmer rig with `sack_mask_head` extra; `unmask` from +0 (sack follows the hand up and off; face from +10), other hand holds `prop_paintbrush_yellow`; scheming@+10, wink@w130 | cloth whoosh@+0 |
| S26 | w131-w137 "His earth was baked hard as stone." (~2.1) | farm / golden (flashback: field cracked, no holes) | R24 | MS 3/4 (4 m, h 1.3, fov 34); FOLLOW farmer; HOLD_PUSH 0.0015 | farmer `plow_push` with `Plow`; tip skids/bounces; effort + sweat | dust puffs every 30 f |
| S27 | w138-w142 "No plow could break it." (~1.5) | farm / golden | R24 | closer MS (fov 28); PUNCH_IN_SMALL 1.15 ending at w141-2 | farmer pushes; plow handle snaps@w141 (two pieces fly); shock@w141-2, determined@w142 | wood snap SFX |
| S28 | w143-w148 "So he made the town plow" (~1.8) | farm / day | R25 | WS low over the field; FLY_THROUGH (3 points) dur 36 from +4: rise 2 → 5 m and pan right 25 degrees | far crowd 80 + 6 near diggers; field tilled | walla |
| S29 | w149-w151 "it, and they" (~0.9) | farm / day | R25 end | CU (fov 26) static | banker stuck in H6 crying (sad_cry, tear streams), dirt on the hat | |
| S30 | w152-w153 "paid him." (~0.6) | macro_tabletop / day | R26 | CU table top; HOLD_PUSH 0.003 | none | coins pour in from the top and pile (40 coins, 1 per frame, one bounce); callout "$$$"@w152; coin cascade SFX |
| S31 | w154-w158 "That autumn, he grew the" (~1.5) | farm harvest / golden (cropHeight 1, holes hidden) | R27 | low (h 1.0) in a corn row toward the cottage; FLY_THROUGH dur 40 from +0: forward 5 m, up to 2.5 m (corn tops pass under the lens) | none | corn and sunflower sway |
| S32 | w159-w163 "biggest harvest in the valley." (~1.5) | farm harvest / golden | R27 | WS: pumpkins foreground, cottage + windmill + barn, the sign small mid-ground; HOLD_PUSH 0.0015 | farmer tiny by the sign | harvest swell |
| S33 | w164-w167 "And the best part?" (~1.2) | farm harvest / golden | R28 | MS (3 m, h 1.35, fov 34); HOLD_PUSH 0.0015 | farmer by the sign, hands behind the back; smug; skeptical@w166 for 8 f | |
| S34 | w168-w171 "The sign never lied." (~1.2 + 0.6 tail) | farm harvest / golden | R28 end | MCU (fov 24); PUNCH_IN_SMALL 1.12 ending at w170-2; HOLD_PUSH 0.002 | farmer smug; wink@w171-2 | ding SFX@w171; sign creak in the tail |

Totals: 34 shots, 33 cuts, mean shot ~1.55 s (reference 1.75 s). If the voice runs slower than 3.3 words/s, merge S16-S18 into one shot with two internal SNAP_INs before merging anything else.

---

## Appendix E. Expression → feature table (`src/engine/v3/cutout/face.ts`)

| expr | eyeL | eyeR | browL | browR | mouth | emote |
|---|---|---|---|---|---|---|
| neutral | eye_dot | mirror | brow_short | mirror | mouth_smile | |
| smug | eye_lidded | mirror | brow_flat | mirror | mouth_smirk | |
| determined | eye_lidded_angry | mirror | brow_angry | mirror | mouth_dash | |
| grin_teeth | eye_lidded | mirror | brow_raised | mirror | mouth_grin_teeth | |
| happy_closed | eye_happy_arc | mirror | brow_raised | mirror | mouth_open_happy | |
| wink | eye_happy_arc | eye_dot | brow_flat | brow_raised | mouth_smile_wide | |
| calm_closed | eye_closed_line | mirror | brow_flat | mirror | mouth_smile | |
| skeptical | eye_side | mirror | brow_flat | brow_skeptical | mouth_dash | |
| small_surprise | eye_dot | mirror | brow_raised | mirror | mouth_o_small | |
| shock | eye_shock | mirror | brow_high_arc | mirror | mouth_O_big | |
| scared | eye_shock_small_pupil | mirror | brow_worried | mirror | mouth_grin_teeth | sweat_drop |
| angry_yell | eye_lidded_angry | mirror | brow_thick_angry | mirror | mouth_yell | steam_puff |
| sad_cry | eye_sad_arc | mirror | brow_worried | mirror | mouth_sad_open | tear_stream |
| tired | eye_lidded_tired | mirror | brow_droop | mirror | mouth_wavy | sweat_drop |
| effort | eye_squeeze | mirror | brow_angry | mirror | mouth_gritted_small | steam_puff |
| yell_happy | eye_wide_dot | mirror | brow_high_arc | mirror | mouth_laugh | |
| scheming | eye_sly | mirror | brow_flat | brow_skeptical | mouth_closed_smile_wide | |
| dizzy | eye_spiral | mirror | brow_worried | mirror | mouth_wavy | |

Blink: eye_half / eye_closed_line. Mouth-flap pair for angry_yell: mouth_yell (open) / mouth_gritted_small (closed); for other speakers: mouth_talk_a / mouth_dash.

---

## Appendix F. Pilot word indices (current text; frames are re-measured by `align_words.py`)

0 One, 1 farmer, 2 posted, 3 a, 4 sign, 5 No, 6 treasure, 7 buried, 8 here, 9 It, 10 made, 11 him, 12 the, 13 richest, 14 man, 15 around, 16 At, 17 first, 18 nobody, 19 cared, 20 Then, 21 a, 22 baker, 23 dug, 24 one, 25 small, 26 hole, 27 just, 28 to, 29 check, 30 Next, 31 day, 32 three, 33 neighbors, 34 dug, 35 too, 36 just, 37 to, 38 check, 39 The, 40 town, 41 banker, 42 scoffed, 43 Only, 44 a, 45 fool, 46 trusts, 47 a, 48 sign, 49 That, 50 night, 51 he, 52 crept, 53 back, 54 with, 55 a, 56 lantern, 57 just, 58 to, 59 check, 60 Then, 61 someone, 62 yelled, 63 in, 64 the, 65 dark, 66 Gold, 67 One, 68 gleaming, 69 stone, 70 sat, 71 beneath, 72 the, 73 sign, 74 By, 75 sunrise, 76 the, 77 whole, 78 town, 79 was, 80 digging, 81 Shovels, 82 pickaxes, 83 even, 84 soup, 85 spoons, 86 The, 87 farmer, 88 sat, 89 on, 90 his, 91 porch, 92 renting, 93 shovels, 94 for, 95 two, 96 dollars, 97 each, 98 For, 99 five, 100 days, 101 they, 102 turned, 103 every, 104 inch, 105 of, 106 dirt, 107 Nobody, 108 found, 109 another, 110 stone, 111 Because, 112 that, 113 stone, 114 was, 115 not, 116 gold, 117 It, 118 was, 119 painted, 120 yellow, 121 And, 122 the, 123 voice, 124 that, 125 yelled, 126 Gold, 127 That, 128 was, 129 the, 130 farmer, 131 His, 132 earth, 133 was, 134 baked, 135 hard, 136 as, 137 stone, 138 No, 139 plow, 140 could, 141 break, 142 it, 143 So, 144 he, 145 made, 146 the, 147 town, 148 plow, 149 it, 150 and, 151 they, 152 paid, 153 him, 154 That, 155 autumn, 156 he, 157 grew, 158 the, 159 biggest, 160 harvest, 161 in, 162 the, 163 valley, 164 And, 165 the, 166 best, 167 part, 168 The, 169 sign, 170 never, 171 lied

---

## Appendix G. Risks

| Risk | Handling |
|---|---|
| Generator draws arms/legs or a face on bust cards | Put the NO list first in the prompt and regenerate; thin stray limbs can be erased in an editor before ingest. |
| Line weight differs between cards | `prepare_cutouts.py` measures the head ring and rescales; regenerate outliers beyond ±15 %. |
| Feature sheet count mismatch | `slice_features.py` fails with a numbered debug image; regenerate or erase stray marks. |
| CPU render time | Draft: AO half-res, 1024 shadows, far crowd ≤ 80; final: AO full, 2048 shadows; `render_segments.ps1` for long renders. |
| Voice pace off target | Engine speed parameter first, then `atempo` ≤ 1.12; long pauses trimmed to 0.20 s. |
| Card shadows thin with a side-on sun | Contact blob always on; for character shots keep the sun azimuth within ±35 degrees of the camera direction. |
| Engine fix made on a video branch | Commit as `v3-engine: ...` and cherry-pick to `BASE_BRANCH`; the skill lists these SHAs at handoff. |
| User asks for ink on the world later | `PostChain` `toggles.ink` can be turned on per episode; the reference has none. |
