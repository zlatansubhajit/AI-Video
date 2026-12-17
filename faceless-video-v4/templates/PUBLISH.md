# Publish: <title>

Final file: `out/<slug>_final.mp4`. **Upload before <date>** (<the trend it rides>; leave out when there is none).

## Title

Use the first one. The others are for a retitle if views stall after 24-48 hours.

```
<trending keyword> + <the most absurd concrete action or quoted line> + one or two emoji
```
```
<second version>
```
```
<third version>
```

## Description

```
<one natural sentence with the main keywords: who, where, the absurd action>
<one teasing line, no payoff>

<a question that starts an argument in the comments> 👇

<parody or fan-made line, only when the video names someone else's character>

#<most searched> #<second> #<third> #<fourth> #Shorts
```

## Tags

```
<exact search phrase>
<exact search phrase>
<one tag per line, 15-25 tags, under 500 characters in all>
```

## Pinned comment

```
<a question with a one-word answer, tied to the trend>
```

## Upload settings

- Altered or synthetic content: <No: hand-drawn cartoon, nothing a viewer could take as real / Yes: reason>
- Captions: upload `out/<slug>.srt` (Subtitles, English). Make it with
  `docker compose run --rm remotion node scripts/v4/words_srt.mjs out/<slug>.srt <slug>`.
- Translation: <language>: <title> / <first description line> (Subtitles, Add language, Title and description)
- No title test for Shorts: if views stall after 24-48 hours, swap in title 2.
- After upload: add the title and upload date to `faceless-video-v4/references/CHANNEL_LOG.md`; seven days later, its
  numbers from YouTube Studio.

## Why these words (checked <YYYY-MM-DD>)

| Trend | Evidence | Used in |
|---|---|---|
| <trend> | <date, number or YouTube search suggestion> | <title, description, tags> |

Left out on purpose: <searched phrases this video does not deliver>.

Sources: <links>

## Thumbnail

1. Open the `## Thumbnail` section of `assets_src/v4/<slug>/ASSETS_REQUEST.md` (written in phase 3): main prompt,
   alternates, text overlay options.
2. Generate it with the `ai-studio-images` skill (Nano Banana 2 Lite), 1080x1920, attaching
   `assets_src/v4/lib/raw/style_master.png` and the hero's card `assets_src/v4/<slug>/raw/<hero>.png`.
3. Save the pick as `assets_src/v4/<slug>/thumbnail.png` (outside `raw/`, git-ignored).
4. Add the overlay text yourself (image models garble lettering): <chosen text>, big, in the empty top band.
5. YouTube Studio: Shorts take a custom thumbnail on upload; otherwise pick the frame <best frame, e.g. the hook>.
