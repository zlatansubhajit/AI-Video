# Asset request: two_cups_both_poisoned

15 required images. Reply **"assets placed"** when they are saved.

## Rules (read first)
1. Generate the style master first, approve it, and attach `assets_src/v4/lib/raw/style_master.png` as the style/character reference to every other generation. Keep the same model, aspect ratio and seed if the tool has one.
2. Transparent PNG if the tool supports it. Otherwise use a perfectly flat background: magenta #FF00FF by default, green #00FF00 when the entry says so (purple, pink or magenta assets).
3. Sizes: characters 1024x1536; face sheets, props and extras 1024x1024; tileable textures 2048x2048.
4. Generate 4 candidates and pick the one closest to the master in line weight, white circle head, flat colours and thin limbs.
5. Save with the exact file name shown. PNG only.

Common failures: if a bust card comes back with arms, legs or a face, move the "NO ..." sentence to the top of the prompt and regenerate.

## Already available
- none

## Check
```
docker compose run --rm remotion python3 scripts/v3/assets_request.py --slug two_cups_both_poisoned --check
```

## Checklist
- [ ] `assets_src/v4/two_cups_both_poisoned/raw/stranger.png`
- [ ] `assets_src/v4/two_cups_both_poisoned/raw/genius.png`
- [ ] `assets_src/v4/two_cups_both_poisoned/raw/princess.png`
- [ ] `assets_src/v4/two_cups_both_poisoned/raw/eye_mask_black.png`
- [ ] `assets_src/v4/two_cups_both_poisoned/raw/blindfold.png`
- [ ] `assets_src/v4/two_cups_both_poisoned/raw/prop_goblet.png`
- [ ] `assets_src/v4/two_cups_both_poisoned/raw/prop_vial.png`
- [ ] `assets_src/v4/two_cups_both_poisoned/raw/prop_thimble_cup.png`
- [ ] `assets_src/v4/two_cups_both_poisoned/raw/prop_bust_plato.png`
- [ ] `assets_src/v4/two_cups_both_poisoned/raw/prop_bust_aristotle.png`
- [ ] `assets_src/v4/two_cups_both_poisoned/raw/prop_bust_socrates.png`
- [ ] `assets_src/v4/two_cups_both_poisoned/raw/prop_jalapeno_sliver.png`
- [ ] `assets_src/v4/two_cups_both_poisoned/raw/prop_ghost_pepper.png`
- [ ] `assets_src/v4/two_cups_both_poisoned/raw/prop_ghost_pepper_bitten.png` (attach prop_ghost_pepper.png second: the same pepper with a bite out of the top end)
- [ ] `assets_src/v4/two_cups_both_poisoned/raw/cliff_top_concept.png`
- [ ] `assets_src/v4/two_cups_both_poisoned/raw/cliff_top_backdrop.png` (optional)

## Prompts

### stranger
- Type: character
- Size: 1024x1536 (generate at 2:3, 1K; resize on save)
- Background: magenta #FF00FF
- headwear: low_hat | build: adult | extras: none
- Attach: `assets_src/v4/lib/raw/style_master.png` (first) and `assets_src/v4/lib/raw/farmer.png` (second; shape example, a small JPEG copy is enough)
- Save as: `assets_src/v4/two_cups_both_poisoned/raw/stranger.png`
- Note: the black eye mask is the separate extra `eye_mask_black` (added by the engine); do not draw it on the card. The outfit is all black, so the inner lines must stay visible.

