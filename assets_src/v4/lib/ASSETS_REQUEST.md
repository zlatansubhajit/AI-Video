# Asset request: shared v3 library

143 required images. Reply **"assets placed"** when they are saved.

## Rules (read first)
1. Generate the style master first, approve it, and attach `assets_src/v4/lib/raw/style_master.png` as the style/character reference to every other generation. Keep the same model, aspect ratio and seed if the tool has one.
2. Transparent PNG if the tool supports it. Otherwise use a perfectly flat background: magenta #FF00FF by default, green #00FF00 when the entry says so (purple, pink or magenta assets).
3. Sizes: characters 1024x1536; face sheets, props and extras 1024x1024; tileable textures 2048x2048.
4. Generate 4 candidates and pick the one closest to the master in line weight, white circle head, flat colours and thin limbs.
5. Save with the exact file name shown. PNG only.

Common failures: if a bust card comes back with arms, legs or a face, move the "NO ..." sentence to the top of the prompt and regenerate.

## Already available
- mst_droop_grey (drawn in code): already available, no action
- mst_wide_black (drawn in code): already available, no action
- glasses_rect_black (drawn in code): already available, no action
- nose_slits (drawn in code): already available, no action
- prop_katta (drawn in code): already available, no action
- prop_wand_pale (drawn in code): already available, no action
- prop_letter_rejected (drawn in code): already available, no action

## Check
```
docker compose run --rm remotion python3 scripts/v3/assets_request.py --check assets_src/v4/lib/ASSETS_REQUEST.md
```

## Checklist
- [ ] `assets_src/v4/lib/raw/style_master.png`
- [ ] `assets_src/v4/lib/raw/ref_expressions.png` (optional)
- [ ] `assets_src/v4/lib/raw/features_eyes.png`
- [ ] `assets_src/v4/lib/raw/features_brows.png`
- [ ] `assets_src/v4/lib/raw/features_mouths.png`
- [ ] `assets_src/v4/lib/raw/features_emotes.png`
- [ ] `assets_src/v4/lib/raw/farmer.png`
- [ ] `assets_src/v4/lib/raw/baker.png`
- [ ] `assets_src/v4/lib/raw/banker.png`
- [ ] `assets_src/v4/lib/raw/hooded.png`
- [ ] `assets_src/v4/lib/raw/neighbor_redcap.png`
- [ ] `assets_src/v4/lib/raw/neighbor_greencap.png`
- [ ] `assets_src/v4/lib/raw/bowler_man.png`
- [ ] `assets_src/v4/lib/raw/grandma.png`
- [ ] `assets_src/v4/lib/raw/lady_red.png`
- [ ] `assets_src/v4/lib/raw/boater_gent.png`
- [ ] `assets_src/v4/lib/raw/redcoat_townsman.png`
- [ ] `assets_src/v4/lib/raw/bonnet_woman.png`
- [ ] `assets_src/v4/lib/raw/kid_ginger.png`
- [ ] `assets_src/v4/lib/raw/oldman_bald.png`
- [ ] `assets_src/v4/lib/raw/kerchief_woman.png`
- [ ] `assets_src/v4/lib/raw/flatcap_man.png`
- [ ] `assets_src/v4/lib/raw/blacksmith.png`
- [ ] `assets_src/v4/lib/raw/girl_pigtails.png`
- [ ] `assets_src/v4/lib/raw/parts_torsos_1.png`
- [ ] `assets_src/v4/lib/raw/parts_hats_1.png`
- [ ] `assets_src/v4/lib/raw/parts_hair_1.png`
- [ ] `assets_src/v4/lib/raw/parts_torsos_2.png`
- [ ] `assets_src/v4/lib/raw/parts_torsos_3.png`
- [ ] `assets_src/v4/lib/raw/parts_hats_2.png`
- [ ] `assets_src/v4/lib/raw/parts_hats_3.png`
- [ ] `assets_src/v4/lib/raw/parts_hair_2.png`
- [ ] `assets_src/v4/lib/raw/parts_torsos_4.png`
- [ ] `assets_src/v4/lib/raw/parts_hair_3.png`
- [ ] `assets_src/v4/lib/raw/parts_hats_4.png`
- [ ] `assets_src/v4/lib/raw/parts_torsos_5.png`
- [ ] `assets_src/v4/lib/raw/parts_torsos_6.png`
- [ ] `assets_src/v4/lib/raw/parts_hair_4.png`
- [ ] `assets_src/v4/lib/raw/parts_hats_5.png`
- [ ] `assets_src/v4/lib/raw/parts_hats_6.png`
- [ ] `assets_src/v4/lib/raw/parts_torsos_7.png`
- [ ] `assets_src/v4/lib/raw/parts_torsos_8.png`
- [ ] `assets_src/v4/lib/raw/parts_torsos_9.png`
- [ ] `assets_src/v4/lib/raw/parts_hair_5.png`
- [ ] `assets_src/v4/lib/raw/parts_hats_7.png`
- [ ] `assets_src/v4/lib/raw/parts_torsos_10.png`
- [ ] `assets_src/v4/lib/raw/parts_hair_6.png`
- [ ] `assets_src/v4/lib/raw/mst_farmer_red.png`
- [ ] `assets_src/v4/lib/raw/mst_banker_grey.png`
- [ ] `assets_src/v4/lib/raw/mst_baker_brown.png`
- [ ] `assets_src/v4/lib/raw/mst_bowler_red.png`
- [ ] `assets_src/v4/lib/raw/mst_greencap_brown.png`
- [ ] `assets_src/v4/lib/raw/mst_white_walrus.png`
- [ ] `assets_src/v4/lib/raw/mst_black_handlebar.png`
- [ ] `assets_src/v4/lib/raw/glasses_round.png`
- [ ] `assets_src/v4/lib/raw/beard_white.png`
- [ ] `assets_src/v4/lib/raw/beard_black.png`
- [ ] `assets_src/v4/lib/raw/sack_mask_head.png`
- [ ] `assets_src/v4/lib/raw/sack_mask_hand.png`
- [ ] `assets_src/v4/lib/raw/ski_mask_black.png`
- [ ] `assets_src/v4/lib/raw/mst_short_black.png`
- [ ] `assets_src/v4/lib/raw/goggles_brass.png`
- [ ] `assets_src/v4/lib/raw/prop_shovel.png`
- [ ] `assets_src/v4/lib/raw/prop_pickaxe.png`
- [ ] `assets_src/v4/lib/raw/prop_spoon.png`
- [ ] `assets_src/v4/lib/raw/prop_hammer.png`
- [ ] `assets_src/v4/lib/raw/prop_lantern.png`
- [ ] `assets_src/v4/lib/raw/prop_megaphone.png`
- [ ] `assets_src/v4/lib/raw/prop_paintbrush_yellow.png`
- [ ] `assets_src/v4/lib/raw/prop_cane.png`
- [ ] `assets_src/v4/lib/raw/prop_coin.png`
- [ ] `assets_src/v4/lib/raw/prop_coin_side.png`
- [ ] `assets_src/v4/lib/raw/prop_cashbox.png`
- [ ] `assets_src/v4/lib/raw/prop_moneybag.png`
- [ ] `assets_src/v4/lib/raw/prop_nail.png`
- [ ] `assets_src/v4/lib/raw/prop_woodchip.png`
- [ ] `assets_src/v4/lib/raw/prop_rake.png`
- [ ] `assets_src/v4/lib/raw/prop_bucket.png`
- [ ] `assets_src/v4/lib/raw/prop_lute.png`
- [ ] `assets_src/v4/lib/raw/prop_broom.png`
- [ ] `assets_src/v4/lib/raw/prop_teacup.png`
- [ ] `assets_src/v4/lib/raw/prop_sword_sheathed.png`
- [ ] `assets_src/v4/lib/raw/prop_horse.png`
- [ ] `assets_src/v4/lib/raw/prop_banner.png`
- [ ] `assets_src/v4/lib/raw/prop_hundred_bill.png`
- [ ] `assets_src/v4/lib/raw/prop_cake.png`
- [ ] `assets_src/v4/lib/raw/prop_cash_stack.png`
- [ ] `assets_src/v4/lib/raw/prop_clapperboard.png`
- [ ] `assets_src/v4/lib/raw/prop_clapperboard_closed.png`
- [ ] `assets_src/v4/lib/raw/prop_dough_bowl.png`
- [ ] `assets_src/v4/lib/raw/prop_duffel_open.png`
- [ ] `assets_src/v4/lib/raw/prop_exec_chair.png`
- [ ] `assets_src/v4/lib/raw/prop_gear_bag.png`
- [ ] `assets_src/v4/lib/raw/prop_getaway_van.png`
- [ ] `assets_src/v4/lib/raw/prop_phone.png`
- [ ] `assets_src/v4/lib/raw/prop_slot_a.png`
- [ ] `assets_src/v4/lib/raw/prop_slot_b.png`
- [ ] `assets_src/v4/lib/raw/prop_swat_van.png`
- [ ] `assets_src/v4/lib/raw/prop_bill_long.png`
- [ ] `assets_src/v4/lib/raw/prop_bill_tray.png`
- [ ] `assets_src/v4/lib/raw/prop_cigar.png`
- [ ] `assets_src/v4/lib/raw/prop_envelope.png`
- [ ] `assets_src/v4/lib/raw/prop_fish_crate.png`
- [ ] `assets_src/v4/lib/raw/prop_key_brass.png`
- [ ] `assets_src/v4/lib/raw/prop_letter.png`
- [ ] `assets_src/v4/lib/raw/prop_letter_stamped.png`
- [ ] `assets_src/v4/lib/raw/prop_limo.png`
- [ ] `assets_src/v4/lib/raw/prop_newspaper.png`
- [ ] `assets_src/v4/lib/raw/prop_newspaper_pile.png`
- [ ] `assets_src/v4/lib/raw/prop_phone_candlestick.png`
- [ ] `assets_src/v4/lib/raw/prop_rubber_stamp.png`
- [ ] `assets_src/v4/lib/raw/prop_suitcase.png`
- [ ] `assets_src/v4/lib/raw/prop_suitcase_cash.png`
- [ ] `assets_src/v4/lib/raw/prop_phone_hand.png`
- [ ] `assets_src/v4/lib/raw/prop_cap_red.png`
- [ ] `assets_src/v4/lib/raw/prop_chain_gold.png`
- [ ] `assets_src/v4/lib/raw/prop_chai_cup.png`
- [ ] `assets_src/v4/lib/raw/prop_glasses.png`
- [ ] `assets_src/v4/lib/raw/prop_lauki.png`
- [ ] `assets_src/v4/lib/raw/prop_notebook.png`
- [ ] `assets_src/v4/lib/raw/prop_register.png`
- [ ] `assets_src/v4/lib/raw/prop_chappal_blue.png`
- [ ] `assets_src/v4/lib/raw/prop_dumbbell.png`
- [ ] `assets_src/v4/lib/raw/prop_shoes_white.png`
- [ ] `assets_src/v4/lib/raw/prop_shoes_blue.png`
- [ ] `assets_src/v4/lib/raw/prop_owl.png`
- [ ] `assets_src/v4/lib/raw/prop_owl_flap.png`
- [ ] `assets_src/v4/lib/raw/tex_cracked_earth.png`
- [ ] `assets_src/v4/lib/raw/tex_tilled_soil.png`
- [ ] `assets_src/v4/lib/raw/tex_grass.png`
- [ ] `assets_src/v4/lib/raw/tex_roof_tiles_grey.png`
- [ ] `assets_src/v4/lib/raw/tex_plaster_white.png`
- [ ] `assets_src/v4/lib/raw/tex_wood_planks.png`
- [ ] `assets_src/v4/lib/raw/tex_red_brick.png`
- [ ] `assets_src/v4/lib/raw/tex_barn_boards_red.png`
- [ ] `assets_src/v4/lib/raw/tex_cobblestone.png`
- [ ] `assets_src/v4/lib/raw/tex_dirt_path.png`
- [ ] `assets_src/v4/lib/raw/tex_sign_wood_blank.png`
- [ ] `assets_src/v4/lib/raw/tex_sunflower_head.png`
- [ ] `assets_src/v4/lib/raw/tex_leaf.png`
- [ ] `assets_src/v4/lib/raw/tex_grass_tuft.png`
- [ ] `assets_src/v4/lib/raw/tex_dead_grass_tuft.png`
- [ ] `assets_src/v4/lib/raw/tex_city_wall_stone.png`
- [ ] `assets_src/v4/lib/raw/tex_red_lacquer.png`

## Prompts

### style_master
- Type: reference
- Size: 1024x1536
- Background: magenta #FF00FF
- Save as: `assets_src/v4/lib/raw/style_master.png`

```
2D flat vector cartoon, children's animated-story style. A farmer stick figure standing straight, full body, front view, centred.
HEAD: a perfectly round plain white circle (#f4f4f2) with a bold black outline; no nose, no ears, no cheeks, no blush.
FACE: two small black half-lidded eyes (a straight lid line over a black half-oval), a bushy red handlebar moustache, a small smile under it.
HAT: a straw hat with a red band and a slightly dented crown, sitting LOW on the head and covering the top third of the head, brim wider than the head, straw weave drawn with thin lines.
BODY: a rounded bean-shaped torso slightly narrower at the top, wearing blue denim overalls with two yellow buttons, a bib pocket, an orange square patch with dashed stitching and a small red patch, a blue-and-white vertically striped shirt, a red bandana with white polka dots knotted at the neck.
LIMBS: arms and legs are thin straight black lines (stick figure), arms hanging slightly away from the body ending in small solid black dot hands, legs long thin black lines with no shoes.
PROPORTIONS: head 1 unit wide, torso 1.25 units tall and 0.9 units wide, legs 1.4 units long. The head slightly overlaps the top of the torso, no neck.
LINE: uniform bold black outline (about 4 % of the head width) on head, hat and torso; thinner inner detail lines; flat saturated colours with one soft shading tone on the right side.
BACKGROUND: perfectly flat solid magenta #FF00FF, no shadow, no ground, no text, no gradient.
```

### ref_expressions
- Type: reference (optional)
- Size: 2048x1024
- Background: magenta #FF00FF
- Save as: `assets_src/v4/lib/raw/ref_expressions.png`

```
Same art style as the attached reference image. 18 plain white heads in a 3 x 6 grid, each showing one expression (smug, determined, grin with teeth, happy closed eyes, wink, calm closed eyes, neutral, skeptical, small surprise, shock, scared, angry yell, sad crying, tired, effort, happy yell, scheming, dizzy with spiral eyes); flat solid magenta #FF00FF background; no text.
```

### features_eyes
- Type: sheet
- Size: 1024x1024
- Background: magenta #FF00FF
- Save as: `assets_src/v4/lib/raw/features_eyes.png`

```
Same art style as the attached reference image. A sprite sheet of isolated cartoon face features for a plain white round head, drawn in solid black (and white where stated) with the same bold line weight as the reference. Arrange the items in a clean grid of 4 rows and 5 columns with LARGE empty space between items (at least half an item size), every item at the same scale as it would appear on the same head, each item a separate shape that does not touch any other. Flat solid magenta #FF00FF background, no text, no labels, no numbers, no shadows, no face circle.
Items, left to right and top to bottom: single LEFT eyes only (the right eye is mirrored in code). 1) dot (black vertical oval); 2) dot small; 3) lidded (straight lid line over a black half-oval); 4) lidded angry (lid slanted down toward the nose); 5) lidded tired (droopy curved lid over a small half-oval); 6) half (dot cut by a lid line (blink in-between)); 7) closed line (short straight line); 8) happy arc (upside-down U); 9) sad arc (downward U); 10) squeeze (> chevron); 11) shock (white circle, black outline, small centred pupil (2x dot height)); 12) shock small pupil (same with a tiny pupil); 13) scared (white circle, small pupil near the top); 14) side (white eye with the pupil pushed to one side); 15) spiral; 16) star; 17) heart; 18) x; 19) wide dot (larger round dot); 20) sly (lid line with the half-oval pushed to one side).
```

### features_brows
- Type: sheet
- Size: 1024x1024
- Background: magenta #FF00FF
- Save as: `assets_src/v4/lib/raw/features_brows.png`

```
Same art style as the attached reference image. A sprite sheet of isolated cartoon face features for a plain white round head, drawn in solid black (and white where stated) with the same bold line weight as the reference. Arrange the items in a clean grid of 3 rows and 4 columns with LARGE empty space between items (at least half an item size), every item at the same scale as it would appear on the same head, each item a separate shape that does not touch any other. Flat solid magenta #FF00FF background, no text, no labels, no numbers, no shadows, no face circle.
Items, left to right and top to bottom: single LEFT brows only; leave the last cell of the grid empty. 1) flat; 2) raised; 3) angry (slanted down to the inside); 4) worried (slanted up to the inside); 5) high arc; 6) skeptical (raised hook); 7) thick flat; 8) thick angry; 9) short; 10) wavy; 11) droop.
```

### features_mouths
- Type: sheet
- Size: 1024x1024
- Background: magenta #FF00FF
- Save as: `assets_src/v4/lib/raw/features_mouths.png`

```
Same art style as the attached reference image. A sprite sheet of isolated cartoon face features for a plain white round head, drawn in solid black (and white where stated) with the same bold line weight as the reference. Arrange the items in a clean grid of 4 rows and 6 columns with LARGE empty space between items (at least half an item size), every item at the same scale as it would appear on the same head, each item a separate shape that does not touch any other. Flat solid magenta #FF00FF background, no text, no labels, no numbers, no shadows, no face circle.
Items, left to right and top to bottom: outlines black, interior dark red #5c222b, teeth white, tongue pink #e86e78. 1) smile; 2) smile wide; 3) smirk; 4) dash; 5) frown; 6) wavy; 7) o small; 8) O big; 9) open happy (D shape, white top-teeth band, tongue); 10) grin teeth (wide rounded rectangle, white teeth grid); 11) gritted small; 12) yell (big trapezoid, top teeth, tongue); 13) yell small; 14) laugh; 15) sad open; 16) tongue out; 17) whistle; 18) closed smile wide; 19) talk a; 20) talk e; 21) talk o; 22) chew; 23) gasp; 24) flat long.
```

### features_emotes
- Type: sheet
- Size: 1024x1024
- Background: magenta #FF00FF
- Save as: `assets_src/v4/lib/raw/features_emotes.png`

```
Same art style as the attached reference image. A sprite sheet of isolated cartoon face features for a plain white round head, drawn in solid black (and white where stated) with the same bold line weight as the reference. Arrange the items in a clean grid of 3 rows and 4 columns with LARGE empty space between items (at least half an item size), every item at the same scale as it would appear on the same head, each item a separate shape that does not touch any other. Flat solid magenta #FF00FF background, no text, no labels, no numbers, no shadows, no face circle.
Items, left to right and top to bottom: 1) sweat drop (light blue, outlined, white highlight); 2) steam puff; 3) steam puff 2; 4) tear stream; 5) tear drop; 6) sparkle 4pt (white four-point twinkle); 7) sparkle small; 8) anger mark (red); 9) question mark; 10) exclaim mark; 11) dust puff (beige); 12) zzz.
```

### farmer
- Type: character
- Size: 1024x1536
- Background: magenta #FF00FF
- headwear: low_hat | build: adult | extras: mst_farmer_red
- Save as: `assets_src/v4/lib/raw/farmer.png`

