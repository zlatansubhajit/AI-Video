# Look targets (the side-by-side harness)

Pass bands for every render, measured against Ricks Clips Shorts. Each upgrade phase and each new video ends with
this check.

## Tools

| Step | Command (in `docker compose run --rm remotion ...`) |
|---|---|
| Reference frames (once; private, git-ignored) | `scripts/v4/fetch_ricks_refs.py faceless-video-v4/references/private/ricks/urls.txt` |
| Numbers | `python3 scripts/v4/look_metrics.py out/<slug>_final.mp4 --camera --json out/look/<slug>.json` |
| Reference numbers | `python3 scripts/v4/look_metrics.py faceless-video-v4/references/private/ricks/<id>/day` |
| Side-by-side | `python3 scripts/v4/side_sheet.py out/qa/<slug> faceless-video-v4/references/private/ricks --tag day` |

Script length is checked by `scripts/v3/story_lint.py`; hard cuts by `scripts/v3/script_build.py`.

## Pass bands

| Measure | Target | Pass band |
|---|---|---|
| Day / sunset L* p2 / p50 / p98 | 9 / 53 / 97 (measured) | p2 5-14, p50 48-58, p98 93-99 |
| Night L* p2 / p50 / p98 | 4 / 26 / 93 (measured) | p50 20-32 |
| Vivid share (C* >= 40) | day 0.24, sunset 0.26, night 0.19 | 0.18-0.32 |
| Dark band | violet-magenta, hue 330-350 (day/sunset), 318 (night), C* about 14-17 | not olive or brown (50-100) |
| Bright band | day neutral (C* about 5); sunset orange, hue about 74, C* about 29 | |
| White heads | V >= 0.85, tinted by the scene light | never grey, never pure white at night |
| Day shadow / lit ratio | 0.5, hue kept | 0.4-0.6 |
| Depth of field | about a third of shots | close-ups and inserts |
| Camera moving | 65 % of frames (measured, 60-69) | at least 55 % |
| Eased moves | 2.8 per 10 s (measured, 1.8-3.7) | 2-4 |
| Hold drift | median 0.36 thumbnail px/f, acting included (measured) | 0.2-0.5 |
| Hard cuts | 0, 1 and 8 in the measured three | at most 6 |
| Mouth of a speaker | a new shape about every 1.6 frames; shut on every m/b/p (measured by eye) | at least 10 shapes per second |
| Eyes and brows of a speaker | 0-2 changes per line, on the key word | 1-3 per line over 1.5 s |
| Script | 200-280 words, about 3.7 words/s, 55-75 s | lint fails outside 180-300 |

## Baseline (2026-12-04, before the upgrade)

`two_cups_both_poisoned_final.mp4` (58 s): L* p2 0.2 / p50 39.1 / p98 91.7, vivid 0.244, dark band hue 85
(olive, C* 8), bright band hue 90 (C* 14), blue/purple 0.128; camera moving 37.5 % of frames, 5.4 moves per
10 s, 18 hard cuts. Too dark in the mids, olive darks, too many cuts, camera still too often.

After phases 1, 2, 4 and 5 (same 7 stills of two_cups, frames 20-1700, `out/look/before` vs `out/look/after`):
L* p50 34.5 -> 41.3, vivid 0.32 -> 0.31, dark band hue olive -> violet (330). Still short of p50 64: the grade
needs the reference numbers to tune against.

## Reference (measured 2026-12-04)

12 story Shorts from @RicksClips3000 (`references/private/ricks/urls.txt`), 1 frame per second, caption band
masked, auto-tagged by light (811 frames):

| Light | Frames | L* p2 / p50 / p98 | Vivid | Dark hue / C* | Bright hue / C* | Blue/purple |
|---|---|---|---|---|---|---|
| day | 411 | 9.9 / 53.2 / 97.0 | 0.242 | 332 / 14.1 | 91 / 5.2 | 0.249 |
| sunset | 66 | 8.6 / 53.6 / 97.8 | 0.263 | 351 / 14.5 | 74 / 28.9 | 0.124 |
| night | 215 | 4.1 / 25.7 / 93.1 | 0.189 | 318 / 17.2 | 71 / 10.2 | 0.412 |

The plan's guessed day target (p50 64) was too bright; the measured one is about 53.

## Camera (measured 2026-12-05)

Three of the Shorts (i4hYq1oSXTg, 7dGWuCeZ8Ic, R-mWVMM-LAs, 55-67 s, 30 fps) downloaded to the git-ignored
`references/private/ricks/video/` and measured with `look_metrics.py --camera` (`out/look/ref_cam_<id>.json`):

| | Moving | Moves / 10 s | Cuts | Hold speed p25 / p50 / p90 (px/f) |
|---|---|---|---|---|
| i4hYq1oSXTg | 66.1 % | 3.7 | 0 | 0.13 / 0.37 / 1.43 |
| 7dGWuCeZ8Ic | 69.2 % | 1.8 | 1 | 0.15 / 0.36 / 1.05 |
| R-mWVMM-LAs | 60.4 % | 3.0 | 8 | |
| ours: lute episode (before the drift fix) | 57.3 % | 4.9 | 18 | 0.10 / 0.24 / 1.77 |

