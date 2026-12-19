# State: voldemort_in_mirzapur
<!-- The handoff between sessions. A fresh session reads only this file, then the next phase's section of SKILL.md.
     Keep it under ~40 lines: decisions and open items, not a log. Update it at every STOP and commit. -->
Branch: ccr-506022e3-soprwf (cloud session branch, stands in for video/voldemort_in_mirzapur)
Phase: 2, script and shot list (waiting on the user to approve SCRIPT.md, the asset list and the overlay question)
Next: apply notes, commit `script: voldemort_in_mirzapur approved`, then phase 3 (draw_parts.py for the cast; request only the owl + thumbnail)
Next session model: Opus, effort high

## Decisions (the user approved these; do not re-ask)
- Title: Voldemort in Mirzapur (working)
- Voice engine: elevenlabs, voice TX3LPaxmHKxFdv7VOQHJ (config.json)
- Premise and beats as given by the user (Harry Potter HBO series x Mirzapur: The Movie mash-up)
- Length: under 50 s (user, round 2); story_lint word-count FAIL accepted
- Story approved 2026-12-19 as shown (167 words): 99% budget line spoken; pop-up check = owl letter with two red crosses; comment bait = pinned comment (phase 10); no "only dealer" line

## Files that hold the work
- STORY.md, SCRIPT.md (5 setups, 4 cuts, one haveli_courtyard set), script.json, assets_src/v4/voldemort_in_mirzapur/recipes.json

## Open issues
- Engine needs 1-9 in SCRIPT.md (haveli set, apparate smoke, fizzling beam, talking hat, flying carpet, spin + drop, thrown dumbbell, glint)
- Character voices for dark_lord, guddu, hat, kaleen need ElevenLabs voice ids in config.json (phase 5)
- Docker images not built in the cloud container; scripts ran on the host python
- YouTube, suggestqueries and Google Trends hosts are blocked by the network policy: no outlier data

## Draft review rounds (phase 8; one short section per round)