```
Same art style, line weight and colours as the first attached reference image. 2D flat vector cartoon stick-figure character, FRONT VIEW, centred, portrait canvas 1024x1536.
Draw ONLY the head and the clothed torso: NO arms, NO legs, NO hands, NO feet (they are added later as separate lines).
HEAD: perfectly round plain white circle with a bold black outline. The face must be COMPLETELY BLANK: no eyes, no eyebrows, no mouth, no nose, no moustache, no glasses, no mask, no blindfold (they are added later).
Head about 30 % of the canvas width, top of the head (or hair or headwear) about 8 % from the top of the canvas, torso directly below, the head overlapping the top of the torso slightly, no neck.
TORSO SHAPE: copy the proportions of the second attached example character exactly: a SHORT rounded bean-shaped torso, about as tall as the head is wide, ending at the hips about 60 % down the canvas, with nothing but plain magenta below it. No long robe, cloak, cape, gown or skirt hanging further down: the clothing is drawn on that short bean shape only.
Bold uniform black outline about 4 % of the head width; thinner inner lines for seams, pockets and patches; flat saturated colours with one soft shade on the right side; no texture noise.
OUTFIT: a black cloth bandana tied tightly over the top of the head like a skull cap, covering the hair completely, sitting low on the forehead, with the knot and two short tails sticking out at the back of the head; a loose black long-sleeved peasant shirt with a deep V neck laced with thin black cord criss-crossing at the chest; a plain black belt with a small dull-silver buckle at the hips. All black, with dark-grey inner lines so the folds still read. Calm, lean shape.
BACKGROUND: perfectly flat solid magenta #FF00FF with nothing else; no shadow, no ground, no text, no watermark.
```

### genius
- Type: character
- Size: 1024x1536 (generate at 2:3, 1K; resize on save)
- Background: magenta #FF00FF
- headwear: hair | build: adult | extras: none
- Attach: `assets_src/v4/lib/raw/style_master.png` (first) and `assets_src/v4/lib/raw/farmer.png` (second; shape example, a small JPEG copy is enough)
- Save as: `assets_src/v4/two_cups_both_poisoned/raw/genius.png`
- Note: the bald head stays the plain white circle (only the brown side fringe is added); the face stays blank. Cast at `scale: 0.8` (short).

```
Same art style, line weight and colours as the first attached reference image. 2D flat vector cartoon stick-figure character, FRONT VIEW, centred, portrait canvas 1024x1536.
Draw ONLY the head and the clothed torso: NO arms, NO legs, NO hands, NO feet (they are added later as separate lines).
HEAD: perfectly round plain white circle with a bold black outline. The face must be COMPLETELY BLANK: no eyes, no eyebrows, no mouth, no nose, no moustache, no glasses, no mask, no blindfold (they are added later).
Head about 30 % of the canvas width, top of the head (or hair or headwear) about 8 % from the top of the canvas, torso directly below, the head overlapping the top of the torso slightly, no neck.
TORSO SHAPE: copy the proportions of the second attached example character exactly: a SHORT rounded bean-shaped torso, about as tall as the head is wide, ending at the hips about 60 % down the canvas, with nothing but plain magenta below it. No long robe, cloak, cape, gown or skirt hanging further down: the clothing is drawn on that short bean shape only.
Bold uniform black outline about 4 % of the head width; thinner inner lines for seams, pockets and patches; flat saturated colours with one soft shade on the right side; no texture noise.
OUTFIT: a completely bald, shiny white dome on top of the head, with only a short fringe of dark-brown hair around the sides and back just above the ears; a dark brown velvet doublet with wide gold-and-dark-red embroidered bands down the front and over the shoulders, a soft brown fur trim around the collar, and a cream shirt collar showing at the neck. Round, self-important torso.
BACKGROUND: perfectly flat solid magenta #FF00FF with nothing else; no shadow, no ground, no text, no watermark.
```

### princess
- Type: character
- Size: 1024x1536 (generate at 2:3, 1K; resize on save)
- Background: magenta #FF00FF
- headwear: hair | build: adult | extras: none
- Attach: `assets_src/v4/lib/raw/style_master.png` (first) and `assets_src/v4/lib/raw/farmer.png` (second; shape example, a small JPEG copy is enough)
- Save as: `assets_src/v4/two_cups_both_poisoned/raw/princess.png`
- Note: the blindfold is the separate extra `blindfold` (`princess_blind` in the cast); do not draw it on the card.

