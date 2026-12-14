# STATE: ai_money_circle

Branch `video/ai_money_circle`, cut from `u/subhajit/faceless-v4`. Updated 2026-12-13.
**Pilot approved by the user on 2026-12-14 (draft v2). The long version's script (`STORY_LONG.md`) was approved the same day. All nine chapters are built with voice, sound and a draft (`out/ai_money_long_draft.mp4`); the draft waits for the user's approval.**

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

## Step 1: what was built

- Still: composition `ai-money-circle-look`, one shot per 60 frames (`qa_stills.mjs ai-money-circle-look scratch/look 50,110,170,230,290,350,410`).
- `format: "16:9"` on the episode: 1920x1080, draft 960x540 (`Root.tsx`, `EpisodeV3.tsx`).
- Light `"flat"`: drawn colours as they are, one hard band on the back side of head and torso, no post effects.
- Location `"flat_<name>"` (`world/FlatStage.ts`): layers `_far _ground _back _mid _side _near _front` on one canvas; start each camera from `FLAT_CAM`, level.
- Art is drawn in code: `node src/flat2d/art.mjs ai_money_circle` writes SVGs and the manifest to `public/assets/v3/ai_money_circle` (git-ignored). No AI Studio image used yet.
- Pixel check: 17 frames (two-cups-both-poisoned final and draft, V3WorldTest, V3PoseTest) were byte-identical before and after.
  Repeat after engine changes: `bash scratch/pix.sh site after` in Docker, compare with `scratch/pix/before` (local files).

Not done, because the flat look does not need it: the `height / 1920` pixel scale in `ink.ts`, `lensblur.ts`, `Cutout2D.tsx`,
`PostChain.tsx` (only a 16:9 video with the 3D look would). Still to do: `assetSlug` for two chapters sharing the art (step 5).
The old overlays (`Ui.tsx`, `Captions.tsx`, `Callouts.tsx`) still assume 1080x1920: use the `FlatUi` ones in a 16:9 video.

## Step 2: what was built

- `view: "side" | "back"` on an actor or a key (default front). The card needs `parts.views`; `character()` in `src/flat2d/art.mjs` draws all three.
  Side: one eye, one brow, a narrow mouth at the front, lip sync included. Back: no face, arms and prop pass behind the body.
- Over-the-shoulder shot: put the back-view actor at z = 2 and list them last.
- Overlays in `overlays/FlatUi.tsx`, set in a shot's `ui`: `speech` (outlined text or `bubble`), `card`, `circle_arrows`, `bar_chart`.
  Aim `mouth` at the edge of the face, or the tick lands on the hair.
- Bold brows and closed eyes, and a flat `prop_bill`, replace the thin or painted library ones in this video only.
- Not seen moving yet: typing, arrows, bars and camera moves were checked as stills only.

## Step 3: what was built

All art is drawn in code in `src/flat2d/art.mjs`; no AI Studio image was needed. The list was taken from STORY.md, because the plan doc could not be read.
Stills: frames 470 to 1190, every 60 (`bash scratch/look3.sh` in Docker, local file). The shots in `index.ts` show how to place everything.

- Places (`flat_<name>`): lemon_street, chip_street, stage, table, office, datacenter, nineties, plain_yellow, plain_blue, plain_red.
- Cast: lenny, mia (front, side, back); neighbour_a, _b, _c and nvidia, openai, amd, coreweave, lucent (front only: give `character()` a `side` and `back` when a shot needs them).
  Companies are white figures in a coloured bowler hat with a name badge; openai is the robot customer, amd the chip seller. No logos, no real people.
- Props (`prop_`): squeezer, lemon, bill, chip, bulb, bubble, notebook, letter, share, penny, phone_desk, price_tag, closed, calendar, glass, glass_full, pitcher, cash, cash_pile.
- Raised hand: use `handF: [0.95, 1.35]`; the "raise" and "point_up" gestures cross the face on these short bodies.

## Step 4: what was built

- `src/episodes/ai_money_circle_ch01` and `_ch02`: `script.json` with the narration (from STORY.md) and a `voice` block: speed 0.95, longer pauses, character voices
  (Chris = Lenny, Jessica = Mia, Laura = neighbour, River = robot customer, Callum = chip seller). `synth_voice.py` reads that block; Shorts keep the old defaults.