```
2D flat cartoon stick-figure character, FRONT VIEW, centred, portrait canvas 1024x1536. Draw ONLY the head and the torso: NO arms, NO legs, NO hands, NO feet (they are added later as thin separate lines).
HEAD: a round plain white circle with a bold black outline. The face must be COMPLETELY BLANK: no eyes, no eyebrows, no mouth, no nose, no moustache, no glasses (they are added later). A hat, helmet or hair sits snugly on the head.
TORSO: ONE simple rounded can shape, like a small painted tin can: straight or slightly bulging sides, rounded shoulders and a rounded bottom at the hips. SLEEVELESS: nothing sticks out at the sides, no sleeves, no cape, no loose cloth, no layered garments hanging past the can's outline.
HEAD ON TORSO: the head sits DIRECTLY ON TOP of the can and overlaps its top edge, pressed onto it like a snowman's head: NO neck, NO gap, no background visible anywhere between the head and the torso.
PROPORTIONS: the head is about as wide as the torso, and the torso is about 1.2 times as tall as the head.
CLOTHES ARE PAINT: the costume is painted onto the can as flat colour areas and simple bold patterns (bands, stripes, zigzags, dots, a painted collar, a painted belt, buttons, a crest), all following the can's surface. No fabric folds, no wrinkles, no 3D armour plates.
LINES AND COLOUR: bold clean black outline about 4 % of the head width; thinner lines for pattern edges; flat saturated colours with one soft shade down the right side of the can. Do NOT draw any shine, gloss or white highlight (it is added later).
Top of the head (or hat) about 8 % from the top of the canvas, the figure centred.
CHARACTER: middle-aged farmer. HAT: straw hat with a red band and a dented crown, sitting low, covering the top third of the head, wide brim, straw weave lines. TORSO: blue denim overalls with a bib pocket, two yellow buttons, an orange square patch with dashed white stitching on the lower left and a small red patch on the right, blue-and-white vertical striped shirt visible at the shoulders, red bandana with white polka dots knotted at the neck.
BACKGROUND: perfectly flat solid magenta #FF00FF with nothing else; no shadow, no ground, no text, no watermark.
```

### baker
- Type: character
- Size: 1024x1536
- Background: magenta #FF00FF
- headwear: low_hat | build: adult | extras: mst_baker_brown
- Save as: `assets_src/v4/lib/raw/baker.png`

```
2D flat cartoon stick-figure character, FRONT VIEW, centred, portrait canvas 1024x1536. Draw ONLY the head and the torso: NO arms, NO legs, NO hands, NO feet (they are added later as thin separate lines).
HEAD: a round plain white circle with a bold black outline. The face must be COMPLETELY BLANK: no eyes, no eyebrows, no mouth, no nose, no moustache, no glasses (they are added later). A hat, helmet or hair sits snugly on the head.
TORSO: ONE simple rounded can shape, like a small painted tin can: straight or slightly bulging sides, rounded shoulders and a rounded bottom at the hips. SLEEVELESS: nothing sticks out at the sides, no sleeves, no cape, no loose cloth, no layered garments hanging past the can's outline.
HEAD ON TORSO: the head sits DIRECTLY ON TOP of the can and overlaps its top edge, pressed onto it like a snowman's head: NO neck, NO gap, no background visible anywhere between the head and the torso.
PROPORTIONS: the head is about as wide as the torso, and the torso is about 1.2 times as tall as the head.
CLOTHES ARE PAINT: the costume is painted onto the can as flat colour areas and simple bold patterns (bands, stripes, zigzags, dots, a painted collar, a painted belt, buttons, a crest), all following the can's surface. No fabric folds, no wrinkles, no 3D armour plates.
LINES AND COLOUR: bold clean black outline about 4 % of the head width; thinner lines for pattern edges; flat saturated colours with one soft shade down the right side of the can. Do NOT draw any shine, gloss or white highlight (it is added later).
Top of the head (or hat) about 8 % from the top of the canvas, the figure centred.
CHARACTER: village baker. HAT: tall puffy white chef's toque with a pleated band, sitting low and snug on the head (covers the top third), the puff leaning slightly to one side, dashed seam line on the band. TORSO: light blue shirt with a rolled collar, short white bib apron with a front pocket and a few flour smudges, apron strings tied at the waist. SHAPE: the whole torso is one short rounded bean about as tall as the head is wide, the same height as the other bust cards in the reference; the hem stops at the hips, NO skirt or apron reaching down, NO sleeves hanging past the hem.
BACKGROUND: perfectly flat solid magenta #FF00FF with nothing else; no shadow, no ground, no text, no watermark.
```

### banker
- Type: character
- Size: 1024x1536
- Background: magenta #FF00FF
- headwear: low_hat | build: stout | extras: mst_banker_grey
- Save as: `assets_src/v4/lib/raw/banker.png`

```
2D flat cartoon stick-figure character, FRONT VIEW, centred, portrait canvas 1024x1536. Draw ONLY the head and the torso: NO arms, NO legs, NO hands, NO feet (they are added later as thin separate lines).
HEAD: a round plain white circle with a bold black outline. The face must be COMPLETELY BLANK: no eyes, no eyebrows, no mouth, no nose, no moustache, no glasses (they are added later). A hat, helmet or hair sits snugly on the head.
TORSO: ONE simple rounded can shape, like a small painted tin can: straight or slightly bulging sides, rounded shoulders and a rounded bottom at the hips. SLEEVELESS: nothing sticks out at the sides, no sleeves, no cape, no loose cloth, no layered garments hanging past the can's outline.
HEAD ON TORSO: the head sits DIRECTLY ON TOP of the can and overlaps its top edge, pressed onto it like a snowman's head: NO neck, NO gap, no background visible anywhere between the head and the torso.
PROPORTIONS: the head is about as wide as the torso, and the torso is about 1.2 times as tall as the head.
CLOTHES ARE PAINT: the costume is painted onto the can as flat colour areas and simple bold patterns (bands, stripes, zigzags, dots, a painted collar, a painted belt, buttons, a crest), all following the can's surface. No fabric folds, no wrinkles, no 3D armour plates.
LINES AND COLOUR: bold clean black outline about 4 % of the head width; thinner lines for pattern edges; flat saturated colours with one soft shade down the right side of the can. Do NOT draw any shine, gloss or white highlight (it is added later).
Top of the head (or hat) about 8 % from the top of the canvas, the figure centred.
CHARACTER: rich town banker. HAT: tall black silk top hat with a red band and a subtle highlight stripe, sitting low on the head (covers the top quarter), brim slightly curved. TORSO: black pinstripe three-piece suit with lapels, white shirt collar, red tie, white folded pocket square, a gold pocket-watch chain across a dark waistcoat, slightly round belly.
BACKGROUND: perfectly flat solid magenta #FF00FF with nothing else; no shadow, no ground, no text, no watermark.
```

### hooded
- Type: character
- Size: 1024x1536
- Background: magenta #FF00FF
- headwear: sack | build: adult | extras: none
- Save as: `assets_src/v4/lib/raw/hooded.png`

```
2D flat cartoon stick-figure character, FRONT VIEW, centred, portrait canvas 1024x1536. Draw ONLY the head and the torso: NO arms, NO legs, NO hands, NO feet (they are added later as thin separate lines).
HEAD: a round plain white circle with a bold black outline. The face must be COMPLETELY BLANK: no eyes, no eyebrows, no mouth, no nose, no moustache, no glasses (they are added later). A hat, helmet or hair sits snugly on the head.
TORSO: ONE simple rounded can shape, like a small painted tin can: straight or slightly bulging sides, rounded shoulders and a rounded bottom at the hips. SLEEVELESS: nothing sticks out at the sides, no sleeves, no cape, no loose cloth, no layered garments hanging past the can's outline.
HEAD ON TORSO: the head sits DIRECTLY ON TOP of the can and overlaps its top edge, pressed onto it like a snowman's head: NO neck, NO gap, no background visible anywhere between the head and the torso.
PROPORTIONS: the head is about as wide as the torso, and the torso is about 1.2 times as tall as the head.
CLOTHES ARE PAINT: the costume is painted onto the can as flat colour areas and simple bold patterns (bands, stripes, zigzags, dots, a painted collar, a painted belt, buttons, a crest), all following the can's surface. No fabric folds, no wrinkles, no 3D armour plates.
LINES AND COLOUR: bold clean black outline about 4 % of the head width; thinner lines for pattern edges; flat saturated colours with one soft shade down the right side of the can. Do NOT draw any shine, gloss or white highlight (it is added later).
Top of the head (or hat) about 8 % from the top of the canvas, the figure centred.
CHARACTER: mysterious hooded figure at night. HEAD: covered by a brown burlap sack tied at the neck with rope, coarse weave lines, two stitched dark eye holes and a stitched crooked mouth line, the sack top folded and floppy. TORSO: long black hooded cloak falling straight to the bottom of the torso, deep folds drawn with thin lines. (For this asset ignore the blank-white-head rule: the whole head is the sack.)
BACKGROUND: perfectly flat solid magenta #FF00FF with nothing else; no shadow, no ground, no text, no watermark.
(For this asset ignore the blank-white-head rule: the whole head is the sack.)
```

### neighbor_redcap
- Type: character
- Size: 1024x1536
- Background: magenta #FF00FF
- headwear: low_hat | build: adult | extras: none
- Save as: `assets_src/v4/lib/raw/neighbor_redcap.png`

```
2D flat cartoon stick-figure character, FRONT VIEW, centred, portrait canvas 1024x1536. Draw ONLY the head and the torso: NO arms, NO legs, NO hands, NO feet (they are added later as thin separate lines).
HEAD: a round plain white circle with a bold black outline. The face must be COMPLETELY BLANK: no eyes, no eyebrows, no mouth, no nose, no moustache, no glasses (they are added later). A hat, helmet or hair sits snugly on the head.
TORSO: ONE simple rounded can shape, like a small painted tin can: straight or slightly bulging sides, rounded shoulders and a rounded bottom at the hips. SLEEVELESS: nothing sticks out at the sides, no sleeves, no cape, no loose cloth, no layered garments hanging past the can's outline.
HEAD ON TORSO: the head sits DIRECTLY ON TOP of the can and overlaps its top edge, pressed onto it like a snowman's head: NO neck, NO gap, no background visible anywhere between the head and the torso.
PROPORTIONS: the head is about as wide as the torso, and the torso is about 1.2 times as tall as the head.
CLOTHES ARE PAINT: the costume is painted onto the can as flat colour areas and simple bold patterns (bands, stripes, zigzags, dots, a painted collar, a painted belt, buttons, a crest), all following the can's surface. No fabric folds, no wrinkles, no 3D armour plates.
LINES AND COLOUR: bold clean black outline about 4 % of the head width; thinner lines for pattern edges; flat saturated colours with one soft shade down the right side of the can. Do NOT draw any shine, gloss or white highlight (it is added later).
Top of the head (or hat) about 8 % from the top of the canvas, the figure centred.
CHARACTER: young farmhand. HAT: red baseball-style cap with a short brim, sitting low, curly ginger hair sticking out at both sides. TORSO: yellow shirt under blue denim overalls with one white button on each strap and a bib pocket.
BACKGROUND: perfectly flat solid magenta #FF00FF with nothing else; no shadow, no ground, no text, no watermark.
```

### neighbor_greencap
- Type: character
- Size: 1024x1536
- Background: magenta #FF00FF
- headwear: low_hat | build: adult | extras: mst_greencap_brown
- Save as: `assets_src/v4/lib/raw/neighbor_greencap.png`

```
2D flat cartoon stick-figure character, FRONT VIEW, centred, portrait canvas 1024x1536. Draw ONLY the head and the torso: NO arms, NO legs, NO hands, NO feet (they are added later as thin separate lines).
HEAD: a round plain white circle with a bold black outline. The face must be COMPLETELY BLANK: no eyes, no eyebrows, no mouth, no nose, no moustache, no glasses (they are added later). A hat, helmet or hair sits snugly on the head.
TORSO: ONE simple rounded can shape, like a small painted tin can: straight or slightly bulging sides, rounded shoulders and a rounded bottom at the hips. SLEEVELESS: nothing sticks out at the sides, no sleeves, no cape, no loose cloth, no layered garments hanging past the can's outline.
HEAD ON TORSO: the head sits DIRECTLY ON TOP of the can and overlaps its top edge, pressed onto it like a snowman's head: NO neck, NO gap, no background visible anywhere between the head and the torso.
PROPORTIONS: the head is about as wide as the torso, and the torso is about 1.2 times as tall as the head.
CLOTHES ARE PAINT: the costume is painted onto the can as flat colour areas and simple bold patterns (bands, stripes, zigzags, dots, a painted collar, a painted belt, buttons, a crest), all following the can's surface. No fabric folds, no wrinkles, no 3D armour plates.
LINES AND COLOUR: bold clean black outline about 4 % of the head width; thinner lines for pattern edges; flat saturated colours with one soft shade down the right side of the can. Do NOT draw any shine, gloss or white highlight (it is added later).
Top of the head (or hat) about 8 % from the top of the canvas, the figure centred.
CHARACTER: neighbour farmer. HAT: dark green flat-brim cap sitting low with a button on top. TORSO: mustard-yellow shirt, dark green overalls with a large square bib pocket outlined with stitching.
BACKGROUND: perfectly flat solid magenta #FF00FF with nothing else; no shadow, no ground, no text, no watermark.
```

### bowler_man
- Type: character
- Size: 1024x1536
- Background: magenta #FF00FF
- headwear: low_hat | build: adult | extras: mst_bowler_red
- Save as: `assets_src/v4/lib/raw/bowler_man.png`

```
2D flat cartoon stick-figure character, FRONT VIEW, centred, portrait canvas 1024x1536. Draw ONLY the head and the torso: NO arms, NO legs, NO hands, NO feet (they are added later as thin separate lines).
HEAD: a round plain white circle with a bold black outline. The face must be COMPLETELY BLANK: no eyes, no eyebrows, no mouth, no nose, no moustache, no glasses (they are added later). A hat, helmet or hair sits snugly on the head.
TORSO: ONE simple rounded can shape, like a small painted tin can: straight or slightly bulging sides, rounded shoulders and a rounded bottom at the hips. SLEEVELESS: nothing sticks out at the sides, no sleeves, no cape, no loose cloth, no layered garments hanging past the can's outline.
HEAD ON TORSO: the head sits DIRECTLY ON TOP of the can and overlaps its top edge, pressed onto it like a snowman's head: NO neck, NO gap, no background visible anywhere between the head and the torso.
PROPORTIONS: the head is about as wide as the torso, and the torso is about 1.2 times as tall as the head.
CLOTHES ARE PAINT: the costume is painted onto the can as flat colour areas and simple bold patterns (bands, stripes, zigzags, dots, a painted collar, a painted belt, buttons, a crest), all following the can's surface. No fabric folds, no wrinkles, no 3D armour plates.
LINES AND COLOUR: bold clean black outline about 4 % of the head width; thinner lines for pattern edges; flat saturated colours with one soft shade down the right side of the can. Do NOT draw any shine, gloss or white highlight (it is added later).
Top of the head (or hat) about 8 % from the top of the canvas, the figure centred.
CHARACTER: town handyman. HAT: brown bowler hat with a red band and a small grey feather tucked in the band, sitting low. TORSO: cream shirt, bright green vest with four small buttons and two little pockets.
BACKGROUND: perfectly flat solid magenta #FF00FF with nothing else; no shadow, no ground, no text, no watermark.
```

### grandma
- Type: character
- Size: 1024x1536
- Background: green #00FF00
- headwear: hair | build: adult | extras: glasses_round
- Save as: `assets_src/v4/lib/raw/grandma.png`

```
2D flat cartoon stick-figure character, FRONT VIEW, centred, portrait canvas 1024x1536. Draw ONLY the head and the torso: NO arms, NO legs, NO hands, NO feet (they are added later as thin separate lines).
HEAD: a round plain white circle with a bold black outline. The face must be COMPLETELY BLANK: no eyes, no eyebrows, no mouth, no nose, no moustache, no glasses (they are added later). A hat, helmet or hair sits snugly on the head.
TORSO: ONE simple rounded can shape, like a small painted tin can: straight or slightly bulging sides, rounded shoulders and a rounded bottom at the hips. SLEEVELESS: nothing sticks out at the sides, no sleeves, no cape, no loose cloth, no layered garments hanging past the can's outline.
HEAD ON TORSO: the head sits DIRECTLY ON TOP of the can and overlaps its top edge, pressed onto it like a snowman's head: NO neck, NO gap, no background visible anywhere between the head and the torso.
PROPORTIONS: the head is about as wide as the torso, and the torso is about 1.2 times as tall as the head.
CLOTHES ARE PAINT: the costume is painted onto the can as flat colour areas and simple bold patterns (bands, stripes, zigzags, dots, a painted collar, a painted belt, buttons, a crest), all following the can's surface. No fabric folds, no wrinkles, no 3D armour plates.
LINES AND COLOUR: bold clean black outline about 4 % of the head width; thinner lines for pattern edges; flat saturated colours with one soft shade down the right side of the can. Do NOT draw any shine, gloss or white highlight (it is added later).
Top of the head (or hat) about 8 % from the top of the canvas, the figure centred.
CHARACTER: feisty grandmother. HAIR: grey hair pulled up into a round bun on top, an orange headband across the hair. TORSO: purple dress with puffed shoulders, a pearl necklace at the neckline, a pink belt at the waist, darker purple skirt folds. SHAPE: the whole torso is one short rounded bean about as tall as the head is wide, the same height as the other bust cards in the reference; the hem stops at the hips, NO skirt or apron reaching down, NO sleeves hanging past the hem.
BACKGROUND: perfectly flat solid green #00FF00 with nothing else; no shadow, no ground, no text, no watermark.
```

### lady_red
- Type: character
- Size: 1024x1536
- Background: magenta #FF00FF
- headwear: hair | build: adult | extras: none
- Save as: `assets_src/v4/lib/raw/lady_red.png`

```
2D flat cartoon stick-figure character, FRONT VIEW, centred, portrait canvas 1024x1536. Draw ONLY the head and the torso: NO arms, NO legs, NO hands, NO feet (they are added later as thin separate lines).
HEAD: a round plain white circle with a bold black outline. The face must be COMPLETELY BLANK: no eyes, no eyebrows, no mouth, no nose, no moustache, no glasses (they are added later). A hat, helmet or hair sits snugly on the head.
TORSO: ONE simple rounded can shape, like a small painted tin can: straight or slightly bulging sides, rounded shoulders and a rounded bottom at the hips. SLEEVELESS: nothing sticks out at the sides, no sleeves, no cape, no loose cloth, no layered garments hanging past the can's outline.
HEAD ON TORSO: the head sits DIRECTLY ON TOP of the can and overlaps its top edge, pressed onto it like a snowman's head: NO neck, NO gap, no background visible anywhere between the head and the torso.
PROPORTIONS: the head is about as wide as the torso, and the torso is about 1.2 times as tall as the head.
CLOTHES ARE PAINT: the costume is painted onto the can as flat colour areas and simple bold patterns (bands, stripes, zigzags, dots, a painted collar, a painted belt, buttons, a crest), all following the can's surface. No fabric folds, no wrinkles, no 3D armour plates.
LINES AND COLOUR: bold clean black outline about 4 % of the head width; thinner lines for pattern edges; flat saturated colours with one soft shade down the right side of the can. Do NOT draw any shine, gloss or white highlight (it is added later).
Top of the head (or hat) about 8 % from the top of the canvas, the figure centred.
CHARACTER: elegant town lady. HAIR: dark red hair in a neat bun on top, smooth fringe. TORSO: red dress with a white trim band at the waist and white cuffs at the shoulders. SHAPE: the whole torso is one short rounded bean about as tall as the head is wide, the same height as the other bust cards in the reference; the hem stops at the hips, NO skirt or apron reaching down, NO sleeves hanging past the hem.
BACKGROUND: perfectly flat solid magenta #FF00FF with nothing else; no shadow, no ground, no text, no watermark.
```

