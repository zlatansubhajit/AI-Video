# STATE: ai_money_circle

Branch `video/ai_money_circle`, cut from `u/subhajit/faceless-v4`. Updated 2026-12-13.
**Next: step 1, the look test. Nothing is built yet.**

## Decided by the user

- A 2.5-minute 16:9 pilot in the flat 2D look of YouTube @Crayon_Capital. 10-15 minute videos come after it.
- Story and script approved: `STORY.md`. Narrator: the default ElevenLabs voice in `faceless-video-v4/config.json`.
- Full plan, scene table and art list: https://claude.ai/artifact/QyPhXjHs2A169a1eG9wErr (tabs "Production plan", "Pilot plan").
- Use their pacing and structure only. Characters, font, voice, name and art are our own.

## The look (measured from the samples)

Samples and overview sheets: `faceless-video-v4/references/private/crayon/` (git-ignored, never published).
Open `wolf_overview.jpg` or `nvidia_overview.jpg` once before drawing anything.

- Round heads, black outlines, thin black limbs, ONE hard-edged darker band down one side (head and torso). No sheen, no gradient.
- Named people have skin tone and hair; extras are plain white or grey.
- Each place is one flat drawing in 2-3 layers that slide at different speeds. Slow push or pan in about 2/3 of shots, still in the rest.
- The body mostly holds; the mouth, brows and one arm move. Side views and back-of-head shots are common.
- 13-17 shots a minute, median 2.9 s, mostly hard cuts. 148 words a minute.
- Spoken lines as text beside the speaker or in a typed bubble; black cards for key sentences.
- A small pop, ding or click when something appears, about 16 a minute. Music about 12 LUFS below the voice.

## Steps (stop for approval after each)

1. **Look test.** 16:9, flat stage, flat shading. One still of Lenny's street with Lenny and Mia, 1920x1080.
2. **Views and text.** Side and back heads (Lenny, Mia), speech text, black card, circle arrows, bar chart. Test stills.
3. **Art.** About 18 images with `fv-asset-gen` (AI Studio has a daily limit; library parts first).
4. **Voice.** Check the facts first (STORY.md, Sources). Then the narrator plus character voices, about 2,100 characters of credit.
5. **Build.** Chapter 1, then chapter 2, with `fv-audio`. Draft to the user.
6. **Finish.** Render, join the chapters, `fv-publish`, thumbnail, `fv-promote`.

## Step 1: where the code changes go (from reading it, not yet tried)

Rule: existing vertical episodes must render pixel-identical. Take a still of `two-cups-both-poisoned` before and after.

- `src/Root.tsx`: size is hard-coded 1080x1920 and 540x960. Add an optional `format: "16:9"` to `EpisodeV3Def` (`episode/types.ts`): 1920x1080, draft 960x540.
- `episode/EpisodeV3.tsx` `tierForWidth`: a 960-wide draft would count as final. Use the short side. The same file calls `useV3Assets(def.slug, ...)`: add an optional `assetSlug` so both chapters share `ai_money_circle`.
- Pixel scale is `height / 1920` in `look/ink.ts:321`, `look/lensblur.ts` (shader, two places), `cutout/Cutout2D.tsx:254,302`; `composition/PostChain.tsx:43` also assumes a 1920 height. Use the long side.
- Flat stage: a location of 2-3 image planes at different depths, unlit, no fog, no tone mapping on the art. Locations are dispatched in `world/WorldKit.tsx` `buildLocation`; `world/Backdrop.tsx` shows how a painted texture is kept untoned.
- Flat light: a new preset in `world/lights.ts` (`LightName3`, `LIGHTS3`) with no tint, sheen or grade.
- Flat character shade: `look/cardshade.ts` and `cutout/materials.ts` make a soft side gradient plus a sheen. Add a hard step, only for this mode.
- Overlays in `overlays/` are laid out for 1080x1920 (`k = width / 1080`). Fix only those the pilot uses.

Later: `script_build.py` and `story_lint.py` enforce Shorts limits (words, 6 cuts). `config.json` pace is 3.7 words/s and speed 1.08; this video needs about 2.47. Chapters are separate episodes, joined by a new `scripts/v4/stitch_chapters.py`.

## Rules that bit us

- One heavy job at a time. A Docker build plus a download together very likely crashed the PC on 2026-12-13.
- Everything runs in Docker. Never push.
