# State: <slug>
<!-- The handoff between sessions. A fresh session reads only this file, then the next phase's section of SKILL.md.
     Keep it under ~40 lines: decisions and open items, not a log. Update it at every STOP and commit. -->
Branch: video/<slug>
Phase: <0-11, and the step; in phase 8 the review round N> (<waiting on the user for X | ready to start>)
Next: <the very next action, one line>
Next session model: <Opus | Sonnet>, effort <high | medium> (per SKILL.md Orchestrator 7; QA is always a new session)

## Decisions (the user approved these; do not re-ask)
- Title: <working title>
- Voice engine: <engine, voice id>
- <story / cast / location / light / asset choices that are not obvious from the files>

## Files that hold the work
- STORY.md, SCRIPT.md, shots.ts, assets_src/v4/<slug>/ASSETS_REQUEST.md, ...

## Open issues
- <a QA FAIL not yet fixed, an asset still missing, an `## Engine needs` item not built>

## Draft review rounds (phase 8; one short section per round)
- Round <N> (<date>): <notes in a line>; fixed: <what, commits>; not verified: <what>