### boater_gent
- Type: character
- Size: 1024x1536
- Background: magenta #FF00FF
- headwear: low_hat | build: adult | extras: none
- Save as: `assets_src/v4/lib/raw/boater_gent.png`

```
2D flat cartoon stick-figure character, FRONT VIEW, centred, portrait canvas 1024x1536. Draw ONLY the head and the torso: NO arms, NO legs, NO hands, NO feet (they are added later as thin separate lines).
HEAD: a round plain white circle with a bold black outline. The face must be COMPLETELY BLANK: no eyes, no eyebrows, no mouth, no nose, no moustache, no glasses (they are added later). A hat, helmet or hair sits snugly on the head.
TORSO: ONE simple rounded can shape, like a small painted tin can: straight or slightly bulging sides, rounded shoulders and a rounded bottom at the hips. SLEEVELESS: nothing sticks out at the sides, no sleeves, no cape, no loose cloth, no layered garments hanging past the can's outline.
HEAD ON TORSO: the head sits DIRECTLY ON TOP of the can and overlaps its top edge, pressed onto it like a snowman's head: NO neck, NO gap, no background visible anywhere between the head and the torso.
PROPORTIONS: the head is about as wide as the torso, and the torso is about 1.2 times as tall as the head.
CLOTHES ARE PAINT: the costume is painted onto the can as flat colour areas and simple bold patterns (bands, stripes, zigzags, dots, a painted collar, a painted belt, buttons, a crest), all following the can's surface. No fabric folds, no wrinkles, no 3D armour plates.
LINES AND COLOUR: bold clean black outline about 4 % of the head width; thinner lines for pattern edges; flat saturated colours with one soft shade down the right side of the can. Do NOT draw any shine, gloss or white highlight (it is added later).
Top of the head (or hat) about 8 % from the top of the canvas, the figure centred.
CHARACTER: town gentleman. HAT: flat straw boater hat with a blue band, sitting low. TORSO: teal jacket with lapels, white shirt, red tie.
BACKGROUND: perfectly flat solid magenta #FF00FF with nothing else; no shadow, no ground, no text, no watermark.
```

### redcoat_townsman
- Type: character
- Size: 1024x1536
- Background: magenta #FF00FF
- headwear: low_hat | build: adult | extras: none
- Save as: `assets_src/v4/lib/raw/redcoat_townsman.png`

```
2D flat cartoon stick-figure character, FRONT VIEW, centred, portrait canvas 1024x1536. Draw ONLY the head and the torso: NO arms, NO legs, NO hands, NO feet (they are added later as thin separate lines).
HEAD: a round plain white circle with a bold black outline. The face must be COMPLETELY BLANK: no eyes, no eyebrows, no mouth, no nose, no moustache, no glasses (they are added later). A hat, helmet or hair sits snugly on the head.
TORSO: ONE simple rounded can shape, like a small painted tin can: straight or slightly bulging sides, rounded shoulders and a rounded bottom at the hips. SLEEVELESS: nothing sticks out at the sides, no sleeves, no cape, no loose cloth, no layered garments hanging past the can's outline.
HEAD ON TORSO: the head sits DIRECTLY ON TOP of the can and overlaps its top edge, pressed onto it like a snowman's head: NO neck, NO gap, no background visible anywhere between the head and the torso.
PROPORTIONS: the head is about as wide as the torso, and the torso is about 1.2 times as tall as the head.
CLOTHES ARE PAINT: the costume is painted onto the can as flat colour areas and simple bold patterns (bands, stripes, zigzags, dots, a painted collar, a painted belt, buttons, a crest), all following the can's surface. No fabric folds, no wrinkles, no 3D armour plates.
LINES AND COLOUR: bold clean black outline about 4 % of the head width; thinner lines for pattern edges; flat saturated colours with one soft shade down the right side of the can. Do NOT draw any shine, gloss or white highlight (it is added later).
Top of the head (or hat) about 8 % from the top of the canvas, the figure centred.
CHARACTER: townsman in a red coat. HAT: red flat cap with a short brim. TORSO: red coat with white trim along the front edge, a row of white buttons, white cuffs.
BACKGROUND: perfectly flat solid magenta #FF00FF with nothing else; no shadow, no ground, no text, no watermark.
```

### bonnet_woman
- Type: character
- Size: 1024x1536
- Background: magenta #FF00FF
- headwear: low_hat | build: adult | extras: none
- Save as: `assets_src/v4/lib/raw/bonnet_woman.png`

```
2D flat cartoon stick-figure character, FRONT VIEW, centred, portrait canvas 1024x1536. Draw ONLY the head and the torso: NO arms, NO legs, NO hands, NO feet (they are added later as thin separate lines).
HEAD: a round plain white circle with a bold black outline. The face must be COMPLETELY BLANK: no eyes, no eyebrows, no mouth, no nose, no moustache, no glasses (they are added later). A hat, helmet or hair sits snugly on the head.
TORSO: ONE simple rounded can shape, like a small painted tin can: straight or slightly bulging sides, rounded shoulders and a rounded bottom at the hips. SLEEVELESS: nothing sticks out at the sides, no sleeves, no cape, no loose cloth, no layered garments hanging past the can's outline.
HEAD ON TORSO: the head sits DIRECTLY ON TOP of the can and overlaps its top edge, pressed onto it like a snowman's head: NO neck, NO gap, no background visible anywhere between the head and the torso.
PROPORTIONS: the head is about as wide as the torso, and the torso is about 1.2 times as tall as the head.
CLOTHES ARE PAINT: the costume is painted onto the can as flat colour areas and simple bold patterns (bands, stripes, zigzags, dots, a painted collar, a painted belt, buttons, a crest), all following the can's surface. No fabric folds, no wrinkles, no 3D armour plates.
LINES AND COLOUR: bold clean black outline about 4 % of the head width; thinner lines for pattern edges; flat saturated colours with one soft shade down the right side of the can. Do NOT draw any shine, gloss or white highlight (it is added later).
Top of the head (or hat) about 8 % from the top of the canvas, the figure centred.
CHARACTER: farm woman. HEADWEAR: teal bonnet framing the head, tied with a ribbon under the chin, sitting low. TORSO: blue dress with a white apron and a small collar. SHAPE: the whole torso is one short rounded bean about as tall as the head is wide, the same height as the other bust cards in the reference; the hem stops at the hips, NO skirt or apron reaching down, NO sleeves hanging past the hem.
BACKGROUND: perfectly flat solid magenta #FF00FF with nothing else; no shadow, no ground, no text, no watermark.
```

### kid_ginger
- Type: character
- Size: 1024x1536
- Background: magenta #FF00FF
- headwear: hair | build: kid | extras: none
- Save as: `assets_src/v4/lib/raw/kid_ginger.png`

```
2D flat cartoon stick-figure character, FRONT VIEW, centred, portrait canvas 1024x1536. Draw ONLY the head and the torso: NO arms, NO legs, NO hands, NO feet (they are added later as thin separate lines).
HEAD: a round plain white circle with a bold black outline. The face must be COMPLETELY BLANK: no eyes, no eyebrows, no mouth, no nose, no moustache, no glasses (they are added later). A hat, helmet or hair sits snugly on the head.
TORSO: ONE simple rounded can shape, like a small painted tin can: straight or slightly bulging sides, rounded shoulders and a rounded bottom at the hips. SLEEVELESS: nothing sticks out at the sides, no sleeves, no cape, no loose cloth, no layered garments hanging past the can's outline.
HEAD ON TORSO: the head sits DIRECTLY ON TOP of the can and overlaps its top edge, pressed onto it like a snowman's head: NO neck, NO gap, no background visible anywhere between the head and the torso.
PROPORTIONS: the head is about as wide as the torso, and the torso is about 1.2 times as tall as the head.
CLOTHES ARE PAINT: the costume is painted onto the can as flat colour areas and simple bold patterns (bands, stripes, zigzags, dots, a painted collar, a painted belt, buttons, a crest), all following the can's surface. No fabric folds, no wrinkles, no 3D armour plates.
LINES AND COLOUR: bold clean black outline about 4 % of the head width; thinner lines for pattern edges; flat saturated colours with one soft shade down the right side of the can. Do NOT draw any shine, gloss or white highlight (it is added later).
Top of the head (or hat) about 8 % from the top of the canvas, the figure centred.
CHARACTER: small kid (child proportions: torso 0.9 units tall). HAIR: messy curly orange hair. TORSO: red t-shirt with a white star, blue shorts visible at the bottom.
BACKGROUND: perfectly flat solid magenta #FF00FF with nothing else; no shadow, no ground, no text, no watermark.
```

### oldman_bald
- Type: character
- Size: 1024x1536
- Background: magenta #FF00FF
- headwear: hair | build: adult | extras: mst_white_walrus
- Save as: `assets_src/v4/lib/raw/oldman_bald.png`

```
2D flat cartoon stick-figure character, FRONT VIEW, centred, portrait canvas 1024x1536. Draw ONLY the head and the torso: NO arms, NO legs, NO hands, NO feet (they are added later as thin separate lines).
HEAD: a round plain white circle with a bold black outline. The face must be COMPLETELY BLANK: no eyes, no eyebrows, no mouth, no nose, no moustache, no glasses (they are added later). A hat, helmet or hair sits snugly on the head.
TORSO: ONE simple rounded can shape, like a small painted tin can: straight or slightly bulging sides, rounded shoulders and a rounded bottom at the hips. SLEEVELESS: nothing sticks out at the sides, no sleeves, no cape, no loose cloth, no layered garments hanging past the can's outline.
HEAD ON TORSO: the head sits DIRECTLY ON TOP of the can and overlaps its top edge, pressed onto it like a snowman's head: NO neck, NO gap, no background visible anywhere between the head and the torso.
PROPORTIONS: the head is about as wide as the torso, and the torso is about 1.2 times as tall as the head.
CLOTHES ARE PAINT: the costume is painted onto the can as flat colour areas and simple bold patterns (bands, stripes, zigzags, dots, a painted collar, a painted belt, buttons, a crest), all following the can's surface. No fabric folds, no wrinkles, no 3D armour plates.
LINES AND COLOUR: bold clean black outline about 4 % of the head width; thinner lines for pattern edges; flat saturated colours with one soft shade down the right side of the can. Do NOT draw any shine, gloss or white highlight (it is added later).
Top of the head (or hat) about 8 % from the top of the canvas, the figure centred.
CHARACTER: old farmer. HAIR: bald top with white side tufts at both sides of the circle. TORSO: brown waistcoat over a white shirt with rolled sleeves, a red neckerchief.
BACKGROUND: perfectly flat solid magenta #FF00FF with nothing else; no shadow, no ground, no text, no watermark.
```

### kerchief_woman
- Type: character
- Size: 1024x1536
- Background: magenta #FF00FF
- headwear: low_hat | build: adult | extras: none
- Save as: `assets_src/v4/lib/raw/kerchief_woman.png`

```
2D flat cartoon stick-figure character, FRONT VIEW, centred, portrait canvas 1024x1536. Draw ONLY the head and the torso: NO arms, NO legs, NO hands, NO feet (they are added later as thin separate lines).
HEAD: a round plain white circle with a bold black outline. The face must be COMPLETELY BLANK: no eyes, no eyebrows, no mouth, no nose, no moustache, no glasses (they are added later). A hat, helmet or hair sits snugly on the head.
TORSO: ONE simple rounded can shape, like a small painted tin can: straight or slightly bulging sides, rounded shoulders and a rounded bottom at the hips. SLEEVELESS: nothing sticks out at the sides, no sleeves, no cape, no loose cloth, no layered garments hanging past the can's outline.
HEAD ON TORSO: the head sits DIRECTLY ON TOP of the can and overlaps its top edge, pressed onto it like a snowman's head: NO neck, NO gap, no background visible anywhere between the head and the torso.
PROPORTIONS: the head is about as wide as the torso, and the torso is about 1.2 times as tall as the head.
CLOTHES ARE PAINT: the costume is painted onto the can as flat colour areas and simple bold patterns (bands, stripes, zigzags, dots, a painted collar, a painted belt, buttons, a crest), all following the can's surface. No fabric folds, no wrinkles, no 3D armour plates.
LINES AND COLOUR: bold clean black outline about 4 % of the head width; thinner lines for pattern edges; flat saturated colours with one soft shade down the right side of the can. Do NOT draw any shine, gloss or white highlight (it is added later).
Top of the head (or hat) about 8 % from the top of the canvas, the figure centred.
CHARACTER: market woman. HEADWEAR: yellow headscarf tied at the back with a knot, covering the top third of the head. TORSO: orange dress with a brown laced bodice, a white blouse collar. SHAPE: the whole torso is one short rounded bean about as tall as the head is wide, the same height as the other bust cards in the reference; the hem stops at the hips, NO skirt or apron reaching down, NO sleeves hanging past the hem.
BACKGROUND: perfectly flat solid magenta #FF00FF with nothing else; no shadow, no ground, no text, no watermark.
```

### flatcap_man
- Type: character
- Size: 1024x1536
- Background: magenta #FF00FF
- headwear: low_hat | build: adult | extras: mst_black_handlebar
- Save as: `assets_src/v4/lib/raw/flatcap_man.png`

```
2D flat cartoon stick-figure character, FRONT VIEW, centred, portrait canvas 1024x1536. Draw ONLY the head and the torso: NO arms, NO legs, NO hands, NO feet (they are added later as thin separate lines).
HEAD: a round plain white circle with a bold black outline. The face must be COMPLETELY BLANK: no eyes, no eyebrows, no mouth, no nose, no moustache, no glasses (they are added later). A hat, helmet or hair sits snugly on the head.
TORSO: ONE simple rounded can shape, like a small painted tin can: straight or slightly bulging sides, rounded shoulders and a rounded bottom at the hips. SLEEVELESS: nothing sticks out at the sides, no sleeves, no cape, no loose cloth, no layered garments hanging past the can's outline.
HEAD ON TORSO: the head sits DIRECTLY ON TOP of the can and overlaps its top edge, pressed onto it like a snowman's head: NO neck, NO gap, no background visible anywhere between the head and the torso.
PROPORTIONS: the head is about as wide as the torso, and the torso is about 1.2 times as tall as the head.
CLOTHES ARE PAINT: the costume is painted onto the can as flat colour areas and simple bold patterns (bands, stripes, zigzags, dots, a painted collar, a painted belt, buttons, a crest), all following the can's surface. No fabric folds, no wrinkles, no 3D armour plates.
LINES AND COLOUR: bold clean black outline about 4 % of the head width; thinner lines for pattern edges; flat saturated colours with one soft shade down the right side of the can. Do NOT draw any shine, gloss or white highlight (it is added later).
Top of the head (or hat) about 8 % from the top of the canvas, the figure centred.
CHARACTER: labourer. HAT: grey tweed flat cap, sitting low. TORSO: white shirt with rolled sleeves, brown trousers top visible, dark brown suspenders.
BACKGROUND: perfectly flat solid magenta #FF00FF with nothing else; no shadow, no ground, no text, no watermark.
```

### blacksmith
- Type: character
- Size: 1024x1536
- Background: magenta #FF00FF
- headwear: hair | build: stout | extras: mst_black_handlebar
- Save as: `assets_src/v4/lib/raw/blacksmith.png`

```
2D flat cartoon stick-figure character, FRONT VIEW, centred, portrait canvas 1024x1536. Draw ONLY the head and the torso: NO arms, NO legs, NO hands, NO feet (they are added later as thin separate lines).
HEAD: a round plain white circle with a bold black outline. The face must be COMPLETELY BLANK: no eyes, no eyebrows, no mouth, no nose, no moustache, no glasses (they are added later). A hat, helmet or hair sits snugly on the head.
TORSO: ONE simple rounded can shape, like a small painted tin can: straight or slightly bulging sides, rounded shoulders and a rounded bottom at the hips. SLEEVELESS: nothing sticks out at the sides, no sleeves, no cape, no loose cloth, no layered garments hanging past the can's outline.
HEAD ON TORSO: the head sits DIRECTLY ON TOP of the can and overlaps its top edge, pressed onto it like a snowman's head: NO neck, NO gap, no background visible anywhere between the head and the torso.
PROPORTIONS: the head is about as wide as the torso, and the torso is about 1.2 times as tall as the head.
CLOTHES ARE PAINT: the costume is painted onto the can as flat colour areas and simple bold patterns (bands, stripes, zigzags, dots, a painted collar, a painted belt, buttons, a crest), all following the can's surface. No fabric folds, no wrinkles, no 3D armour plates.
LINES AND COLOUR: bold clean black outline about 4 % of the head width; thinner lines for pattern edges; flat saturated colours with one soft shade down the right side of the can. Do NOT draw any shine, gloss or white highlight (it is added later).
Top of the head (or hat) about 8 % from the top of the canvas, the figure centred.
CHARACTER: blacksmith. HAIR: short spiky black hair. TORSO: grey shirt, thick brown leather apron with rivets and a hammer loop.
BACKGROUND: perfectly flat solid magenta #FF00FF with nothing else; no shadow, no ground, no text, no watermark.
```

### girl_pigtails
- Type: character
- Size: 1024x1536
- Background: magenta #FF00FF
- headwear: hair | build: kid | extras: none
- Save as: `assets_src/v4/lib/raw/girl_pigtails.png`

```
2D flat cartoon stick-figure character, FRONT VIEW, centred, portrait canvas 1024x1536. Draw ONLY the head and the torso: NO arms, NO legs, NO hands, NO feet (they are added later as thin separate lines).
HEAD: a round plain white circle with a bold black outline. The face must be COMPLETELY BLANK: no eyes, no eyebrows, no mouth, no nose, no moustache, no glasses (they are added later). A hat, helmet or hair sits snugly on the head.
TORSO: ONE simple rounded can shape, like a small painted tin can: straight or slightly bulging sides, rounded shoulders and a rounded bottom at the hips. SLEEVELESS: nothing sticks out at the sides, no sleeves, no cape, no loose cloth, no layered garments hanging past the can's outline.
HEAD ON TORSO: the head sits DIRECTLY ON TOP of the can and overlaps its top edge, pressed onto it like a snowman's head: NO neck, NO gap, no background visible anywhere between the head and the torso.
PROPORTIONS: the head is about as wide as the torso, and the torso is about 1.2 times as tall as the head.
CLOTHES ARE PAINT: the costume is painted onto the can as flat colour areas and simple bold patterns (bands, stripes, zigzags, dots, a painted collar, a painted belt, buttons, a crest), all following the can's surface. No fabric folds, no wrinkles, no 3D armour plates.
LINES AND COLOUR: bold clean black outline about 4 % of the head width; thinner lines for pattern edges; flat saturated colours with one soft shade down the right side of the can. Do NOT draw any shine, gloss or white highlight (it is added later).
Top of the head (or hat) about 8 % from the top of the canvas, the figure centred.
CHARACTER: small girl (child proportions). HAIR: two brown pigtails with green ribbons. TORSO: green dress with a white collar and three white buttons.
BACKGROUND: perfectly flat solid magenta #FF00FF with nothing else; no shadow, no ground, no text, no watermark.
```

### parts_torsos_1
- Type: parts
- Size: 1536x1024
- Background: magenta #FF00FF
- torso parts, in this order: armour_rivets, robe_teal_gold, vest_white, tunic_mustard
- Save as: `assets_src/v4/lib/raw/parts_torsos_1.png`

