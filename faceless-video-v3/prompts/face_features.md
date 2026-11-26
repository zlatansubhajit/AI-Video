# Face-feature sheets (shared library, generated once)

The item lists, grid sizes and ids are in `library.json` → `sheets`. `scripts/v3/slice_features.py` cuts each sheet in row-major order and fails if the item count is wrong.

```
Same art style as the attached reference image. A sprite sheet of isolated cartoon face features for a plain white round head, drawn in solid black (and white where stated) with the same bold line weight as the reference. Arrange the items in a clean grid of <ROWS> rows and <COLS> columns with LARGE empty space between items (at least half an item size), every item at the same scale as it would appear on the same head, each item a separate shape that does not touch any other. Flat solid magenta #FF00FF background, no text, no labels, no numbers, no shadows, no face circle.
```

## QA reference (not ingested)

```
Same art style as the attached reference image. 18 plain white heads in a 3 x 6 grid, each showing one expression (smug, determined, grin with teeth, happy closed eyes, wink, calm closed eyes, neutral, skeptical, small surprise, shock, scared, angry yell, sad crying, tired, effort, happy yell, scheming, dizzy with spiral eyes); flat solid magenta #FF00FF background; no text.
```

Save as `assets_src/v3/lib/raw/ref_expressions.png`.
