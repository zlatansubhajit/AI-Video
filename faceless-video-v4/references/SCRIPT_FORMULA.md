# Script formula

Recalibrated on Ricks Clips Shorts (2026-12-04; the older Der Explains numbers are retired): 55-75 s, 200-280
words, about 3.7 words per second, near-continuous speech, 0-6 hard cuts (one camera travels through a connected
world between beats). The video ends on the reveal, so it loops back to the hook.

## Numbers

| Property | Rule |
|---|---|
| Length | `words / 3.7 + 0.6 s`; target 55-75 s, so 200-280 words (`story_lint.py` fails outside 180-300) |
| Speech rate | 3.5-4.5 words/s, an energetic narrator; the pace comes from the script, never from speeding the audio up afterwards (atempo) |
| Sentences | about 8-16 words, joined with commas so the voice does not reset at every full stop; the hook 9-14 words; the last line short |
| Cuts | at most 6 hard cuts; about 3 eased camera moves per 10 s inside setups (CAMERA.md, MOTION.md) |

## Structure (adapting a film or a book)

| Part | Job | Example (two cups) |
|---|---|---|
| 1. Hook | the strongest act, the reason hidden; 9-14 words, no date, no setup | "A man in a mask drinks from a poisoned cup, and he's the one who walks away." |
| 2. Setup | present tense, one exact number | "Two cups sit on a rock, and one of them holds a poison with no smell." |
| 3. The mocker | the character who doubts or laughs at the hero; one quoted line of 4-12 words | His rival laughs, "I can read you like a book!" |
| 4. The calm hero | the hero says little and stays calm | "The masked man just shrugs and lets him pick." |
| 5. Escalation in threes | each beat bigger; the mocker gets cockier every time | swaps, more swaps, a speech about Sicilians |
| 6. The pivot | at 60-85 % of the runtime, the mechanism told through an everyday analogy. Open it with "You see,", "Turns out", "The trick was", "The catch was" or "What nobody knew", never the one the last videos used (CHANNEL_LOG.md) | "You see, he'd been eating a little of that poison every day, like a kid building up to spicy food." |
| 7. Payoff | shown on screen and landing on the mocker; the biggest reveal last, no moral, the last line loops to the hook | "Both cups were poisoned, and only one man was ready for it." |

## Language

- Told the way a kid tells a friend: 0-1 names, no dates.
- Film dialogue is paraphrased, never quoted word for word; the mocker's one quoted line is our own wording.
- One stressed word per line: put it at the end of the sentence, where the camera lands.
- Spoken English with contractions. Read it aloud once; cut anything you stumble on.
- Concrete nouns over abstractions; numbers that can show on screen.
- **No long abstract runs.** At most about 20 words of invisible psychology in a row before something the set
  can show.
- No narrator asides, no "let me tell you", no call to subscribe, no outro.
- No AI tells: dashes, "not X, but Y", "here's the thing", stock words like "delve" or "game-changer". When a model
  drafts or edits a line, have it critique your draft instead of rewriting it, so the voice stays yours.

## Packaging

- The titles and the thumbnail idea are chosen with the story (STORY.md `## Packaging`), before the script: the
  hook's first line delivers the first title's promise.
- No title card at frame 0 and no end card. "Guess the movie" goes in the pinned comment (PUBLISH.md).
- The cover is a payoff frame.
- Never name the film in the title or tags, unless the video itself names it (a parody; SKILL.md phase 10).

## Checks

`scripts/v3/story_lint.py` fails outside 180-300 words and warns on: a hook outside 9-14 words, a date, more than
one name, a missing pivot or one outside 60-85 % of the words, a hook that shares content words with the last
line (spoiler), a high share of short full-stop fragments, more than one quoted line or a quote over 12 words, an
outro or call to action, long sentences and uncontracted phrases. It also warns when the pivot was used in two of the
last five videos of `references/CHANNEL_LOG.md`, when the hook opens like one of them, and on every AI tell of
`scripts/v3/ai_tells.json` (dashes, "not X, but Y", staged openers, stock words). A warning is a question, not an order.

## Variety

The formula is the channel's spine; its surface must change from video to video. YouTube's automated review
demonetizes channels whose videos look made from one template ("mass-produced", "repetitive"), and in November 2026
it flagged hand-made scripted channels too. Keep the structure, change the words: the pivot phrase, the hook's
opening, the title's shape (CHANNEL_LOG.md), and give every story an `## Originality` line in STORY.md.
