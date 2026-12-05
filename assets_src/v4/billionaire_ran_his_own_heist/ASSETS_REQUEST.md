# Asset request: billionaire_ran_his_own_heist

21 required images. Reply **"assets placed"** when they are saved.

## Rules (read first)
1. Generate the style master first, approve it, and attach `assets_src/v4/lib/raw/style_master.png` as the style/character reference to every other generation. Keep the same model, aspect ratio and seed if the tool has one.
2. Transparent PNG if the tool supports it. Otherwise use a perfectly flat background: magenta #FF00FF by default, green #00FF00 when the entry says so (purple, pink or magenta assets).
3. Sizes: characters 1024x1536; face sheets, props and extras 1024x1024; tileable textures 2048x2048.
4. Generate 4 candidates and pick the one closest to the master in line weight, white circle head, flat colours and thin limbs.
5. Save with the exact file name shown. PNG only.

Common failures: if a bust card comes back with arms, legs or a face, move the "NO ..." sentence to the top of the prompt and regenerate.

## Already available
- prop_hammer: already available, no action
- prop_hundred_bill: already available, no action

## Check
```
docker compose run --rm remotion python3 scripts/v3/assets_request.py --slug billionaire_ran_his_own_heist --check
```

## Checklist
- [ ] `assets_src/v4/billionaire_ran_his_own_heist/raw/parts_torsos_1.png`
- [ ] `assets_src/v4/billionaire_ran_his_own_heist/raw/parts_hair_1.png`
- [ ] `assets_src/v4/billionaire_ran_his_own_heist/raw/parts_hats_1.png`
- [ ] `assets_src/v4/billionaire_ran_his_own_heist/raw/ski_mask_black.png`
- [ ] `assets_src/v4/billionaire_ran_his_own_heist/raw/mst_short_black.png`
- [ ] `assets_src/v4/billionaire_ran_his_own_heist/raw/prop_phone.png`
- [ ] `assets_src/v4/billionaire_ran_his_own_heist/raw/prop_cash_stack.png`
- [ ] `assets_src/v4/billionaire_ran_his_own_heist/raw/prop_duffel_open.png`
- [ ] `assets_src/v4/billionaire_ran_his_own_heist/raw/prop_gear_bag.png`
- [ ] `assets_src/v4/billionaire_ran_his_own_heist/raw/prop_cake.png`
- [ ] `assets_src/v4/billionaire_ran_his_own_heist/raw/prop_clapperboard.png`
- [ ] `assets_src/v4/billionaire_ran_his_own_heist/raw/prop_exec_chair.png`
- [ ] `assets_src/v4/billionaire_ran_his_own_heist/raw/prop_slot_a.png`
- [ ] `assets_src/v4/billionaire_ran_his_own_heist/raw/prop_slot_b.png`
- [ ] `assets_src/v4/billionaire_ran_his_own_heist/raw/prop_swat_van.png`
- [ ] `assets_src/v4/billionaire_ran_his_own_heist/raw/prop_getaway_van.png`
- [ ] `assets_src/v4/billionaire_ran_his_own_heist/raw/prop_dough_bowl.png`
- [ ] `assets_src/v4/billionaire_ran_his_own_heist/raw/prop_clapperboard_closed.png`
- [ ] `assets_src/v4/billionaire_ran_his_own_heist/raw/casino_concept.png`
- [ ] `assets_src/v4/billionaire_ran_his_own_heist/raw/vault_concept.png`
- [ ] `assets_src/v4/billionaire_ran_his_own_heist/raw/getaway_van_concept.png`

## Prompts

### parts_torsos_1
- Type: parts
- Size: 1536x1024
- Background: magenta #FF00FF
- torso parts, in this order: tux_white, tactical_black, swat_vest_navy
- Save as: `assets_src/v4/billionaire_ran_his_own_heist/raw/parts_torsos_1.png`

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

### parts_hair_1
- Type: parts
- Size: 1024x1024
- Background: magenta #FF00FF
- hair parts, in this order: hair_slick_silver
- Save as: `assets_src/v4/billionaire_ran_his_own_heist/raw/parts_hair_1.png`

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

### parts_hats_1
- Type: parts
- Size: 1024x1024
- Background: magenta #FF00FF
- hat parts, in this order: hat_swat_helmet
- Save as: `assets_src/v4/billionaire_ran_his_own_heist/raw/parts_hats_1.png`

