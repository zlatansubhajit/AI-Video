# faceless-video-v4

Vertical story Shorts (40-60 s): 2D stick-figure cutout characters in a soft-shaded 3D world, a camera that keeps
moving, characters acted part by part on the words, scene lighting, a natural narrator. Rendered with Remotion and
three.js in Docker. Version 4 lives on `main`; each video branches from it (see `config.json`); the motion rules
are in `references/MOTION.md`.

## Use

Ask your coding agent: "Use faceless-video-v4 to make a video about <story>." It works through the phases in
`SKILL.md` and stops for your approval of the story, the script, the art, the voice, the QA stills and each draft
review round. The main session plans, builds, tests and judges (Opus for story, script, build, QA and revision).
Subagents in `.claude/agents/` do the independent side work: `fv-story` and `fv-publish` (web research, story, publish
copy), `fv-asset-gen` (images), `fv-audio` (sound), `fv-promote` (shared library) and `fv-git`. See SKILL.md
"Orchestrator, subagents and state".

## One-time setup

1. **Shared art.** Generate the images listed in `assets_src/v4/lib/ASSETS_REQUEST.md` into
   `assets_src/v4/lib/raw/`, then follow phase 0 step 5 of `SKILL.md`. Until then everything renders with
   stand-in art and a "PLACEHOLDER ART" watermark.
2. **Voice.** Pick an engine (`references/AUDIO_VOICE.md`), set it in `config.json`, and for ElevenLabs add
   `ELEVENLABS_API_KEY=...` to `.env` (git-ignored). Build: `$env:TTS_ENGINE="<engine>"; docker compose build tts`.
3. **Base branch.** `config.json` → `BASE_BRANCH` (`main`): every video starts as `git switch main; git pull; git switch -c video/<slug>`.

## Layout

| path | what |
|---|---|
| `faceless-video-v4/` | this skill: instructions, references, prompts, templates, example, `config.json` |
| `.claude/agents/` | the pipeline's subagents (model and tools per file) |
| `src/engine/v3/` | the engine (cutout rig, world, camera, overlays, episode renderer) |
| `scripts/v3/` | pipeline scripts |
| `src/episodes/<slug>/` | one video: STORY.md, SCRIPT.md, script.json, cast.ts, shots.ts, index.ts, RENDER.md, PUBLISH.md |
| `assets_src/v4/` | raw generated images |
| `public/assets/v3/` | ingested images and manifests |
| `public/audio/<slug>_*` | voice, timings, mix |

## Installing the skill for agents

The tracked folder is the source of truth; scripts read `config.json`, `prompts/` and `templates/` from it. Agents
discover the copy under `.agents/skills/`, so reinstall after editing:

```powershell
docker compose run --rm remotion sh -c "rm -rf .agents/skills/faceless-video-v4 && mkdir -p .agents/skills && cp -r faceless-video-v4 .agents/skills/faceless-video-v4"
```

## Fonts

`public/fonts/`: Fredoka (600, 700) and Rye (400), both SIL Open Font Licence; licence files alongside.
