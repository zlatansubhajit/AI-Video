# Handover: billionaire_ran_his_own_heist

For the next agent. Written 2026-12-05. Run the `faceless-video-v4` skill and continue at **phase 6/7: build and QA**.
Branch `video/billionaire_ran_his_own_heist` (from `u/subhajit/faceless-v4`), nothing pushed. Last commits:
`3fb593b` episode (12 setups), `2064e4e` v4-engine (sets, CCTV overlay), `459ce45` v4-engine (ear gesture, hatOff, bomb),
`7eac180` v4-engine (first sets). Earlier `v4-engine:` commits `932e8b2` and `faccc12` also must be cherry-picked to
the base branch at phase 8.

## Render the draft first (the user will review it)

The draft at `out/billionaire_ran_his_own_heist_draft.mp4` is **stale** (an older cut). The new render was stopped before
it finished. Run from the repo root (PowerShell, Docker):

```powershell
docker compose run --rm remotion npx remotion bundle src/index.ts --out-dir=./build/site
docker compose --profile gpu run --rm remotion-gpu npx remotion render ./build/site billionaire-ran-his-own-heistDraft out/billionaire_ran_his_own_heist_draft.mp4 --gl=angle-egl
```

540x960, 2046 frames, about 15 min. Stills only: `docker compose --profile gpu run --rm remotion-gpu node scripts/v3/qa_stills.mjs billionaire-ran-his-own-heistDraft out/qa/h5 75,380,700,950,1540,2040`
then `docker compose run --rm remotion python3 scripts/v3/contact_sheet.py out/qa/h5 --slug billionaire_ran_his_own_heist`.

## What the user asked for (their review of the first draft) and where it stands

| Request | State |
|---|---|
| No captions (every line is spoken) | done: `captions: false` in `index.ts` |
| Feed should look like a real vault CCTV; dive "a long way into the feed" showing a packed, shining vault and a strong door | done: setups S02/S04 are the real `vault_replica` set with `cctv: true` (overlay `src/engine/v3/overlays/Cctv.tsx`); S01 ends pushing into the centre screen |
| Billionaire too zoomed in, awkward 100 bill | done: bill removed; booth cameras pulled back (fov 52) |
| Phone covering half his face | done in code: `ear` gesture now at x 0.62 beside the head, prop drawn behind (`propBehind`, `propTilt 80`). The user also asked to "generate a picture of him holding a phone": **not generated**, check the phone still and ask if they want an AI Studio image too |
| Comfortable billionaire chair (generate) | done: `prop_exec_chair` card, 1.9 m tall behind him; check it reads as a high-back chair in stills |
| Casino machines unrealistic (generate assets) | done: `prop_slot_a`, `prop_slot_b` cards on 3D bodies in four banks flanking a clear centre aisle |
| Office should be a full enclosure over the casino like `casino_concept.png` | done: ceiling tiles, walls, CRT housings, glass wall, desk with drawers |
| Texting thumb out of frame; billionaire out of frame at 30 s | framing widened; verify in the draft |
| SWAT walking looks bad; van arrives, officers walk in, van leaves; generate van | done: S06 street shot, `prop_swat_van` card (state `swatVan: [arrive, leave]`), walks at natural speed (the old ones were about 8 m/s because `until` forced them). The "study Ricks walking clips" part was **not** possible (only stills exist) |
| SWAT go through machines at 34 s; door not defined | clear centre aisle; staff door at (-4.4, 0, -13); front doors redrawn with frames, handle, mat |
| 40 s billionaire appears through the wall; better vault | done: round door swung open on a hinge in the back wall, corridor behind, he walks out of it |
| Fake vault should be 3 closed sides, 1 open, in a big warehouse, interior matching the real one | done in `Vault.tsx` (`replica` flag): same interior, plywood bracing outside, warehouse, film camera, work lights |
| Cake disappears: use a bowl of dough, masked man swaps in the cake | done: `prop_dough_bowl` (generated), swap at w184-w187 |
| Helmets off at 62 s: only one in frame | benches narrowed (x +-0.45), camera fov 62, officers lean in; verify |
| Random money flash at 64-65 s | removed (held bill and sparkles) |
| Clapperboard out of frame, should snap with a noise | `prop_clapperboard_closed` generated; boss raises the open slate, swaps to closed on w251-1; final camera target x -0.55. Verify it is in frame |

## Structure now