```
2D flat cartoon costume pieces, FRONT VIEW, landscape canvas 1536x1024. Four separate TORSOS in a row, evenly spaced, empty background around each, bottoms on one baseline. Keep the bottom-right corner of the canvas empty. Draw ONLY the torso: NO head, NO neck, NO arms, NO legs, NO hands.
EACH TORSO is one plain straight-sided can, all the same size and shape, about 1.5 times as tall as it is wide, symmetrical: straight vertical sides, rounded shoulders, a rounded bottom, a shallow dip at the top centre where a head will sit. Keep the silhouette plain and straight: the code bends it into a tapered box, a pear, a flared cup or a barrel and makes the two sides uneven, so all the character is in the paint. SLEEVELESS: nothing sticks out past the outline: no sleeves, no cape, no loose cloth, no shoulder pads past the sides.
CLOTHES ARE PAINT: the costume is painted onto the can as flat colour areas and bold simple patterns; no fabric folds, no wrinkles, no 3D armour plates.
LINES AND COLOUR: bold black outline, the same weight on all of them (about 1.2 % of the canvas width); thinner lines for pattern edges; completely flat saturated colours: NO shading, NO shine, NO gloss, NO highlight streak, NO shadow underneath (light and gloss are added later by the renderer).
1 an enemy infantryman: orange-red, four horizontal bands of round dark rivets across the chest and belly, a thin black collar band, a dark belt band.
2 an old general: an open teal robe painted down both sides, a wide red-and-orange inner garment showing down the middle, two thick gold chains hanging across the chest, a small round gold buckle at the belly.
3 a young servant: a plain off-white sleeveless vest, a grey band across the middle, thin orange trim down both outer edges.
4 a villager: a mustard-yellow tunic, a brown rope belt with a knot, a square tan patch with stitch marks on the lower left.
BACKGROUND: perfectly flat solid magenta #FF00FF, nothing else; no shadow, no ground, no text, no watermark.
```

### parts_hats_1
- Type: parts
- Size: 1024x1024
- Background: magenta #FF00FF
- hat parts, in this order: hat_official, hat_tassel_helmet, hat_scholar
- Save as: `assets_src/v4/lib/raw/parts_hats_1.png`

```
2D flat cartoon hats, FRONT VIEW, square canvas 1024x1024, a 2x2 grid, one hat centred in each used quarter with empty background around it. Keep the bottom-right corner of the canvas empty.
In every used quarter there is a STAND-IN HEAD: a flat solid cyan #00FFFF circle with NO outline, no face, no shading, exactly the same size in all of them (about 40 % of a quarter's width).
EACH HAT IS AN OBJECT SITTING ON TOP OF THE HEAD: it rests on the top of the circle and covers only its top quarter to third; the hat is solid (no cyan shows through it), wider than or as wide as the head, and drawn straight (not tilted). No hair, no face, nothing else on the head.
1 top left: a black official's hat with a wide flat brim much wider than the head, a low round crown, a gold knob on top, a thin red band.
2 top right: a round iron soldier's helmet with a short spike and a red tassel on top, a narrow rim.
3 bottom left: a tall black scholar's cap, flat-topped and slightly wider at the top, with two short flat black wings sticking out at the back on both sides.
Leave the bottom right quarter completely empty (background only).
LINES AND COLOUR: bold black outline (about 4 % of the circle's width); thinner lines for details; completely flat saturated colours: NO shading, NO shine, NO highlight (added later by the renderer).
BACKGROUND: perfectly flat solid magenta #FF00FF, nothing else; no shadow, no text, no watermark.
```

### parts_hair_1
- Type: parts
- Size: 1024x1024
- Background: magenta #FF00FF
- hair parts, in this order: hair_bun_lock, hair_short, hair_band_bun, hair_old_grey
- Save as: `assets_src/v4/lib/raw/parts_hair_1.png`

```
2D flat cartoon hair, FRONT VIEW, square canvas 1024x1024, a 2x2 grid, one hairstyle centred in each used quarter with empty background around it. Keep the bottom-right corner of the canvas empty.
In every used quarter there is a STAND-IN HEAD: a flat solid cyan #00FFFF circle with NO outline, no face, no shading, exactly the same size in all of them (about 45 % of a quarter's width).
THE HAIR IS PAINT ON THE HEAD, like paint on a wooden doll: a flat colour area lying ON the cyan circle and never outside it. Where the hair reaches the circle's edge it stops exactly on the edge and follows its curve. Nothing hangs outside the circle at the sides; only a bun, a topknot or two or three small tufts on top may stick out. The hairline (where hair meets the face) is one clean bold shape; the lower half of the circle stays bare cyan for the face. Do NOT outline the circle itself.
Draw ONLY hair (and any band or wrap named below): no hat, no face, no ears, no neck, no body.
1 top left: black hair covering the top third, a round bun on top that sticks out with a black tie, one thick lock painted down the left side of the circle to ear height.
2 top right: short neat black hair, a side parting, the fringe sweeping to the right, covering the top quarter.
3 bottom left: black hair covering the top third with a small bun on top, a painted white headband with a blue zigzag pattern across the hair, a tiny knot on the right side.
4 bottom right: an old man's grey hair: bare crown, a painted grey patch on each side of the head at ear height, a thin grey topknot sticking up.
LINES AND COLOUR: bold black outline (about 4 % of the circle's width) along the hairline and around anything that sticks out; thinner lines for strands; completely flat colours: NO shading, NO shine, NO highlight (added later by the renderer).
BACKGROUND: perfectly flat solid magenta #FF00FF, nothing else; no shadow, no text, no watermark.
```

### parts_torsos_2
- Type: parts
- Size: 1536x1024
- Background: magenta #FF00FF
- torso parts, in this order: coat_modern_grey
- Save as: `assets_src/v4/lib/raw/parts_torsos_2.png`

```
2D flat cartoon costume pieces, FRONT VIEW, landscape canvas 1536x1024. One separate TORSOS in a row, evenly spaced, empty background around each, bottoms on one baseline. Keep the bottom-right corner of the canvas empty. Draw ONLY the torso: NO head, NO neck, NO arms, NO legs, NO hands.
EACH TORSO is one plain straight-sided can, all the same size and shape, about 1.5 times as tall as it is wide, symmetrical: straight vertical sides, rounded shoulders, a rounded bottom, a shallow dip at the top centre where a head will sit. Keep the silhouette plain and straight: the code bends it into a tapered box, a pear, a flared cup or a barrel and makes the two sides uneven, so all the character is in the paint. SLEEVELESS: nothing sticks out past the outline: no sleeves, no cape, no loose cloth, no shoulder pads past the sides.
CLOTHES ARE PAINT: the costume is painted onto the can as flat colour areas and bold simple patterns; no fabric folds, no wrinkles, no 3D armour plates.
LINES AND COLOUR: bold black outline, the same weight on all of them (about 1.2 % of the canvas width); thinner lines for pattern edges; completely flat saturated colours: NO shading, NO shine, NO gloss, NO highlight streak, NO shadow underneath (light and gloss are added later by the renderer).
1 a modern man: a plain mid-grey buttoned overcoat, a narrow lapel V at the top with a white shirt collar showing, a single row of three dark buttons, two flap pockets low down.
BACKGROUND: perfectly flat solid magenta #FF00FF, nothing else; no shadow, no ground, no text, no watermark.
```

### parts_torsos_3
- Type: parts
- Size: 1536x1024
- Background: magenta #FF00FF
- torso parts, in this order: robe_strategist, robe_official_blue, robe_clerk_green, armour_commander
- Save as: `assets_src/v4/lib/raw/parts_torsos_3.png`

```
2D flat cartoon costume pieces, FRONT VIEW, landscape canvas 1536x1024. Four separate TORSOS in a row, evenly spaced, empty background around each, bottoms on one baseline. Keep the bottom-right corner of the canvas empty. Draw ONLY the torso: NO head, NO neck, NO arms, NO legs, NO hands.
EACH TORSO is one plain straight-sided can, all the same size and shape, about 1.5 times as tall as it is wide, symmetrical: straight vertical sides, rounded shoulders, a rounded bottom, a shallow dip at the top centre where a head will sit. Keep the silhouette plain and straight: the code bends it into a tapered box, a pear, a flared cup or a barrel and makes the two sides uneven, so all the character is in the paint. SLEEVELESS: nothing sticks out past the outline: no sleeves, no cape, no loose cloth, no shoulder pads past the sides.
CLOTHES ARE PAINT: the costume is painted onto the can as flat colour areas and bold simple patterns; no fabric folds, no wrinkles, no 3D armour plates.
LINES AND COLOUR: bold black outline, the same weight on all of them (about 1.2 % of the canvas width); thinner lines for pattern edges; completely flat saturated colours: NO shading, NO shine, NO gloss, NO highlight streak, NO shadow underneath (light and gloss are added later by the renderer).
1 a calm strategist: a white scholar's robe with a grey-blue crossed collar painted as a V at the top, a wide dark grey sash across the waist.
2 an older court official: a dark blue robe with a gold crossed collar, a square gold badge with a painted crane on the chest, a red sash at the waist.
3 a young clerk: a green robe with a darker green crossed collar, a brown sash with a small ink brush tucked in it.
4 a fierce enemy general: red-and-bronze armour painted as rows of small overlapping plates, a red cloth collar, a small round bronze disc painted at each top corner, a bronze belt plate.
BACKGROUND: perfectly flat solid magenta #FF00FF, nothing else; no shadow, no ground, no text, no watermark.
```

### parts_hats_2
- Type: parts
- Size: 1024x1024
- Background: magenta #FF00FF
- hat parts, in this order: hat_scholar_low, hat_straw_cone, hat_commander
- Save as: `assets_src/v4/lib/raw/parts_hats_2.png`

```
2D flat cartoon hats, FRONT VIEW, square canvas 1024x1024, a 2x2 grid, one hat centred in each used quarter with empty background around it. Keep the bottom-right corner of the canvas empty.
In every used quarter there is a STAND-IN HEAD: a flat solid cyan #00FFFF circle with NO outline, no face, no shading, exactly the same size in all of them (about 40 % of a quarter's width).
EACH HAT IS AN OBJECT SITTING ON TOP OF THE HEAD: it rests on the top of the circle and covers only its top quarter to third; the hat is solid (no cyan shows through it), wider than or as wide as the head, and drawn straight (not tilted). No hair, no face, nothing else on the head.
1 top left: a low black silk scholar's cap with a flat top, sitting snug on the head, two short stiff black tails sticking out at the back on both sides.
2 top right: a wide conical woven straw hat, much wider than the head, straw weave lines, a thin brown band.
3 bottom left: a bronze general's helmet with a tall red plume on top and two cheek guards hanging down beside the head.
Leave the bottom right quarter completely empty (background only).
LINES AND COLOUR: bold black outline (about 4 % of the circle's width); thinner lines for details; completely flat saturated colours: NO shading, NO shine, NO highlight (added later by the renderer).
BACKGROUND: perfectly flat solid magenta #FF00FF, nothing else; no shadow, no text, no watermark.
```

### parts_hats_3
- Type: parts
- Size: 1024x1024
- Background: magenta #FF00FF
- hat parts, in this order: hat_official_tall
- Save as: `assets_src/v4/lib/raw/parts_hats_3.png`

```
2D flat cartoon hats, FRONT VIEW, square canvas 1024x1024, a 2x2 grid, one hat centred in each used quarter with empty background around it. Keep the bottom-right corner of the canvas empty.
In every used quarter there is a STAND-IN HEAD: a flat solid cyan #00FFFF circle with NO outline, no face, no shading, exactly the same size in all of them (about 40 % of a quarter's width).
EACH HAT IS AN OBJECT SITTING ON TOP OF THE HEAD: it rests on the top of the circle and covers only its top quarter to third; the hat is solid (no cyan shows through it), wider than or as wide as the head, and drawn straight (not tilted). No hair, no face, nothing else on the head.
1 top left: a tall black lacquered official's hat, a rounded front panel taller than it is wide, a thin gold edge.
Leave the top right, bottom left, bottom right quarters completely empty (background only).
LINES AND COLOUR: bold black outline (about 4 % of the circle's width); thinner lines for details; completely flat saturated colours: NO shading, NO shine, NO highlight (added later by the renderer).
BACKGROUND: perfectly flat solid magenta #FF00FF, nothing else; no shadow, no text, no watermark.
```

### parts_hair_2
- Type: parts
- Size: 1024x1024
- Background: magenta #FF00FF
- hair parts, in this order: hair_topknot_pin, hair_wrap_blue
- Save as: `assets_src/v4/lib/raw/parts_hair_2.png`

```
2D flat cartoon hair, FRONT VIEW, square canvas 1024x1024, a 2x2 grid, one hairstyle centred in each used quarter with empty background around it. Keep the bottom-right corner of the canvas empty.
In every used quarter there is a STAND-IN HEAD: a flat solid cyan #00FFFF circle with NO outline, no face, no shading, exactly the same size in all of them (about 45 % of a quarter's width).
THE HAIR IS PAINT ON THE HEAD, like paint on a wooden doll: a flat colour area lying ON the cyan circle and never outside it. Where the hair reaches the circle's edge it stops exactly on the edge and follows its curve. Nothing hangs outside the circle at the sides; only a bun, a topknot or two or three small tufts on top may stick out. The hairline (where hair meets the face) is one clean bold shape; the lower half of the circle stays bare cyan for the face. Do NOT outline the circle itself.
Draw ONLY hair (and any band or wrap named below): no hat, no face, no ears, no neck, no body.
1 top left: black hair covering the top third, a small tight topknot on top held by a plain wooden pin.
2 top right: a dark blue cloth head wrap painted over the top half of the head instead of hair, tied in a small knot on the right side, a little black hair showing at the temples.
Leave the bottom left, bottom right quarters completely empty (background only).
LINES AND COLOUR: bold black outline (about 4 % of the circle's width) along the hairline and around anything that sticks out; thinner lines for strands; completely flat colours: NO shading, NO shine, NO highlight (added later by the renderer).
BACKGROUND: perfectly flat solid magenta #FF00FF, nothing else; no shadow, no text, no watermark.
```

### parts_torsos_4
- Type: parts
- Size: 1536x1024
- Background: magenta #FF00FF
- torso parts, in this order: tux_white, tactical_black, swat_vest_navy
- Save as: `assets_src/v4/lib/raw/parts_torsos_4.png`

```
2D flat cartoon costume pieces, FRONT VIEW, landscape canvas 1536x1024. Three separate TORSOS in a row, evenly spaced, empty background around each, bottoms on one baseline. Keep the bottom-right corner of the canvas empty. Draw ONLY the torso: NO head, NO neck, NO arms, NO legs, NO hands.
EACH TORSO is one plain straight-sided can, all the same size and shape, about 1.5 times as tall as it is wide, symmetrical: straight vertical sides, rounded shoulders, a rounded bottom, a shallow dip at the top centre where a head will sit. Keep the silhouette plain and straight: the code bends it into a tapered box, a pear, a flared cup or a barrel and makes the two sides uneven, so all the character is in the paint. SLEEVELESS: nothing sticks out past the outline: no sleeves, no cape, no loose cloth, no shoulder pads past the sides.
CLOTHES ARE PAINT: the costume is painted onto the can as flat colour areas and bold simple patterns; no fabric folds, no wrinkles, no 3D armour plates.
LINES AND COLOUR: bold black outline, the same weight on all of them (about 1.2 % of the canvas width); thinner lines for pattern edges; completely flat saturated colours: NO shading, NO shine, NO gloss, NO highlight streak, NO shadow underneath (light and gloss are added later by the renderer).
1 a white tuxedo dinner jacket painted on the can: two wide white lapels edged in gold meeting in a V over a black shirt front, a black bow tie at the top centre, a gold pocket square on the left chest, two black buttons.
2 a plain black tactical sweater: a dark grey chest rig painted on it, two straps crossing the chest, three dark grey pouches in a row across the stomach, a black belt with a grey buckle.
3 a dark navy body-armour vest over a black shirt: a light grey rectangular chest panel with the word SWAT in bold white block letters, four dark navy pouches across the stomach, a black belt.
BACKGROUND: perfectly flat solid magenta #FF00FF, nothing else; no shadow, no ground, no text, no watermark.
```

### parts_hair_3
- Type: parts
- Size: 1024x1024
- Background: magenta #FF00FF
- hair parts, in this order: hair_slick_silver
- Save as: `assets_src/v4/lib/raw/parts_hair_3.png`

```
2D flat cartoon hair, FRONT VIEW, square canvas 1024x1024, a 2x2 grid, one hairstyle centred in each used quarter with empty background around it. Keep the bottom-right corner of the canvas empty.
In every used quarter there is a STAND-IN HEAD: a flat solid cyan #00FFFF circle with NO outline, no face, no shading, exactly the same size in all of them (about 45 % of a quarter's width).
THE HAIR IS PAINT ON THE HEAD, like paint on a wooden doll: a flat colour area lying ON the cyan circle and never outside it. Where the hair reaches the circle's edge it stops exactly on the edge and follows its curve. Nothing hangs outside the circle at the sides; only a bun, a topknot or two or three small tufts on top may stick out. The hairline (where hair meets the face) is one clean bold shape; the lower half of the circle stays bare cyan for the face. Do NOT outline the circle itself.
Draw ONLY hair (and any band or wrap named below): no hat, no face, no ears, no neck, no body.
1 top left: slicked-back silver-grey hair combed straight back from a high hairline, a neat side part on the left, a few long comb lines.
Leave the top right, bottom left, bottom right quarters completely empty (background only).
LINES AND COLOUR: bold black outline (about 4 % of the circle's width) along the hairline and around anything that sticks out; thinner lines for strands; completely flat colours: NO shading, NO shine, NO highlight (added later by the renderer).
BACKGROUND: perfectly flat solid magenta #FF00FF, nothing else; no shadow, no text, no watermark.
```

### parts_hats_4
- Type: parts
- Size: 1024x1024
- Background: magenta #FF00FF
- hat parts, in this order: hat_swat_helmet
- Save as: `assets_src/v4/lib/raw/parts_hats_4.png`

```
2D flat cartoon hats, FRONT VIEW, square canvas 1024x1024, a 2x2 grid, one hat centred in each used quarter with empty background around it. Keep the bottom-right corner of the canvas empty.
In every used quarter there is a STAND-IN HEAD: a flat solid cyan #00FFFF circle with NO outline, no face, no shading, exactly the same size in all of them (about 40 % of a quarter's width).
EACH HAT IS AN OBJECT SITTING ON TOP OF THE HEAD: it rests on the top of the circle and covers only its top quarter to third; the hat is solid (no cyan shows through it), wider than or as wide as the head, and drawn straight (not tilted). No hair, no face, nothing else on the head.
1 top left: a black tactical helmet: a rounded dome with a short rim all round, a grey rail strip along the side, a clear visor flipped up on the front of the dome.
Leave the top right, bottom left, bottom right quarters completely empty (background only).
LINES AND COLOUR: bold black outline (about 4 % of the circle's width); thinner lines for details; completely flat saturated colours: NO shading, NO shine, NO highlight (added later by the renderer).
BACKGROUND: perfectly flat solid magenta #FF00FF, nothing else; no shadow, no text, no watermark.
```

### parts_torsos_5
- Type: parts
- Size: 1536x1024
- Background: magenta #FF00FF
- torso parts, in this order: suit_grey_vest, suit_brown_tweed, dress_plum_pearls, police_tunic_navy
- Save as: `assets_src/v4/lib/raw/parts_torsos_5.png`

