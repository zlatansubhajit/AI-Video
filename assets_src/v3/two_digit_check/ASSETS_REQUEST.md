# Asset request: two_digit_check

19 required images. Reply **"assets placed"** when they are saved.

## Rules (read first)
1. Generate the style master first, approve it, and attach `assets_src/v3/lib/raw/style_master.png` as the style/character reference to every other generation. Keep the same model, aspect ratio and seed if the tool has one.
2. Transparent PNG if the tool supports it. Otherwise use a perfectly flat background: magenta #FF00FF by default, green #00FF00 when the entry says so (purple, pink or magenta assets).
3. Sizes: characters 1024x1536; face sheets, props and extras 1024x1024; tileable textures 2048x2048.
4. Generate 4 candidates and pick the one closest to the master in line weight, white circle head, flat colours and thin limbs.
5. Save with the exact file name shown. PNG only.

Common failures: if a bust card comes back with arms, legs or a face, move the "NO ..." sentence to the top of the prompt and regenerate.

## Already available
- banker: already available, no action
- boater_gent: already available, no action
- bonnet_woman: already available, no action
- bowler_man: already available, no action
- flatcap_man: already available, no action
- glasses_round: already available, no action
- grandma: already available, no action
- lady_red: already available, no action
- mst_banker_grey: already available, no action
- mst_black_handlebar: already available, no action
- mst_bowler_red: already available, no action
- mst_greencap_brown: already available, no action
- neighbor_greencap: already available, no action
- prop_coin: already available, no action
- prop_hammer: already available, no action
- redcoat_townsman: already available, no action

## Check
```
docker compose run --rm remotion python3 scripts/v3/assets_request.py --slug two_digit_check --check
```

## Checklist
- [ ] `assets_src/v3/two_digit_check/raw/kid_forger.png`
- [ ] `assets_src/v3/two_digit_check/raw/kid_pilot.png`
- [ ] `assets_src/v3/two_digit_check/raw/agent.png`
- [ ] `assets_src/v3/two_digit_check/raw/teller.png`
- [ ] `assets_src/v3/two_digit_check/raw/prop_check.png`
- [ ] `assets_src/v3/two_digit_check/raw/prop_check_bounced.png`
- [ ] `assets_src/v3/two_digit_check/raw/prop_cash_stack.png`
- [ ] `assets_src/v3/two_digit_check/raw/prop_typewriter.png`
- [ ] `assets_src/v3/two_digit_check/raw/prop_sticker_sheet.png`
- [ ] `assets_src/v3/two_digit_check/raw/prop_glue_pot.png`
- [ ] `assets_src/v3/two_digit_check/raw/prop_envelope_tokyo.png`
- [ ] `assets_src/v3/two_digit_check/raw/prop_globe.png`
- [ ] `assets_src/v3/two_digit_check/raw/prop_us_map.png`
- [ ] `assets_src/v3/two_digit_check/raw/prop_champagne.png`
- [ ] `assets_src/v3/two_digit_check/raw/prop_rubber_stamp.png`
- [ ] `assets_src/v3/two_digit_check/raw/bank_lobby_concept.png`
- [ ] `assets_src/v3/two_digit_check/raw/fbi_office_concept.png`
- [ ] `assets_src/v3/two_digit_check/raw/fbi_office_backdrop.png` (optional)
- [ ] `assets_src/v3/two_digit_check/raw/mailroom_concept.png`
- [ ] `assets_src/v3/two_digit_check/raw/plane_cabin_concept.png`
- [ ] `assets_src/v3/two_digit_check/raw/plane_cabin_backdrop.png` (optional)

## Prompts

### kid_forger
- Type: character
- Size: 1024x1536
- Background: magenta #FF00FF
- headwear: hair | build: kid | extras: none
- Save as: `assets_src/v3/two_digit_check/raw/kid_forger.png`