- `public/audio/ai_money_circle_ch0N_{voice.wav,align,words,env}`: ch01 64.5 s, ch02 91.9 s, together 2:36. The wav files are git-ignored; regenerating costs credit.
- Chapter 1 was generated with short pauses, then lengthened for free with `voice_gaps.py`. Do not run that twice.
- Generated with `--speed 0.95`, which stops the tool from silently generating (and paying for) a second take.
- ElevenLabs is on the free plan: 10,000 characters a month, about 1,800 used on 2026-12-13. The free plan does not allow commercial use and asks for credit: settle this before publishing.
- `ai_money_circle_ch01` is the pattern for chapter 2: `shots` in script.json, `build_timeline.py --tail 0.8`, `index.ts` with `assetSlug`, `shots.ts`, one registry line.

## Step 5: chapter 1

- Composition `ai-money-circle-ch01` (draft `...ch01Draft`), 22 shots, 64.5 s. Shared cast, places and camera helpers: `src/flat2d/kit.ts`.
- Draft: `out/ai_money_circle_ch01_draft.mp4` (960x540, about 6 minutes on the CPU with two browsers).
- New for props: `from` pops a still prop in over 5 frames, `hideBefore` hides a moving one until it starts, `swap` alternates two drawings (the walking bill).
- Sound: `AUDIO_CUES.md` there; made with the earshot Docker image (the MCP server was down) and two ElevenLabs music loops. -14.3 LUFS, peak -1.4 dBTP. The loops can serve chapter 2.
- `SEPT 2025`, `x2` and the stage screen are drawn text: change them in `src/flat2d/art.mjs`.

## Step 5: chapter 2

- Composition `ai-money-circle-ch02`, 32 shots, 94.13 s. Draft: `out/ai_money_circle_ch02_draft.mp4`. The voice file is already padded by 2.2 s (`voice_gaps.py --tail`): do not pad it again.
- Bars of a `bar_chart` can start on a word (`from`). Sound: `AUDIO_CUES.md` there; chapter 1's loops and effects reused, no new ElevenLabs credit.
- Mixes: `cue_mix.py --slug <slug> --cues public/audio/cues/<slug> --plan src/episodes/<slug>/cue_plan.json`.
- Step 6 still needs: final renders of both chapters at 1920x1080, the join, publish copy, thumbnail, the ElevenLabs licence question, a last news check, then `fv-promote`.

## Draft v2: the road (2026-12-14)

- User's note: the road swayed on its own in camera moves. It was painted on the upright `near` card, so its far end slid across the hills.
- Now `ground` is a slope from the feet to the far layer, and houses stand at their own depth (`back`, `side`). Use `ground` for every floor that runs into the distance.
- The datacenter floor is still on `near`: fine for its straight pushes, move it to `ground` before panning there.
- Draft: `out/ai_money_circle_draft_v2.mp4` (both chapters).

## The long version (2026-12-14)

