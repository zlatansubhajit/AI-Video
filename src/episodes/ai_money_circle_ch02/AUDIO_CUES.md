# ai_money_circle_ch02 audio cues

Mix: public/audio/ai_money_circle_ch02_mix.mp3 (94.1 s, -14.3 LUFS, true peak -1.4 dBTP). Cue folder: public/audio/cues/ai_money_circle_ch02/ (ch01 files copied in).
Specs: earshot_spec.json, earshot_spec2.json, cue_plan.json. ElevenLabs: none (music reused from ch01: music_bed_a, music_bed_b).
Start = cue time minus file peak. No git commit, by instruction.

## Music
0.2-30 bed_a; 30-58.4 bed_b; silent 58.4-60.9; 60.9-66.3 bed_a; 66.3-73.5 bed_b low-passed 800 Hz, -4 dB; 73.5-83.2 bed_a; silent 83.2-85.0; 85.0-94.13 bed_a, fades out over the last 1.6 s.

## SFX
| Time | Screen | File | Source |
|---|---|---|---|
| 0-3.3, 80-82, 85-94.1 | street | street | ch01 (earshot city/street) |
| 0.87 | match cut | pop_1, swish_1 | ch01 (pop/soft, flick/thin) |
| 4.3, 33.2, 43.5 | chip click | squeezer_click | ch01 (pen/click, nearest) |
| 6.6 | chat | chat_blip_1/2 | earshot notify/knock |
| 8.7, 24.5, 49.1, 59.1 | paper / calendar flip | page_rustle | ch01 (paper/page) |
| 12.8 | old letter | crumple | earshot paper/ball |
| 15.0, 16.8, 69.0 | bars grow | bar_rise, bar_tick | earshot slide/paper, tick/key |
| 71.1 | bar falls | bar_fall | bar_rise reversed with ffmpeg |
| 18.5 | date card | calendar_set | ch01 |
| 22.0, 37.8, 76.8 | paper thumps | paper_thump | ch01 |
| 24.3-27.4, 44.8-54.2 | server room | server_hum | earshot space_hum/ship (nearest) |
| 27.4-28.55, 63.4, 64.1, 86.7, 87.3 | swishes | swish_1/2 | ch01 |
| 29.6-30.8 | footsteps in | office_steps | earshot step/tile |
| 36.3-37.8 | stack slides | flutter, notes_slide | ch01 |
| 40.0, 81.9 | coin | coin_clink | ch01 |
| 43.5, 92.9 | ting / ding | ding | library |
| 50.8-51.4, 63.9, 64.6, 87.1, 87.7 | pops | pop_1/2 | ch01, gain falling for the signs |
| 51.3, 81.4 | banknotes | banknotes_counted | library |
| 54.4 | receipt slap | paper_slap | library |
| 62.5 | phone | phone_ring (0.7 s) | earshot phone/ring |
| 67.5 | CLOSED sign | sign_tap | earshot tap/table |
| 77.6 | heavy pile | heavy_pile | earshot book/shut |
| 83.4 | bubble | bubble_round | earshot pro_pop_in/round |
| 89.8-91.1 | footsteps | pave_steps | earshot step/concrete |
| 91.2 | glass | glass_tap | ch01 |

Left out: 8.6-12 office tone (not made), 41.4 robot beep (earshot only guessed), 92.3 sip (earshot only guessed), 74.2 (none needed).
