# Asset request: two_cups_both_poisoned

12 required images. Reply **"assets placed"** when they are saved.

## Rules (read first)
1. Generate the style master first, approve it, and attach `assets_src/v3/lib/raw/style_master.png` as the style/character reference to every other generation. Keep the same model, aspect ratio and seed if the tool has one.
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
- [ ] `assets_src/v3/two_cups_both_poisoned/raw/stranger.png`
- [ ] `assets_src/v3/two_cups_both_poisoned/raw/genius.png`
- [ ] `assets_src/v3/two_cups_both_poisoned/raw/princess.png`
- [ ] `assets_src/v3/two_cups_both_poisoned/raw/eye_mask_black.png`
- [ ] `assets_src/v3/two_cups_both_poisoned/raw/blindfold.png`
- [ ] `assets_src/v3/two_cups_both_poisoned/raw/prop_goblet.png`
- [ ] `assets_src/v3/two_cups_both_poisoned/raw/prop_vial.png`
- [ ] `assets_src/v3/two_cups_both_poisoned/raw/prop_thimble_cup.png`
- [ ] `assets_src/v3/two_cups_both_poisoned/raw/prop_marble_bust.png`
- [ ] `assets_src/v3/two_cups_both_poisoned/raw/prop_jalapeno_sliver.png`
- [ ] `assets_src/v3/two_cups_both_poisoned/raw/prop_ghost_pepper.png`
- [ ] `assets_src/v3/two_cups_both_poisoned/raw/cliff_top_concept.png`
- [ ] `assets_src/v3/two_cups_both_poisoned/raw/cliff_top_backdrop.png` (optional)

## Prompts

### stranger
- Type: character
- Size: 1024x1536
- Background: magenta #FF00FF
- headwear: low_hat | build: adult | extras: none
- Save as: `assets_src/v3/two_cups_both_poisoned/raw/stranger.png`

```
Same art style, line weight and colours as the attached reference image. 2D flat vector cartoon stick-figure character, FRONT VIEW, centred, portrait canvas 1024x1536.
Draw ONLY the head and the clothed torso: NO arms, NO legs, NO hands, NO feet (they are added later as separate lines).
HEAD: perfectly round plain white circle with a bold black outline. The face must be COMPLETELY BLANK: no eyes, no eyebrows, no mouth, no nose, no moustache, no glasses (they are added later).
Head about 30 % of the canvas width, top of the head (or hat) about 8 % from the top of the canvas, torso directly below, the head overlapping the top of the torso slightly, no neck.
Bold uniform black outline about 4 % of the head width; thinner inner lines for seams, pockets and patches; flat saturated colours with one soft shade on the right side; no texture noise.
a dark charcoal hood pulled low over the top of the head, a loose black cloak with a high collar, black shirt with a thin silver clasp, a plain leather belt; calm, lean shape
BACKGROUND: perfectly flat solid magenta #FF00FF with nothing else; no shadow, no ground, no text, no watermark.
```

### genius
- Type: character
- Size: 1024x1536
- Background: magenta #FF00FF
- headwear: low_hat | build: adult | extras: none
- Save as: `assets_src/v3/two_cups_both_poisoned/raw/genius.png`

```
Same art style, line weight and colours as the attached reference image. 2D flat vector cartoon stick-figure character, FRONT VIEW, centred, portrait canvas 1024x1536.
Draw ONLY the head and the clothed torso: NO arms, NO legs, NO hands, NO feet (they are added later as separate lines).
HEAD: perfectly round plain white circle with a bold black outline. The face must be COMPLETELY BLANK: no eyes, no eyebrows, no mouth, no nose, no moustache, no glasses (they are added later).
Head about 30 % of the canvas width, top of the head (or hat) about 8 % from the top of the canvas, torso directly below, the head overlapping the top of the torso slightly, no neck.
Bold uniform black outline about 4 % of the head width; thinner inner lines for seams, pockets and patches; flat saturated colours with one soft shade on the right side; no texture noise.
an oversized square scholar's cap with a gold tassel, sitting low; a mustard-yellow academic robe with wide sleeves, a white ruff collar, a quill tucked behind the cap; round, self-important torso
BACKGROUND: perfectly flat solid magenta #FF00FF with nothing else; no shadow, no ground, no text, no watermark.
```

