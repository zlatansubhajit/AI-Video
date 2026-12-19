# State: voldemort_in_mirzapur
<!-- The handoff between sessions. A fresh session reads only this file, then the next phase's section of SKILL.md.
     Keep it under ~40 lines: decisions and open items, not a log. Update it at every STOP and commit. -->
Branch: video/voldemort_in_mirzapur
Phase: 5, voice: 48.8 s take was too fast; user choosing between A (full script, x1.15, 56.2 s, now on disk) and B (same pace, drops "Munna's wearing it sideways..." and "Turns out... flying carpets.", 49.5 s)
Next: if B, cut the two sentences from STORY/SCRIPT and the flying-carpet beats of S04-S05 and refit; on approval commit "voice: voldemort_in_mirzapur approved", then phase 6 (build) in a new session. A new recording: replace hogwarts.mp3, check CUTS in fit_voice.py, run it, then align_words, build_timeline, beat_times. Do not re-run synth_voice.py (it overwrites the voice) or assets_request.py without --check
Next session model: Opus, effort high (phase 6)

## Decisions (the user approved these; do not re-ask)
- Title: Voldemort in Mirzapur (working)
- Voice: the user's one-file recording with all five voices, fitted by assets_src/v4/voldemort_in_mirzapur/fit_voice.py (TEMPO in the script; 67.8 s -> 56.2 s at x1.15, pitch kept). ElevenLabs not used
- Premise and beats as given by the user (Harry Potter HBO series x Mirzapur: The Movie mash-up)
- Length: under 50 s (user, round 2); story_lint word-count FAIL accepted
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

## Open issues
- Engine needs 1-9 in SCRIPT.md (haveli set, apparate smoke, fizzling beam, talking hat, flying carpet, spin + drop, thrown dumbbell, glint)
- Character voices are my picks in config.json, not heard by the user yet: dark_lord Callum, guddu Viraj (Hindi), hat Danish Khan (Hindi), kaleen Ranbir (Hindi)
- ElevenLabs free plan: check the commercial licence before publishing on a monetised channel
- YouTube, suggestqueries and Google Trends hosts are blocked by the network policy: no outlier data

## Draft review rounds (phase 8; one short section per round)