```
Same art style, line weight and colours as the first attached reference image. 2D flat vector cartoon stick-figure character, FRONT VIEW, centred, portrait canvas 1024x1536.
Draw ONLY the head and the clothed torso: NO arms, NO legs, NO hands, NO feet (they are added later as separate lines).
HEAD: perfectly round plain white circle with a bold black outline. The face must be COMPLETELY BLANK: no eyes, no eyebrows, no mouth, no nose, no moustache, no glasses, no mask, no blindfold (they are added later).
Head about 30 % of the canvas width, top of the head (or hair or headwear) about 8 % from the top of the canvas, torso directly below, the head overlapping the top of the torso slightly, no neck.
TORSO SHAPE: copy the proportions of the second attached example character exactly: a SHORT rounded bean-shaped torso, about as tall as the head is wide, ending at the hips about 60 % down the canvas, with nothing but plain magenta below it. No long robe, cloak, cape, gown or skirt hanging further down: the clothing is drawn on that short bean shape only.
Bold uniform black outline about 4 % of the head width; thinner inner lines for seams, pockets and patches; flat saturated colours with one soft shade on the right side; no texture noise.
OUTFIT: long straight golden-auburn hair parted in the middle, falling well past the shoulders on both sides of the torso; a simple flowing bright red gown with a wrapped V neckline and a high waist, the sleeves wide and loose at the shoulders, a thin dark-red cord belt at the hips. Plain fabric, no lace, no jewellery.
BACKGROUND: perfectly flat solid magenta #FF00FF with nothing else; no shadow, no ground, no text, no watermark.
```

### eye_mask_black
- Type: extra
- Size: 1024x1024
- Background: magenta #FF00FF
- Save as: `assets_src/v4/two_cups_both_poisoned/raw/eye_mask_black.png`

```
Same art style as the attached reference. A single isolated element, centred, flat solid magenta #FF00FF background, no shadow, bold black outline, 1024x1024.
a plain black cloth eye mask, a band across the eyes with two large round eye holes cut out (the holes show the flat background), short tails tied at the side
```

### blindfold
- Type: extra
- Size: 1024x1024
- Background: magenta #FF00FF
- Save as: `assets_src/v4/two_cups_both_poisoned/raw/blindfold.png`

```
Same art style as the attached reference. A single isolated element, centred, flat solid magenta #FF00FF background, no shadow, bold black outline, 1024x1024.
a wide strip of pale grey-white cloth tied across the eyes, no holes, a small knot and two short tails at one side
```

### prop_goblet
- Type: prop
- Size: 1024x1024
- Background: magenta #FF00FF
- Save as: `assets_src/v4/two_cups_both_poisoned/raw/prop_goblet.png`

```
Same art style as the reference (2D flat vector, bold black outline, flat colours, one soft shade). One isolated object drawn UPRIGHT with its handle at the top, centred, flat solid magenta #FF00FF background, no shadow, no text, 1024x1024. a pewter wine goblet with a short stem and round base, filled near the brim with dark red wine
```

### prop_vial
- Type: prop
- Size: 1024x1024
- Background: magenta #FF00FF
- Save as: `assets_src/v4/two_cups_both_poisoned/raw/prop_vial.png`

```
Same art style as the reference (2D flat vector, bold black outline, flat colours, one soft shade). One isolated object drawn UPRIGHT with its handle at the top, centred, flat solid magenta #FF00FF background, no shadow, no text, 1024x1024. a tiny clear glass vial with a cork stopper, a little white powder inside
```

### prop_thimble_cup
- Type: prop
- Size: 1024x1024
- Background: magenta #FF00FF
- Save as: `assets_src/v4/two_cups_both_poisoned/raw/prop_thimble_cup.png`