```
2D flat cartoon costume pieces, FRONT VIEW, landscape canvas 1536x1024. Four separate TORSOS in a row, evenly spaced, empty background around each, bottoms on one baseline. Keep the bottom-right corner of the canvas empty. Draw ONLY the torso: NO head, NO neck, NO arms, NO legs, NO hands.
EACH TORSO is one plain straight-sided can, all the same size and shape, about 1.5 times as tall as it is wide, symmetrical: straight vertical sides, rounded shoulders, a rounded bottom, a shallow dip at the top centre where a head will sit. Keep the silhouette plain and straight: the code bends it into a tapered box, a pear, a flared cup or a barrel and makes the two sides uneven, so all the character is in the paint. SLEEVELESS: nothing sticks out past the outline: no sleeves, no cape, no loose cloth, no shoulder pads past the sides.
CLOTHES ARE PAINT: the costume is painted onto the can as flat colour areas and bold simple patterns; no fabric folds, no wrinkles, no 3D armour plates.
LINES AND COLOUR: bold black outline, the same weight on all of them (about 1.2 % of the canvas width); thinner lines for pattern edges; completely flat saturated colours: NO shading, NO shine, NO gloss, NO highlight streak, NO shadow underneath (light and gloss are added later by the renderer).
1 a slick con man's grey three-piece suit painted on the can: two wide charcoal-grey lapels meeting in a V over a buttoned light-grey waistcoat, a white shirt collar and a dark red tie at the top centre, a white pocket square on the left chest, a thin gold watch chain across the waistcoat.
2 a modest brown tweed work suit: narrow brown lapels in a V over a tan waistcoat with four small buttons, a white shirt collar, a short crooked green tie, small dark-brown speckles all over the brown cloth.
3 a 1920s plum-purple drop-waist dress: a plain straight shape with a darker plum sash band low across the hips, a small round neckline at the top centre, a long string of white pearls painted in a loop down the chest.
4 a 1920s French policeman's dark navy tunic: a stiff red collar band at the top, two straight rows of round brass buttons down the front, a black belt with a brass buckle, a small silver badge on the left chest.
BACKGROUND: perfectly flat solid magenta #FF00FF, nothing else; no shadow, no ground, no text, no watermark.
```

### parts_torsos_6
- Type: parts
- Size: 1536x1024
- Background: magenta #FF00FF
- torso parts, in this order: suit_pinstripe_navy, coat_work_olive, suit_check_tan, waistcoat_red_stripes
- Save as: `assets_src/v4/lib/raw/parts_torsos_6.png`

```
2D flat cartoon costume pieces, FRONT VIEW, landscape canvas 1536x1024. Four separate TORSOS in a row, evenly spaced, empty background around each, bottoms on one baseline. Keep the bottom-right corner of the canvas empty. Draw ONLY the torso: NO head, NO neck, NO arms, NO legs, NO hands.
EACH TORSO is one plain straight-sided can, all the same size and shape, about 1.5 times as tall as it is wide, symmetrical: straight vertical sides, rounded shoulders, a rounded bottom, a shallow dip at the top centre where a head will sit. Keep the silhouette plain and straight: the code bends it into a tapered box, a pear, a flared cup or a barrel and makes the two sides uneven, so all the character is in the paint. SLEEVELESS: nothing sticks out past the outline: no sleeves, no cape, no loose cloth, no shoulder pads past the sides.
CLOTHES ARE PAINT: the costume is painted onto the can as flat colour areas and bold simple patterns; no fabric folds, no wrinkles, no 3D armour plates.
LINES AND COLOUR: bold black outline, the same weight on all of them (about 1.2 % of the canvas width); thinner lines for pattern edges; completely flat saturated colours: NO shading, NO shine, NO gloss, NO highlight streak, NO shadow underneath (light and gloss are added later by the renderer).
1 a 1920s gangster's dark navy double-breasted suit with thin white pinstripes: wide peaked lapels in a V over a white shirt and a bright red tie, a white pocket square, two rows of three dark buttons.
2 a scrap dealer's olive-green work coat: a turned-down collar over a collarless striped shirt, a row of four big brown buttons, two big patch pockets, one brown leather patch near the bottom.
3 a loud tan suit with a big brown checked pattern: wide lapels in a V over a mustard waistcoat, a white collar, a fat brown bow tie at the top centre.
4 a dark-red waistcoat with four brass buttons over a white shirt with thin blue stripes, a white collar with a black string tie, a pocket-watch chain.
BACKGROUND: perfectly flat solid magenta #FF00FF, nothing else; no shadow, no ground, no text, no watermark.
```

### parts_hair_4
- Type: parts
- Size: 1024x1024
- Background: magenta #FF00FF
- hair parts, in this order: hair_slick_black, hair_bob_black, hair_parted_brown
- Save as: `assets_src/v4/lib/raw/parts_hair_4.png`

```
2D flat cartoon hair, FRONT VIEW, square canvas 1024x1024, a 2x2 grid, one hairstyle centred in each used quarter with empty background around it. Keep the bottom-right corner of the canvas empty.
In every used quarter there is a STAND-IN HEAD: a flat solid cyan #00FFFF circle with NO outline, no face, no shading, exactly the same size in all of them (about 45 % of a quarter's width).
THE HAIR IS PAINT ON THE HEAD, like paint on a wooden doll: a flat colour area lying ON the cyan circle and never outside it. Where the hair reaches the circle's edge it stops exactly on the edge and follows its curve. Nothing hangs outside the circle at the sides; only a bun, a topknot or two or three small tufts on top may stick out. The hairline (where hair meets the face) is one clean bold shape; the lower half of the circle stays bare cyan for the face. Do NOT outline the circle itself.
Draw ONLY hair (and any band or wrap named below): no hat, no face, no ears, no neck, no body.
1 top left: slicked-back black hair combed straight back from the forehead, a sharp side part on the right, a few long comb lines.
2 top right: a short black 1920s bob: a smooth cap of hair with a straight blunt fringe across the forehead, following the circle's edge down both sides to cheek level.
3 bottom left: short neat brown hair with a centre parting, combed flat to both sides.
Leave the bottom right quarter completely empty (background only).
LINES AND COLOUR: bold black outline (about 4 % of the circle's width) along the hairline and around anything that sticks out; thinner lines for strands; completely flat colours: NO shading, NO shine, NO highlight (added later by the renderer).
BACKGROUND: perfectly flat solid magenta #FF00FF, nothing else; no shadow, no text, no watermark.
```

### parts_hats_5
- Type: parts
- Size: 1024x1024
- Background: magenta #FF00FF
- hat parts, in this order: hat_bowler_black, hat_cloche_plum, hat_kepi_navy
- Save as: `assets_src/v4/lib/raw/parts_hats_5.png`

```
2D flat cartoon hats, FRONT VIEW, square canvas 1024x1024, a 2x2 grid, one hat centred in each used quarter with empty background around it. Keep the bottom-right corner of the canvas empty.
In every used quarter there is a STAND-IN HEAD: a flat solid cyan #00FFFF circle with NO outline, no face, no shading, exactly the same size in all of them (about 40 % of a quarter's width).
EACH HAT IS AN OBJECT SITTING ON TOP OF THE HEAD: it rests on the top of the circle and covers only its top quarter to third; the hat is solid (no cyan shows through it), wider than or as wide as the head, and drawn straight (not tilted). No hair, no face, nothing else on the head.
1 top left: a black bowler hat: a round hard dome with a narrow curled brim all round and a thin dark-grey band.
2 top right: a plum-purple 1920s cloche hat: a close bell shape pulled low over the top of the head, a narrow brim curving down at the sides, a darker ribbon band with a small flat bow on one side.
3 bottom left: a navy French police kepi: a flat round top tilted slightly forward, straight sides, a short black visor at the front, a thin red band and a small silver badge.
Leave the bottom right quarter completely empty (background only).
LINES AND COLOUR: bold black outline (about 4 % of the circle's width); thinner lines for details; completely flat saturated colours: NO shading, NO shine, NO highlight (added later by the renderer).
BACKGROUND: perfectly flat solid magenta #FF00FF, nothing else; no shadow, no text, no watermark.
```

### parts_hats_6
- Type: parts
- Size: 1024x1024
- Background: magenta #FF00FF
- hat parts, in this order: hat_fedora_grey, hat_flatcap_grey
- Save as: `assets_src/v4/lib/raw/parts_hats_6.png`

```
2D flat cartoon hats, FRONT VIEW, square canvas 1024x1024, a 2x2 grid, one hat centred in each used quarter with empty background around it. Keep the bottom-right corner of the canvas empty.
In every used quarter there is a STAND-IN HEAD: a flat solid cyan #00FFFF circle with NO outline, no face, no shading, exactly the same size in all of them (about 40 % of a quarter's width).
EACH HAT IS AN OBJECT SITTING ON TOP OF THE HEAD: it rests on the top of the circle and covers only its top quarter to third; the hat is solid (no cyan shows through it), wider than or as wide as the head, and drawn straight (not tilted). No hair, no face, nothing else on the head.
1 top left: a dark grey fedora: a pinched crown with a centre crease, a wide brim turned down at the front, a thick black band.
2 top right: a grey tweed flat cap: a low rounded cap lying flat on the head with a short stiff peak at the front and a small button on top.
Leave the bottom left, bottom right quarters completely empty (background only).
LINES AND COLOUR: bold black outline (about 4 % of the circle's width); thinner lines for details; completely flat saturated colours: NO shading, NO shine, NO highlight (added later by the renderer).
BACKGROUND: perfectly flat solid magenta #FF00FF, nothing else; no shadow, no text, no watermark.
```

### parts_torsos_7
- Type: parts
- Size: 1536x1024
- Background: magenta #FF00FF
- torso parts, in this order: tunic_desert_scarf
- Save as: `assets_src/v4/lib/raw/parts_torsos_7.png`

```
2D flat cartoon costume pieces, FRONT VIEW, landscape canvas 1536x1024. One separate TORSOS in a row, evenly spaced, empty background around each, bottoms on one baseline. Keep the bottom-right corner of the canvas empty. Draw ONLY the torso: NO head, NO neck, NO arms, NO legs, NO hands.
EACH TORSO is one plain straight-sided can, all the same size and shape, about 1.5 times as tall as it is wide, symmetrical: straight vertical sides, rounded shoulders, a rounded bottom, a shallow dip at the top centre where a head will sit. Keep the silhouette plain and straight: the code bends it into a tapered box, a pear, a flared cup or a barrel and makes the two sides uneven, so all the character is in the paint. SLEEVELESS: nothing sticks out past the outline: no sleeves, no cape, no loose cloth, no shoulder pads past the sides.
CLOTHES ARE PAINT: the costume is painted onto the can as flat colour areas and bold simple patterns; no fabric folds, no wrinkles, no 3D armour plates.
LINES AND COLOUR: bold black outline, the same weight on all of them (about 1.2 % of the canvas width); thinner lines for pattern edges; completely flat saturated colours: NO shading, NO shine, NO gloss, NO highlight streak, NO shadow underneath (light and gloss are added later by the renderer).
1 a sand-beige hooded desert tunic, the hood down and folded flat behind the collar, a tattered khaki scarf wrapped twice round the top with frayed edges (no loose tails), a dark brown belt with two small square pouches.
BACKGROUND: perfectly flat solid magenta #FF00FF, nothing else; no shadow, no ground, no text, no watermark.
```

### parts_torsos_8
- Type: parts
- Size: 1536x1024
- Background: magenta #FF00FF
- torso parts, in this order: kurta_white_gamchha, shirt_sky_pocket, tshirt_maroon, kurta_nehru_jacket
- Save as: `assets_src/v4/lib/raw/parts_torsos_8.png`

```
2D flat cartoon costume pieces, FRONT VIEW, landscape canvas 1536x1024. Four separate TORSOS in a row, evenly spaced, empty background around each, bottoms on one baseline. Keep the bottom-right corner of the canvas empty. Draw ONLY the torso: NO head, NO neck, NO arms, NO legs, NO hands.
EACH TORSO is one plain straight-sided can, all the same size and shape, about 1.5 times as tall as it is wide, symmetrical: straight vertical sides, rounded shoulders, a rounded bottom, a shallow dip at the top centre where a head will sit. Keep the silhouette plain and straight: the code bends it into a tapered box, a pear, a flared cup or a barrel and makes the two sides uneven, so all the character is in the paint. SLEEVELESS: nothing sticks out past the outline: no sleeves, no cape, no loose cloth, no shoulder pads past the sides.
CLOTHES ARE PAINT: the costume is painted onto the can as flat colour areas and bold simple patterns; no fabric folds, no wrinkles, no 3D armour plates.
LINES AND COLOUR: bold black outline, the same weight on all of them (about 1.2 % of the canvas width); thinner lines for pattern edges; completely flat saturated colours: NO shading, NO shine, NO gloss, NO highlight streak, NO shadow underneath (light and gloss are added later by the renderer).
1 a plain white kurta: a short buttoned placket down the top centre with three small white buttons, a red-and-white checked gamchha towel lying over the left shoulder and hanging down the chest as a flat painted band.
2 a plain light sky-blue half-sleeve office shirt seen as a sleeveless can: a pointed white-edged collar at the top, a row of small white buttons down the centre, one chest pocket on the left with a blue pen clipped in it.
3 a plain maroon round-neck t-shirt: a darker maroon ribbed neck band at the top, one thin white horizontal stripe across the chest, nothing else.
4 a cream kurta under a sleeveless saffron-brown Nehru jacket: the jacket covers both sides with a short stand-up collar, five round gold buttons down the centre, a white pen in the left chest pocket, the cream kurta showing in a narrow strip down the middle and below the jacket hem.
BACKGROUND: perfectly flat solid magenta #FF00FF, nothing else; no shadow, no ground, no text, no watermark.
```

### parts_torsos_9
- Type: parts
- Size: 1536x1024
- Background: magenta #FF00FF
- torso parts, in this order: shirt_check_green
- Save as: `assets_src/v4/lib/raw/parts_torsos_9.png`

```
2D flat cartoon costume pieces, FRONT VIEW, landscape canvas 1536x1024. One separate TORSOS in a row, evenly spaced, empty background around each, bottoms on one baseline. Keep the bottom-right corner of the canvas empty. Draw ONLY the torso: NO head, NO neck, NO arms, NO legs, NO hands.
EACH TORSO is one plain straight-sided can, all the same size and shape, about 1.5 times as tall as it is wide, symmetrical: straight vertical sides, rounded shoulders, a rounded bottom, a shallow dip at the top centre where a head will sit. Keep the silhouette plain and straight: the code bends it into a tapered box, a pear, a flared cup or a barrel and makes the two sides uneven, so all the character is in the paint. SLEEVELESS: nothing sticks out past the outline: no sleeves, no cape, no loose cloth, no shoulder pads past the sides.
CLOTHES ARE PAINT: the costume is painted onto the can as flat colour areas and bold simple patterns; no fabric folds, no wrinkles, no 3D armour plates.
LINES AND COLOUR: bold black outline, the same weight on all of them (about 1.2 % of the canvas width); thinner lines for pattern edges; completely flat saturated colours: NO shading, NO shine, NO gloss, NO highlight streak, NO shadow underneath (light and gloss are added later by the renderer).
1 a green and white checked shirt: a small pointed collar, a row of small buttons down the centre, the checks drawn as a bold simple grid of thin dark green lines on light green.
BACKGROUND: perfectly flat solid magenta #FF00FF, nothing else; no shadow, no ground, no text, no watermark.
```

### parts_hair_5
- Type: parts
- Size: 1024x1024
- Background: magenta #FF00FF
- hair parts, in this order: hair_side_part_black, hair_puffy_black
- Save as: `assets_src/v4/lib/raw/parts_hair_5.png`

```
2D flat cartoon hair, FRONT VIEW, square canvas 1024x1024, a 2x2 grid, one hairstyle centred in each used quarter with empty background around it. Keep the bottom-right corner of the canvas empty.
In every used quarter there is a STAND-IN HEAD: a flat solid cyan #00FFFF circle with NO outline, no face, no shading, exactly the same size in all of them (about 45 % of a quarter's width).
THE HAIR IS PAINT ON THE HEAD, like paint on a wooden doll: a flat colour area lying ON the cyan circle and never outside it. Where the hair reaches the circle's edge it stops exactly on the edge and follows its curve. Nothing hangs outside the circle at the sides; only a bun, a topknot or two or three small tufts on top may stick out. The hairline (where hair meets the face) is one clean bold shape; the lower half of the circle stays bare cyan for the face. Do NOT outline the circle itself.
Draw ONLY hair (and any band or wrap named below): no hat, no face, no ears, no neck, no body.
1 top left: short neat black hair with a clean side parting on the left, combed flat, a straight hairline across the forehead.
2 top right: thick puffy black hair, a rounded volume on top with three short tufts sticking up, a slightly messy fringe.
Leave the bottom left, bottom right quarters completely empty (background only).
LINES AND COLOUR: bold black outline (about 4 % of the circle's width) along the hairline and around anything that sticks out; thinner lines for strands; completely flat colours: NO shading, NO shine, NO highlight (added later by the renderer).
BACKGROUND: perfectly flat solid magenta #FF00FF, nothing else; no shadow, no text, no watermark.
```

### parts_hats_7
- Type: parts
- Size: 1024x1024
- Background: magenta #FF00FF
- hat parts, in this order: hat_gandhi_topi, hat_pagdi_saffron
- Save as: `assets_src/v4/lib/raw/parts_hats_7.png`

```
2D flat cartoon hats, FRONT VIEW, square canvas 1024x1024, a 2x2 grid, one hat centred in each used quarter with empty background around it. Keep the bottom-right corner of the canvas empty.
In every used quarter there is a STAND-IN HEAD: a flat solid cyan #00FFFF circle with NO outline, no face, no shading, exactly the same size in all of them (about 40 % of a quarter's width).
EACH HAT IS AN OBJECT SITTING ON TOP OF THE HEAD: it rests on the top of the circle and covers only its top quarter to third; the hat is solid (no cyan shows through it), wider than or as wide as the head, and drawn straight (not tilted). No hair, no face, nothing else on the head.
1 top left: a white Gandhi cap: a soft folded boat-shaped cotton cap, flat on top with a crease along the middle, sitting low and straight across the head.
2 top right: a saffron-orange village turban (pagdi): wrapped cloth in four broad layered bands with one tucked end at the front, sitting low on the head.
Leave the bottom left, bottom right quarters completely empty (background only).
LINES AND COLOUR: bold black outline (about 4 % of the circle's width); thinner lines for details; completely flat saturated colours: NO shading, NO shine, NO highlight (added later by the renderer).
BACKGROUND: perfectly flat solid magenta #FF00FF, nothing else; no shadow, no text, no watermark.
```

### parts_torsos_10
- Type: parts
- Size: 1536x1024
- Background: magenta #FF00FF
- torso parts, in this order: robe_imperial_black
- Save as: `assets_src/v4/lib/raw/parts_torsos_10.png`

