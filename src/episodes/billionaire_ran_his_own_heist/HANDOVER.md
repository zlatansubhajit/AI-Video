# Handover: billionaire_ran_his_own_heist

For the next agent. Written 2026-12-05 at the end of phase 5 (voice approved). Next is **phase 6: build**.
Run the `faceless-video-v4` skill (`/faceless-video-v4`) and continue from phase 6; read its references before each
part (MOTION, CAMERA, CHARACTERS, WORLD, LOOK_TARGETS, MODELS).

## Where things stand

| | |
|---|---|
| Branch | `video/billionaire_ran_his_own_heist` (from `u/subhajit/faceless-v4`), tree clean, nothing pushed |
| Story | `STORY.md`, approved (252 words) |
| Script | `SCRIPT.md` + `script.json`, approved: 7 setups, Beats tables with seconds filled, `## Engine needs` |
| Assets | ingested in `public/assets/v3/billionaire_ran_his_own_heist/` (git-ignored), approved on the rig |
| Voice | ElevenLabs, 67.7 s, 3.73 words/s, approved; timeline 2046 frames (68.2 s) |
| Not done | phase 6 build, 7 QA, 8 handoff + library promotion, 9 publish copy; `AUDIO_CUES.md` cue sheet |

Commits on the branch (oldest first):

