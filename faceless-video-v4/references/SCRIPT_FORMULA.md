# Script formula

Measured on the reference short: 47.76 s, 158 words, 3.3 words per second, near-continuous speech, a hard cut
every 1.75 s. The video ends on the last word.

## Numbers

| Property | Rule |
|---|---|
| Length | `words / 3.3 + 0.6 s`; target 40-60 s, so 130-190 words |
| Speech rate | 3.2-3.5 words/s; sentence gaps 0.12-0.25 s; natural comma pauses |
| Sentences | about 8-16 words; the hook 12 or fewer; the last line short |
| Cuts | mean shot 1.5-2.2 s; at least 12 frames; at most 3.5 s unless the camera is moving through it |

## Structure

| Part | Job | Example (pilot) |
|---|---|---|
| 1. Paradox hook | sentence one is a concrete physical action plus a contradiction ("He threw open his gates for 150,000 invaders, then sat on the wall and played music") | "One farmer posted a sign: 'No treasure buried here.' It made him the richest man around." |
| 2. Setting | 1-2 lines: the normal world | "At first, nobody cared." |
| 3. Escalation, 3-6 beats | each beat bigger than the last; repeat one short tag line | "Then a baker dug one small hole, just to check. Next day, three neighbors dug too, just to check." |
| 4. Mystery beat | something happens that is not explained yet | "Then someone yelled in the dark: 'Gold!'" |
| 5. Payoff of the escalation | the biggest version, with numbers for callouts | "The farmer sat on his porch, renting shovels for two dollars each." |
| 6. Turn | the evidence breaks | "Because that stone was not gold. It was painted yellow." |
| 7. Pivot | "You see," or a direct question, then the mechanism | "And the voice that yelled 'Gold!'? That was the farmer. His earth was baked hard as stone." |
| 8. Ironic last line | lands the twist and calls back to the hook | "And the best part? The sign never lied." |

## Hook and story selection

- **Spoiler-free hook.** Sentence one shows the absurd act and holds back the mechanism and the twist. If the
  last line reuses the hook's content words, the hook gave the twist away (`story_lint.py` warns).
- Prefer stories with physical cause and effect that the camera can show; keep quotes under 8 words.
- **No long abstract runs.** At most about 20 words of invisible psychology (fear, suspicion, thinking) in a row
  before a gag or something the set can show (`story_lint.py` warns).
- No "he sneers / he sighs" narration (the face shows it), and no real-world date stamps that break the period.
- Three spaces where the story allows (approach / duel / cutaway); every new place needs its own world kit, so
  pick stories that fit the existing kits plus at most one new one.

## Writing for the voice and the camera

- Spoken English with contractions. Read it aloud once; cut anything you stumble on.
- One idea per sentence. Each sentence should suggest a picture you can stage with 1-3 characters.
- Put the surprising word at the end of the sentence: the snap-in lands on it.
- Concrete nouns over abstractions ("shovels, pickaxes, even soup spoons", not "all kinds of tools").
- Numbers that can show as callouts: prices, days, counts.
- In-story speech in quotes (the character flaps its mouth on it): keep it under 8 words.
- No narrator asides, no "let me tell you", no call to subscribe.

## Checks

`scripts/v3/story_lint.py` fails outside 130-190 words and warns on a long hook, long sentences, a missing
"You see" pivot (silence it with a line `Pivot: omitted (reason)`), a long last line, no repeated tag line and
uncontracted phrases. A warning is a question, not an order: the pilot omits "You see" on purpose.

The full pilot narration is in `examples/no_treasure_sign/STORY.md`.
