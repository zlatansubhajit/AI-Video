# Asset request: voldemort_in_mirzapur

2 required images. Reply **"assets placed"** when they are saved.

## Rules (read first)
1. Generate the style master first, approve it, and attach `assets_src/v4/lib/raw/style_master.png` as the style/character reference to every other generation. Keep the same model, aspect ratio and seed if the tool has one.
2. Transparent PNG if the tool supports it. Otherwise use a perfectly flat background: magenta #FF00FF by default, green #00FF00 when the entry says so (purple, pink or magenta assets).
3. Sizes: characters 1024x1536; face sheets, props and extras 1024x1024; tileable textures 2048x2048.
4. Generate 4 candidates and pick the one closest to the master in line weight, white circle head, flat colours and thin limbs.
5. Save with the exact file name shown. PNG only.

Common failures: if a bust card comes back with arms, legs or a face, move the "NO ..." sentence to the top of the prompt and regenerate.

## Already available
- prop_chai_cup: already available, no action
- nose_slits (drawn in code): already available, no action
- prop_wand_pale (drawn in code): already available, no action
- prop_katta (drawn in code): already available, no action
- prop_dumbbell (drawn in code): already available, no action
- prop_letter_rejected (drawn in code): already available, no action
- haveli_courtyard_concept (drawn in code): already available, no action

## Check
```
docker compose run --rm remotion python3 scripts/v3/assets_request.py --slug voldemort_in_mirzapur --check
```

## Checklist
- [ ] `assets_src/v4/voldemort_in_mirzapur/raw/prop_owl.png`
- [ ] `assets_src/v4/voldemort_in_mirzapur/raw/prop_owl_flap.png`

## Prompts

### prop_owl
- Type: prop
- Size: 1024x1024
- Background: magenta #FF00FF
- Save as: `assets_src/v4/voldemort_in_mirzapur/raw/prop_owl.png`

```
Same art style as the reference (2D flat vector, bold black outline, flat colours, one soft shade). One isolated object seen straight on, centred, flat solid magenta #FF00FF background, no shadow, no text, 1024x1024. a small round brown barn-style owl flying toward the viewer, wings spread wide and level, big round eyes, a rolled letter in its feet, flat cartoon style
```

### prop_owl_flap
- Type: prop
- Size: 1024x1024
- Background: magenta #FF00FF
- Save as: `assets_src/v4/voldemort_in_mirzapur/raw/prop_owl_flap.png`

```
Same art style as the reference (2D flat vector, bold black outline, flat colours, one soft shade). One isolated object seen straight on, centred, flat solid magenta #FF00FF background, no shadow, no text, 1024x1024. the same small brown owl with the rolled letter in its feet, wings swept down below its body in the downstroke, same size and pose otherwise
```


## Notes for these two images
Attach `assets_src/v4/lib/raw/style_master.png` to both. Make `prop_owl` first, then attach it to `prop_owl_flap` so the
bird, its size and the letter stay the same. The engine swaps the two every 3 frames for the wing beat.

## Thumbnail (optional, not checked)

Attach `assets_src/v4/lib/raw/style_master.png`, `public/assets/v3/voldemort_in_mirzapur/kaleen.png` and
`public/assets/v3/voldemort_in_mirzapur/dark_lord.png`. Save as `assets_src/v4/voldemort_in_mirzapur/thumbnail.png`
(outside `raw/`). Add the title text afterwards.

### Main prompt (vertical 9:16, 1080x1920)

```
Same art style, line weight and colours as the attached reference images: 2D flat vector cartoon, bold uniform black outlines, flat saturated colours with one soft shade, no texture noise. Vertical 9:16 YouTube Shorts thumbnail, 1080x1920.

SCENE: the inner courtyard of an old north-Indian haveli in warm afternoon light: cream lime-washed cusped arches, turquoise walls behind them, patterned red and indigo carpets hanging from a wooden balcony, orange marigold strings blown sideways by the blast, a rangoli on the stone floor.

CENTRE FRONT: the man in the cream kurta and maroon shawl from the reference, black side-parted hair, thick black moustache, thin black stick arms and legs, black dot hands, seated in a heavy red carved armchair, calmly sipping a small white cup of chai, bored half-closed eyes, not looking up.

THE ABSURD PART: right behind him, several times taller than him, the bald chalk-white wizard from the reference in his black robe, two slits for a nose, mouth wide open in a scream, thrusting a thin pale wand; the giant green lightning beam from the wand shrinks to a thread and dies in a tiny green puff just above the chai cup.

FOREGROUND: one small white chai saucer on a brass table, perfectly still, a thin curl of steam rising from the cup.

Composition: the wizard's face and the seated man's face in the upper two thirds, big and readable at small size; acid green against warm orange fighting for attention; leave a clear empty band across the top 15 % for title text. No letters, no numbers, no logos, no watermark.
```

### Alternates

1. The same courtyard, but the wizard stands in the home-gym corner pointing his wand at a muscular man in a blue vest, who keeps curling a dumbbell and does not look at him.
2. The scale flipped: the wizard tiny on the stone floor, screaming, in the shadow of one enormous chai glass held by the calm man.

### Text overlay (pick one, 2-5 words, caps)

- WRONG HAVELI, BHAI (first choice, as in PUBLISH.md)
- MAGIC IN MIRZAPUR?!
- SHAKTI CHAHIYE?