```
Same art style, line weight and colours as the attached reference image. 2D flat vector cartoon stick-figure character, FRONT VIEW, centred, portrait canvas 1024x1536.
Draw ONLY the head and the clothed torso: NO arms, NO legs, NO hands, NO feet (they are added later as separate lines).
HEAD: perfectly round plain white circle with a bold black outline. The face must be COMPLETELY BLANK: no eyes, no eyebrows, no mouth, no nose, no moustache, no glasses (they are added later).
Head about 30 % of the canvas width, top of the head (or hat) about 8 % from the top of the canvas, torso directly below, the head overlapping the top of the torso slightly, no neck.
Bold uniform black outline about 4 % of the head width; thinner inner lines for seams, pockets and patches; flat saturated colours with one soft shade on the right side; no texture noise.
sixteen-year-old boy, slick dark-brown side-parted hair with a neat quiff, covering the top third of the head. TORSO: navy blue blazer slightly too big at the shoulders, crisp white shirt, thin black tie, a small gold pin on the lapel.
BACKGROUND: perfectly flat solid magenta #FF00FF with nothing else; no shadow, no ground, no text, no watermark.
```

### kid_pilot
- Type: character
- Size: 1024x1536
- Background: magenta #FF00FF
- headwear: low_hat | build: kid | extras: none
- Save as: `assets_src/v3/two_digit_check/raw/kid_pilot.png`

```
Same art style, line weight and colours as the attached reference image. 2D flat vector cartoon stick-figure character, FRONT VIEW, centred, portrait canvas 1024x1536.
Draw ONLY the head and the clothed torso: NO arms, NO legs, NO hands, NO feet (they are added later as separate lines).
HEAD: perfectly round plain white circle with a bold black outline. The face must be COMPLETELY BLANK: no eyes, no eyebrows, no mouth, no nose, no moustache, no glasses (they are added later).
Head about 30 % of the canvas width, top of the head (or hat) about 8 % from the top of the canvas, torso directly below, the head overlapping the top of the torso slightly, no neck.
Bold uniform black outline about 4 % of the head width; thinner inner lines for seams, pockets and patches; flat saturated colours with one soft shade on the right side; no texture noise.
the same teenage boy as kid_forger, now an airline captain. HAT: navy pilot's cap with a black visor and a gold wing badge, sitting low over the top third of the head, dark-brown hair peeking at the sides. TORSO: navy pilot jacket with four gold stripes on each cuff, gold wings on the chest, white shirt, black tie.
BACKGROUND: perfectly flat solid magenta #FF00FF with nothing else; no shadow, no ground, no text, no watermark.
```

### agent
- Type: character
- Size: 1024x1536
- Background: magenta #FF00FF
- headwear: low_hat | build: adult | extras: none
- Save as: `assets_src/v3/two_digit_check/raw/agent.png`

```
Same art style, line weight and colours as the attached reference image. 2D flat vector cartoon stick-figure character, FRONT VIEW, centred, portrait canvas 1024x1536.
Draw ONLY the head and the clothed torso: NO arms, NO legs, NO hands, NO feet (they are added later as separate lines).
HEAD: perfectly round plain white circle with a bold black outline. The face must be COMPLETELY BLANK: no eyes, no eyebrows, no mouth, no nose, no moustache, no glasses (they are added later).
Head about 30 % of the canvas width, top of the head (or hat) about 8 % from the top of the canvas, torso directly below, the head overlapping the top of the torso slightly, no neck.
Bold uniform black outline about 4 % of the head width; thinner inner lines for seams, pockets and patches; flat saturated colours with one soft shade on the right side; no texture noise.
veteran FBI fraud agent. HAT: grey felt fedora with a black band, pulled low over the top third of the head, a slight dent in the crown. TORSO: rumpled tan trench coat open over a white shirt, brown tie loosened and crooked, a small FBI badge clipped to the breast pocket.
BACKGROUND: perfectly flat solid magenta #FF00FF with nothing else; no shadow, no ground, no text, no watermark.
```

### teller
- Type: character
- Size: 1024x1536
- Background: green #00FF00
- headwear: low_hat | build: adult | extras: none
- Save as: `assets_src/v3/two_digit_check/raw/teller.png`

