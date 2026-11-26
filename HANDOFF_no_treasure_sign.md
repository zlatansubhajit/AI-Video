# Handoff — `no_treasure_sign` (vertical short)

Repo: `C:\Users\subha\source\repos\AI Video` · Branch `u/subhajit/faceless-v2` · working tree has uncommitted changes.
Skill: `faceless-video-v2` (Three.js + Remotion, deterministic, Docker).
Host has **no Node/Python on PATH** — run everything through Docker.

---

## 1. Current status

- **A 540×960 draft exists and was reviewed by the user. It is NOT acceptable.**
- Everything is wired end-to-end: script → voice → alignment → timeline → 17-shot composition → audio mix → bundle → draft render.
- Framing pass is done (no cropped heads in shots 3/13/14/17).
- Remaining work is **art direction + animation smoothness + audio cleanup**, not pipeline plumbing.

---

## 2. What was built

### Story / timing
- 17 beats, exact user narration (not shortened).
- Voice: `en-US-ChristopherNeural`, rate `+10%`, 70.224 s, 24 kHz mono MP3.
- Measured alignment: **172 words, 2107 frames, 70.233 s @ 30 fps**.
- Shot ranges: `[0,180] [180,252] [252,361] [361,475] [475,591] [591,707] [707,795] [795,887] [887,1090] [1090,1220] [1220,1389] [1389,1524] [1524,1649] [1649,1787] [1787,1881] [1881,1985] [1985,2107]`.
- Kick frames (2 frames before punch words): `133 540 767 814 1176 1485 1620 1759 1851 2067` + `334 447 680 955 1245 1941`.
- Callouts: `GOLD!` @767, `$2` @1176, `5 DAYS` @1236, `$$$` @1851.

### Scenes
- Stage 1 `FarmValleyStage`: real `.glb` farm set + procedural porch/fence + world-state mutations
  (`holesCount` 0→1→5→6→42→48→60→0, `cropHeight`, `timeOfDay`, `lanternOn`, `soilCrackIntensity`, sign texture `"NO TREASURE\nBURIED HERE"`).
- Stage 2 `PropInsertRock`: deterministic macro stage for shots 8 (golden glint) and 12 (yellow paint peeling to grey stone + `PaintFlakes`).
- Cast: farmer / baker / banker (+ `villager_a`/`b`), crowds 20–38 instanced diggers in shots 9/10/11/15.
- VFX: `DirtBurst`, `CoinStack`, `PaintFlakes`, `SmokePoof`; captions `WordCaptions` + `ComicCallouts`.
- Cameras: `snap_zoom`, `whip_pan`, `crane_reveal`, `push`, `truck`, `creep`, plus a per-shot `dolly` multiplier (characters are ~1.9 units tall; authored cameras were too close).

### Assets
Copied from `C:\Users\subha\source\repos\Temp\assets` into `public/assets/models/farm/`:
`farmhouse.glb` ← Silo House, `barn.glb` ← Barn, `windmill.glb` ← Tower Windmill, `silo.glb`, `fence.glb`, `tree_stylized.glb` ← city/Tree, `chicken_coop.glb` ← ChickenCoop.

### Audio
`scripts/build_no_treasure_sign_audio.py` synthesizes scene-scoped SFX + comedic acoustic/bass score, ducks music under voice, masters the mix.
Output `public/audio/no_treasure_sign_mix.mp3` (2,825,324 B, 48 kHz): **−14.99 LUFS / −3.00 dBTP**.
Composition uses this as its single `<Audio>` source.

### Build / render
- Docker image rebuilt (`faceless-video-v2:latest`) — it was missing `@react-three/drei`.
- Bundle output: `./build/site` (Remotion cannot `rmdir` the `./build` bind mount).
- Composition IDs **must be hyphenated**: `no-treasure-sign` (1080×1920), `no-treasure-signDraft` (540×960). Folder slug stays `no_treasure_sign`.
- Determinism verified: zero `Math.random`, zero `useFrame` delta timers in the episode/stage/rock.

---

## 3. Commands

Bundle (after any source change):
```powershell
docker compose run --rm remotion npx remotion bundle src/index.ts --out-dir ./build/site
```

Draft (540×960):
```powershell
docker compose run --rm remotion npx remotion render ./build/site no-treasure-signDraft out/no_treasure_sign_draft.mp4 --gl=angle-egl --browser-executable=/usr/bin/chromium --concurrency=1
```

Final (1080×1920, crf 16):
```powershell
docker compose run --rm remotion npx remotion render ./build/site no-treasure-sign out/no_treasure_sign_final.mp4 --codec h264 --crf 16 --gl=angle-egl --browser-executable=/usr/bin/chromium --concurrency=1
```

Backends: on the plain `remotion` service `--gl=angle-egl` runs on Mesa llvmpipe (multi-threaded CPU, ~3-4x faster than `--gl=swangle`/SwiftShader). The `remotion-gpu` service reaches the GTX 1650 through WSL2's D3D12 path (Mesa reports `D3D12 (NVIDIA GeForce GTX 1650)`, chrome://gpu says hardware accelerated), BUT Chromium's GPU process segfaults (exit_code=139) as soon as a WebGL context is created, for every composition (tested no-treasure-signDraft and DancingBridgeFastDraft, 2026-11-26). Not usable yet. Keep one `--gl` per video.

Fallback if Docker dies mid-render (host RAM is tight): segmented muted render + concat + audio mux.
```powershell
powershell -NoProfile -ExecutionPolicy Bypass -File scripts/render_segments.ps1 -Composition no-treasure-signDraft -OutFile out/no_treasure_sign_draft.mp4 -TotalFrames 2107 -SegmentSize 250 -Codec h264 -Crf 18
```
(`scripts/render_segments.ps1` retries segments, relaunches Docker Desktop, resumes from `out/seg/<composition>/`.)