### princess
- Type: character
- Size: 1024x1536
- Background: magenta #FF00FF
- headwear: hair | build: adult | extras: none
- Save as: `assets_src/v3/two_cups_both_poisoned/raw/princess.png`

```
Same art style, line weight and colours as the attached reference image. 2D flat vector cartoon stick-figure character, FRONT VIEW, centred, portrait canvas 1024x1536.
Draw ONLY the head and the clothed torso: NO arms, NO legs, NO hands, NO feet (they are added later as separate lines).
HEAD: perfectly round plain white circle with a bold black outline. The face must be COMPLETELY BLANK: no eyes, no eyebrows, no mouth, no nose, no moustache, no glasses (they are added later).
Head about 30 % of the canvas width, top of the head (or hat) about 8 % from the top of the canvas, torso directly below, the head overlapping the top of the torso slightly, no neck.
Bold uniform black outline about 4 % of the head width; thinner inner lines for seams, pockets and patches; flat saturated colours with one soft shade on the right side; no texture noise.
long wavy chestnut hair to the shoulders under a thin silver circlet; a pale sky-blue gown with a lighter lace bodice, a rope loosely tied around the waist
BACKGROUND: perfectly flat solid magenta #FF00FF with nothing else; no shadow, no ground, no text, no watermark.
```

### eye_mask_black
- Type: extra
- Size: 1024x1024
- Background: magenta #FF00FF
- Save as: `assets_src/v3/two_cups_both_poisoned/raw/eye_mask_black.png`

```
Same art style as the attached reference. A single isolated element, centred, flat solid magenta #FF00FF background, no shadow, bold black outline, 1024x1024.
a plain black cloth eye mask, a band across the eyes with two large round eye holes cut out (the holes show the flat background), short tails tied at the side
```

### blindfold
- Type: extra
- Size: 1024x1024
- Background: magenta #FF00FF
- Save as: `assets_src/v3/two_cups_both_poisoned/raw/blindfold.png`

```
Same art style as the attached reference. A single isolated element, centred, flat solid magenta #FF00FF background, no shadow, bold black outline, 1024x1024.
a strip of off-white linen tied across the eyes, no holes, a small knot and two short tails at one side
```

### prop_goblet
- Type: prop
- Size: 1024x1024
- Background: magenta #FF00FF
- Save as: `assets_src/v3/two_cups_both_poisoned/raw/prop_goblet.png`

```
Same art style as the reference (2D flat vector, bold black outline, flat colours, one soft shade). One isolated object drawn UPRIGHT with its handle at the top, centred, flat solid magenta #FF00FF background, no shadow, no text, 1024x1024. a pewter wine goblet with a short stem and round base, filled near the brim with dark red wine
```

### prop_vial
- Type: prop
- Size: 1024x1024
- Background: magenta #FF00FF
- Save as: `assets_src/v3/two_cups_both_poisoned/raw/prop_vial.png`

```
Same art style as the reference (2D flat vector, bold black outline, flat colours, one soft shade). One isolated object drawn UPRIGHT with its handle at the top, centred, flat solid magenta #FF00FF background, no shadow, no text, 1024x1024. a tiny clear glass vial with a cork stopper, a little white powder inside
```

### prop_thimble_cup
- Type: prop
- Size: 1024x1024
- Background: magenta #FF00FF
- Save as: `assets_src/v3/two_cups_both_poisoned/raw/prop_thimble_cup.png`

```
Same art style as the reference (2D flat vector, bold black outline, flat colours, one soft shade). One isolated object drawn UPRIGHT with its handle at the top, centred, flat solid magenta #FF00FF background, no shadow, no text, 1024x1024. a very small pewter cup the size of a thimble, empty
```

### prop_marble_bust
- Type: prop
- Size: 1024x1024
- Background: magenta #FF00FF
- Save as: `assets_src/v3/two_cups_both_poisoned/raw/prop_marble_bust.png`

```
Same art style as the reference (2D flat vector, bold black outline, flat colours, one soft shade). One isolated object drawn UPRIGHT with its handle at the top, centred, flat solid magenta #FF00FF background, no shadow, no text, 1024x1024. a white marble bust of a generic bearded ancient philosopher with blank eyes, on a short square base
```

### prop_jalapeno_sliver
- Type: prop
- Size: 1024x1024
- Background: magenta #FF00FF
- Save as: `assets_src/v3/two_cups_both_poisoned/raw/prop_jalapeno_sliver.png`

