# PUBLISH: <title> (long-form, 16:9, <length>)

Written <date>. Audience: <country, language>. Not a Short: no #Shorts. Worked example: `src/episodes/ai_money_circle/PUBLISH.md`.

## Thumbnail

<the chosen file in out/thumbnails/, 1280x720; the other options for the title test>

## Titles (best first)

| # | Title | Chars | Search term it serves | Thumbnail text |
|---|---|---|---|---|
| 1 | <the searched phrase in the first 30 characters, no payoff> | | | <two to four words, not the title> |

Recommendation: <which, and the evidence>. Changed from STORY.md's `## Packaging`: <why, or "no">.

## Description (paste)

```
<two lines: the searched phrase and the question the video answers>

<a short paragraph in plain words>

<one question for the comments>

CHAPTERS
0:00 <chapter 1>
<one line per chapter, from check_final.mjs>

MAIN SOURCES
<claim: link, one per line>

This is an explainer, not financial advice. <what it does not claim>

The characters are cartoon caricatures. They are not endorsed by, and do not speak for, the people or companies they resemble.

MUSIC
<the credit block that sound.sh prints, whole>

#<tag> #<tag> #<tag>
```

## Tags (one per line, under 500 characters)

```
<exact search phrase>
```

## Pinned comment

<a question about the video's own answer, with numbered choices>

## Upload settings

- Altered or synthetic content: <No: hand-drawn cartoon caricatures, nothing a viewer could take as real / Yes: reason>
- Captions: upload `out/<base>.srt` (Subtitles, English). Make it with
  `node scripts/v4/words_srt.mjs out/<base>.srt <prefix>_ch01 <prefix>_ch02 ...` (every chapter, in order).
- Translation: <language>: <title> / <first description line> (Subtitles, Add language, Title and description)
- Test & compare: <three thumbnails, or titles where Studio offers it>. Studio picks the winner by watch time.
- After upload: add the row to `crayon-explainer/references/CHANNEL_LOG.md`; seven days later, its numbers.

## Evidence for each keyword

| Phrase | Evidence | Delivered |
|---|---|---|

## Left out on purpose

- <searched phrase: why the video does not deliver it>