The plan's 65 % moving was right; its 6 moves per 10 s was double: the reference glides about once every 3.5 s and
drifts steadily in between. Ours moved in more, faster bursts and sat still between them: the base drift waited
for the last glide to land, so a setup was frozen until then. Fixed in `camera/moves.ts` (`driftFrame`): the drift
runs from the shot start, fades out during each glide and restarts when it lands.

`V3CamTest` (four 5 s setups, empty sets, no acting; `--props '{"arc":A,"push":P}'`), hold speed p10 / p50:
ARC 8 + push 0.0025 0.08 / 0.09 (moving 0 %); ARC 20 + 0.004 0.10 / 0.15; ARC 25 + 0.004 0.11 / 0.16 (25 %);
ARC 30 + 0.005 0.13 / 0.19 (44 %). Orbit alone cannot reach the reference 0.36 without swimming: the rest comes
from acting and foreground parallax, which the test has none of. Default chosen: ARC about 5 degrees per second
of setup + HOLD_PUSH 0.004 (MOTION.md).

## Faces (measured 2026-12-13)

Every frame of the five spoken lines in the three downloaded Shorts (the files have no sound, so the words are timed
by the burned-in captions):

- **Mouth:** about 30 shapes in 50 frames (hand count), in-betweens included: shut, pucker, O, half open, wide open with upper
  teeth and tongue, clenched, lip bite. Ours held a shape 4 frames on average (longest 20) and was shut on 7 of 23
  m/b/p sounds, because it followed the loudness.
- **Eyes and brows** hold for a whole phrase: the cellmate keeps one lidded look for 3.7 s of talking; the captain
  changes twice ("explode?" wide, "Get out" angry); the soldier once ("dead").
- **Blinks** are 3-4 frames; the mouth goes on talking. The calm changes in these lines happen behind one; shock and the angry outburst snap.
- The mood shapes the spoken mouth: anger is wide and clenched, smugness is lopsided.
- Listeners hold one face and blink.

Check: `V3TalkTest` (`src/engine/v3/qa/TalkTest.tsx`) and `src/engine/v3/cutout/visemes.check.ts`.

## After the grade fit (round 4, golden stills of two_cups: frames 20, 160, 420, 700, 1700)

| | L* p2 / p50 / p98 | Vivid | Dark hue / C* | Bright hue / C* |
|---|---|---|---|---|
| before the upgrade | 0.7 / 37.3 / 90.4 | 0.291 | 76 / 6.9 | 87 / 14.6 |
| after | 4.6 / 52.4 / 94.7 | 0.319 | 342 / 10.3 | 115 / 5.8 |
| after painters + grass (2026-12-05) | 4.7 / 52.4 / 93.9 | 0.345 | 341 / 10.5 | 72 / 18.6 |
| golden pass (2026-12-05) | 6.1 / 50.2 / 94.4 | 0.310 | 342 / 11.0 | 78 / 27.0 |
| reference sunset | 8.6 / 53.6 / 97.8 | 0.263 | 351 / 14.5 | 74 / 28.9 |

Golden pass (all pass bands met): sun #ffb878 with a violet fill (#b0a4e4), world albedo at 75 % saturation
(`sat` in the preset drives twoTone `uSat`, so the light carries the hue: grass reads olive-gold), the painted
backdrop washed 40 % toward the fog colour (`haze`), golden grade curve lifted (shadows 0.10, mids 0.70) and its
saturation eased to 1.0 / 1.04 / 1.1. Heads stay white (characters are not twoTone). Before that: mids and violet
darks matched. The highlights are still not orange: the bright pixels are grass and a cream
sky, which the grade cannot turn orange without tinting the heads. That is the set palette and sky (phase 3:
pink-violet sunset sky, sun disc, greens never leading), not the grade.

## Other presets (2026-12-05, V3WorldTest stills at 0.5 scale)

| Preset (frames) | | L* p2 / p50 / p98 | Vivid | Dark hue / C* | Bright hue / C* |
|---|---|---|---|---|---|
| day (world 0, 1, style 0) | before | 23.3 / 69.6 / 93.3 | 0.389 | 37 / 17.8 | 253 / 11.1 |
| | after | 15.1 / 56.8 / 93.1 | 0.294 | 16 / 21.3 | 265 / 19.4 |
| night (world 3) | before | 1.3 / 29.1 / 67.8 | 0.489 | 310 / 15.2 | 42 / 28.1 |
| | after | 1.6 / 25.9 / 68.5 | 0.189 | 305 / 15.7 | 45 / 25.6 |
| golden_drama (world 2, set temporarily) | unchanged | 27.6 / 49.5 / 75.5 | 0.223 | 5 / 30.2 | 64 / 31.7 |
| dusk (world 5, set temporarily) | unchanged | 16.3 / 32.6 / 74.1 | 0.123 | 359 / 28.7 | 55 / 17.4 |
| sunrise (world 0, set temporarily) | before -> fitted | 34.8 / 70.9 -> 29.6 / 67.3 | 0.411 -> 0.161 | 57 -> 34 | |

Day: the dark band is red-brown (hue 16): it is shaded wood albedo, outside the olive band 50-100, left as is.
The bright band is the blue sky, not neutral: the wide frames are mostly sky. Night p98 stays near 68: the test
frame has one lantern and no lit windows. Sunrise was refit once more after the last measurement (sun 2.1, fill
0.95, `sat` 0.85, slightly darker; not re-measured); a wide farm frame is the brightest content there is
(day on the same frame: p50 62.5).