```
Same art style, line weight and colours as the attached reference image. 2D flat vector cartoon stick-figure character, FRONT VIEW, centred, portrait canvas 1024x1536.
Draw ONLY the head and the clothed torso: NO arms, NO legs, NO hands, NO feet (they are added later as separate lines).
HEAD: perfectly round plain white circle with a bold black outline. The face must be COMPLETELY BLANK: no eyes, no eyebrows, no mouth, no nose, no moustache, no glasses (they are added later).
Head about 30 % of the canvas width, top of the head (or hat) about 8 % from the top of the canvas, torso directly below, the head overlapping the top of the torso slightly, no neck.
Bold uniform black outline about 4 % of the head width; thinner inner lines for seams, pockets and patches; flat saturated colours with one soft shade on the right side; no texture noise.
1960s bank teller. HAT: translucent green visor cap over neatly combed brown hair, covering the top third of the head. TORSO: white short-sleeved shirt with red sleeve garters on both upper arms, a thin navy bow tie, a pen in the shirt pocket.
BACKGROUND: perfectly flat solid green #00FF00 with nothing else; no shadow, no ground, no text, no watermark.
```

### prop_check
- Type: prop
- Size: 1024x1024
- Background: green #00FF00
- Save as: `assets_src/v3/two_digit_check/raw/prop_check.png`

```
Same art style as the reference (2D flat vector, bold black outline, flat colours, one soft shade). One isolated object seen straight on, centred, flat solid green #00FF00 background, no shadow, no text, 1024x1024. a pale blue 1960s bank check seen flat from the front, wavy guilloche border, bank name in black script at the top left, a scrawled signature line, the amount box reading $10,000, and a row of magnetic routing digits along the bottom edge. One small model-airplane decal is stuck on as the bank logo, its edge slightly lifting.
```

### prop_check_bounced
- Type: prop
- Size: 1024x1024
- Background: green #00FF00
- Save as: `assets_src/v3/two_digit_check/raw/prop_check_bounced.png`

```
Same art style as the reference (2D flat vector, bold black outline, flat colours, one soft shade). One isolated object seen straight on, centred, flat solid green #00FF00 background, no shadow, no text, 1024x1024. the same pale blue check as prop_check, now crumpled at one corner, with a big red rubber stamp across it reading RETURNED and a red ink smudge.
```

### prop_cash_stack
- Type: prop
- Size: 1024x1024
- Background: magenta #FF00FF
- Save as: `assets_src/v3/two_digit_check/raw/prop_cash_stack.png`

```
Same art style as the reference (2D flat vector, bold black outline, flat colours, one soft shade). One isolated object seen straight on, centred, flat solid magenta #FF00FF background, no shadow, no text, 1024x1024. a thick stack of green 1960s dollar bills tied with a paper band printed $10,000, seen from a three-quarter angle.
```

### prop_typewriter
- Type: prop
- Size: 1024x1024
- Background: magenta #FF00FF
- Save as: `assets_src/v3/two_digit_check/raw/prop_typewriter.png`

```
Same art style as the reference (2D flat vector, bold black outline, flat colours, one soft shade). One isolated object seen straight on, centred, flat solid magenta #FF00FF background, no shadow, no text, 1024x1024. a cream and mint-green 1960s portable typewriter seen from the front, round black keys, silver carriage with a sheet of paper sticking up.
```

### prop_sticker_sheet
- Type: prop
- Size: 1024x1024
- Background: green #00FF00
- Save as: `assets_src/v3/two_digit_check/raw/prop_sticker_sheet.png`

```
Same art style as the reference (2D flat vector, bold black outline, flat colours, one soft shade). One isolated object seen straight on, centred, flat solid green #00FF00 background, no shadow, no text, 1024x1024. a sheet of model-airplane water-slide decals: little blue and red wings, stars, letters and a bank-style eagle emblem, one decal half peeled off.
```

### prop_glue_pot
- Type: prop
- Size: 1024x1024
- Background: magenta #FF00FF
- Save as: `assets_src/v3/two_digit_check/raw/prop_glue_pot.png`

```
Same art style as the reference (2D flat vector, bold black outline, flat colours, one soft shade). One isolated object drawn UPRIGHT with its handle at the top, centred, flat solid magenta #FF00FF background, no shadow, no text, 1024x1024. a small glass pot of white craft glue with a wooden brush sticking out, a drip down the side.
```

### prop_envelope_tokyo
- Type: prop
- Size: 1024x1024
- Background: magenta #FF00FF
- Save as: `assets_src/v3/two_digit_check/raw/prop_envelope_tokyo.png`

