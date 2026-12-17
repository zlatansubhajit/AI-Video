# Shorts from the finished video

Two or three vertical Shorts that each tell one small story from the long video and link to it. They are **cuts**: the approved
narration, voices, music and pictures of `out/<base>_final.mp4` in a new order. No new recording, no rendering, no code changes.
One Short takes under a minute to build, two sheets to look at and a few numbers. Stop polishing there.
Worked example: `src/episodes/ai_money_circle/shorts.json` and `SHORTS.md`.

## Choose the stories

`node crayon-explainer/scripts/words.mjs <base>` prints every shot's name with its words. Build each script from whole shots:

| Part | Rule |
|---|---|
| First piece | the strangest line with a picture that moves, from anywhere in the video: a paradox, a number, a result. No date, no "this is" |
| Story | one scene that makes sense alone, with its dialogue, up to its payoff. Leave out "as we saw" and whatever the hook already said |
| Real world | one or two shots that say what it stands for |
| End card | a line that opens the **next** question, which the long video answers. It plays over the long video's thumbnail |

- 35 to 58 s, each Short from a different chapter. The long video's first minute should fit at least one of them.
- Keep the fairness lines: a "reportedly", or "not its only problem", may not fall out in the cut.
- The hook is 2 to 4 words that nobody says aloud. No captions of the narration.

## `src/episodes/<base>/shorts.json`

```json
"s1": {
  "hook": "INFINITE|MONEY?",
  "play": ["8.way_up", "1.lenny..nobody", "3.swap_a..chatgpt"],
  "end": "1.question",
  "crop": { "1.lenny": 0.63, "1.offer": [0.49, 1400], "1.walks": [[0.6, 0.44], 800] },
  "thumbs": [{ "from": "8.way_up+49", "x": 0.325, "w": 440, "text": "HE PAID|HIMSELF?" }]
}
```

- `play`: chapter 8's shot `way_up`, then chapter 1 from `lenny` to `nobody`, and so on. A new piece is also where the music jumps, so use few.
- `crop` is optional. Without it a shot shows the middle three quarters of the picture between yellow bands. `0.63` fills the screen around
  63 % of the width: use it for every shot of one person, big faces hold people. `[0.49, 1400]` sets the width too (1920 = everything).
  `[[0.6, 0.44], 800]` pans. A word is completely inside or completely outside.
- `thumbs`: one frame (`+49` frames into the shot), `w` 420 to 600 for a close-up, `y` its height (0.5). One big face, one object, two or
  three fat words that are not the hook. It must read at 100 pixels wide.

```bash
S=crayon-explainer/scripts/short.mjs
node $S <base>             # scripts, lengths, music credits: show the scripts to the user
node $S <base> s1 sheet    # its shots with a tick every tenth of the width: read the crops from this one picture
node $S <base> s1          # out/<base>_s1.mp4, _s1_thumb1.png ..., _s1_sheet.jpg
```

On the last sheet, grey is what YouTube covers. Fix cut-off faces and words once, build again, done.

## Prompts

Write `src/episodes/<base>/SHORTS.md`: one prompt and the publish text for each Short. The user pastes a prompt into a new session:

```
Build Short 2 of <base> with the crayon-explainer skill (phase 9, references/SHORTS.md). Branch video/<base>, video out/<base>_final.mp4.
The cut list is "s2" in src/episodes/<base>/shorts.json and is approved: keep its words and their order.
1. node crayon-explainer/scripts/short.mjs <base> s2 sheet, look at it once, set "crop": <which shots are close-ups>.
2. Thumbnail art, two options in "thumbs": A) <shot, words>; B) <shot, words>.
3. node crayon-explainer/scripts/short.mjs <base> s2, look at the sheet once, fix cut-off faces or words, build again.
Record nothing, render nothing, change no code. Send me the video and both thumbnails.
```

## Publishing

- The long video goes first; it must be public or unlisted. Then in YouTube Studio: Content, the Short, **Related video**, choose it, Save.
  This needs the channel's "advanced features". The link shows under the channel name, where the end card's arrow points.
- Title under 60 characters with the searched phrase first (from `PUBLISH.md`), no payoff. One sentence, one question, `#Shorts` last,
  and the credit line that the script listing prints.
- A custom 9:16 thumbnail needs a verified account.
- Altered or synthetic content: the same answer as the long video.
- No title may copy the shape of the long video's title or the other Shorts' (`references/CHANNEL_LOG.md`).
- One Short every day or two. Add each to the "Shorts cut from them" table of `references/CHANNEL_LOG.md`; after a week fill
  in "viewed vs swiped away" and the clicks on the related video, and copy the best one's shape.

Why our own cutter: public clipping skills (claude-shorts, clipify) transcribe talking heads, follow faces and burn in captions.
Here every shot and word already has a name, so a cut is one line of text.
