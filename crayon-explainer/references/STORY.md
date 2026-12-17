# The story

## Two shapes

- **Idea with an analogy** (what we made): an everyday scene carries the idea, and the real events return to it. The method below.
- **Person or company story** (what the reference channel makes; not tried by us yet): the outcome first, the size of the win or the
  crime in one or two sentences; then back to the start, and forward in time; short comic dialogue every few lines; four or more
  chapters; the end is a quote or an uncomfortable moral.

Both start with the result or the promise, never with background.

## Method for an idea

- **One idea** that fits in a sentence. Example: a circle of money is fine, as long as a dollar comes in from outside it.
- **One analogy, one stage.** Lenny sells lemon squeezers, Mia sells lemonade, and every real deal also happens on their
  street. Choose an analogy that can break in the same way as the real thing.
- **An open loop.** Minute one promises an answer ("one question that tells them apart"); the last chapter gives it.
- **Alternate** real events with the street: a real deal, then Lenny doing the same thing in one line.
- **Fair.** Give the other side its best chapter. Show what could go wrong as a story, "not a forecast".
- **End small**: one concrete object that answers the open loop.

## Shape

| | |
|---|---|
| Length | about 195 words a minute at our voice speed: 1,389 words made 7:07. Ten minutes is about 1,950 words |
| Chapters | 45 to 60 seconds each, 120 to 200 words, one step of the argument each |
| Dialogue | short lines, at most about 10 words; a joke or a turn every 20 to 30 seconds |
| Sentences | short, plain words, one number at a time, big numbers rounded |

The reference runs at 148 words a minute with longer pauses, so its word counts do not fit our voice.

Start with a pilot of 2 to 3 minutes when the topic or the look is new. The pilot's text can then be spread over the long version.

## Format (the scripts read it)

`## Narration`, then `### Chapter 1: Title`, then one paragraph per speaker: `**Narrator:** ...`, `**Lenny:** ...`.
Each name needs an entry in `cast` in `explainer.json`. Any other `## ` heading ends the narration.

## Words

- No AI tells (`scripts/v3/ai_tells.json`): dashes, "not X, but Y", "here's the thing", stock words like "delve". When a
  model helps, have it critique the draft, not rewrite it.
- Vary from the last videos (`references/CHANNEL_LOG.md`): not the same analogy shape, open-loop wording or title shape
  every time. YouTube's review demonetizes channels that look made from one template. The story's `## Originality`
  line says what only this video has.

## Check

`node crayon-explainer/scripts/lint_story.mjs <base>` prints WARN lines for: a chapter outside 120-200 words, a
character line over 10 words, more than about 110 narrator words without a line from the street, every AI tell, and
every number the narration says that no fact-table row holds (a made-up street number gets a row with "analogy" as
its source). Run it before showing the narration and again before recording.

## Facts

- A table with claim, source link and result, filled in **before** recording. Open the page; a search snippet is not a source.
- Second-hand figures get "reportedly" in the narration and a note in the table. Look for the first reporter.
- Dates and shares move: mark what must be checked again on recording day and on publishing day.
- Soften what sources disagree on ("around eighty dollars") instead of choosing one.
- These stories are about real people and companies: an accusation needs a court finding or an official paper, and nothing may read as
  investment advice.
- A claim that many repeat but no opened source supports is left out, and the fact table says so.
- Leave out investigations and private matters of real people unless the story needs them.

## Real people and companies

- Companies appear as people with name badges, no logos. Lookalikes of chief executives are allowed only when the user chooses them.
- A lookalike never speaks an invented line. It may be shown with a real, sourced quote on a black card. Jokes go to the street.