Verify:
```powershell
docker compose run --rm remotion ffprobe -v error -select_streams v:0 -count_frames -show_entries stream=codec_name,width,height,r_frame_rate,nb_read_frames,duration -of default=noprint_wrappers=1 out/no_treasure_sign_draft.mp4
docker compose run --rm remotion ffprobe -v error -select_streams a:0 -show_entries stream=codec_name,sample_rate,channels,duration -of default=noprint_wrappers=1 out/no_treasure_sign_draft.mp4
```

Expected: h264, 540×960 (draft) / 1080×1920 (final), `30/1`, `2107` frames, ≈70.233 s, aac 48 kHz stereo.

---

## 4. User feedback on the draft (treat as requirements)

> “The draft looks bad. The style is nowhere close to the reference video. The models look different enough. But lack details. They need clear 2D outlines — same for the environment. The lighting is off. There is a background noise the entire video. The dialogue pacing is good. The animations are choppy. It needs to be super smooth.”

Prioritized:

1. **Art style must match the reference video** (obtain the reference file/path from the user; do a side-by-side frame comparison first).
2. **Clear 2D ink outlines on characters AND environment.**
3. **More detail on models** (line art, folds, seams, props, faces).
4. **Fix lighting** (currently reads flat/off; stylized toon lighting, rim light, softer shadows).
5. **Remove the constant background hiss/noise** across the whole video.
6. **Make animation super smooth** (current motion is choppy).
7. Keep dialogue pacing as-is — it is approved.

---

## 5. Likely causes / where to look

### Outlines too weak
- `src/engine/cast3d/Character3D.tsx` — `OutlineHull` uses inverted-hull scale `1.055`/`1.06`; `INK_COLOR` hull is a single `meshBasicMaterial` (`BackSide`).
- `src/engine/toon/applyToonPipeline.ts` — `createOutlineMesh` default `thickness 1.035`; env calls pass `0.024–0.032` (i.e. ~1.024–1.032 hull).
- Fix: raise hull scale to ~1.08–1.12 (or implement screen-space/constant-pixel outline), unify ink color, and make sure every env mesh (buildings, fence, crops, windmill) gets a hull. Distant trees/hills are currently intentionally un-outlined — that reads as “no outlines”.

### Models lack detail
- Faces/outfits are Canvas2D textures (`createFaceTexture`, `createOutfitTexture`, 512²). Add comic line work: brow/cheek lines, fabric folds, plaid/denim seams, buttons, hat weave, prop detailing.
- Environment `.glb` materials keep their original photo-ish maps in `convertMaterialToToon` — posterize/quantize textures or replace with flat palette + painted AO so they read as 2D, not realistic 3D.

### Lighting off
- `src/engine/stages/FarmValleyStage.tsx` `LIGHT_PRESETS`: directional 1.55–1.65 + hemi 0.65–0.85, PCF shadows. Night preset is very dark; golden preset is orange-dominant.
- Fix: 2–3 band toon ramp, lower key intensity, add cool rim/fill, gradient sky already exists (`SkyDome`), soften/limit shadow darkness, avoid crushing blacks at night.

### Background noise
- `scripts/build_no_treasure_sign_audio.py` line ~390: **“Wind bed across the whole piece”** — this is the constant hiss. `crowd_bed()` also adds broadband noise at several cues.
- Fix: remove or heavily low-pass/band-limit + gate the wind bed; replace with sparse, scene-scoped beds; re-master to −15 LUFS / ≤−1.2 dBTP.

### Choppy animation
- Character motion is continuous (`t = frame / fps`, sin-based poses) so the root cause is elsewhere:
  - `src/engine/cast3d/InstancedCrowd.tsx` — instanced matrices updated in `useLayoutEffect`; verify it updates every frame and doesn’t quantize.
  - `src/engine/vfx/DeterministicVFX.tsx` — `Math.floor` used for stagger delays; check for stepped easing.
  - `src/engine/camera/fastCamera.ts` — `easeOutBack` snap/kick can read as a jolt; soften kick amplitude/duration.
  - Shadow map resolution / update cadence, and 30 fps without motion blur.
- Fix: audit per-frame updates, add sub-frame easing, soften snap/kick curves, consider a light motion-blur pass; keep 30 fps and 2107 frames (do not change duration).

---

## 6. Constraints to preserve

- Exact 17-beat narration, no rewrites/shortening.
- 30 fps, 2107 frames, 70.233 s, 1080×1920 final / 540×960 draft.
- Deterministic only: seeded PRNG, no `Math.random`, no wall-clock/`useFrame` delta.
- Composition IDs hyphenated (`no-treasure-sign`, `no-treasure-signDraft`).
- Bundle to `./build/site`; pass `--browser-executable=/usr/bin/chromium` and `--gl=angle-egl` on the plain `remotion` service (llvmpipe CPU); `--gl=swangle` is the slow fallback.
- Docker Desktop on this host crashes under memory pressure (16 GB host, WSL capped 6 GB, ~2.7 GB free) — close apps and use `scripts/render_segments.ps1` for long renders.

---

## 7. Suggested next steps

1. Get the reference video from the user and extract 6–8 comparison frames.
2. Build a single “style test” still (one character + one env prop) and iterate outlines/lighting/textures until it matches before re-rendering the episode.
3. Apply the style system globally (`Character3D`, `InstancedCrowd`, `applyToonPipeline`, `FarmValleyStage`).
4. Rebuild the audio mix without the wind bed; re-measure LUFS/TP.
5. Smooth animation audit (crowd, VFX, camera kicks).
6. Re-bundle → QA stills at the 17 shot midpoints → draft → final.
