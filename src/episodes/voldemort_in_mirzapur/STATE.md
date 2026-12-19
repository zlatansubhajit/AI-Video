# State: voldemort_in_mirzapur
<!-- The handoff between sessions. A fresh session reads only this file, then the next phase's section of SKILL.md.
     Keep it under ~40 lines: decisions and open items, not a log. Update it at every STOP and commit. -->
Branch: video/voldemort_in_mirzapur
Phase: 6-7, build done, picture QA under way in the same session; sound being made by fv-audio
Next: when the mix is in, copy it into the slim public folder, bundle, check the repainted walls (vivid share 0.18-0.32, L* p50 48-58), render the draft, camspeed.py and look_metrics.py --camera, then phase 8 (draft to the user). Never re-run synth_voice.py or assets_request.py without --check
Next session model: Opus, effort high (phase 6)

## Decisions (the user approved these; do not re-ask)
- Title: Voldemort in Mirzapur (working)
- Voice APPROVED (version A): the user's one-file recording with all five voices, fitted by assets_src/v4/voldemort_in_mirzapur/fit_voice.py (TEMPO in the script; 67.8 s -> 56.2 s at x1.15, pitch kept). ElevenLabs not used
- Premise and beats as given by the user (Harry Potter HBO series x Mirzapur: The Movie mash-up)
- Length: 56.6 s, 1698 frames (user chose the full script at a calmer pace over the under-50 s limit, 2026-12-19)
- Script approved 2026-12-19: 5 setups, 4 cuts, one haveli_courtyard set (one-location warning accepted); no banner/checklist overlays (offered, not taken; add only if the user asks); warm skin tones for the Mirzapur cast, chalk-white Voldemort
- Story approved 2026-12-19 as shown (167 words): 99% budget line spoken; pop-up check = owl letter with two red crosses; comment bait = pinned comment (phase 10); no "only dealer" line

## Files that hold the work
- STORY.md, SCRIPT.md (5 setups, 4 cuts, one haveli_courtyard set), script.json
- assets_src/v4/voldemort_in_mirzapur/: draw_parts.py (4 torsos, 4 hat faces, wand, katta, dumbbell, letter, nose slits), recipes.json, overrides.json (katta grip, slits height, the two owls matched on eyes and size), ASSETS_REQUEST.md (2 owls + thumbnail prompt). Already ingested and composed once; faces checked in a flat preview, not in a render
- Hat faces: recipes munna_hat_peek / _talk / _yell exist only for their __hat part; swap them on munna for Engine need 4 (peek w99, talk/yell w107-w111)

## Phase 3 changes (tell the user once)
- hatTilt -70 -> -50 and the hat sits higher, so both of Munna's eyes show; dark_lord got nose_slits (STORY cast table) and a calmer head shape
- No haveli concept image: the set is built in code from the SCRIPT layout (entries marked "(drawn in code)" stay out of the request)

- Assets approved 2026-12-19

## Build notes (phase 6)
- Set src/engine/v3/world/Haveli.tsx, named places HAVELI in anchors.ts; objects apparate and flying_carpet (HaveliObjects.ts); beam got aim / fizzleAt / lamp / hand "tip"; actor key hat (art swap); prop spin; compose torsoBack = back view
- Changed from the script: over Kaleen's shoulder became over the Dark Lord's bald dome onto Kaleen (cards always face the lens); Guddu walks up to him while cocking the katta; S03 owl drop at w71-w73; no red flashes on the crosses (the letter jolts instead)
- Helpers: scratch/bundle.sh, scratch/stills.sh <name> <scale> <cols> <frames>, scratch/art.sh; containers vmcpu and vmgpu (docker rm -f them at the end)
- Sweep 2026-12-19: 113 frames, 0 FAIL

## Open issues
- Character voices are my picks in config.json, not heard by the user yet: dark_lord Callum, guddu Viraj (Hindi), hat Danish Khan (Hindi), kaleen Ranbir (Hindi)
- ElevenLabs free plan: check the commercial licence before publishing on a monetised channel
- YouTube, suggestqueries and Google Trends hosts are blocked by the network policy: no outlier data

## Draft review rounds (phase 8; one short section per round)
