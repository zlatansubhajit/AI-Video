# Flat 2D library

The flat cartoon look of "The AI Money Circle" (16:9). Everything is drawn in code, so it is separate from the cut-out library
(`public/assets/v3/lib`) and from the faceless skill. The `crayon-explainer` skill makes whole videos with it. The worked example is `src/episodes/ai_money_long_ch01`.

## Use it in a new video

1. `node src/flat2d/art.mjs <slug>` fills `public/assets/v3/<slug>/` (git-ignored) with all the art.
2. New drawings go in the video's own script, run with the same slug. Importing draws the library first:

   ```js
   // src/episodes/<slug>/art.mjs, run: node src/episodes/<slug>/art.mjs <slug>
   import { prop, rect, writeManifest } from "../../flat2d/art.mjs";
   prop("prop_door", 100, 200, rect(5, 5, 90, 190, "#8f4453"), 1);
   writeManifest();
   ```
3. In `index.ts`: `format: "16:9"`, `cast: CAST` from `src/flat2d/kit.ts`. Chapters share the art with `assetSlug: "<slug>"`.
4. In `shots.ts`: `place(name)`, `who(id, x, facing)`, `thing`, `pop`, `move`, `talk`, `paper` from the kit.

## What is there

- People: lenny, mia, neighbour_a, neighbour_b, neighbour_c, nvidia, amd, coreweave, lucent, openai, rita, landlord, stranger, buyer, dealer, neighbour_d, neighbour_e, winstar, microsoft, anthropic, huang, altman, su, amodei, nadella. Only lenny and mia have side and back views.
- `huang altman su amodei nadella` look like real chief executives: never give them an invented line.
- Places: lemon_street, chip_street, plain_yellow, plain_blue, plain_red, table, stage, office, datacenter, nineties, rain_street, sunset_street, old_street, rental_street, carlot, shopfront, warehouse, rain_rental, capitol.
- Props (`prop_`): squeezer, lemon, bill, chip, bulb, bubble, calendar_sept, notebook, notebook_blank, recipe, jar, bill_walk_a, bill_walk_b, letter, share, penny, phone_desk, price_tag, closed, calendar, glass, glass_full, pitcher, cash, cash_pile, calendar_aug, chat, letter_old, guarantee, lease, stake, receipt, share_stack, for_rent, bubble_chip, calendar_1919, calendar_2001, calendar_2030, board_rent, board_mia, sign_half, brush, coins, key, lease_signed, small_print, car_old, box, box_open, dollar, sample, free, tower_50, tower_750, paper, umbrella, question, rain_a, rain_b, pie, bill_senate, gavel, notebook_lucent, fall, phone, pie_half, pie_index, tag_nvidia, laptop, cart, ad, twelve, slice, worth_0, label_investment, label_sale, label_boom, label_customer, label_investment_red, label_promise, checklist.

## Sounds

- Effects, all Earshot: `public/audio/cues/ai_money_long/`: angry, bar_fall, bar_rise, bar_tick, bubble, bulb_ding, calendar_set, car_start, chat_blip_1, coin_clink, gavel, glass_tap, heavy_pile, key_tick_1, key_tick_2, key_tick_3, key_tick_4, key_tick_5, knock, notes_slide, page_rustle, paper_thump, pass_steps, pop_1, pop_2, rain, server_hum, sign_tap, stamp_press, street, swish_1, swish_2.
- Music by mood: `crayon-explainer/scripts/moods.json`, files in `public/audio/music/incompetech/` (git-ignored). Credit lines are required: `sound.sh` of the skill prints them.