| SHA | Message |
|---|---|
| `8f76e9b` | story: approved |
| `932e8b2` | **v4-engine:** script_build accepts casino/vault/van locations; fixes the word count being overwritten in the rhythm check (`n` shadowed) |
| `f793a5c` | script: approved |
| `5b15ce0` | assets: request (user's commit; the casino now has a closed surveillance office and a staff-only steel door to the vault stairs instead of an open stairway) |
| `faccc12` | **v4-engine:** masks with one eye slot (and a mouth hole) anchor on the slot at ingest (`top_hole` in `prepare_cutouts.py`); `V3PoseTest` cells take `extras` |
| `6001d81` | assets: ingested |
| `e935fd7` | voice: approved |

The two `v4-engine:` commits must reach `u/subhajit/faceless-v4` (cherry-pick at phase 8).

## Timeline (seconds, from `public/audio/billionaire_ran_his_own_heist_timeline.json`)

| Setup | Words | Start | Length | Location / light |
|---|---|---|---|---|
| S01 | w0-w65 | 0.00 | 19.1 | casino_booth, interior_warm, then the camera pushes into the feed |
| S02 | w66-w122 | 19.13 | 16.3 | casino_booth, police red/blue from w89, orange blast at w97 |
| S03 | w123-w139 | 35.43 | 4.6 | casino_doors, night street through the glass |
| S04 | w140-w163 | 40.07 | 5.9 | vault (real), one cold lamp |
| S05 | w164-w197 | 45.93 | 8.4 | vault_replica in a warehouse, warm work light |
| S06 | w198-w218 | 54.30 | 5.4 | vault (real), lamp dims |
| S07 | w219-w251 | 59.70 | 8.5 | getaway_van, night, vignette 0.7 |

The quote "Take your time, boys, I've got all night." (w72-w79, 21.3-23.3 s) is tagged `[style:sarcastic]` in S02.

## Phase 6: what to build (all of `SCRIPT.md` `## Engine needs`)

Nothing below exists yet. `script_build.py` only knows the location ids; `WorldKit.tsx`, `anchors.ts` and the
set builders still need them. Read the concept sheets first:
`assets_src/v4/billionaire_ran_his_own_heist/raw/{casino,vault,getaway_van}_concept.png`.

1. **Sets** (WORLD.md set-builder recipe; painted surfaces, Indoor light, one light shaft, no world ink):
   - `casino` set, locations `casino_booth` + `casino_doors`: surveillance office (desk, leather chair
     `BOOTH.chair`, 3x3 monitor wall on the left wall, tinted glass wall behind the chair), red-carpet casino floor
     (slot machines, neon, chandeliers; built in code, no kit), closed grey staff-only steel door at (-3, 0, -9),
     front glass doors at z -16 (`CASINO.door`), night street outside with a SWAT truck (police lights) and the
     grey van (`polypizza_city_van`, `polypizza_city_police_car` are in the model catalog; see MODELS.md).
   - `vault` set, locations `vault` + `vault_replica`: steel room, round door open at z -4, cash shelves
     (`state.shelvesEmpty`), gold crown floor logo at `VAULT.logo` (vault only), CCTV camera with a blinking red LED;
     `vault_replica` = plywood copy with no logo and no front wall, inside a warehouse with a film camera on a
     tripod (`REPLICA.camera`), a work light with a warm shaft, a prop table, a smoke machine.
   - `getaway_van` set: interior, two benches, dome lamp, rear windows looking across the street at the casino front
     with the billionaire holding the door (a cast actor far away).
   Coordinates are in the comment block at the top of `SCRIPT.md`. Add each location to `WorldKit.tsx`,
   `anchors.ts`, the WORLD.md table, and a `V3WorldTest` frame; commit each as `v4-engine: <set>`.
2. **Security feed** (the biggest piece): monitors play a pre-rendered `<id>Feed` render of `vault_replica` from the
   CCTV corner, synced to the global frame, with a CCTV look (scan lines, cool desaturated grade, slight barrel, red REC
   dot). The feed's own actors and VFX: masked crew stuffing cash from w44, boss pointing at the bomb on w62, the
   blast on w97, smoke from w103. S01 glides into the centre screen until it fills the frame (this is why S01 holds
   the feed instead of being its own setup: the video is at the 7-setup limit). If the feed can't be built, S01's
   middle becomes its own setup: 8 setups, one over the limit; tell the user.
3. **Glass door** object (`door`, `openAt`, `closeAt`) whose push bar a hand key reaches (S03).
4. **`ear` gesture** for `handF`/`handB` (phone at the ear; S01, S02).
5. **Helmet off**: a key that lifts the hat into the hand and drops it in the lap (S07).
6. **Objects/VFX**: bomb with a blinking red LED, the floor logo decal, a `blast` (orange flash + smoke fill) for the
   feed, alternating red/blue police point lights (S02-S03), clapperboard snap (S07).

Then `new_episode.py --scaffold`, write `shots.ts` from the Beats tables (word anchors only), `build_audio.py`,
`--register`, `tsc`, bundle, and phase 7 QA.

## Cast (cast ids -> recipes in `assets_src/v4/billionaire_ran_his_own_heist/recipes.json`)

| Cast id | Recipe | Look |
|---|---|---|
| billionaire | billionaire | slicked silver hair, white tux with gold lapels; stout |
| boss / crew_a / crew_b | crew_*_swat | SWAT helmet + navy SWAT vest (S02, S03, S07) |
| boss_plain / crew_b_plain | crew_boss / crew_b | black tactical rig, hair, faces visible (S05) |
| boss_mask / crew_a_mask / crew_b_mask | crew_*_bare + `extras ski_mask_black` | robbers in the ski mask (the feed, S05) |

- **Ski mask** (`ski_mask_black`, slot `glasses`, Width 2.5): the one-slot mask the user chose, with a mouth hole cut
  in code 0.46 head radii below the slot, so eyes and mouth expressions show through. It must be worn on the
  `*_bare` recipes (no hair), or hair shows in the slot. Never key `look`/`head.turn` on a masked actor.
- crew_b wears the short moustache `mst_short_black`. **No beards and no stubble** (the user rejected both).
- `prop_phone` is held at its centre (Axis center, Length 0.45).
- Superseded art is in `raw/_superseded/` (two-hole mask, stubble attempts): do not reuse it.

## User decisions and preferences from this session

- The story wording is approved as is; the clapperboard snap on "directed" and the van parked outside in S03 are
  approved additions.
- Masks show the face's eyes and mouth (eye slot + mouth hole) so expressions read with the mask on.
- No long beards or stubble on this cast; a moustache is enough.
- The user generated the first asset batch; Claude generated the mask/moustache in AI Studio (Nano Banana 2.1, two
  images per chat). The user places audio from a cue sheet: write `AUDIO_CUES.md` (timestamped music/SFX, reuse
  `references/AUDIO_LIBRARY.md` first) rather than synth stand-ins. SFX in `SCRIPT.md` are built-in stand-ins
  (ding = phone ring, thud + crackle = blast, pop = thumb taps).
- Captions/callouts: none (every number is spoken).

## Known issues to watch

- The library brow sprites look dark violet at small scale on every card; check in scene renders (shared art, not this
  episode's).
- The masked heads are a little taller than bare heads (balaclava dome); the user has not asked to change it.
- `ASSETS_REQUEST.md` is the reviewed text (with the thumbnail prompt); `assets_request.py` rewrites it, so back it
  up before rerunning and restore it afterwards (`request.json` is what ingest reads).
- `assets_src/v4/billionaire_ran_his_own_heist/parts/` (cut parts) is untracked on purpose: per-video media, promoted
  to the library in phase 8 with the recipes (generic ids, e.g. `tycoon`, `crew_tactical`).
- The episode manifest keeps stale keys between ingests; remove an entry by hand if its raw file is gone.