12 setups (the user's changes forced it; the skill limit is 7, say so): S01 booth, S02 feed dive, S03 phone, S04 feed crew,
S05 smirk and texting, S06 street (SWAT van), S07 blast and SWAT in the hall, S08 doors, S09 vault, S10 replica
(cooking show), S11 vault empty, S12 van. `SCRIPT.md` is **generated** by `scratch/gen_script.js` from the old 7-setup
text (it needs the old `SCRIPT.md` from git history to run again); edit `SCRIPT.md` by hand from now on, then:

```powershell
docker compose run --rm remotion python3 scripts/v3/script_build.py --slug billionaire_ran_his_own_heist
docker compose run --rm remotion python3 scripts/v3/build_timeline.py --slug billionaire_ran_his_own_heist
docker compose run --rm remotion python3 scripts/v3/beat_times.py --slug billionaire_ran_his_own_heist
```

Word anchors in `shots.ts` follow the narration, so a re-cut only needs the timeline rebuilt.

## Code map

- `src/engine/v3/world/Casino.tsx`: office, hall, slot banks (cards), chandeliers, doors (`state.gateOpen`), street, SWAT van card (`state.swatVan`), police lights (`state.police`), painted monitor feed (`Feed.ts`, cues set in `index.ts`).
- `Vault.tsx` (vault + replica), `GetawayVan.tsx`, `Bomb.tsx`, `anchors.ts` (BOOTH, CASINO, VAULT, REPLICA, VAN).
- Engine additions: `hatOff` actor key (`Cutout2D.tsx`, `Stage.tsx`, `resolve.ts`), `ear` hand gesture (`parts.ts`), `bomb` object, `ShotDef.cctv`, `SET_CARDS` preload in `WorldKit.tsx`/`Stage.tsx`.
- Cards drawn by sets must be listed in `CASINO_CARDS` so they are preloaded. The `V3WorldTest` frames 12-17 cannot show cards (no episode assets): QA the casino with the real composition.
- Assets: raw PNGs in `assets_src/v4/billionaire_ran_his_own_heist/raw/` (git-ignored); ingested in `public/assets/v3/billionaire_ran_his_own_heist/`. `prepare_cutouts.py` prints `FAILED parts_*: 'parts'` for the three part sheets; harmless (characters are intact), do not rely on re-ingesting parts.
- `ASSETS_REQUEST.md` was regenerated, so the earlier reviewed thumbnail section is gone; rewrite it at phase 9.

## Audio

No built-in music fits, so `scripts/v4/heist_audio.py` synthesises original beds, room tones and SFX into
`public/audio/cues/billionaire_ran_his_own_heist/` (git-ignored) and writes `cue_plan.json`; the mix is made with
`scripts/v4/cue_mix.py --plan`:

```powershell
docker compose run --rm remotion python3 scripts/v4/heist_audio.py
docker compose run --rm remotion python3 scripts/v4/cue_mix.py --slug billionaire_ran_his_own_heist --cues public/audio/cues/billionaire_ran_his_own_heist --plan public/audio/cues/billionaire_ran_his_own_heist/cue_plan.json
```

These are stand-ins; the user prefers to place their own audio from a cue sheet, so write `AUDIO_CUES.md` (not written yet) and reuse `AUDIO_LIBRARY.md`. Cues are placed by word index, so they survive the setup change; the SWAT van cue (`swell@w88`) and the clapper (`w251-1`) are the ones to listen for.

## Known weak spots to check in the draft

- Billionaire on the chair card: seat height and legs; chair back visible behind him.
- The monitors' small pictures are still the painted `Feed.ts`, not the real set.
- S06 is only 1.7 s: van arrival, officers and departure are tight; S09 walk out of the corridor is brisk.
- S10 wide shot is dark; check the warehouse reads; the floor shot at w195 is plain.
- S12: all three helmets must lift (`hatOff`), faces in frame, clapper at the face at the end.
- Not run yet: `camspeed.py`, `look_metrics.py`, `qa_stills --every 5 --strict` sweep (the stills pass flagged edge-of-frame warnings and a few heads behind set pieces; one was a glass mullion, now removed).
- Then: phase 8 (RENDER.md, promote `prop_*` assets and recipes to the library, `AUDIO_LIBRARY.md`, cherry-pick `v4-engine:` commits) and phase 9 (PUBLISH.md).

## User preferences seen this session

- Characters at 1K, two AI Studio images per chat; props with the style master attached (Nano Banana 2.1).
- No captions for spoken words; no beards or stubble; masks show eye slot and mouth.
- Be exact: the user asked for "no mistakes" and checks the draft frame by frame, quoting timestamps.