```
2D flat cartoon hats, FRONT VIEW, square canvas 1024x1024, a 2x2 grid, one hat centred in each used quarter with empty background around it. Keep the bottom-right corner of the canvas empty.
In every used quarter there is a STAND-IN HEAD: a flat solid cyan #00FFFF circle with NO outline, no face, no shading, exactly the same size in all of them (about 40 % of a quarter's width).
EACH HAT IS AN OBJECT SITTING ON TOP OF THE HEAD: it rests on the top of the circle and covers only its top quarter to third; the hat is solid (no cyan shows through it), wider than or as wide as the head, and drawn straight (not tilted). No hair, no face, nothing else on the head.
1 top left: a black tactical helmet: a rounded dome with a short rim all round, a grey rail strip along the side, a clear visor flipped up on the front of the dome.
Leave the top right, bottom left, bottom right quarters completely empty (background only).
LINES AND COLOUR: bold black outline (about 4 % of the circle's width); thinner lines for details; completely flat saturated colours: NO shading, NO shine, NO highlight (added later by the renderer).
BACKGROUND: perfectly flat solid magenta #FF00FF, nothing else; no shadow, no text, no watermark.
```

### ski_mask_black
- Type: extra
- Size: 1024x1024
- Background: magenta #FF00FF
- Save as: `assets_src/v4/billionaire_ran_his_own_heist/raw/ski_mask_black.png`

```
Same art style as the attached reference. A single isolated element, centred, flat solid magenta #FF00FF background, no shadow, bold black outline, 1024x1024.
a plain black knitted ski mask (balaclava) covering the whole head, one slim wide slot across the eyes and an oval mouth hole below it (both show the flat background), ribbed knit lines, no logo (the mouth hole and the slim slot are cut in code, 0.46 head radii apart, so the eyes and the mouth show through)
```

### mst_short_black
- Type: extra
- Size: 1024x1024
- Background: magenta #FF00FF
- Save as: `assets_src/v4/billionaire_ran_his_own_heist/raw/mst_short_black.png`

```
Same art style as the attached reference. A single isolated element, centred, flat solid magenta #FF00FF background, no shadow, bold black outline, 1024x1024.
a short neat near-black moustache, slightly arched, ends trimmed short and rounded (not curled)
```

### prop_phone
- Type: prop
- Size: 1024x1024
- Background: magenta #FF00FF
- Save as: `assets_src/v4/billionaire_ran_his_own_heist/raw/prop_phone.png`

```
Same art style as the reference (2D flat vector, bold black outline, flat colours, one soft shade). One isolated object seen straight on, centred, flat solid magenta #FF00FF background, no shadow, no text, 1024x1024. a modern black smartphone seen from the front, thin gold edge, the screen lit pale blue with a simple green call icon
```

### prop_cash_stack
- Type: prop
- Size: 1024x1024
- Background: magenta #FF00FF
- Save as: `assets_src/v4/billionaire_ran_his_own_heist/raw/prop_cash_stack.png`

```
Same art style as the reference (2D flat vector, bold black outline, flat colours, one soft shade). One isolated object seen straight on, centred, flat solid magenta #FF00FF background, no shadow, no text, 1024x1024. one thick stack of green hundred-dollar bills held by a paper band, seen at a slight angle from above
```

### prop_duffel_open
- Type: prop
- Size: 1024x1024
- Background: magenta #FF00FF
- Save as: `assets_src/v4/billionaire_ran_his_own_heist/raw/prop_duffel_open.png`

```
Same art style as the reference (2D flat vector, bold black outline, flat colours, one soft shade). One isolated object seen straight on, centred, flat solid magenta #FF00FF background, no shadow, no text, 1024x1024. a big black nylon duffel bag lying open, its zip pulled back, stuffed with banded stacks of green cash, two grey straps
```

### prop_gear_bag
- Type: prop
- Size: 1024x1024
- Background: magenta #FF00FF
- Save as: `assets_src/v4/billionaire_ran_his_own_heist/raw/prop_gear_bag.png`

```
Same art style as the reference (2D flat vector, bold black outline, flat colours, one soft shade). One isolated object seen straight on, centred, flat solid magenta #FF00FF background, no shadow, no text, 1024x1024. a heavy black tactical gear bag, zipped shut and bulging, two short grab handles on top and a long shoulder strap, a small grey patch with no writing
```

### prop_cake
- Type: prop
- Size: 1024x1024
- Background: magenta #FF00FF
- Save as: `assets_src/v4/billionaire_ran_his_own_heist/raw/prop_cake.png`

```
Same art style as the reference (2D flat vector, bold black outline, flat colours, one soft shade). One isolated object drawn UPRIGHT with its handle at the top, centred, flat solid magenta #FF00FF background, no shadow, no text, 1024x1024. a perfect round two-layer cake with white frosting, a red cherry on top and neat piped rosettes, on a white cake stand
```