```
Same art style as the reference (2D flat vector, bold black outline, flat colours, one soft shade). One isolated object seen straight on, centred, flat solid magenta #FF00FF background, no shadow, no text, 1024x1024. a white airmail envelope with a red-and-blue striped border, a small stamp, and the word TOKYO scrawled big in black marker in the corner.
```

### prop_globe
- Type: prop
- Size: 1024x1024
- Background: magenta #FF00FF
- Save as: `assets_src/v3/two_digit_check/raw/prop_globe.png`

```
Same art style as the reference (2D flat vector, bold black outline, flat colours, one soft shade). One isolated object drawn UPRIGHT with its handle at the top, centred, flat solid magenta #FF00FF background, no shadow, no text, 1024x1024. a classic desk globe on a curved brass stand, blue oceans, cream and green continents.
```

### prop_us_map
- Type: prop
- Size: 1024x1024
- Background: magenta #FF00FF
- Save as: `assets_src/v3/two_digit_check/raw/prop_us_map.png`

```
Same art style as the reference (2D flat vector, bold black outline, flat colours, one soft shade). One isolated object seen straight on, centred, flat solid magenta #FF00FF background, no shadow, no text, 1024x1024. a flat cartoon map of the United States seen from directly above, pastel state colours, a red pin at New York and a red pin at California, a dashed travel line between them, thick black outline.
```

### prop_champagne
- Type: prop
- Size: 1024x1024
- Background: magenta #FF00FF
- Save as: `assets_src/v3/two_digit_check/raw/prop_champagne.png`

```
Same art style as the reference (2D flat vector, bold black outline, flat colours, one soft shade). One isolated object drawn UPRIGHT with its handle at the top, centred, flat solid magenta #FF00FF background, no shadow, no text, 1024x1024. a tall champagne flute with golden bubbly champagne and tiny bubbles rising.
```

### prop_rubber_stamp
- Type: prop
- Size: 1024x1024
- Background: magenta #FF00FF
- Save as: `assets_src/v3/two_digit_check/raw/prop_rubber_stamp.png`

```
Same art style as the reference (2D flat vector, bold black outline, flat colours, one soft shade). One isolated object drawn UPRIGHT with its handle at the top, centred, flat solid magenta #FF00FF background, no shadow, no text, 1024x1024. a wooden-handled rubber stamp with a red ink pad base.
```

### bank_lobby_concept
- Type: concept
- Size: 2048x1152
- Background: none (full image)
- Save as: `assets_src/v3/two_digit_check/raw/bank_lobby_concept.png`

```
Bright stylised 3D cartoon environment concept art for a vertical short, soft-shaded like a modern animated film with clean simple textures and NO black outlines on the environment, saturated colours, soft shadows, a wide establishing view of a 1960s New York bank lobby: marble floor, tall brass teller cages with little arched windows, a wall clock, green banker's lamps on the counter, a velvet rope queue, eye level 1.5 m, plus three small inset views: a close detail, a top-down layout sketch with labelled zones (no other text), and the same place at day. 16:9, 2048x1152.
```

### fbi_office_concept
- Type: concept
- Size: 2048x1152
- Background: none (full image)
- Save as: `assets_src/v3/two_digit_check/raw/fbi_office_concept.png`

```
Bright stylised 3D cartoon environment concept art for a vertical short, soft-shaded like a modern animated film with clean simple textures and NO black outlines on the environment, saturated colours, soft shadows, a wide establishing view of a cramped 1960s FBI office at night: a wooden desk under a green desk lamp, overflowing in-tray, a cork board of mugshots and red string, venetian blinds with city lights behind, eye level 1.5 m, plus three small inset views: a close detail, a top-down layout sketch with labelled zones (no other text), and the same place at night. 16:9, 2048x1152.
```

### fbi_office_backdrop
- Type: backdrop (optional)
- Size: 4096x1024
- Background: magenta #FF00FF
- Save as: `assets_src/v3/two_digit_check/raw/fbi_office_backdrop.png`

```
Seamless horizontal panorama strip of a distant 1960s New York city skyline at night as seen from 200-500 m away, lit windows in warm yellow, soft painterly stylised 3D look, the sky area above the rooftops completely flat magenta #FF00FF (it will be removed), the bottom edge fading into a flat dark navy street colour, 4096x1024, left and right edges must tile.
```