```
Same art style as the reference (2D flat vector, bold black outline, flat colours, one soft shade). One isolated object drawn UPRIGHT with its handle at the top, centred, flat solid magenta #FF00FF background, no shadow, no text, 1024x1024. a very small pewter cup the size of a thimble, empty
```

### prop_bust_plato
- Type: prop
- Size: 1024x1024
- Background: magenta #FF00FF
- Attach: `assets_src/v4/lib/raw/style_master.png` (first) and `assets_src/v4/two_cups_both_poisoned/raw/prop_marble_bust.png` (second; same bust style and base, a small copy is enough)
- Save as: `assets_src/v4/two_cups_both_poisoned/raw/prop_bust_plato.png`
- Note: a real historical likeness after the well-known Roman marble copy; the three must be clearly different people.

```
Same art style as the reference (2D flat vector, bold black outline, flat colours, one soft shade). One isolated object drawn UPRIGHT with its handle at the top, centred, flat solid magenta #FF00FF background, no shadow, no text, 1024x1024. a white marble bust of the ancient Greek philosopher Plato, modelled on the famous Roman copy: a long full wavy beard and moustache, thick wavy hair held by a thin band (fillet) across the forehead, straight nose, heavy brow, calm and serious, blank eyes, on a short square base
```

### prop_bust_aristotle
- Type: prop
- Size: 1024x1024
- Background: magenta #FF00FF
- Attach: `assets_src/v4/lib/raw/style_master.png` (first) and `assets_src/v4/two_cups_both_poisoned/raw/prop_marble_bust.png` (second; same bust style and base, a small copy is enough)
- Save as: `assets_src/v4/two_cups_both_poisoned/raw/prop_bust_aristotle.png`
- Note: a real historical likeness after the well-known Roman marble copy; the three must be clearly different people.

```
Same art style as the reference (2D flat vector, bold black outline, flat colours, one soft shade). One isolated object drawn UPRIGHT with its handle at the top, centred, flat solid magenta #FF00FF background, no shadow, no text, 1024x1024. a white marble bust of the ancient Greek philosopher Aristotle, modelled on the famous Roman copy: short receding hair combed forward, a short neatly trimmed beard, a thin face with a long straight nose and deep-set eyes, blank eyes, on a short square base
```

### prop_bust_socrates
- Type: prop
- Size: 1024x1024
- Background: magenta #FF00FF
- Attach: `assets_src/v4/lib/raw/style_master.png` (first) and `assets_src/v4/two_cups_both_poisoned/raw/prop_marble_bust.png` (second; same bust style and base, a small copy is enough)
- Save as: `assets_src/v4/two_cups_both_poisoned/raw/prop_bust_socrates.png`
- Note: a real historical likeness after the well-known Roman marble copy; the three must be clearly different people.

```
Same art style as the reference (2D flat vector, bold black outline, flat colours, one soft shade). One isolated object drawn UPRIGHT with its handle at the top, centred, flat solid magenta #FF00FF background, no shadow, no text, 1024x1024. a white marble bust of the ancient Greek philosopher Socrates, modelled on the famous Roman copy: a bald domed head with a little hair at the sides, a broad snub nose, a wide round face, bulging brow, a full bushy curly beard and moustache, blank eyes, on a short square base
```

### prop_jalapeno_sliver
- Type: prop
- Size: 1024x1024
- Background: magenta #FF00FF
- Save as: `assets_src/v4/two_cups_both_poisoned/raw/prop_jalapeno_sliver.png`

```
Same art style as the reference (2D flat vector, bold black outline, flat colours, one soft shade). One isolated object seen straight on, centred, flat solid magenta #FF00FF background, no shadow, no text, 1024x1024. one thin green ring of sliced jalapeño with a pale pith centre and two seeds
```

### prop_ghost_pepper
- Type: prop
- Size: 1024x1024
- Background: magenta #FF00FF
- Save as: `assets_src/v4/two_cups_both_poisoned/raw/prop_ghost_pepper.png`