### prop_clapperboard
- Type: prop
- Size: 1024x1024
- Background: magenta #FF00FF
- Save as: `assets_src/v4/billionaire_ran_his_own_heist/raw/prop_clapperboard.png`

```
Same art style as the reference (2D flat vector, bold black outline, flat colours, one soft shade). One isolated object seen straight on, centred, flat solid magenta #FF00FF background, no shadow, no text, 1024x1024. a classic film clapperboard: black slate with white diagonal stripes on the hinged clapper arm, the slate left blank
```

### prop_exec_chair
- Type: prop
- Size: 1024x1024
- Background: magenta #FF00FF
- Save as: `assets_src/v4/billionaire_ran_his_own_heist/raw/prop_exec_chair.png`

```
Same art style as the reference (2D flat vector, bold black outline, flat colours, one soft shade). One isolated object seen straight on, centred, flat solid magenta #FF00FF background, no shadow, no text, 1024x1024. a big comfortable high-back executive office chair in glossy black leather with deep button tufting, a tall padded headrest, thick padded armrests and a chrome swivel base, seen from a three-quarter side view with its seat facing screen left, empty
```

### prop_slot_a
- Type: prop
- Size: 1024x1024
- Background: magenta #FF00FF
- Save as: `assets_src/v4/billionaire_ran_his_own_heist/raw/prop_slot_a.png`

```
Same art style as the reference (2D flat vector, bold black outline, flat colours, one soft shade). One isolated object seen straight on, centred, flat solid magenta #FF00FF background, no shadow, no text, 1024x1024. a tall upright casino slot machine seen from the front: an arched pink and gold neon marquee on top, a lit screen with three spinning reels showing red sevens and cherries, a row of round glowing buttons, a coin tray, a purple and gold cabinet with chrome trim
```

### prop_slot_b
- Type: prop
- Size: 1024x1024
- Background: magenta #FF00FF
- Save as: `assets_src/v4/billionaire_ran_his_own_heist/raw/prop_slot_b.png`

```
Same art style as the reference (2D flat vector, bold black outline, flat colours, one soft shade). One isolated object seen straight on, centred, flat solid magenta #FF00FF background, no shadow, no text, 1024x1024. a tall upright casino slot machine seen from the front: an arched blue and gold neon marquee on top, a lit screen with three reels showing gold bars and diamonds, a row of round glowing buttons, a coin tray, a deep red and gold cabinet with chrome trim
```

### prop_swat_van
- Type: prop
- Size: 1024x1024
- Background: magenta #FF00FF
- Save as: `assets_src/v4/billionaire_ran_his_own_heist/raw/prop_swat_van.png`

```
Same art style as the reference (2D flat vector, bold black outline, flat colours, one soft shade). One isolated object seen straight on, centred, flat solid magenta #FF00FF background, no shadow, no text, 1024x1024. a black armoured SWAT van seen from the side, facing screen right, flat roof with a red and blue light bar, a bold white SWAT on its side, small barred windows, big black tyres, a front bull bar, no people
```

### prop_getaway_van
- Type: prop
- Size: 1024x1024
- Background: magenta #FF00FF
- Save as: `assets_src/v4/billionaire_ran_his_own_heist/raw/prop_getaway_van.png`

```
Same art style as the reference (2D flat vector, bold black outline, flat colours, one soft shade). One isolated object seen straight on, centred, flat solid magenta #FF00FF background, no shadow, no text, 1024x1024. a plain dull grey panel van seen from the side, facing screen right, no windows in the back, no writing, slightly dirty, black tyres, no people
```

### prop_dough_bowl
- Type: prop
- Size: 1024x1024
- Background: magenta #FF00FF
- Save as: `assets_src/v4/billionaire_ran_his_own_heist/raw/prop_dough_bowl.png`

```
Same art style as the reference (2D flat vector, bold black outline, flat colours, one soft shade). One isolated object seen straight on, centred, flat solid magenta #FF00FF background, no shadow, no text, 1024x1024. a big round steel mixing bowl heaped with a smooth pale lump of raw dough dusted with flour, a wooden spoon resting in it, seen from the front at a slight angle from above
```

### prop_clapperboard_closed
- Type: prop
- Size: 1024x1024
- Background: magenta #FF00FF
- Save as: `assets_src/v4/billionaire_ran_his_own_heist/raw/prop_clapperboard_closed.png`

```
Same art style as the reference (2D flat vector, bold black outline, flat colours, one soft shade). One isolated object seen straight on, centred, flat solid magenta #FF00FF background, no shadow, no text, 1024x1024. a classic film clapperboard snapped shut: black slate with the white diagonal-striped clapper arm closed flat on top, the slate left blank, same design as the open clapperboard
```

