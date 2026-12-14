# The look and the shots

Measured on three videos of the reference channel, then used in ours. Art, kit and lists: `src/flat2d/README.md`.

## Look

- Round heads, black outlines, thin black limbs, **one** hard-edged darker band down one side. No sheen, gradient, texture or shadow effects.
- Named people have skin tone and hair; extras are plain white or grey.
- A place is one flat drawing in 2 to 3 layers that slide at different speeds, or a plain colour with a lighter oval.
- All art is SVG from code. No image generator was needed, so there is no daily image limit to plan around.
- The reference also cuts to side views, the back of a head, over-the-shoulder shots and close-ups of hands. Use them in dialogue.

## Rhythm

| | Reference | Aim |
|---|---|---|
| Shots a minute | 13 to 17 | up to 26 at our faster voice: 182 shots in 7:07 |
| Shot length | median 2.9 s | mean 2.1 to 2.7 s, none under 1 s |
| Camera | slow push or pan in two thirds of the shots, still in the rest | same |
| Cuts | hard cuts on the stressed word | same |

The newer the reference video, the faster it cuts: 9.6, then 12.8, then 17.1 changes a minute (a quick count that misses about a quarter).

The body mostly holds; the mouth, brows and one arm move. Change the expression on a word, not at the cut.

## Building shots (helpers in `src/flat2d/kit.ts`)

- `place(name)` sets location, light `flat` and camera. Keep the camera **level** (target y = position y); `cam(x, y, z)` does that.
  Full view `FLAT_CAM`, two people `z` 3.9 to 4.6, one person 2.9 to 3.8. The frame is 0.536 × z high and 0.95 × z wide.
- `who(id, x, facing, {...})` a person; `thing`, `pop` (appears at a word), `move` (travels between two words), `turns` (one drawing becomes another).
- `talk(place, actor, firstWord, lastWord, text)` a close-up with the line typed beside the speaker. `paper([...])` things on a table.
- `view: "side"` or `"back"` exists for lenny and mia. Over the shoulder: the back-view actor at z = 1.8, listed last.
- Overlays in `ui`: `speech`, `card`, `circle_arrows`, `bar_chart`.
- Anchors: `"w41"` a word, `"w41+6"` six frames later, `"+4"` from the cut, `"end"`.

## Text on screen

Only what the narrator does not say: a character's typed line, a label, a number in a chart. No captions of the narration.
A black card is for the one sentence that must land, at most one per chapter.

## What a long video needed

The AI Money Circle, 7:07: 1,389 words, nine chapters of 37 to 59 seconds, 182 shots, 19 different places (the main street in 41 shots,
the table and plain colours in 66), 20 people, 75 props. Plan with these numbers.

## Not built yet

The reference uses these and we have no overlay for them: split panels, thought bubbles, line charts, a counting number, maps, dissolves.
Build one in `FlatUi.tsx` only when a story needs it. Until then a falling line is a drawn prop (`prop_fall`).

## Mistakes already made

- **A road that swayed.** A floor that runs into the distance belongs on the `ground` layer, never on `near`.
- **A card cut off** before its last word after the voice got faster. `cues.mjs` now stops with an error: lower the card's `pace`.
- **Half a face** at the frame edge after a hat became a head. Check both edges when a person or a camera changes.
- The gestures "raise" and "point_up" cross the face on these short bodies: use `UP`, `HIP`, `OFFER` from the kit.
- Aim a speech text's `mouth` at the edge of the face, or the tick lands on the hair.
- The old overlays (`Ui.tsx`, `Captions.tsx`, `Callouts.tsx`) are for vertical video: use only those of `FlatUi.tsx`.
- `check_final.mjs` reports black and frozen spots to look at. Cards are black on purpose; a still newspaper for 2.7 s was acceptable.