```
2D flat cartoon costume pieces, FRONT VIEW, landscape canvas 1536x1024. One separate TORSOS in a row, evenly spaced, empty background around each, bottoms on one baseline. Keep the bottom-right corner of the canvas empty. Draw ONLY the torso: NO head, NO neck, NO arms, NO legs, NO hands.
EACH TORSO is one plain straight-sided can, all the same size and shape, about 1.5 times as tall as it is wide, symmetrical: straight vertical sides, rounded shoulders, a rounded bottom, a shallow dip at the top centre where a head will sit. Keep the silhouette plain and straight: the code bends it into a tapered box, a pear, a flared cup or a barrel and makes the two sides uneven, so all the character is in the paint. SLEEVELESS: nothing sticks out past the outline: no sleeves, no cape, no loose cloth, no shoulder pads past the sides.
CLOTHES ARE PAINT: the costume is painted onto the can as flat colour areas and bold simple patterns; no fabric folds, no wrinkles, no 3D armour plates.
LINES AND COLOUR: bold black outline, the same weight on all of them (about 1.2 % of the canvas width); thinner lines for pattern edges; completely flat saturated colours: NO shading, NO shine, NO gloss, NO highlight streak, NO shadow underneath (light and gloss are added later by the renderer).
1 a young emperor's black imperial robe seen as a sleeveless can: a high stiff black collar edged in thin gold, a gold trim band running down the centre front and along the hem, a small round gold clasp at the collar, a wide black sash belt with a plain gold buckle; no emblem, no lettering.
BACKGROUND: perfectly flat solid magenta #FF00FF, nothing else; no shadow, no ground, no text, no watermark.
```

### parts_hair_6
- Type: parts
- Size: 1024x1024
- Background: magenta #FF00FF
- hair parts, in this order: hair_wavy_dark
- Save as: `assets_src/v4/lib/raw/parts_hair_6.png`

```
2D flat cartoon hair, FRONT VIEW, square canvas 1024x1024, a 2x2 grid, one hairstyle centred in each used quarter with empty background around it. Keep the bottom-right corner of the canvas empty.
In every used quarter there is a STAND-IN HEAD: a flat solid cyan #00FFFF circle with NO outline, no face, no shading, exactly the same size in all of them (about 45 % of a quarter's width).
THE HAIR IS PAINT ON THE HEAD, like paint on a wooden doll: a flat colour area lying ON the cyan circle and never outside it. Where the hair reaches the circle's edge it stops exactly on the edge and follows its curve. Nothing hangs outside the circle at the sides; only a bun, a topknot or two or three small tufts on top may stick out. The hairline (where hair meets the face) is one clean bold shape; the lower half of the circle stays bare cyan for the face. Do NOT outline the circle itself.
Draw ONLY hair (and any band or wrap named below): no hat, no face, no ears, no neck, no body.
1 top left: dark brown-black wavy hair with a loose middle parting, soft waves falling over the ears to the nape, two curls over the forehead, covering the top third.
Leave the top right, bottom left, bottom right quarters completely empty (background only).
LINES AND COLOUR: bold black outline (about 4 % of the circle's width) along the hairline and around anything that sticks out; thinner lines for strands; completely flat colours: NO shading, NO shine, NO highlight (added later by the renderer).
BACKGROUND: perfectly flat solid magenta #FF00FF, nothing else; no shadow, no text, no watermark.
```

### mst_farmer_red
- Type: extra
- Size: 1024x1024
- Background: magenta #FF00FF
- Save as: `assets_src/v4/lib/raw/mst_farmer_red.png`

```
Same art style as the attached reference. A single isolated element, centred, flat solid magenta #FF00FF background, no shadow, bold black outline, 1024x1024.
bushy handlebar moustache, dark red with lighter red hair strokes, ends curling up slightly
```

### mst_banker_grey
- Type: extra
- Size: 1024x1024
- Background: magenta #FF00FF
- Save as: `assets_src/v4/lib/raw/mst_banker_grey.png`

```
Same art style as the attached reference. A single isolated element, centred, flat solid magenta #FF00FF background, no shadow, bold black outline, 1024x1024.
huge bushy walrus-handlebar moustache, grey-brown with lighter strokes, wider than tall
```

### mst_baker_brown
- Type: extra
- Size: 1024x1024
- Background: magenta #FF00FF
- Save as: `assets_src/v4/lib/raw/mst_baker_brown.png`

```
Same art style as the attached reference. A single isolated element, centred, flat solid magenta #FF00FF background, no shadow, bold black outline, 1024x1024.
small neat brown moustache, two rounded halves
```

### mst_bowler_red
- Type: extra
- Size: 1024x1024
- Background: magenta #FF00FF
- Save as: `assets_src/v4/lib/raw/mst_bowler_red.png`

```
Same art style as the attached reference. A single isolated element, centred, flat solid magenta #FF00FF background, no shadow, bold black outline, 1024x1024.
thin red chevron moustache
```

### mst_greencap_brown
- Type: extra
- Size: 1024x1024
- Background: magenta #FF00FF
- Save as: `assets_src/v4/lib/raw/mst_greencap_brown.png`

```
Same art style as the attached reference. A single isolated element, centred, flat solid magenta #FF00FF background, no shadow, bold black outline, 1024x1024.
small thin brown moustache
```

### mst_white_walrus
- Type: extra
- Size: 1024x1024
- Background: magenta #FF00FF
- Save as: `assets_src/v4/lib/raw/mst_white_walrus.png`

```
Same art style as the attached reference. A single isolated element, centred, flat solid magenta #FF00FF background, no shadow, bold black outline, 1024x1024.
white droopy walrus moustache
```

### mst_black_handlebar
- Type: extra
- Size: 1024x1024
- Background: magenta #FF00FF
- Save as: `assets_src/v4/lib/raw/mst_black_handlebar.png`

```
Same art style as the attached reference. A single isolated element, centred, flat solid magenta #FF00FF background, no shadow, bold black outline, 1024x1024.
black handlebar moustache with curled tips
```

### glasses_round
- Type: extra
- Size: 1024x1024
- Background: green #00FF00
- Save as: `assets_src/v4/lib/raw/glasses_round.png`

```
Same art style as the attached reference. A single isolated element, centred, flat solid green #00FF00 background, no shadow, bold black outline, 1024x1024.
round wire glasses, two black circles with a bridge, lenses left as background colour
```

### beard_white
- Type: extra
- Size: 1024x1024
- Background: magenta #FF00FF
- Save as: `assets_src/v4/lib/raw/beard_white.png`

```
Same art style as the attached reference. A single isolated element, centred, flat solid magenta #FF00FF background, no shadow, bold black outline, 1024x1024.
white fluffy chin beard shaped to hang below a circle
```

### beard_black
- Type: extra
- Size: 1024x1024
- Background: magenta #FF00FF
- Save as: `assets_src/v4/lib/raw/beard_black.png`

```
Same art style as the attached reference. A single isolated element, centred, flat solid magenta #FF00FF background, no shadow, bold black outline, 1024x1024.
black fluffy chin beard shaped to hang below a circle (beard_white recoloured in code)
```

### sack_mask_head
- Type: extra
- Size: 1024x1024
- Background: magenta #FF00FF
- Save as: `assets_src/v4/lib/raw/sack_mask_head.png`

```
Same art style as the attached reference. A single isolated element, centred, flat solid magenta #FF00FF background, no shadow, bold black outline, 1024x1024.
brown burlap sack shaped to fit over a round head, rope tie at the bottom, stitched eye holes and stitched crooked mouth, floppy top
```

### sack_mask_hand
- Type: extra
- Size: 1024x1024
- Background: magenta #FF00FF
- Save as: `assets_src/v4/lib/raw/sack_mask_hand.png`

```
Same art style as the attached reference. A single isolated element, centred, flat solid magenta #FF00FF background, no shadow, bold black outline, 1024x1024.
the same burlap sack crumpled, held up by its top corner
```

### ski_mask_black
- Type: extra
- Size: 1024x1024
- Background: magenta #FF00FF
- Save as: `assets_src/v4/lib/raw/ski_mask_black.png`

```
Same art style as the attached reference. A single isolated element, centred, flat solid magenta #FF00FF background, no shadow, bold black outline, 1024x1024.
Same art style as the attached reference. A single isolated element, centred, flat solid magenta #FF00FF background, no shadow, bold black outline, 1024x1024.
a plain black knitted ski mask (balaclava) covering the whole head, one slim wide slot across the eyes and an oval mouth hole below it (both show the flat background), ribbed knit lines, no logo (the mouth hole and the slim slot are cut in code, 0.46 head radii apart, so the eyes and the mouth show through)
```

### mst_short_black
- Type: extra
- Size: 1024x1024
- Background: magenta #FF00FF
- Save as: `assets_src/v4/lib/raw/mst_short_black.png`

```
Same art style as the attached reference. A single isolated element, centred, flat solid magenta #FF00FF background, no shadow, bold black outline, 1024x1024.
Same art style as the attached reference. A single isolated element, centred, flat solid magenta #FF00FF background, no shadow, bold black outline, 1024x1024.
a short neat near-black moustache, slightly arched, ends trimmed short and rounded (not curled)
```

### goggles_brass
- Type: extra
- Size: 1024x1024
- Background: magenta #FF00FF
- Save as: `assets_src/v4/lib/raw/goggles_brass.png`

```
Same art style as the attached reference. A single isolated element, centred, flat solid magenta #FF00FF background, no shadow, bold black outline, 1024x1024.
Same art style as the attached reference. A single isolated element, centred, flat solid magenta #FF00FF background, no shadow, bold black outline, 1024x1024.
big round brass aviator goggles with riveted rims and a thick dark leather strap running off both sides; the two round lenses are empty holes (background colour shows through) so drawn eyes show inside them
```

### prop_shovel
- Type: prop
- Size: 1024x1024
- Background: magenta #FF00FF
- Save as: `assets_src/v4/lib/raw/prop_shovel.png`

```
Same art style as the reference (2D flat vector, bold black outline, flat colours, one soft shade). One isolated object drawn DIAGONALLY with its grip end at the bottom-left and the working end at the top-right, centred, flat solid magenta #FF00FF background, no shadow, no text, 1024x1024. wooden handle, grey blade, D-grip
```

### prop_pickaxe
- Type: prop
- Size: 1024x1024
- Background: magenta #FF00FF
- Save as: `assets_src/v4/lib/raw/prop_pickaxe.png`

```
Same art style as the reference (2D flat vector, bold black outline, flat colours, one soft shade). One isolated object drawn DIAGONALLY with its grip end at the bottom-left and the working end at the top-right, centred, flat solid magenta #FF00FF background, no shadow, no text, 1024x1024. a pickaxe with a wooden handle and a grey steel head
```

### prop_spoon
- Type: prop
- Size: 1024x1024
- Background: magenta #FF00FF
- Save as: `assets_src/v4/lib/raw/prop_spoon.png`

```
Same art style as the reference (2D flat vector, bold black outline, flat colours, one soft shade). One isolated object drawn DIAGONALLY with its grip end at the bottom-left and the working end at the top-right, centred, flat solid magenta #FF00FF background, no shadow, no text, 1024x1024. large silver soup spoon
```

### prop_hammer
- Type: prop
- Size: 1024x1024
- Background: magenta #FF00FF
- Save as: `assets_src/v4/lib/raw/prop_hammer.png`

```
Same art style as the reference (2D flat vector, bold black outline, flat colours, one soft shade). One isolated object drawn DIAGONALLY with its grip end at the bottom-left and the working end at the top-right, centred, flat solid magenta #FF00FF background, no shadow, no text, 1024x1024. a claw hammer with a wooden handle
```

### prop_lantern
- Type: prop
- Size: 1024x1024
- Background: magenta #FF00FF
- Save as: `assets_src/v4/lib/raw/prop_lantern.png`

```
Same art style as the reference (2D flat vector, bold black outline, flat colours, one soft shade). One isolated object drawn UPRIGHT with its handle at the top, centred, flat solid magenta #FF00FF background, no shadow, no text, 1024x1024. old orange oil lantern, upright, with a wire handle on top
```

### prop_megaphone
- Type: prop
- Size: 1024x1024
- Background: magenta #FF00FF
- Save as: `assets_src/v4/lib/raw/prop_megaphone.png`

```
Same art style as the reference (2D flat vector, bold black outline, flat colours, one soft shade). One isolated object drawn DIAGONALLY with its grip end at the bottom-left and the working end at the top-right, centred, flat solid magenta #FF00FF background, no shadow, no text, 1024x1024. brass cone megaphone
```

### prop_paintbrush_yellow
- Type: prop
- Size: 1024x1024
- Background: magenta #FF00FF
- Save as: `assets_src/v4/lib/raw/prop_paintbrush_yellow.png`

```
Same art style as the reference (2D flat vector, bold black outline, flat colours, one soft shade). One isolated object drawn DIAGONALLY with its grip end at the bottom-left and the working end at the top-right, centred, flat solid magenta #FF00FF background, no shadow, no text, 1024x1024. paintbrush with yellow paint and a drip
```

### prop_cane
- Type: prop
- Size: 1024x1024
- Background: magenta #FF00FF
- Save as: `assets_src/v4/lib/raw/prop_cane.png`

```
Same art style as the reference (2D flat vector, bold black outline, flat colours, one soft shade). One isolated object drawn DIAGONALLY with its grip end at the bottom-left and the working end at the top-right, centred, flat solid magenta #FF00FF background, no shadow, no text, 1024x1024. a gentleman's walking cane
```

### prop_coin
- Type: prop
- Size: 1024x1024
- Background: magenta #FF00FF
- Save as: `assets_src/v4/lib/raw/prop_coin.png`

```
Same art style as the reference (2D flat vector, bold black outline, flat colours, one soft shade). One isolated object seen straight on, centred, flat solid magenta #FF00FF background, no shadow, no text, 1024x1024. a gold coin seen from the front
```

### prop_coin_side
- Type: prop
- Size: 1024x1024
- Background: magenta #FF00FF
- Save as: `assets_src/v4/lib/raw/prop_coin_side.png`

```
Same art style as the reference (2D flat vector, bold black outline, flat colours, one soft shade). One isolated object seen straight on, centred, flat solid magenta #FF00FF background, no shadow, no text, 1024x1024. a gold coin seen from the side
```

### prop_cashbox
- Type: prop
- Size: 1024x1024
- Background: magenta #FF00FF
- Save as: `assets_src/v4/lib/raw/prop_cashbox.png`

```
Same art style as the reference (2D flat vector, bold black outline, flat colours, one soft shade). One isolated object seen straight on, centred, flat solid magenta #FF00FF background, no shadow, no text, 1024x1024. small green open cash box with coins
```

### prop_moneybag
- Type: prop
- Size: 1024x1024
- Background: magenta #FF00FF
- Save as: `assets_src/v4/lib/raw/prop_moneybag.png`

```
Same art style as the reference (2D flat vector, bold black outline, flat colours, one soft shade). One isolated object drawn UPRIGHT with its handle at the top, centred, flat solid magenta #FF00FF background, no shadow, no text, 1024x1024. burlap money bag with a $ sign
```

### prop_nail
- Type: prop
- Size: 1024x1024
- Background: magenta #FF00FF
- Save as: `assets_src/v4/lib/raw/prop_nail.png`

```
Same art style as the reference (2D flat vector, bold black outline, flat colours, one soft shade). One isolated object drawn DIAGONALLY with its grip end at the bottom-left and the working end at the top-right, centred, flat solid magenta #FF00FF background, no shadow, no text, 1024x1024. a single iron nail
```

### prop_woodchip
- Type: prop
- Size: 1024x1024
- Background: magenta #FF00FF
- Save as: `assets_src/v4/lib/raw/prop_woodchip.png`

```
Same art style as the reference (2D flat vector, bold black outline, flat colours, one soft shade). One isolated object drawn DIAGONALLY with its grip end at the bottom-left and the working end at the top-right, centred, flat solid magenta #FF00FF background, no shadow, no text, 1024x1024. a small splinter of wood
```

### prop_rake
- Type: prop
- Size: 1024x1024
- Background: magenta #FF00FF
- Save as: `assets_src/v4/lib/raw/prop_rake.png`

```
Same art style as the reference (2D flat vector, bold black outline, flat colours, one soft shade). One isolated object drawn DIAGONALLY with its grip end at the bottom-left and the working end at the top-right, centred, flat solid magenta #FF00FF background, no shadow, no text, 1024x1024. a garden rake with a wooden handle
```

### prop_bucket
- Type: prop
- Size: 1024x1024
- Background: magenta #FF00FF
- Save as: `assets_src/v4/lib/raw/prop_bucket.png`

```
Same art style as the reference (2D flat vector, bold black outline, flat colours, one soft shade). One isolated object drawn UPRIGHT with its handle at the top, centred, flat solid magenta #FF00FF background, no shadow, no text, 1024x1024. a metal bucket with a wire handle
```

### prop_lute
- Type: prop
- Size: 1024x1024
- Background: magenta #FF00FF
- Save as: `assets_src/v4/lib/raw/prop_lute.png`

```
Same art style as the reference (2D flat vector, bold black outline, flat colours, one soft shade). One isolated object drawn DIAGONALLY with its grip end at the bottom-left and the working end at the top-right, centred, flat solid magenta #FF00FF background, no shadow, no text, 1024x1024. Same art style as the reference (2D flat vector, bold black outline, flat colours, one soft shade). One isolated object drawn DIAGONALLY with its grip end at the bottom-left and the working end at the top-right, centred, flat solid magenta #FF00FF background, no shadow, no text, 1024x1024. a Chinese pipa lute: a pear-shaped polished red-brown wooden body, a short neck bending back at the head with four tuning pegs, four thin strings, a few raised frets, a small carved bat motif near the bridge
```

### prop_broom
- Type: prop
- Size: 1024x1024
- Background: magenta #FF00FF
- Save as: `assets_src/v4/lib/raw/prop_broom.png`

```
Same art style as the reference (2D flat vector, bold black outline, flat colours, one soft shade). One isolated object drawn DIAGONALLY with its grip end at the bottom-left and the working end at the top-right, centred, flat solid magenta #FF00FF background, no shadow, no text, 1024x1024. Same art style as the reference (2D flat vector, bold black outline, flat colours, one soft shade). One isolated object drawn DIAGONALLY with its grip end at the bottom-left and the working end at the top-right, centred, flat solid magenta #FF00FF background, no shadow, no text, 1024x1024. an old bamboo street broom: a long thin bamboo pole and a wide fan of tied dry bamboo twigs at the end
```

### prop_teacup
- Type: prop
- Size: 1024x1024
- Background: magenta #FF00FF
- Save as: `assets_src/v4/lib/raw/prop_teacup.png`

```
Same art style as the reference (2D flat vector, bold black outline, flat colours, one soft shade). One isolated object drawn UPRIGHT with its handle at the top, centred, flat solid magenta #FF00FF background, no shadow, no text, 1024x1024. Same art style as the reference (2D flat vector, bold black outline, flat colours, one soft shade). One isolated object drawn UPRIGHT with its handle at the top, centred, flat solid magenta #FF00FF background, no shadow, no text, 1024x1024. a small round white porcelain teacup with no handle and a thin blue painted band, steaming green tea inside
```

### prop_sword_sheathed
- Type: prop
- Size: 1024x1024
- Background: magenta #FF00FF
- Save as: `assets_src/v4/lib/raw/prop_sword_sheathed.png`

```
Same art style as the reference (2D flat vector, bold black outline, flat colours, one soft shade). One isolated object drawn DIAGONALLY with its grip end at the bottom-left and the working end at the top-right, centred, flat solid magenta #FF00FF background, no shadow, no text, 1024x1024. Same art style as the reference (2D flat vector, bold black outline, flat colours, one soft shade). One isolated object drawn DIAGONALLY with its grip end at the bottom-left and the working end at the top-right, centred, flat solid magenta #FF00FF background, no shadow, no text, 1024x1024. an ancient Chinese straight sword in a black lacquered scabbard with bronze fittings and a red silk tassel on the hilt, fully sheathed
```

### prop_horse
- Type: prop
- Size: 1024x1024
- Background: magenta #FF00FF
- Save as: `assets_src/v4/lib/raw/prop_horse.png`