- `STORY_LONG.md`: 9 chapters, 1,389 words, about 9 minutes at the pilot's pace, with a storyboard and sources. Chapter 1 is the pilot's with one new line; the rest of the pilot text is spread over chapters 3 to 9.
- Tools looked at: `explainer-video-skills` gave the method (one idea, one analogy, one stage; made for 30-90 s, so applied per chapter). `claude-animation-skills` is 9:16 and tested on macOS/Linux; the engine already has its whips, shake and Kokoro voice. Worth copying by hand: burst, dust puff, stars. `comfyui-mcp` needs a ComfyUI with more than this PC's 4 GB of video memory: not used.
- Episodes `ai_money_long_ch01` to `_ch09`, art from `src/flat2d/art.mjs`. After a change in STORY_LONG.md run `node crayon-explainer/scripts/split_story.mjs ai_money_circle` (writes each script.json; it drops the shots of a chapter whose words changed).
- **Voice (the user's choice, 2026-12-14):** KittenTTS stock voices in the user's VoiceStudio (Docker, `C:\Users\subha\source\repos\VoiceStudio`). Narrator `expr-voice-3-m`; each character has another of the eight (`explainer.json`).
  Engine `voicestudio` in `tts_engines.py`: it sends respelled names ("Open AI", "Chat Gee Pee Tee") and curly apostrophes, or KittenTTS garbles them; check new names by transcribing the result.
  `bash scratch/vsloop.sh [chapters]` starts the server, records, restarts it after a crash (it segfaults now and then; finished clips are kept in `.tts_cache/voicestudio`) and stops it. Never clone the ElevenLabs voices: real people, no permission.
- **After a new voice take:** align_words, build_timeline `--tail 0.8`, `bash crayon-explainer/scripts/sound.sh ai_money_circle <n>` (remotion container), cue_mix with `--cues public/audio/cues/ai_money_long`, render.
- **Sound** is a draft made from the shots by `crayon-explainer/scripts/cues.mjs`: the pilot's Earshot effects plus rain, knock, gavel, boo; music = the pilot's two loops.
- The pilot's voice and music loops were made on the free ElevenLabs plan (no commercial use): make them again on the paid plan before publishing.
- **Render on the GPU**, one chapter per call: `docker compose --profile gpu run --rm remotion-gpu npx remotion render ./build/site ai-money-long-ch0N[Draft] out/long_ch0N.mp4 --gl=angle-egl --concurrency=2`. A draft chapter takes about 80 s (CPU: 5 minutes or more).
  GPU files are limited-range bt601 without a label, CPU files full-range bt601: when joining, convert each chapter to bt709 and label it (the draft's chapters 1-6 are CPU, 7-9 GPU). Render the final all on the GPU.
- The PC restarted by itself five times on 2026-12-14, so keep every step resumable per chapter.
- **User's notes on the draft (2026-12-14):** good, but the voice feels slow, and the companies should look like their chief executives.
  Pace, measured: overall equal (147 words a minute, both), but the reference speaks in faster bursts (median line 3.4 words/s, up to 5) with twice as many, shorter pauses (median 0.44 s; ours 0.66 s, speaking about 3.1 words/s). Aim: speed about 1.2-1.35, GAP and QUOTE_GAP about 0.35, PAUSE_MAX 0.4, PAUSE_TO 0.32, PACE_MAX 4.2; length then about 8 minutes.
  Waiting for the choice: voice clips in `out/voices/`; lookalikes `huang altman su amodei nadella` drawn (`out/mascots_now_vs_proposed.png`, look frames 1946 to 2310), not used in any chapter yet.
  Open: "One cent?" and "Just keep buying chips." (chapter 4) are invented lines; do not put them in a real person's mouth (idea: give them to Mia and Lenny).
  Jensen Huang resigned on 12 and was reinstated on 23 November 2026, investigation open: check he is still chief executive on publishing day (chapter 6 quotes him).
- **Chosen by the user (2026-12-14):** narrator voice 3 of the clips (`expr-voice-4-m`) and all five lookalikes; better, mood-driven music. The plan is `CHANGES_DRAFT2.md`, approved the same day.
- Stills of all new places, people and props: composition `ai-money-circle-look`, frames 1250 to 1910, every 60.
- The weakest fact is the $750 billion (chapter 7): its first reporter was not found.

## Draft 2 (2026-12-14)

- Built for all nine chapters: voice, mascots, the two chapter 4 lines, music, mixes. The user approved chapter 1 and its music, then ordered the final: **`out/ai_money_circle_final.mp4`** (1920x1080, 7:07, -14.3 LUFS, all chapters on the GPU). To render again: delete the changed `out/long_final/ch0N.mp4` and run `bash scratch/final.sh` (local). `PUBLISH.md` and three thumbnails (`out/thumbnails/`, the last three shots of `ai-money-circle-look`) are made; the user chose `2_its_a_circle.png`. The user approved the text too. Huang is chief executive again and Nvidia is 5.06 % of the S&P 500 (both checked 2026-12-14). Next: the checks for publishing day (Huang's post, the facts), then `fv-promote`.
- Voice: all nine chapters together are about 7:07, shorter than the 8 minutes planned. The speed (1.3) and pauses are in `explainer.json` and apply to every voice. Checked by transcription: no garbled words.
- The pilot episodes keep the hats; the long chapters use `huang altman su amodei nadella`.
- Music: `music` in `explainer.json` and `crayon-explainer/scripts/moods.json` (mood, word where it starts, level, `null` = dead stop). New options in `cue_mix.py`: `rate`, `swell`, `own_level`, and mp3 names. The user likes it (heard in chapter 1).
- Credits: `MUSIC_CREDITS.md`. No ElevenLabs sound is left in the long version.
- Old scripts, shots and voice files of draft 1: `scratch/d1bak` (local).

- **Flat art library (2026-12-14, the user's decision):** it lives on its own in `src/flat2d/` (drawing code, kit, README), separate from the cut-out library and the faceless skill. Do not add it to either, and do not run `fv-promote` for this video.

- **The method is now the skill `crayon-explainer`** (folder of that name in the repo). Its scripts replace this video's own and `scratch/*.sh`; they rebuild all nine chapters byte for byte. Settings: `explainer.json`.

Later: `script_build.py` and `story_lint.py` enforce Shorts limits (words, 6 cuts). `config.json` pace is 3.7 words/s and speed 1.08; this video needs about 2.47. Chapters are separate episodes, joined by a new `scripts/v4/stitch_chapters.py`.

## Rules that bit us

- One heavy job at a time. A Docker build plus a download together very likely crashed the PC on 2026-12-13.
- Everything runs in Docker. Never push.
