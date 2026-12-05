# Publish: <title>

## YouTube Shorts

**Title** (first one recommended; under 60 characters, no hashtags):
1. <the hook's most shocking concrete action> + <a hint of why> + one or two emoji
2. <"How to" or curiosity-gap version>
3. <character + situation + absurd result>

**Description:**
```
<2-3 sentences: the setup, the absurd action, the payoff. Present tense, contractions, one or two emoji.>

<one line with the fact or number the video teaches, if any>

#shorts #<topic> #<topic> #<format> #<format>
```

**Tags field** (comma-separated, 10-15, broad to specific):
```
<topic>, <topic variant>, <key fact or term>, <format: animated story, cartoon>, <search phrase people type>
```

**Pinned comment:** <a question that invites a one-word answer ("Guess the movie?" for an adaptation), or the fact as a one-liner>

## Thumbnail

1. Open the `## Thumbnail` section of `assets_src/v4/<slug>/ASSETS_REQUEST.md` (written in phase 3): main prompt,
   alternates, text overlay options.
2. Generate it with the `ai-studio-images` skill (Nano Banana 2 Lite), 1080x1920, attaching
   `assets_src/v4/lib/raw/style_master.png` and the hero's card `assets_src/v4/<slug>/raw/<hero>.png`.
3. Save the pick as `assets_src/v4/<slug>/thumbnail.png` (outside `raw/`, git-ignored).
4. Add the overlay text yourself (image models garble lettering): <chosen text>, big, in the empty top band.
5. YouTube Studio: Shorts take a custom thumbnail on upload; otherwise pick the frame <best frame, e.g. the hook>.
