# 3D models (kits) — kept out of git

Model files never go in the repo. The tracked lib manifest (`public/assets/v3/lib/manifest.json`) is the catalog:
each entry of kind `"model"` holds `src`, the model's path **relative to the model library**. The engine serves
optimized copies from `public/assets/v3/lib/models/` (git-ignored), which `scripts/v4/models.mjs sync` rebuilds from
the library. A render with a model not synced warns and leaves that spot empty; it does not fail.

## Placing the library (new checkout or new machine)

1. Put the model library folder on disk. Default location: `Temp/assets/models` next to the repo folder
   (`../Temp/assets/models` from the repo root). Anywhere else: set `MODEL_LIB` on the host before the docker
   commands (`$env:MODEL_LIB = "D:\models"`); docker-compose mounts it read-only at `/modellib`.
2. Keep each kit in the folder its catalog `src` paths start with:

   | Folder in the library | Kit id (manifest prefix) | What | Licence |
   |---|---|---|---|
   | `city/` | `polypizza_city` | 57 single GLBs: cars, police car, bus, buildings, street props | unverified, Poly Pizza (CC0 or CC-BY per model) |
   | `nature/Models/GLTF format/` | `kenney_nature` | Kenney Nature Kit 2.1, 329 GLBs (trees, rocks, cliffs, paths, tents) | CC0 |
   | `kaykit_medieval/gltf/` | `kaykit_medieval` | KayKit Medieval Hexagon 1.0 (free), 107 used: red buildings, neutral pieces, props, nature | CC0 |
   | `office/`, `house-interior/`, `farm/` | not catalogued yet | 123 / 82 / 10 Poly Pizza GLBs | unverified |

   Unzipping a kit: keep its folder tree as it comes (a `.gltf` finds its `.bin` and textures by relative path).
3. Build the served copies (weld, dedup, textures at most 1024 px, one self-contained `.glb` each):

   ```
   docker compose run --rm remotion node scripts/v4/models.mjs sync
   ```

   Idempotent: it rebuilds only models whose served file is missing or older than the source. `sync <kit>` does one
   kit; `check` lists catalogued models whose source is missing from the library.

## Adding a kit or a model

1. Only `.glb` / `.gltf` go through the pipeline. FBX/OBJ-only kits need converting first (Blender) — prefer kits
   that ship glTF. Keep the licence file next to the kit.
2. Copy it into the library, then catalog every `.glb`/`.gltf` below a folder (recursive; ids are
   `<kit>_<file name lowercased, non-alphanumerics to _>`, an id already in the manifest is skipped):

   ```
   docker compose run --rm remotion node scripts/v4/models.mjs add <kit> "<folder in the library>" "<licence>"
   docker compose run --rm remotion node scripts/v4/models.mjs sync <kit>
   ```

   Commit the manifest change only. Remove junk entries (wrong models, other people's characters/IP, such as
   `office/MS Gundam RX-78-2 with weapons.glb`) from the manifest by hand.
3. A CC-BY model needs a credit line in the video description (templates/PUBLISH.md): note it in the entry's
   `license` (`"CC-BY 3.0: <author>"`).

## Using a model in a set

- `world/models.ts`: list the ids in `SET_MODELS[<set>]` (they load with the set's textures), then in the set builder
  `put(root, mats.models, "<id>", x, z, rotDeg, scale, y)`. Materials become matte so `twoTone` shades them like
  the rest of the set.
- Scale to metres (a character is 1.8 m): KayKit props x4.3, buildings x6.5. Poly Pizza models come in mixed units:
  check each one in a still before placing many.