```
Same art style as the reference (2D flat vector, bold black outline, flat colours, one soft shade). One isolated object seen straight on, centred, flat solid magenta #FF00FF background, no shadow, no text, 1024x1024. one thin green ring of sliced jalapeño with a pale pith centre and two seeds
```

### prop_ghost_pepper
- Type: prop
- Size: 1024x1024
- Background: magenta #FF00FF
- Save as: `assets_src/v3/two_cups_both_poisoned/raw/prop_ghost_pepper.png`

```
Same art style as the reference (2D flat vector, bold black outline, flat colours, one soft shade). One isolated object drawn DIAGONALLY with its grip end at the bottom-left and the working end at the top-right, centred, flat solid magenta #FF00FF background, no shadow, no text, 1024x1024. a wrinkled, bumpy fiery red ghost pepper with a green stem, pointed tip
```

### cliff_top_concept
- Type: concept
- Size: 2048x1152
- Background: none (full image)
- Save as: `assets_src/v3/two_cups_both_poisoned/raw/cliff_top_concept.png`

```
Bright stylised 3D cartoon environment concept art for a vertical short, soft-shaded like a modern animated film with clean simple textures and NO black outlines on the environment, saturated colours, soft shadows, a wide establishing view of a grassy, rocky hilltop at a cliff edge: a small red-and-white checked picnic cloth between two flat seat boulders, a larger boulder behind for the princess, three short stone plinths, a lone crooked tree, a bare rock outcrop further back, the cliff edge dropping to a green valley, eye level 1.5 m, plus three small inset views: a close detail, a top-down layout sketch with labelled zones (no other text), and the same place at night. 16:9, 2048x1152.
```

### cliff_top_backdrop
- Type: backdrop (optional)
- Size: 4096x1024
- Background: magenta #FF00FF
- Save as: `assets_src/v3/two_cups_both_poisoned/raw/cliff_top_backdrop.png`

```
Seamless horizontal panorama strip of distant a wide green valley with a river and blue mountains far away as seen from 200-500 m away, soft painterly stylised 3D look, the sky area above the horizon completely flat magenta #FF00FF (it will be removed), the bottom edge fading into flat grass colour, 4096x1024, left and right edges must tile.
```


## Thumbnail (optional, not checked)

Generate after the characters are approved. Attach `assets_src/v3/lib/raw/style_master.png` and
`assets_src/v3/two_cups_both_poisoned/raw/stranger.png` so the hero matches the video. Save the chosen image as
`assets_src/v3/two_cups_both_poisoned/thumbnail.png` (outside `raw/`, so ingest ignores it). Add the title text
yourself afterwards: image models garble lettering.

### Main prompt (vertical 9:16, 1080x1920)

```
Same art style, line weight and colours as the attached reference images: 2D flat vector cartoon, bold uniform black outlines, flat saturated colours with one soft shade, no texture noise. Vertical 9:16 YouTube Shorts thumbnail, 1080x1920.

SCENE: a rocky cliff-top picnic at golden hour, a small checked picnic cloth on the grass and a deep valley dropping away behind.

CENTRE: the hero from the reference: round white head with a plain black eye mask, dark charcoal hood, black cloak, thin black stick arms and legs, black dot hands, sitting cross-legged and calmly sipping from a silver goblet, eyes half-closed, utterly bored and smug.

THE ABSURD PART: right beside him stands a second silver goblet several times taller than he is, with a skull-and-crossbones label and green fumes curling out of the top; behind a boulder at the back, two tiny legs in mustard robe hems stick straight up in the air, a huge scholar's cap fallen on the grass next to them.

FOREGROUND: a small glass vial lying on its side on the cloth, a few glowing green drops spilling from it.

Composition: the hero's face and the giant goblet in the upper two thirds, big and readable at small size; warm golden sky against the cool green poison glow; leave a clear empty band across the top 15 % for title text. No letters, no numbers, no logos, no watermark.
```

### Alternates

1. The same calm sip, staged as a fancy candlelit dinner for two on the cliff edge: the stranger dabbing his mouth with a napkin while the genius lies face-down in his soup bowl.
2. Scale flipped: the stranger tiny, sitting on the rim of one enormous goblet with his legs dangling, sipping from a thimble, the poison fumes towering over him.

### Text overlay (pick one, 2-5 words, caps)

- BOTH CUPS WERE POISONED
- HE DRANK THE POISON?!
- IMMUNE TO POISON 🍷💀
