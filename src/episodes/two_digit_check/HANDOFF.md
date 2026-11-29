# Handoff: two_digit_check (continue locally)

Workflow: `faceless-video-v3/SKILL.md`. Branch: `video/two_digit_check` (from `u/subhajit/faceless-v3`).

## Done
- Phase 0: branch created, episode folders made (`src/episodes/two_digit_check/`, `assets_src/v3/two_digit_check/raw/`).
- Phase 1: STORY.md approved (179 words, about 54 s, lint OK). `config.json`: engine `elevenlabs`, voice_id `nPczCjzI2devNBz1zQrb`.
- Phase 2: SCRIPT.md approved, `script.json` built (34 shots, mean 1.60 s, no errors or warnings).
- Phase 3: `assets_src/v3/two_digit_check/ASSETS_REQUEST.md` written, thumbnail section appended, backdrop prompts fixed
  (city at night, ocean from altitude instead of the default grass edge).

## Next: phase 3 step 5, then phase 4
1. Generate the 19 required images (+2 optional backdrops) into `assets_src/v3/two_digit_check/raw/`, with
   `assets_src/v3/lib/raw/style_master.png` as the style reference.
2. The shared library is NOT ingested: `assets_src/v3/lib/raw/` has only style_master, the face sheets,
   glasses_round, tex_tilled_soil, ref_expressions. This episode reuses banker, flatcap_man, neighbor_greencap,
   grandma, lady_red, boater_gent, bowler_man, bonnet_woman, redcoat_townsman (+ their moustaches) and the farm
   set (porch shots). Generate those from `assets_src/v3/lib/ASSETS_REQUEST.md`, run the phase 0 step 5 ingest,
   and commit the library on the base branch.
3. `docker compose run --rm remotion python3 scripts/v3/assets_request.py --slug two_digit_check --check`

## Notes for phase 6 (build)
- New locations to build in `src/engine/v3/world/`: bank_lobby, fbi_office, mailroom, plane_cabin (add to
  `LOCATIONS` in `scripts/v3/script_build.py` and `WorldKit.tsx`). Motel, map, globe and envelope shots use
  macro_tabletop; S25, S26 and S29 use porch.
- Missing actions are approximated in SCRIPT.md: slap = `point` + lean (S09), typing = `hammer` (S22),
  stamping = `hammer` (S18), sipping = seated pose + `prop_champagne` (S34). `hammer` auto-adds the library
  hammer prop: set `prop` to the typewriter or stamp (or `null`), or add `type` / `slap` / `sip` actions.
- Text drawn into props (`$10,000`, `TOKYO`, `RETURNED`, routing digits) may come back garbled from the image
  model; overlay it in the engine if so.
- Titles, tags and hashtags must not name the film or the real person (phase 9 rule 2).

## Cloud-session caveat
The Docker image build failed in the cloud container (apt blocked by its network proxy), so phases 0-3 ran the
stdlib Python scripts directly. Nothing that needs the image (bundle, render, TTS) has run yet. On your machine,
use Docker as the skill says.