### mailroom_concept
- Type: concept
- Size: 2048x1152
- Background: none (full image)
- Save as: `assets_src/v3/two_digit_check/raw/mailroom_concept.png`

```
Bright stylised 3D cartoon environment concept art for a vertical short, soft-shaded like a modern animated film with clean simple textures and NO black outlines on the environment, saturated colours, soft shadows, a wide establishing view of a 1960s bank clearing mailroom: a tall wall of wooden pigeonholes labelled by city and region, canvas mail carts, a long sorting table, hanging lamps, eye level 1.5 m, plus three small inset views: a close detail, a top-down layout sketch with labelled zones (no other text), and the same place at day. 16:9, 2048x1152.
```

### plane_cabin_concept
- Type: concept
- Size: 2048x1152
- Background: none (full image)
- Save as: `assets_src/v3/two_digit_check/raw/plane_cabin_concept.png`

```
Bright stylised 3D cartoon environment concept art for a vertical short, soft-shaded like a modern animated film with clean simple textures and NO black outlines on the environment, saturated colours, soft shadows, a wide establishing view of the first-class cabin of a 1960s airliner: wide cream leather seats, round windows with a bright blue ocean and clouds far below, a small drinks cart, eye level 1.5 m, plus three small inset views: a close detail, a top-down layout sketch with labelled zones (no other text), and the same place at golden. 16:9, 2048x1152.
```

### plane_cabin_backdrop
- Type: backdrop (optional)
- Size: 4096x1024
- Background: magenta #FF00FF
- Save as: `assets_src/v3/two_digit_check/raw/plane_cabin_backdrop.png`

```
Seamless horizontal panorama strip of a bright blue ocean with scattered white clouds seen from 10 km altitude, soft painterly stylised 3D look, the sky area above the horizon completely flat magenta #FF00FF (it will be removed), the bottom edge fading into a flat deep ocean blue, 4096x1024, left and right edges must tile.
```


## Thumbnail (optional, not checked)

Generate after the characters are approved. Attach `assets_src/v3/lib/raw/style_master.png` and
`assets_src/v3/two_digit_check/raw/kid_forger.png` so the hero matches the video. Save the chosen image as
`assets_src/v3/two_digit_check/thumbnail.png` (outside `raw/`, so ingest ignores it). Add the title text yourself
afterwards: image models garble lettering.

### Main prompt (vertical 9:16, 1080x1920)

```
Same art style, line weight and colours as the attached reference images: 2D flat vector cartoon, bold uniform black outlines, flat saturated colours with one soft shade, no texture noise. Vertical 9:16 YouTube Shorts thumbnail, 1080x1920.

SCENE: a 1960s New York bank lobby with brass teller cages and green banker's lamps, a wall clock behind.

CENTRE: the teenage boy from the reference: white circle head with simple dot eyes, slick dark-brown side-parted hair, navy blazer slightly too big, white shirt, thin black tie, thin black stick arms and legs, black dot hands. He leans on the teller counter with one elbow, holding out a pale blue check between two fingers, with a bored, smug half-smile.

THE ABSURD PART: the teller behind the brass window is shoving a mountain of green dollar-bill stacks through the tiny window, the pile several times taller than the boy and spilling over the counter; the check in his hand is visibly homemade: a big model-airplane sticker as the bank logo, one corner peeling, a glue drip.

FOREGROUND: a pale blue check folded into a paper airplane, huge in the bottom corner, flying out of frame.

Composition: the boy's face and the cash mountain in the upper two thirds, big and readable at small size; warm gold lamp light against cool navy and money green; leave a clear empty band across the top 15 % for title text. No letters, no numbers, no logos, no watermark.
```

### Alternates

1. The same boy sitting calmly in a pilot's seat sipping champagne, while out of the round window behind him a giant pale blue check flies past like a jet, chased by a tiny furious FBI agent in a fedora.
2. Scale flipped: the boy tiny and smug at the bottom of the frame, holding a typewriter key, while an enormous check towers over him with its last two routing digits glowing red.

### Text overlay (pick one, 2-5 words, caps)

- HE FAKED A CHECK AT 16
- HOW DID THIS CLEAR?!
- 2 DIGITS = $10,000 💸✈️