```
Same art style as the reference (2D flat vector, bold black outline, flat colours, one soft shade). One isolated object seen straight on, centred, flat solid magenta #FF00FF background, no shadow, no text, 1024x1024. Same art style as the reference (2D flat vector, bold black outline, flat colours, one soft shade). One isolated object seen straight on, centred, flat solid magenta #FF00FF background, no shadow, no text, 1024x1024. a stocky dark brown war horse seen from the side, facing right, standing, black mane and tail, a red saddle blanket and a bronze-studded leather saddle and bridle, no rider; the same flat cartoon style and thick dark outline
```

### prop_banner
- Type: prop
- Size: 1024x1024
- Background: magenta #FF00FF
- Save as: `assets_src/v4/lib/raw/prop_banner.png`

```
Same art style as the reference (2D flat vector, bold black outline, flat colours, one soft shade). One isolated object drawn UPRIGHT with its handle at the top, centred, flat solid magenta #FF00FF background, no shadow, no text, 1024x1024. Same art style as the reference (2D flat vector, bold black outline, flat colours, one soft shade). One isolated object drawn UPRIGHT with its handle at the top, centred, flat solid magenta #FF00FF background, no shadow, no text, 1024x1024. a tall red war banner: a long rectangular red silk flag with a black border and a large plain black circle in the middle (no writing), hanging from a crossbar on a tall wooden pole
```

### prop_hundred_bill
- Type: prop
- Size: 1024x1024
- Background: magenta #FF00FF
- Save as: `assets_src/v4/lib/raw/prop_hundred_bill.png`

```
Same art style as the reference (2D flat vector, bold black outline, flat colours, one soft shade). One isolated object seen straight on, centred, flat solid magenta #FF00FF background, no shadow, no text, 1024x1024. Same art style as the reference (2D flat vector, bold black outline, flat colours, one soft shade). One isolated object seen straight on, centred, flat solid magenta #FF00FF background, no shadow, no text, 1024x1024. one crisp green hundred-dollar banknote seen from above, lying flat, slightly bent at one corner, simplified cartoon design with a big 100 in each corner and an oval portrait frame left blank
```

### prop_cake
- Type: prop
- Size: 1024x1024
- Background: magenta #FF00FF
- Save as: `assets_src/v4/lib/raw/prop_cake.png`

```
Same art style as the reference (2D flat vector, bold black outline, flat colours, one soft shade). One isolated object drawn UPRIGHT with its handle at the top, centred, flat solid magenta #FF00FF background, no shadow, no text, 1024x1024. Same art style as the reference (2D flat vector, bold black outline, flat colours, one soft shade). One isolated object drawn UPRIGHT with its handle at the top, centred, flat solid magenta #FF00FF background, no shadow, no text, 1024x1024. a perfect round two-layer cake with white frosting, a red cherry on top and neat piped rosettes, on a white cake stand
```

### prop_cash_stack
- Type: prop
- Size: 1024x1024
- Background: magenta #FF00FF
- Save as: `assets_src/v4/lib/raw/prop_cash_stack.png`

```
Same art style as the reference (2D flat vector, bold black outline, flat colours, one soft shade). One isolated object seen straight on, centred, flat solid magenta #FF00FF background, no shadow, no text, 1024x1024. Same art style as the reference (2D flat vector, bold black outline, flat colours, one soft shade). One isolated object seen straight on, centred, flat solid magenta #FF00FF background, no shadow, no text, 1024x1024. one thick stack of green hundred-dollar bills held by a paper band, seen at a slight angle from above
```

### prop_clapperboard
- Type: prop
- Size: 1024x1024
- Background: magenta #FF00FF
- Save as: `assets_src/v4/lib/raw/prop_clapperboard.png`

```
Same art style as the reference (2D flat vector, bold black outline, flat colours, one soft shade). One isolated object seen straight on, centred, flat solid magenta #FF00FF background, no shadow, no text, 1024x1024. Same art style as the reference (2D flat vector, bold black outline, flat colours, one soft shade). One isolated object seen straight on, centred, flat solid magenta #FF00FF background, no shadow, no text, 1024x1024. a classic film clapperboard: black slate with white diagonal stripes on the hinged clapper arm, the slate left blank
```

### prop_clapperboard_closed
- Type: prop
- Size: 1024x1024
- Background: magenta #FF00FF
- Save as: `assets_src/v4/lib/raw/prop_clapperboard_closed.png`

```
Same art style as the reference (2D flat vector, bold black outline, flat colours, one soft shade). One isolated object seen straight on, centred, flat solid magenta #FF00FF background, no shadow, no text, 1024x1024. Same art style as the reference (2D flat vector, bold black outline, flat colours, one soft shade). One isolated object seen straight on, centred, flat solid magenta #FF00FF background, no shadow, no text, 1024x1024. a classic film clapperboard snapped shut: black slate with the white diagonal-striped clapper arm closed flat on top, the slate left blank, same design as the open clapperboard
```

### prop_dough_bowl
- Type: prop
- Size: 1024x1024
- Background: magenta #FF00FF
- Save as: `assets_src/v4/lib/raw/prop_dough_bowl.png`

```
Same art style as the reference (2D flat vector, bold black outline, flat colours, one soft shade). One isolated object seen straight on, centred, flat solid magenta #FF00FF background, no shadow, no text, 1024x1024. Same art style as the reference (2D flat vector, bold black outline, flat colours, one soft shade). One isolated object seen straight on, centred, flat solid magenta #FF00FF background, no shadow, no text, 1024x1024. a big round steel mixing bowl heaped with a smooth pale lump of raw dough dusted with flour, a wooden spoon resting in it, seen from the front at a slight angle from above
```

### prop_duffel_open
- Type: prop
- Size: 1024x1024
- Background: magenta #FF00FF
- Save as: `assets_src/v4/lib/raw/prop_duffel_open.png`

```
Same art style as the reference (2D flat vector, bold black outline, flat colours, one soft shade). One isolated object seen straight on, centred, flat solid magenta #FF00FF background, no shadow, no text, 1024x1024. Same art style as the reference (2D flat vector, bold black outline, flat colours, one soft shade). One isolated object seen straight on, centred, flat solid magenta #FF00FF background, no shadow, no text, 1024x1024. a big black nylon duffel bag lying open, its zip pulled back, stuffed with banded stacks of green cash, two grey straps
```

### prop_exec_chair
- Type: prop
- Size: 1024x1024
- Background: magenta #FF00FF
- Save as: `assets_src/v4/lib/raw/prop_exec_chair.png`

```
Same art style as the reference (2D flat vector, bold black outline, flat colours, one soft shade). One isolated object seen straight on, centred, flat solid magenta #FF00FF background, no shadow, no text, 1024x1024. Same art style as the reference (2D flat vector, bold black outline, flat colours, one soft shade). One isolated object seen straight on, centred, flat solid magenta #FF00FF background, no shadow, no text, 1024x1024. a big comfortable high-back executive office chair in glossy black leather with deep button tufting, a tall padded headrest, thick padded armrests and a chrome swivel base, seen from a three-quarter side view with its seat facing screen left, empty
```

### prop_gear_bag
- Type: prop
- Size: 1024x1024
- Background: magenta #FF00FF
- Save as: `assets_src/v4/lib/raw/prop_gear_bag.png`

```
Same art style as the reference (2D flat vector, bold black outline, flat colours, one soft shade). One isolated object seen straight on, centred, flat solid magenta #FF00FF background, no shadow, no text, 1024x1024. Same art style as the reference (2D flat vector, bold black outline, flat colours, one soft shade). One isolated object seen straight on, centred, flat solid magenta #FF00FF background, no shadow, no text, 1024x1024. a heavy black tactical gear bag, zipped shut and bulging, two short grab handles on top and a long shoulder strap, a small grey patch with no writing
```

### prop_getaway_van
- Type: prop
- Size: 1024x1024
- Background: magenta #FF00FF
- Save as: `assets_src/v4/lib/raw/prop_getaway_van.png`

```
Same art style as the reference (2D flat vector, bold black outline, flat colours, one soft shade). One isolated object seen straight on, centred, flat solid magenta #FF00FF background, no shadow, no text, 1024x1024. Same art style as the reference (2D flat vector, bold black outline, flat colours, one soft shade). One isolated object seen straight on, centred, flat solid magenta #FF00FF background, no shadow, no text, 1024x1024. a plain dull grey panel van seen from the side, facing screen right, no windows in the back, no writing, slightly dirty, black tyres, no people
```

### prop_phone
- Type: prop
- Size: 1024x1024
- Background: magenta #FF00FF
- Save as: `assets_src/v4/lib/raw/prop_phone.png`

```
Same art style as the reference (2D flat vector, bold black outline, flat colours, one soft shade). One isolated object seen straight on, centred, flat solid magenta #FF00FF background, no shadow, no text, 1024x1024. Same art style as the reference (2D flat vector, bold black outline, flat colours, one soft shade). One isolated object seen straight on, centred, flat solid magenta #FF00FF background, no shadow, no text, 1024x1024. a modern black smartphone seen from the front, thin gold edge, the screen lit pale blue with a simple green call icon
```

### prop_slot_a
- Type: prop
- Size: 1024x1024
- Background: magenta #FF00FF
- Save as: `assets_src/v4/lib/raw/prop_slot_a.png`

```
Same art style as the reference (2D flat vector, bold black outline, flat colours, one soft shade). One isolated object seen straight on, centred, flat solid magenta #FF00FF background, no shadow, no text, 1024x1024. Same art style as the reference (2D flat vector, bold black outline, flat colours, one soft shade). One isolated object seen straight on, centred, flat solid magenta #FF00FF background, no shadow, no text, 1024x1024. a tall upright casino slot machine seen from the front: an arched pink and gold neon marquee on top, a lit screen with three spinning reels showing red sevens and cherries, a row of round glowing buttons, a coin tray, a purple and gold cabinet with chrome trim
```

### prop_slot_b
- Type: prop
- Size: 1024x1024
- Background: magenta #FF00FF
- Save as: `assets_src/v4/lib/raw/prop_slot_b.png`

```
Same art style as the reference (2D flat vector, bold black outline, flat colours, one soft shade). One isolated object seen straight on, centred, flat solid magenta #FF00FF background, no shadow, no text, 1024x1024. Same art style as the reference (2D flat vector, bold black outline, flat colours, one soft shade). One isolated object seen straight on, centred, flat solid magenta #FF00FF background, no shadow, no text, 1024x1024. a tall upright casino slot machine seen from the front: an arched blue and gold neon marquee on top, a lit screen with three reels showing gold bars and diamonds, a row of round glowing buttons, a coin tray, a deep red and gold cabinet with chrome trim
```

### prop_swat_van
- Type: prop
- Size: 1024x1024
- Background: magenta #FF00FF
- Save as: `assets_src/v4/lib/raw/prop_swat_van.png`

```
Same art style as the reference (2D flat vector, bold black outline, flat colours, one soft shade). One isolated object seen straight on, centred, flat solid magenta #FF00FF background, no shadow, no text, 1024x1024. Same art style as the reference (2D flat vector, bold black outline, flat colours, one soft shade). One isolated object seen straight on, centred, flat solid magenta #FF00FF background, no shadow, no text, 1024x1024. a black armoured SWAT van seen from the side, facing screen right, flat roof with a red and blue light bar, a bold white SWAT on its side, small barred windows, big black tyres, a front bull bar, no people
```

### prop_bill_long
- Type: prop
- Size: 1024x1024
- Background: magenta #FF00FF
- Save as: `assets_src/v4/lib/raw/prop_bill_long.png`

```
Same art style as the reference (2D flat vector, bold black outline, flat colours, one soft shade). One isolated object drawn UPRIGHT with its handle at the top, centred, flat solid magenta #FF00FF background, no shadow, no text, 1024x1024. Same art style as the reference (2D flat vector, bold black outline, flat colours, one soft shade). One isolated object drawn UPRIGHT with its handle at the top, centred, flat solid magenta #FF00FF background, no shadow, no text, 1024x1024. a ridiculously long white paper restaurant bill hanging straight down from its top edge, unrolled, rows and rows of grey lines and little price columns, curling at the bottom end
```

### prop_bill_tray
- Type: prop
- Size: 1024x1024
- Background: magenta #FF00FF
- Save as: `assets_src/v4/lib/raw/prop_bill_tray.png`

```
Same art style as the reference (2D flat vector, bold black outline, flat colours, one soft shade). One isolated object seen straight on, centred, flat solid magenta #FF00FF background, no shadow, no text, 1024x1024. Same art style as the reference (2D flat vector, bold black outline, flat colours, one soft shade). One isolated object seen straight on, centred, flat solid magenta #FF00FF background, no shadow, no text, 1024x1024. a small round silver serving tray seen from the front, slightly tilted, with a folded white restaurant bill on it
```

### prop_cigar
- Type: prop
- Size: 1024x1024
- Background: magenta #FF00FF
- Save as: `assets_src/v4/lib/raw/prop_cigar.png`

```
Same art style as the reference (2D flat vector, bold black outline, flat colours, one soft shade). One isolated object drawn DIAGONALLY with its grip end at the bottom-left and the working end at the top-right, centred, flat solid magenta #FF00FF background, no shadow, no text, 1024x1024. Same art style as the reference (2D flat vector, bold black outline, flat colours, one soft shade). One isolated object drawn DIAGONALLY with its grip end at the bottom-left and the working end at the top-right, centred, flat solid magenta #FF00FF background, no shadow, no text, 1024x1024. a fat brown cigar with a red-and-gold band, its tip glowing orange with a little grey ash
```

### prop_envelope
- Type: prop
- Size: 1024x1024
- Background: magenta #FF00FF
- Save as: `assets_src/v4/lib/raw/prop_envelope.png`

```
Same art style as the reference (2D flat vector, bold black outline, flat colours, one soft shade). One isolated object seen straight on, centred, flat solid magenta #FF00FF background, no shadow, no text, 1024x1024. Same art style as the reference (2D flat vector, bold black outline, flat colours, one soft shade). One isolated object seen straight on, centred, flat solid magenta #FF00FF background, no shadow, no text, 1024x1024. a fat bulging brown paper envelope, the corners of green banknotes peeking out of its flap
```

### prop_fish_crate
- Type: prop
- Size: 1024x1024
- Background: magenta #FF00FF
- Save as: `assets_src/v4/lib/raw/prop_fish_crate.png`

```
Same art style as the reference (2D flat vector, bold black outline, flat colours, one soft shade). One isolated object seen straight on, centred, flat solid magenta #FF00FF background, no shadow, no text, 1024x1024. Same art style as the reference (2D flat vector, bold black outline, flat colours, one soft shade). One isolated object seen straight on, centred, flat solid magenta #FF00FF background, no shadow, no text, 1024x1024. a wooden crate full of silver fish, one enormous grey fish sticking up out of the top with its tail hanging over the edge
```

### prop_key_brass
- Type: prop
- Size: 1024x1024
- Background: magenta #FF00FF
- Save as: `assets_src/v4/lib/raw/prop_key_brass.png`

```
Same art style as the reference (2D flat vector, bold black outline, flat colours, one soft shade). One isolated object drawn DIAGONALLY with its grip end at the bottom-left and the working end at the top-right, centred, flat solid magenta #FF00FF background, no shadow, no text, 1024x1024. Same art style as the reference (2D flat vector, bold black outline, flat colours, one soft shade). One isolated object drawn DIAGONALLY with its grip end at the bottom-left and the working end at the top-right, centred, flat solid magenta #FF00FF background, no shadow, no text, 1024x1024. a big old brass door key with a round ornate bow and a chunky toothed bit
```

### prop_letter
- Type: prop
- Size: 1024x1024
- Background: magenta #FF00FF
- Save as: `assets_src/v4/lib/raw/prop_letter.png`

```
Same art style as the reference (2D flat vector, bold black outline, flat colours, one soft shade). One isolated object seen straight on, centred, flat solid magenta #FF00FF background, no shadow, no text, 1024x1024. Same art style as the reference (2D flat vector, bold black outline, flat colours, one soft shade). One isolated object seen straight on, centred, flat solid magenta #FF00FF background, no shadow, no text, 1024x1024. an official government letter on cream paper lying flat, seen from above: an ornate printed letterhead at the top with a small blue-white-red ribbon emblem, rows of grey typed lines, an empty space at the bottom right
```

### prop_letter_stamped
- Type: prop
- Size: 1024x1024
- Background: magenta #FF00FF
- Save as: `assets_src/v4/lib/raw/prop_letter_stamped.png`

```
Same art style as the reference (2D flat vector, bold black outline, flat colours, one soft shade). One isolated object seen straight on, centred, flat solid magenta #FF00FF background, no shadow, no text, 1024x1024. Same art style as the reference (2D flat vector, bold black outline, flat colours, one soft shade). One isolated object seen straight on, centred, flat solid magenta #FF00FF background, no shadow, no text, 1024x1024. the same official letter on cream paper, now with a big round red ink stamp pressed into the empty space at the bottom right (second state of prop_letter: attach it)
```

### prop_limo
- Type: prop
- Size: 1024x1024
- Background: magenta #FF00FF
- Save as: `assets_src/v4/lib/raw/prop_limo.png`

```
Same art style as the reference (2D flat vector, bold black outline, flat colours, one soft shade). One isolated object seen straight on, centred, flat solid magenta #FF00FF background, no shadow, no text, 1024x1024. Same art style as the reference (2D flat vector, bold black outline, flat colours, one soft shade). One isolated object seen straight on, centred, flat solid magenta #FF00FF background, no shadow, no text, 1024x1024. a shiny black 1920s limousine seen exactly from the side, facing left: a long bonnet with a chrome radiator, round chrome headlamps, a tall square cabin with three windows, white-wall wheels, a running board along the side, a spare wheel at the back
```

### prop_newspaper
- Type: prop
- Size: 1024x1024
- Background: magenta #FF00FF
- Save as: `assets_src/v4/lib/raw/prop_newspaper.png`

```
Same art style as the reference (2D flat vector, bold black outline, flat colours, one soft shade). One isolated object seen straight on, centred, flat solid magenta #FF00FF background, no shadow, no text, 1024x1024. Same art style as the reference (2D flat vector, bold black outline, flat colours, one soft shade). One isolated object seen straight on, centred, flat solid magenta #FF00FF background, no shadow, no text, 1024x1024. an open 1920s broadsheet newspaper front page seen flat from the front: a bold black masthead band across the top made of blocky shapes (no readable words), one big sepia photo of the Eiffel Tower standing tall in the middle, grey columns of tiny lines down both sides, off-white paper
```

### prop_newspaper_pile
- Type: prop
- Size: 1024x1024
- Background: magenta #FF00FF
- Save as: `assets_src/v4/lib/raw/prop_newspaper_pile.png`

```
Same art style as the reference (2D flat vector, bold black outline, flat colours, one soft shade). One isolated object seen straight on, centred, flat solid magenta #FF00FF background, no shadow, no text, 1024x1024. Same art style as the reference (2D flat vector, bold black outline, flat colours, one soft shade). One isolated object seen straight on, centred, flat solid magenta #FF00FF background, no shadow, no text, 1024x1024. a tall, slightly leaning stack of about twelve folded old newspapers, off-white and yellowed, grey lines on the folded edges, uneven corners
```

### prop_phone_candlestick
- Type: prop
- Size: 1024x1024
- Background: magenta #FF00FF
- Save as: `assets_src/v4/lib/raw/prop_phone_candlestick.png`

