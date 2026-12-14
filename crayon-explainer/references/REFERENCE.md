# Studying a reference video

The look and rhythm numbers in `LOOK.md` and `SOUND.md` come from three videos of @Crayon_Capital. Do this again only for a new
reference, or when the user says a draft feels different from it.

1. **Files.** The user's samples stay in `faceless-video-v4/references/private/crayon/` (git-ignored): video, captions, cut list, overview
   sheet. Open `wolf_overview.jpg` or `nvidia_overview.jpg` once before drawing. Never commit, publish or copy frames, words or music.
   Downloading can conflict with YouTube's terms: work from files the user supplies.
2. **Breakdown.** Cut a part of at most 3 minutes: the tool needs about seven times the clip's length. Never run it beside another heavy job.

   ```bash
   sh ../rea-video/bin/run rea-video decompose part.mp4 -o <folder>/out/part --lang en
   ```
   Leave its one-thread setting alone: with four threads it crashed in 2 of 3 runs, with one in none of 6. It writes
   `report.md` (shots, lines with their speed and pauses, effects) and `stems/` (voice and music apart).
   Its guess of how a picture was made is weak without someone looking: it called this flat cartoon 27 % "3D render". Trust its
   timings, and judge the look from the pictures yourself.
3. **Music.** Run the measuring script on the **music stem**, never on the full sound: the voice hides the music.

   ```bash
   docker compose run --rm remotion python3 crayon-explainer/scripts/measure_music.py <music stem.wav> [captions.srt] [start second in the video]
   ```
   It lists level, brightness, bass and hits for every 10 s, then each moment the music changes with the words spoken there. Those words
   show what triggers a change. Run it on our own tracks too, and compare the same numbers.
4. **Pace.** Compare speed inside sentences and the length of pauses, not only words per minute: two reads with the same total can feel very different.
5. **Write down numbers, then aims**, and change one thing at a time. "It feels slow" became: faster bursts, pauses under 0.4 s.

Moods are judged from the story and the measurements. The final choice of music needs the user's ear.
