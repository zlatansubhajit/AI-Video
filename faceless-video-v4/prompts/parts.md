# Character part sheets (v4.2, modular characters)

Characters are composed by `scripts/v4/compose_card.py` from parts: the head is drawn in code, the torso is
generated plain and reshaped in code, hair is painted onto the head, hats sit on top. Only torsos, hair and hats are
generated, four to a sheet. `scripts/v3/assets_request.py` fills `<ITEMS>` (and `<N>`) from the library's
`partSheets` or a video's `parts.json`; `compose_card.py make` cuts the sheets in the same order.

Rules for every sheet: completely flat colour (the renderer adds light, shade and gloss), magenta background, the
bottom-right corner kept empty (the generator's watermark lands there), no sleeves or capes on torsos.

## Torso sheet (1536x1024, items left to right)

```
2D flat cartoon costume pieces, FRONT VIEW, landscape canvas 1536x1024. <N> separate TORSOS in a row, evenly spaced, empty background around each, bottoms on one baseline. Keep the bottom-right corner of the canvas empty. Draw ONLY the torso: NO head, NO neck, NO arms, NO legs, NO hands.
EACH TORSO is one plain straight-sided can, all the same size and shape, about 1.5 times as tall as it is wide, symmetrical: straight vertical sides, rounded shoulders, a rounded bottom, a shallow dip at the top centre where a head will sit. Keep the silhouette plain and straight: the code bends it into a tapered box, a pear, a flared cup or a barrel and makes the two sides uneven, so all the character is in the paint. SLEEVELESS: nothing sticks out past the outline: no sleeves, no cape, no loose cloth, no shoulder pads past the sides.
CLOTHES ARE PAINT: the costume is painted onto the can as flat colour areas and bold simple patterns; no fabric folds, no wrinkles, no 3D armour plates.
LINES AND COLOUR: bold black outline, the same weight on all of them (about 1.2 % of the canvas width); thinner lines for pattern edges; completely flat saturated colours: NO shading, NO shine, NO gloss, NO highlight streak, NO shadow underneath (light and gloss are added later by the renderer).
<ITEMS>
BACKGROUND: perfectly flat solid magenta #FF00FF, nothing else; no shadow, no ground, no text, no watermark.
```

## Hair sheet (1024x1024, 2x2 grid, row by row)

```
2D flat cartoon hair, FRONT VIEW, square canvas 1024x1024, a 2x2 grid, one hairstyle centred in each used quarter with empty background around it. Keep the bottom-right corner of the canvas empty.
In every used quarter there is a STAND-IN HEAD: a flat solid cyan #00FFFF circle with NO outline, no face, no shading, exactly the same size in all of them (about 45 % of a quarter's width).
THE HAIR IS PAINT ON THE HEAD, like paint on a wooden doll: a flat colour area lying ON the cyan circle and never outside it. Where the hair reaches the circle's edge it stops exactly on the edge and follows its curve. Nothing hangs outside the circle at the sides; only a bun, a topknot or two or three small tufts on top may stick out. The hairline (where hair meets the face) is one clean bold shape; the lower half of the circle stays bare cyan for the face. Do NOT outline the circle itself.
Draw ONLY hair (and any band or wrap named below): no hat, no face, no ears, no neck, no body.
<ITEMS>
LINES AND COLOUR: bold black outline (about 4 % of the circle's width) along the hairline and around anything that sticks out; thinner lines for strands; completely flat colours: NO shading, NO shine, NO highlight (added later by the renderer).
BACKGROUND: perfectly flat solid magenta #FF00FF, nothing else; no shadow, no text, no watermark.
```

## Hat sheet (1024x1024, 2x2 grid, row by row)

```
2D flat cartoon hats, FRONT VIEW, square canvas 1024x1024, a 2x2 grid, one hat centred in each used quarter with empty background around it. Keep the bottom-right corner of the canvas empty.
In every used quarter there is a STAND-IN HEAD: a flat solid cyan #00FFFF circle with NO outline, no face, no shading, exactly the same size in all of them (about 40 % of a quarter's width).
EACH HAT IS AN OBJECT SITTING ON TOP OF THE HEAD: it rests on the top of the circle and covers only its top quarter to third; the hat is solid (no cyan shows through it), wider than or as wide as the head, and drawn straight (not tilted). No hair, no face, nothing else on the head.
<ITEMS>
LINES AND COLOUR: bold black outline (about 4 % of the circle's width); thinner lines for details; completely flat saturated colours: NO shading, NO shine, NO highlight (added later by the renderer).
BACKGROUND: perfectly flat solid magenta #FF00FF, nothing else; no shadow, no text, no watermark.
```