```
Same art style as the reference (2D flat vector, bold black outline, flat colours, one soft shade). One isolated object drawn DIAGONALLY with its grip end at the bottom-left and the working end at the top-right, centred, flat solid magenta #FF00FF background, no shadow, no text, 1024x1024. a wrinkled, bumpy fiery red ghost pepper with a green stem, pointed tip
```

### cliff_top_concept
- Type: concept
- Size: 2048x1152
- Background: none (full image)
- Save as: `assets_src/v4/two_cups_both_poisoned/raw/cliff_top_concept.png`

```
Bright stylised 3D cartoon environment concept art for a vertical short, soft-shaded like a modern animated film with clean simple textures and NO black outlines on the environment, saturated colours, soft shadows, a wide establishing view of a grassy, rocky hilltop at a cliff edge: a small red-and-white checked picnic cloth between two flat seat boulders, a larger boulder behind for the princess, three short stone plinths, a lone crooked tree, a bare rock outcrop further back, the cliff edge dropping to a green valley, eye level 1.5 m, plus three small inset views: a close detail, a top-down layout sketch with labelled zones (no other text), and the same place at night. 16:9, 2048x1152.
```

### cliff_top_backdrop
- Type: backdrop (optional)
- Size: 4096x1024
- Background: magenta #FF00FF
- Save as: `assets_src/v4/two_cups_both_poisoned/raw/cliff_top_backdrop.png`

```
Seamless horizontal panorama strip of distant a wide green valley with a river and blue mountains far away as seen from 200-500 m away, soft painterly stylised 3D look, the sky area above the horizon completely flat magenta #FF00FF (it will be removed), the bottom edge fading into flat grass colour, 4096x1024, left and right edges must tile.
```


## Thumbnail (optional, not checked)

Generate after the characters are approved. Attach `assets_src/v4/lib/raw/style_master.png` and
`assets_src/v4/two_cups_both_poisoned/raw/stranger.png` so the hero matches the video. Save the chosen image as
`assets_src/v4/two_cups_both_poisoned/thumbnail.png` (outside `raw/`, so ingest ignores it). Add the title text
yourself afterwards: image models garble lettering.

### Main prompt (vertical 9:16, 1080x1920)

```
Same art style, line weight and colours as the attached reference images: 2D flat vector cartoon, bold uniform black outlines, flat saturated colours with one soft shade, no texture noise. Vertical 9:16 YouTube Shorts thumbnail, 1080x1920.

SCENE: a rocky cliff-top picnic at golden hour, a small checked picnic cloth on the grass and a deep valley dropping away behind.

CENTRE: the hero from the reference: round white head with a black bandana tied over the top and a black eye mask, loose black laced shirt, thin black stick arms and legs, black dot hands, sitting cross-legged and calmly sipping from a silver goblet, eyes half-closed, utterly bored and smug.

THE ABSURD PART: right beside him stands a second silver goblet several times taller than he is, with a skull-and-crossbones label and green fumes curling out of the top; behind a boulder at the back, two tiny legs in brown hose stick straight up in the air, a brown velvet sleeve with gold trim flopped on the grass beside them.

FOREGROUND: a small glass vial lying on its side on the cloth, a few glowing green drops spilling from it.

Composition: the hero's face and the giant goblet in the upper two thirds, big and readable at small size; warm golden sky against the cool green poison glow; leave a clear empty band across the top 15 % for title text. No letters, no numbers, no logos, no watermark.
```

### Alternates

1. The same calm sip, staged as a fancy candlelit dinner for two on the cliff edge: the stranger dabbing his mouth with a napkin while the genius lies face-down in his soup bowl.
2. Scale flipped: the masked stranger tiny, sitting on the rim of one enormous goblet with his legs dangling, sipping from a thimble, the poison fumes towering over him.

### Text overlay (pick one, 2-5 words, caps)

- BOTH CUPS WERE POISONED
- HE DRANK THE POISON?!
- IMMUNE TO POISON 🍷💀
