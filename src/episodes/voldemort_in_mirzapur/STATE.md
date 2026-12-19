# State: voldemort_in_mirzapur
<!-- The handoff between sessions. A fresh session reads only this file, then the next phase's section of SKILL.md.
     Keep it under ~40 lines: decisions and open items, not a log. Update it at every STOP and commit. -->
Branch: video/voldemort_in_mirzapur
Phase: done except the upload. Copy approved, library and main updated 2026-12-19 (main 7331d9e, not pushed). Final: out/voldemort_in_mirzapur_final.mp4 (numbers in RENDER.md)
Next: the user uploads before 2026-12-25, then the upload date and, seven days later, the YouTube Studio numbers go into CHANNEL_LOG.md. Offered and open: a re-render with the newer flat faces (comparison: out/voldemort_faces_compare.jpg). Never re-run synth_voice.py, build_audio.py, or assets_request.py without --check
Next session model: Sonnet, effort medium (phase 11)

## Decisions (the user approved these; do not re-ask)
- Title: Voldemort in Mirzapur Picked the Wrong Haveli ⚡😭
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
- Helpers: scratch/bundle.sh (type check + bundle), scratch/stills.sh <name> <scale> <cols> <frames>, scratch/draft.sh (render + measure, 85 s), scratch/art.sh. They need two containers: docker compose run -d --name vmcpu remotion sleep infinity, and the same with --profile gpu, name vmgpu, service remotion-gpu. After a remix copy the mix to /tmp/remotion/pub_voldemort_in_mirzapur/audio/ in the container
- Sweep 2026-12-19: 113 frames, 0 FAIL (before the last camera changes; 44 frames re-checked after them, 0 FAIL)
- Draft numbers: 1698 frames, -14.3 LUFS, peak -1.4 dB; L* p50 51.8 (band 48-58), vivid 0.338 (band 0.18-0.32, slightly over: the carpets and the green beam), camera moving 41 % (band 55 %, MISS: more drift pushed the two-shot and the dome out of frame), 3.5 moves per 10 s, 4 cuts

## Open issues
- The voices come from the user's own recording: its tool's commercial licence is not confirmed, and whether a character voice sounds like the real actor decides the synthetic-content answer (both in PUBLISH.md)

## Draft review rounds (phase 8; one short section per round)
- Round 1 (2026-12-19): approved with no notes