```
Same art style as the reference (2D flat vector, bold black outline, flat colours, one soft shade). One isolated object drawn UPRIGHT with its handle at the top, centred, flat solid magenta #FF00FF background, no shadow, no text, 1024x1024. Same art style as the reference (2D flat vector, bold black outline, flat colours, one soft shade). One isolated object drawn UPRIGHT with its handle at the top, centred, flat solid magenta #FF00FF background, no shadow, no text, 1024x1024. a black 1920s candlestick telephone: a tall slim upright stand with a flared mouthpiece on top and a round base, a cone-shaped earpiece hanging on a hook at the side on a cord
```

### prop_rubber_stamp
- Type: prop
- Size: 1024x1024
- Background: magenta #FF00FF
- Save as: `assets_src/v4/lib/raw/prop_rubber_stamp.png`

```
Same art style as the reference (2D flat vector, bold black outline, flat colours, one soft shade). One isolated object drawn UPRIGHT with its handle at the top, centred, flat solid magenta #FF00FF background, no shadow, no text, 1024x1024. Same art style as the reference (2D flat vector, bold black outline, flat colours, one soft shade). One isolated object drawn UPRIGHT with its handle at the top, centred, flat solid magenta #FF00FF background, no shadow, no text, 1024x1024. a wooden rubber stamp: a round dark-wood knob handle on top, a short neck, a square red rubber pad at the bottom
```

### prop_suitcase
- Type: prop
- Size: 1024x1024
- Background: magenta #FF00FF
- Save as: `assets_src/v4/lib/raw/prop_suitcase.png`

```
Same art style as the reference (2D flat vector, bold black outline, flat colours, one soft shade). One isolated object drawn UPRIGHT with its handle at the top, centred, flat solid magenta #FF00FF background, no shadow, no text, 1024x1024. Same art style as the reference (2D flat vector, bold black outline, flat colours, one soft shade). One isolated object drawn UPRIGHT with its handle at the top, centred, flat solid magenta #FF00FF background, no shadow, no text, 1024x1024. a closed brown leather suitcase standing upright, its handle at the top, two brass clasps, two darker leather straps
```

### prop_suitcase_cash
- Type: prop
- Size: 1024x1024
- Background: magenta #FF00FF
- Save as: `assets_src/v4/lib/raw/prop_suitcase_cash.png`

```
Same art style as the reference (2D flat vector, bold black outline, flat colours, one soft shade). One isolated object seen straight on, centred, flat solid magenta #FF00FF background, no shadow, no text, 1024x1024. Same art style as the reference (2D flat vector, bold black outline, flat colours, one soft shade). One isolated object seen straight on, centred, flat solid magenta #FF00FF background, no shadow, no text, 1024x1024. the same brown leather suitcase seen from the front with its lid swung open upward, packed to the brim with stacks of green banknotes in paper bands (second state of prop_suitcase: attach it)
```

### prop_phone_hand
- Type: prop
- Size: 1024x1024
- Background: magenta #FF00FF
- Save as: `assets_src/v4/lib/raw/prop_phone_hand.png`

```
Same art style as the reference (2D flat vector, bold black outline, flat colours, one soft shade). One isolated object drawn UPRIGHT with its handle at the top, centred, flat solid magenta #FF00FF background, no shadow, no text, 1024x1024. Same art style as the reference (2D flat vector, bold black outline, flat colours, one soft shade). One isolated object drawn UPRIGHT with its handle at the top, centred, flat solid magenta #FF00FF background, no shadow, no text, 1024x1024. a black smartphone held upright, seen from the back-front edge: thin black body, the whole screen a flat plain mid-grey rectangle (the engine draws the screen), rounded corners
```

### prop_cap_red
- Type: prop
- Size: 1024x1024
- Background: green #00FF00
- Save as: `assets_src/v4/lib/raw/prop_cap_red.png`

```
Same art style as the reference (2D flat vector, bold black outline, flat colours, one soft shade). One isolated object drawn UPRIGHT with its handle at the top, centred, flat solid green #00FF00 background, no shadow, no text, 1024x1024. red baseball cap, flat green #00FF00 background
```

### prop_chain_gold
- Type: prop
- Size: 1024x1024
- Background: green #00FF00
- Save as: `assets_src/v4/lib/raw/prop_chain_gold.png`

```
Same art style as the reference (2D flat vector, bold black outline, flat colours, one soft shade). One isolated object drawn UPRIGHT with its handle at the top, centred, flat solid green #00FF00 background, no shadow, no text, 1024x1024. gold cuban chain in a U loop, flat green #00FF00 background
```

### prop_chai_cup
- Type: prop
- Size: 1024x1024
- Background: magenta #FF00FF
- Save as: `assets_src/v4/lib/raw/prop_chai_cup.png`

```
Same art style as the reference (2D flat vector, bold black outline, flat colours, one soft shade). One isolated object drawn UPRIGHT with its handle at the top, centred, flat solid magenta #FF00FF background, no shadow, no text, 1024x1024. Same art style as the reference (2D flat vector, bold black outline, flat colours, one soft shade). One isolated object drawn UPRIGHT with its handle at the top, centred, flat solid magenta #FF00FF background, no shadow, no text, 1024x1024. a small white paper cup of hot milky chai, light brown tea filling it to near the brim, a thin red band printed round the cup; no steam (the engine adds it)
```

### prop_glasses
- Type: prop
- Size: 1024x1024
- Background: magenta #FF00FF
- Save as: `assets_src/v4/lib/raw/prop_glasses.png`

```
Same art style as the reference (2D flat vector, bold black outline, flat colours, one soft shade). One isolated object seen straight on, centred, flat solid magenta #FF00FF background, no shadow, no text, 1024x1024. Same art style as the reference (2D flat vector, bold black outline, flat colours, one soft shade). One isolated object seen straight on, centred, flat solid magenta #FF00FF background, no shadow, no text, 1024x1024. a pair of round thin-rimmed black reading glasses held by one arm, folded open, seen from the front
```

### prop_lauki
- Type: prop
- Size: 1024x1024
- Background: magenta #FF00FF
- Save as: `assets_src/v4/lib/raw/prop_lauki.png`

```
Same art style as the reference (2D flat vector, bold black outline, flat colours, one soft shade). One isolated object drawn DIAGONALLY with its grip end at the bottom-left and the working end at the top-right, centred, flat solid magenta #FF00FF background, no shadow, no text, 1024x1024. Same art style as the reference (2D flat vector, bold black outline, flat colours, one soft shade). One isolated object drawn DIAGONALLY with its grip end at the bottom-left and the working end at the top-right, centred, flat solid magenta #FF00FF background, no shadow, no text, 1024x1024. one shiny fresh green bottle gourd (lauki): long, smooth and pale green with faint lighter streaks, a slightly fat bottom end and a short brown stem at the top
```

### prop_notebook
- Type: prop
- Size: 1024x1024
- Background: magenta #FF00FF
- Save as: `assets_src/v4/lib/raw/prop_notebook.png`

```
Same art style as the reference (2D flat vector, bold black outline, flat colours, one soft shade). One isolated object drawn UPRIGHT with its handle at the top, centred, flat solid magenta #FF00FF background, no shadow, no text, 1024x1024. Same art style as the reference (2D flat vector, bold black outline, flat colours, one soft shade). One isolated object drawn UPRIGHT with its handle at the top, centred, flat solid magenta #FF00FF background, no shadow, no text, 1024x1024. a small spiral pocket notepad held upright, open, cream ruled pages with a few scribbled blue lines, a blue ballpoint pen clipped to the spiral
```

### prop_register
- Type: prop
- Size: 1024x1024
- Background: magenta #FF00FF
- Save as: `assets_src/v4/lib/raw/prop_register.png`

```
Same art style as the reference (2D flat vector, bold black outline, flat colours, one soft shade). One isolated object seen straight on, centred, flat solid magenta #FF00FF background, no shadow, no text, 1024x1024. Same art style as the reference (2D flat vector, bold black outline, flat colours, one soft shade). One isolated object seen straight on, centred, flat solid magenta #FF00FF background, no shadow, no text, 1024x1024. a huge dusty government register seen from the front, closed: thick, cloth-bound in faded red with a cracked spine, yellowed page edges, a white paper label on the cover with ruled lines, grey dust on the top edge
```

### prop_chappal_blue
- Type: prop
- Size: 1024x1024
- Background: magenta #FF00FF
- Save as: `assets_src/v4/lib/raw/prop_chappal_blue.png`

```
Same art style as the reference (2D flat vector, bold black outline, flat colours, one soft shade). One isolated object seen straight on, centred, flat solid magenta #FF00FF background, no shadow, no text, 1024x1024. Same art style as the reference (2D flat vector, bold black outline, flat colours, one soft shade). One isolated object seen straight on, centred, flat solid magenta #FF00FF background, no shadow, no text, 1024x1024. drawn in code: one blue-and-white Hawai rubber chappal seen from above, a white sole with a blue rim, a blue V strap; flat colours, near-black ink outline
```

### prop_dumbbell
- Type: prop
- Size: 1024x1024
- Background: magenta #FF00FF
- Save as: `assets_src/v4/lib/raw/prop_dumbbell.png`

```
Same art style as the reference (2D flat vector, bold black outline, flat colours, one soft shade). One isolated object seen straight on, centred, flat solid magenta #FF00FF background, no shadow, no text, 1024x1024. Same art style as the reference (2D flat vector, bold black outline, flat colours, one soft shade). One isolated object seen straight on, centred, flat solid magenta #FF00FF background, no shadow, no text, 1024x1024. drawn in code: a black iron hex dumbbell, a knurled grey steel handle between two six-sided heads; flat colours, near-black ink outline
```

### prop_shoes_white
- Type: prop
- Size: 1024x1024
- Background: magenta #FF00FF
- Save as: `assets_src/v4/lib/raw/prop_shoes_white.png`

```
Same art style as the reference (2D flat vector, bold black outline, flat colours, one soft shade). One isolated object seen straight on, centred, flat solid magenta #FF00FF background, no shadow, no text, 1024x1024. Same art style as the reference (2D flat vector, bold black outline, flat colours, one soft shade). One isolated object seen straight on, centred, flat solid magenta #FF00FF background, no shadow, no text, 1024x1024. drawn in code: a pair of white running shoes held together by their laces, orange soles and an orange side stripe; flat colours, near-black ink outline
```

### prop_shoes_blue
- Type: prop
- Size: 1024x1024
- Background: magenta #FF00FF
- Save as: `assets_src/v4/lib/raw/prop_shoes_blue.png`

```
Same art style as the reference (2D flat vector, bold black outline, flat colours, one soft shade). One isolated object seen straight on, centred, flat solid magenta #FF00FF background, no shadow, no text, 1024x1024. Same art style as the reference (2D flat vector, bold black outline, flat colours, one soft shade). One isolated object seen straight on, centred, flat solid magenta #FF00FF background, no shadow, no text, 1024x1024. drawn in code: a pair of navy-blue running shoes held together by their laces, white soles and a yellow side stripe; flat colours, near-black ink outline
```

### prop_owl
- Type: prop
- Size: 1024x1024
- Background: magenta #FF00FF
- Save as: `assets_src/v4/lib/raw/prop_owl.png`

```
Same art style as the reference (2D flat vector, bold black outline, flat colours, one soft shade). One isolated object seen straight on, centred, flat solid magenta #FF00FF background, no shadow, no text, 1024x1024. Same art style as the reference (2D flat vector, bold black outline, flat colours, one soft shade). One isolated object seen straight on, centred, flat solid magenta #FF00FF background, no shadow, no text, 1024x1024. a small round brown barn-style owl flying toward the viewer, wings spread wide and level, big round eyes, a rolled letter in its feet, flat cartoon style
```

### prop_owl_flap
- Type: prop
- Size: 1024x1024
- Background: magenta #FF00FF
- Save as: `assets_src/v4/lib/raw/prop_owl_flap.png`

```
Same art style as the reference (2D flat vector, bold black outline, flat colours, one soft shade). One isolated object seen straight on, centred, flat solid magenta #FF00FF background, no shadow, no text, 1024x1024. Same art style as the reference (2D flat vector, bold black outline, flat colours, one soft shade). One isolated object seen straight on, centred, flat solid magenta #FF00FF background, no shadow, no text, 1024x1024. the same small brown owl with the rolled letter in its feet, wings swept down below its body in the downstroke, same size and pose otherwise
```

### tex_cracked_earth
- Type: texture
- Size: 2048x2048
- Background: none (full image)
- Save as: `assets_src/v4/lib/raw/tex_cracked_earth.png`

```
Seamless tileable texture, top-down orthographic, evenly lit, no object shadows, no perspective, stylised hand-painted look for a bright cartoon 3D animation, saturated but natural colours, crisp, 2048x2048. sun-baked tan-ochre clay plates 10-30 cm with dark brown polygonal cracks, few pebbles
```

### tex_tilled_soil
- Type: texture
- Size: 2048x2048
- Background: none (full image)
- Save as: `assets_src/v4/lib/raw/tex_tilled_soil.png`

```
Seamless tileable texture, top-down orthographic, evenly lit, no object shadows, no perspective, stylised hand-painted look for a bright cartoon 3D animation, saturated but natural colours, crisp, 2048x2048. crumbly brown soil, darker moist patches, small stones
```

### tex_grass
- Type: texture
- Size: 2048x2048
- Background: none (full image)
- Save as: `assets_src/v4/lib/raw/tex_grass.png`

```
Seamless tileable texture, top-down orthographic, evenly lit, no object shadows, no perspective, stylised hand-painted look for a bright cartoon 3D animation, saturated but natural colours, crisp, 2048x2048. lush short green grass
```

### tex_roof_tiles_grey
- Type: texture
- Size: 2048x2048
- Background: none (full image)
- Save as: `assets_src/v4/lib/raw/tex_roof_tiles_grey.png`

```
Seamless tileable texture, top-down orthographic, evenly lit, no object shadows, no perspective, stylised hand-painted look for a bright cartoon 3D animation, saturated but natural colours, crisp, 2048x2048. grey roof tiles in rows
```

### tex_plaster_white
- Type: texture
- Size: 2048x2048
- Background: none (full image)
- Save as: `assets_src/v4/lib/raw/tex_plaster_white.png`

```
Seamless tileable texture, top-down orthographic, evenly lit, no object shadows, no perspective, stylised hand-painted look for a bright cartoon 3D animation, saturated but natural colours, crisp, 2048x2048. white painted plaster
```

### tex_wood_planks
- Type: texture
- Size: 2048x2048
- Background: none (full image)
- Save as: `assets_src/v4/lib/raw/tex_wood_planks.png`

```
Seamless tileable texture, top-down orthographic, evenly lit, no object shadows, no perspective, stylised hand-painted look for a bright cartoon 3D animation, saturated but natural colours, crisp, 2048x2048. honey-brown floor planks
```

### tex_red_brick
- Type: texture
- Size: 2048x2048
- Background: none (full image)
- Save as: `assets_src/v4/lib/raw/tex_red_brick.png`

```
Seamless tileable texture, top-down orthographic, evenly lit, no object shadows, no perspective, stylised hand-painted look for a bright cartoon 3D animation, saturated but natural colours, crisp, 2048x2048. red brick wall with light mortar
```

### tex_barn_boards_red
- Type: texture
- Size: 2048x2048
- Background: none (full image)
- Save as: `assets_src/v4/lib/raw/tex_barn_boards_red.png`

```
Seamless tileable texture, top-down orthographic, evenly lit, no object shadows, no perspective, stylised hand-painted look for a bright cartoon 3D animation, saturated but natural colours, crisp, 2048x2048. vertical red boards, white-washed wear
```

### tex_cobblestone
- Type: texture
- Size: 2048x2048
- Background: none (full image)
- Save as: `assets_src/v4/lib/raw/tex_cobblestone.png`

```
Seamless tileable texture, top-down orthographic, evenly lit, no object shadows, no perspective, stylised hand-painted look for a bright cartoon 3D animation, saturated but natural colours, crisp, 2048x2048. rounded grey cobblestones
```

### tex_dirt_path
- Type: texture
- Size: 2048x2048
- Background: none (full image)
- Save as: `assets_src/v4/lib/raw/tex_dirt_path.png`

```
Seamless tileable texture, top-down orthographic, evenly lit, no object shadows, no perspective, stylised hand-painted look for a bright cartoon 3D animation, saturated but natural colours, crisp, 2048x2048. packed tan dirt path
```

### tex_sign_wood_blank
- Type: texture
- Size: 2048x1280
- Background: none (full image)
- Save as: `assets_src/v4/lib/raw/tex_sign_wood_blank.png`

```
Stylised hand-painted look for a bright cartoon 3D animation, evenly lit, front view, no perspective, no text, 2048x1280. dark weathered 3-plank board with frame and 4 nail heads, no text
```

### tex_sunflower_head
- Type: texture
- Size: 1024x1024
- Background: magenta #FF00FF
- Save as: `assets_src/v4/lib/raw/tex_sunflower_head.png`

```
Stylised hand-painted look for a bright cartoon 3D animation, evenly lit, front view, no perspective, no text, 1024x1024. a single sunflower head seen from the front Flat solid magenta #FF00FF background.
```

### tex_leaf
- Type: texture
- Size: 1024x1024
- Background: magenta #FF00FF
- Save as: `assets_src/v4/lib/raw/tex_leaf.png`

```
Stylised hand-painted look for a bright cartoon 3D animation, evenly lit, front view, no perspective, no text, 1024x1024. a single broad green leaf Flat solid magenta #FF00FF background.
```

### tex_grass_tuft
- Type: texture
- Size: 1024x1024
- Background: magenta #FF00FF
- Save as: `assets_src/v4/lib/raw/tex_grass_tuft.png`

```
Stylised hand-painted look for a bright cartoon 3D animation, evenly lit, front view, no perspective, no text, 1024x1024. a single tuft of green grass, side view, sprite Flat solid magenta #FF00FF background.
```

### tex_dead_grass_tuft
- Type: texture
- Size: 1024x1024
- Background: magenta #FF00FF
- Save as: `assets_src/v4/lib/raw/tex_dead_grass_tuft.png`

```
Stylised hand-painted look for a bright cartoon 3D animation, evenly lit, front view, no perspective, no text, 1024x1024. a single tuft of white-ish dry grass, side view, sprite Flat solid magenta #FF00FF background.
```

### tex_city_wall_stone
- Type: texture
- Size: 2048x2048
- Background: none (full image)
- Save as: `assets_src/v4/lib/raw/tex_city_wall_stone.png`

```
Seamless tileable texture, top-down orthographic, evenly lit, no object shadows, no perspective, stylised hand-painted look for a bright cartoon 3D animation, saturated but natural colours, crisp, 2048x2048. Seamless tileable texture, top-down orthographic, evenly lit, no object shadows, no perspective, stylised hand-painted look for a bright cartoon 3D animation, saturated but natural colours, crisp, 2048x2048. an ancient city wall of large grey-brown rectangular stone blocks in uneven courses, weathered edges, a little moss in the joints, seen straight on
```

### tex_red_lacquer
- Type: texture
- Size: 2048x2048
- Background: none (full image)
- Save as: `assets_src/v4/lib/raw/tex_red_lacquer.png`

```
Seamless tileable texture, top-down orthographic, evenly lit, no object shadows, no perspective, stylised hand-painted look for a bright cartoon 3D animation, saturated but natural colours, crisp, 2048x2048. Seamless tileable texture, top-down orthographic, evenly lit, no object shadows, no perspective, stylised hand-painted look for a bright cartoon 3D animation, saturated but natural colours, crisp, 2048x2048. old red lacquered wood with faint vertical grain and small worn patches, for pillars and gate trim
```

