---
name: crayon-explainer
description: "Make a long-form 16:9 explainer video (about 2 to 15 minutes) in a flat 2D cartoon look, drawn and animated in code: one everyday analogy carries a money, tech or history story, in chapters, with local AI voices, music that follows the mood, GPU rendering, thumbnail and YouTube text, then two or three vertical Shorts cut from the finished video that link to it. Use for a new flat cartoon explainer, a finance or business explainer 'like Crayon Capital', a new chapter or a revision of one, Shorts from a finished long video, or when the user says crayon explainer, lemonade-style explainer or long explainer. Not for vertical story Shorts with cutout characters in a 3D world: that is faceless-video-v4."
---

# Crayon explainer

A 16:9 cartoon explainer, built chapter by chapter in the AI-Video repo. Worked example, finished and approved:
`src/episodes/ai_money_circle/` (story, settings, notes, publish text) with its chapters `src/episodes/ai_money_long_ch01` to `_ch09`.

We take the pacing and structure of YouTube's @Crayon_Capital and nothing else. Characters, font, voice, name, art and words
are our own. Their videos stay in a git-ignored folder and are never published or copied from.

## Where things are

| Part | Place |
|---|---|
| Scripts of this skill | `crayon-explainer/scripts/`, run from the repo root in Git Bash |
| Look, places, people, shot helpers | `references/LOOK.md`, `src/flat2d/README.md` |
| Voice, music, effects | `references/SOUND.md` |
| Writing the story | `references/STORY.md` |
| Shorts cut from the finished video | `references/SHORTS.md` |
| Studying a reference video | `references/REFERENCE.md` |
| The engine (shared with faceless-video-v4) | `src/engine/v3`, `scripts/v3`, `scripts/v4` |

Read a reference file when its phase starts, not before. Put nothing from a flat video into `faceless-video-v4/` or the cut-out
library, and do not run `fv-promote`: reusable flat art goes into `src/flat2d/`.

## Working rules

- **Stop for the user's yes** at each **Stop** below: outline, script, look, narrator sample, chapter 1, final. Never change an approved line without asking.
- **One heavy job at a time**: recording, rendering, a Docker build or a big download. Two together crashed this PC. Every
  script here goes on where it stopped, so after a crash run the same command again.
- **Everything runs in Docker**, except ffmpeg and node on the host. The main session writes the code and looks at the
  pictures itself; a subagent is only for research, such as `fv-publish`.
- **Keep `src/episodes/<base>/STATE.md` short and current**: what the user decided, what is done, what is next. A new session reads it first.
- **You cannot hear.** Measure the sound, say that you measured it, and give the user two or three time stamps to listen to.
- **The engine is shared with the vertical Shorts.** Before changing `src/engine`, run `scripts/check_shorts.sh before`; afterwards run it with `after`. Any difference is a bug.
- One git branch per video, cut from `main`: before any file is written, `git switch main`, `git pull`, then `git switch -c video/<slug>` (if it exists, ask: reuse it or use `video/<slug>-2`). Commit named files when the user asks. Never push unless asked: the repository is public.

## Phases

`<base>` is the video's folder name in `src/episodes`, such as `ai_money_circle`.

### 1. Story
Read `references/STORY.md`. First propose the outline in a few lines: the topic (one famous name or event), the one simple idea, the
story shape, and the chapters. **Stop.** Then write `src/episodes/<base>/STORY.md` from `templates/STORY.md`: narration by chapter, storyboard,
and a fact table with sources. Show the whole narration in the chat. **Stop.**

### 2. Look test
Only for new places or people. `node src/flat2d/art.mjs <base>` fills the video's art folder; add its own drawings as the
README there shows. Place them in a look composition (pattern: `src/episodes/ai_money_circle/index.ts`, one shot per 60
frames), render stills, and show them. **Stop.**

### 3. Voice
1. Copy `templates/explainer.json` into `src/episodes/<base>/`, then set the prefix, the narrator and the cast.
2. `node crayon-explainer/scripts/split_story.mjs <base>` makes one folder per chapter (`<prefix>_ch01` ...).
3. `bash crayon-explainer/scripts/voice.sh <base> 1` records, times the words, and lists what a recogniser heard differently.
4. Let the user hear chapter 1's voice before recording the rest. A new take costs time, not money. **Stop.**

### 4. Shots
1. `node crayon-explainer/scripts/words.mjs <base> 1` prints the narration with word numbers.
2. Write `shots` in the chapter's `script.json` (`{ "id": "offer", "words": [104, 115] }`, every word covered once) and the same
   ids in the same order in `shots.ts`. Follow `references/LOOK.md`. Reuse each place several times.
3. Add each chapter to `src/engine/v3/episode/registry.ts` (one import, one entry).

### 5. Sound and chapter 1
1. Set the chapter's `music` in `explainer.json` (`references/SOUND.md`). Missing tracks: ask, then `scripts/music.sh`.
2. `bash crayon-explainer/scripts/sound.sh <base> 1` builds the timeline, the effects and the mix.
3. `bash crayon-explainer/scripts/stills.sh <base> 1`, then open `out/stills/<chapter>.jpg` and fix what is wrong.
4. `bash crayon-explainer/scripts/render.sh <base> 1` renders `out/<base>/ch01.mp4`. Show it before building the rest. **Stop.**

### 6. The other chapters
Phases 3 to 5 for each. Look at every chapter's still sheet, also after a new voice take: new timing can cut off a typed card
or leave a person half out of the frame.

### 7. Final
`bash crayon-explainer/scripts/render.sh <base>` renders what is missing, joins all chapters into `out/<base>_final.mp4` and
measures it (`check_final.mjs`: frames, sync, loudness, black and frozen spots, chapter times). Nine chapters (7:07) took 12 minutes to render and 2 to join.
Look at a contact sheet of the whole video, then send it. Say what nobody has watched or heard. **Stop.**

### 8. Publish
1. Give `fv-publish` the story, the path `src/episodes/<base>/PUBLISH.md`, the audience, and the chapter times from
   `check_final.mjs`. Its rules are for Shorts, so the brief must say: long-form 16:9, no #Shorts, five titles, chapters,
   sources as links, "not financial advice", cartoon caricatures not endorsed by anyone, and the music credits from `sound.sh`.
   Ask it to check every fact that can change (a person's job, a market share) on that day.
2. Read its text against the video. It once wrote that nobody says an invented line, which was false.
3. Thumbnail: two or three options as the last shots of the look composition, 1280x720: two or three fat words, faces of at
   least a third of the height, one object. They must be readable at 168 pixels wide and must not repeat the title.
4. The user uploads. Remind them to keep the video, voice and music files: they are not in git.

### 9. Shorts
Do this when the publish text is approved, without being asked. Read `references/SHORTS.md`. It is a quick step: no new voice, no
rendering, no code changes.
1. Write `src/episodes/<base>/shorts.json`: two or three Shorts, each a list of the video's own shots by name.
2. `node crayon-explainer/scripts/short.mjs <base>` prints their scripts and lengths. Show them.
3. Write `src/episodes/<base>/SHORTS.md`: for each Short a prompt for a new session (cut, crops, thumbnail art) and its publish text.
   Show the prompts. **Stop.** The user starts them, or asks for one here: `short.mjs <base> s1` takes under a minute.

## Before you say it is done

- `render.sh` ended with OK, and you looked at stills of every chapter.
- Every number in the narration is in the fact table, and "reportedly" stands wherever the source is second-hand.
- No real person says an invented line, and the video asks its question without declaring anyone guilty.
- Every used track is credited. No sound comes from a plan that forbids commercial use.
