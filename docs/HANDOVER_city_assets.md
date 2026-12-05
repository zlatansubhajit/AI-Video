# Handover: city assets and keeping 3D models out of git

Date: 2026-12-05. Branch: `u/subhajit/faceless-v4`. **Nothing is committed.** The working tree holds two sessions of
work: the Ricks upgrade (see `docs/HANDOVER_ricks_upgrade.md`, which has its own "Phase 3 steps 2-6" section) and
the items below. Read that file first for commands (Docker, `scratch/tools/ed.cjs` for CRLF-safe edits, render
checks with `scripts/v3/qa_stills.mjs V3WorldTest ...`).

## Update 2026-12-05 (second session): requests 1 and 2 done

- **Inventory** of `../Temp/assets/models` (65 MB): `city/` 57 GLBs (cars, police car, bus, SUV, motorcycle, 6
  buildings, traffic light, stop sign, hydrant, cone, dumpster, billboard, ATM, bus stop, manhole, 3 "Animated
  Woman" + Man + Adventurer figures); `office/` 123 GLBs (desks, monitors, CCTV, water cooler, vending machine,
  whiteboard...; includes `MS Gundam RX-78-2 with weapons.glb` = someone else's IP, never use); `house-interior/`
  82; `farm/` 10; `nature/` = Kenney Nature Kit 2.1 (CC0, 329 models in GLTF/FBX/OBJ/DAE/STL, we use
  `Models/GLTF format`). All but nature are Poly Pizza single downloads with **no licence file** (Poly Pizza mixes
  CC0 and CC-BY): catalogued as `unverified`. All usable formats (GLB). Not covered: skyscrapers (only 6 low
  buildings), casino anything, roads (only `Road Bits`), sirens/light bars.
- **Models out of git**: `public/assets/v3/lib/models/` is git-ignored; the lib manifest is the catalog (each model
  entry has `src`, relative to the library); `docker-compose.yml` mounts `${MODEL_LIB:-../Temp/assets/models}` at
  `/modellib:ro`; `scripts/v4/models.mjs add|sync|check` (runs in the remotion container) replaces `prep_kit.sh`
  (deleted). Instructions: `faceless-video-v4/references/MODELS.md` (pointers in SKILL.md and WORLD.md).
  `loadModels` now warns and skips a missing file.
- Catalogued: `kaykit_medieval` (107, KayKit pack copied into the library as `kaykit_medieval/`, src backfilled),
  `polypizza_city` (57), `kenney_nature` (329). Not catalogued yet: office, house-interior, farm.
- Built and checked: city sync (57 GLBs, 12 MB, about 2 s each), idempotent re-sync, `check`, tsc. Police car is
  already in metres (1.8 x 1.2 x 3.7 m); other Poly Pizza models unmeasured.
- Full sync: 436 built, 0 failed (served: kaykit 5.9 MB, nature 3.0 MB, city 12 MB). Village frame (V3WorldTest 5)
  rendered from the rebuilt GLBs: `out/look/models_check/f00005.png`, models load and shade, QA pass.

## What the user asked last (done, see above)

1. **Inventory `C:\Users\subha\source\repos\Temp\assets\models`**, the user's own 3D model library, and report how
   much of it is usable for the coming city episodes. The first `du`/`find` on it was stopped by the user before
   any output; nothing is known about its contents yet. Report per kit or folder: format (only `.gltf`/`.glb` go
   through our pipeline; FBX/OBJ would need a converter), licence file if present, model count, and which city needs
   it covers.
2. **Do not put model files in the repo.** The user says adding many assets makes git too big. Wanted instead: a
   tracked file with **relative file paths** of each model inside the user's asset library, plus **instructions
   for placing the assets**, so a checkout can rebuild what the engine serves.

## Coming episodes (user, 2026-12-05)

Modern city: tall skyscrapers, casinos, cars, police. The medieval village set is **paused** (do not continue it
unless asked). Memory note: `city-episodes-kits`.

## Current state of the 3D model pipeline (uncommitted)

- `src/engine/v3/world/models.ts`: `loadModels(set, ids)` loads manifest entries of kind `"model"` with
  `GLTFLoader`, converts every material to matte `MeshStandardMaterial` (Stage then applies `twoTone`), `put(parent,
  models, id, x, z, rotDeg, scale, y)` places a clone (missing model = empty group), `SET_MODELS[set]` lists the ids a
  set needs. **`loadModels` throws if a file 404s** (whole render cancels): make it skip a missing file with a
  warning once model files are no longer in the repo.
- `useAssets.ts` loads models alongside textures (`V3Assets.models`); `createMaterials(set, bank, models)` exposes
  `mats.models`; `Stage.episodeTextures` adds `SET_MODELS[setOf(location)]`; `AssetRec.kind` has `"model"`.
- `scripts/v4/prep_kit.sh <kit> <folder> [licence]`: runs `npx @gltf-transform/cli@4 optimize` in the remotion
  container (weld, dedup, textures max 1024 px, no Draco/meshopt) per `.glb`/`.gltf` in one folder, writes
  `public/assets/v3/lib/models/<kit>/<name>.glb`, names lowercased, and appends manifest entries
  `<kit>_<name>` = `{file: "models/<kit>/<name>.glb", w: 0, h: 0, kind: "model", kit, license}` to
  `public/assets/v3/lib/manifest.json` (inserted before `"refSize"`, keeps CRLF).
- Prepared so far: KayKit Medieval Hexagon (CC0) red buildings, neutral pieces, props, nature: 107 GLBs, 5.9 MB in
  `public/assets/v3/lib/models/kaykit_medieval/` (untracked) and 107 entries in the lib manifest (modified).
  Raw download: `scratch/kits/kaykit_medieval/` (git-ignored). Scale: props x4.3, buildings x6.5 to metres.

## Suggested design for request 2 (check with the user if unsure)

- Git-ignore `public/assets/v3/lib/models/` (served, generated) and keep raw kits outside the repo.
- A tracked catalog, e.g. `assets_src/v4/models.json`: `{ root: "<env MODEL_LIB, default ../Temp/assets/models>",
  models: { "<id>": { src: "<relative path inside the library>", kit, license, url } } }`.
- `prep_kit.sh` (or a new `sync_models`) reads the catalog, optimizes each `src` from `$MODEL_LIB` into the ignored
  served folder, and writes the manifest entries (or the loader reads the catalog directly instead of the lib
  manifest). Idempotent: skip up-to-date files.
- Placement instructions in `faceless-video-v4/references/MODELS.md` (and a pointer from `WORLD.md`/`SKILL.md`):
  where to unzip a kit, how to set `MODEL_LIB`, the one command to run, how to add a model to the catalog, and
  `put()` scales.
- Then move KayKit out: catalog its 107 models with paths relative to the library (the user may already have the
  kit there; check), delete the GLBs from `public/`, keep the manifest/catalog text only.
- Also consider: the other untracked binaries this work added to `public/assets/v3/lib/` (about 27 MB): seven
  Mars/Hab textures and five backdrops (`farm`, `town_square`, `cliff_top`, `city_plain`, `mars_surface`) plus raws
  in `assets_src/v4/lib/raw/`. The user's complaint was about models; ask before changing how textures are stored.

## City kit research (all CC0 unless noted; nothing downloaded; the user downloads)

Kits: Quaternius Downtown City MegaKit (315 modular pieces, glTF, free/paid split unknown)
https://quaternius.com/packs/downtowncitymegakit.html; Kenney City Kit Commercial (50), Roads (90), Car Kit (45)
https://kenney.nl/assets/city-kit-commercial, .../city-kit-roads, .../car-kit (formats and size only in the download
dialog, usually a `GLB format` folder); KayKit City Builder Bits (glTF, free 4.6 MB)
https://kaylousberg.itch.io/city-builder-bits. Single CC0 models on Poly Pizza: police car
https://poly.pizza/m/BwwnUrWGmV, skyscraper /m/XST1j6kYsL, traffic cone /m/lAx8JytxGD, barrier /m/cM3aJPU9NS,
streetlight /m/vPFSLYh6sg, fire hydrant /m/thffn9bO75, bench /m/HVxi4kBWBe. No free source for slot machines,
roulette, card tables, neon signs, sirens, casino building: plan to build them in code (simple art route). Google
"Casino" scene /m/ch4RRNmqTUI is CC BY 3.0 (needs credit). Quaternius Cars/Modular Streets/Buildings are FBX/OBJ only.

## Village work (paused, uncommitted)

`src/engine/v3/world/Village.tsx` (location `village_street`, registered in `WorldKit.tsx` `SetId`, `OWN_SETS`,
`LocationId`, `buildSet`, `SET_MODELS`; `scripts/v3/script_build.py` `LOCATIONS`), sixth `V3WorldTest` frame
"VILLAGE" (`Root.tsx` durationInFrames 6). The last edit (fences removed, tree scales, farmer moved to
[-0.6, 0, -1.5]) was written but **never rendered**: the frame is unverified. First render showed models load, shade
and face the street correctly; kit fences pivot on a hex edge (left out).

## Other loose ends from this session

- Painted textures (`world/painters.ts`), near-camera grass (`Ground.tsx`), leaf-card trees (`Trees.tsx`), generic
  `<location>_backdrop` loading (`WorldKit.buildLocation`), backdrop repeat from radius/height (`Backdrop.tsx`):
  checked on V3WorldTest frames 0-4 (`out/look/world_before` vs `world_after`), not on night/dusk or interiors.
- farm/town_square backdrops sit at 34/44 m height and are mostly hidden behind the sets' hills in the test shots.
- Nothing is committed; commit only when the user asks.