### casino_concept
- Type: concept
- Size: 2048x1152
- Background: none (full image)
- Save as: `assets_src/v4/billionaire_ran_his_own_heist/raw/casino_concept.png`

```
Bright stylised 3D cartoon environment concept art for a vertical short, soft-shaded like a modern animated film with clean simple textures and NO black outlines on the environment, saturated colours, soft shadows, a wide establishing view of a Las Vegas casino after hours: a closed surveillance office with a desk, a leather chair and a wall of monitors, looking out through a tinted glass window wall; beyond it a red-carpeted casino floor with rows of slot machines with glowing tops, pink and gold neon, crystal chandeliers, a closed grey steel staff-only door to the vault stairs on the left wall, and tall glass front doors onto a night street, eye level 1.5 m, plus three small inset views: a close detail, a top-down layout sketch with labelled zones (no other text), and the same place at none. 16:9, 2048x1152.
```

### vault_concept
- Type: concept
- Size: 2048x1152
- Background: none (full image)
- Save as: `assets_src/v4/billionaire_ran_his_own_heist/raw/vault_concept.png`

```
Bright stylised 3D cartoon environment concept art for a vertical short, soft-shaded like a modern animated film with clean simple textures and NO black outlines on the environment, saturated colours, soft shadows, a wide establishing view of a steel bank vault under the casino: a huge round vault door standing open, steel shelves on both side walls stacked with banded green cash, a gold crown logo inlaid in the dark floor, a CCTV camera in the corner; and its plywood copy in a warehouse with a film camera on a tripod and a work light, eye level 1.5 m, plus three small inset views: a close detail, a top-down layout sketch with labelled zones (no other text), and the same place at none. 16:9, 2048x1152.
```

### getaway_van_concept
- Type: concept
- Size: 2048x1152
- Background: none (full image)
- Save as: `assets_src/v4/billionaire_ran_his_own_heist/raw/getaway_van_concept.png`

```
Bright stylised 3D cartoon environment concept art for a vertical short, soft-shaded like a modern animated film with clean simple textures and NO black outlines on the environment, saturated colours, soft shadows, a wide establishing view of the back of a plain grey van at night: two benches, black gear bags on the floor, a warm dome lamp, two rear windows looking across the street at the casino's neon front doors, eye level 1.5 m, plus three small inset views: a close detail, a top-down layout sketch with labelled zones (no other text), and the same place at none. 16:9, 2048x1152.
```


## Thumbnail

Generate after the characters are approved. Attach `assets_src/v4/lib/raw/style_master.png` and
`assets_src/v4/billionaire_ran_his_own_heist/raw/parts_torsos_1.png` (the white tuxedo) so the billionaire matches the
video. Save the pick as `assets_src/v4/billionaire_ran_his_own_heist/thumbnail.png` (outside `raw/`). Add the title text
yourself afterwards.

### Main prompt (vertical 9:16, 1080x1920)

```
Same art style, line weight and colours as the attached reference images: 2D flat vector cartoon, bold uniform black outlines, flat saturated colours with one soft shade, no texture noise. Vertical 9:16 YouTube Shorts thumbnail, 1080x1920.

SCENE: the grand front doors of a neon-lit casino at night, red and blue police light washing the marble floor.

CENTRE: a stout billionaire with a smooth white egg-shaped head, slicked-back silver hair, white tuxedo jacket with gold lapels and a black bow tie, thin black stick arms and legs, black dot hands, politely holding one door wide open with a smug, bored smile.

THE ABSURD PART: three SWAT officers in navy armour and black helmets march out past him, each carrying a huge black gear bag bursting open with stacks of green cash, bills flying out, the bags almost as big as the officers.

FOREGROUND: a black film clapperboard lying on the floor in the corner, half in frame.

Composition: the billionaire's face and the overflowing cash bags in the upper two thirds, big and readable at small size; warm gold casino light against cold blue police light; leave a clear empty band across the top 15 % for title text. No letters, no numbers, no logos, no watermark.
```

### Alternates

1. The billionaire leaning back in a huge executive chair before a wall of monitors showing masked thieves, feet on the desk, while behind him the same thieves in SWAT gear tiptoe out with cash bags.
2. Scale flipped: the billionaire tiny at the bottom holding the door, an enormous open vault door behind him with an empty shelf and one gold logo on the floor.

### Text overlay (pick one, 2-5 words, caps)

- HE HELD THE DOOR
- ROBBED BY HIS OWN SWAT?!
- $160M, NOT ONE SCRATCH 💸🎬
