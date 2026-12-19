# Channel log (Shorts)

One row per video, newest last. It does two jobs:

1. **Variety.** `scripts/v3/story_lint.py` reads the Hook and Pivot columns and warns when a new story repeats the
   last videos' pivot or opens its hook the same way. `fv-publish` reads the Title column and changes the title's
   shape. YouTube's review flags channels whose videos look made from one template ("mass-produced"), even when
   each video is hand-made, so the format may repeat but the words must not.
2. **Feedback.** Seven days after an upload the user pastes the numbers from YouTube Studio (Analytics, the video,
   Engagement and Audience tabs). `fv-story` reads the table before choosing an angle, and the phase 1 report says
   which past video the new story is closest to and how that one did.

Who writes what: phase 1 adds the row (video, branch date, hook, pivot) when the story is approved; phase 10 adds the
title; the user, or the session they paste the numbers into, fills Uploaded and the numbers. Leave a cell `-` when
it is unknown; never guess a number.

Columns: **Viewed** = "viewed vs swiped away", the percentage that stayed. **Avg %** = average percentage viewed (over
100 % means people rewatched the loop). **Drop at** = the second where the retention graph falls hardest.

| Video | Branch date | Uploaded | Title | Hook | Pivot | Views 7d | Viewed | Avg % | Drop at | Note |
|---|---|---|---|---|---|---|---|---|---|---|
| mars_indoor_rain | 2026-11-27 | - | - | Alone on Mars, an astronaut lit rocket fuel in his bedroom. | question | - | - | - | - | - |
| two_digit_check | 2026-11-30 | - | Teen Glued a Fake Check, the Bank Paid Him $10,000 💸✈️ | A teenager handed a New York bank a fake check. | You see | - | - | - | - | - |
| two_cups_both_poisoned | 2026-12-01 | - | He Poisoned Both Cups and Drank One 🍷💀 | He poisoned both cups, drank one, and walked away alive. | You see | - | - | - | - | - |
| stopping_150000_soldiers_with_a_lute | 2026-12-03 | - | He Opened the Gates for 150,000 Enemies 🏯🎶 | He beat an entire invasion without drawing a single sword. | You see | - | - | - | - | - |
| billionaire_ran_his_own_heist | 2026-12-05 | - | He Watched His Vault Get Robbed, Then Held the Door 🚪💰 | A billionaire watched thieves rob his vault live, then held the door for them. | You see | - | - | - | - | - |
| sold_eiffel_tower_twice | 2026-12-08 | - | He Sold the Eiffel Tower for Scrap, Then Did It Again 🗼💰 | A man sold the Eiffel Tower for scrap, and he wasn't even done. | You see | - | - | - | - | - |
| dune_worm_bluetooth | 2026-12-10 | - | He summoned a sandworm... with Bluetooth 🪱🔊 | This is a 400-foot sandworm. | omitted | - | - | - | - | meme loop |
| doom_lands_in_phulera | 2026-12-12 | - | Doctor Doom vs Panchayat: Aadhaar Dikhao 😭📋 | Doctor Doom conquered the entire multiverse… and accidentally landed in Phulera. | omitted | - | - | - | - | meme loop, Hinglish |
| dune_x_cid | 2026-12-16 | - | Dune 3 x CID: Daya vs Giant Sandworm 🪱😂 | Emperor Paul Atreides rode in on a giant sandworm… to claim the universe's Spice. | omitted | - | - | - | - | meme loop, Hinglish |
| voldemort_in_mirzapur | 2026-12-18 | - | Voldemort in Mirzapur Picked the Wrong Haveli ⚡😭 | The darkest wizard alive just apparated into the wrong haveli in Mirzapur. | turns out | - | - | - | - | meme loop, Hinglish, 57 s |
| indian_mom_6am | 2026-12-17 | - | Discipline vs Motivation, Explained by Mom at 6 AM 🩴⏰ | The biggest fight between Discipline and Motivation happens at 6 AM sharp. | Turns out | - | - | - | - | meme loop, English, 47 s; upload the v2 cut (the gym is a dream, both wake on Mom's call) |

What the log already shows (2026-12-17): five story videos in a row used "You see," as the pivot, four of their
five titles start with "He", and the last two both read "He did X, Then Y". Vary both in the next story video.
Since then (2026-12-19) two in a row, voldemort_in_mirzapur and indian_mom_6am, used "Turns out": pick another pivot next.
