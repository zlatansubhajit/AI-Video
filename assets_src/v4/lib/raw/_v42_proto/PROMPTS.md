# v4.2 modular character samples, round 3

What is code and what is generated (`scripts/v4/compose_card.py`):

- **Head: code.** A circle with one short almost-straight stretch and a smaller second one; the chord ends curve a
  little tighter (`head.seed`, `head.lump`, `head.h`). Brush outline.
- **Torso: generated plain, shaped in code.** `torsoShape` taper / pear / cup / barrel / can, `torsoSeed` (which side is
  straighter, where the small extra bulge sits), `torsoW` width in head widths, `torsoH` stretch.
- **Hair: generated on a cyan stand-in head, painted onto the code head** by a polar warp (edge lands on the outline);
  a trimmed copy (no tufts) is exported for wearing under a hat.
- **Hat: generated on a cyan stand-in head, a separate object** on the head's top, optional `hatTilt`.
- Engine: torso, head and hat are separate parts (`<id>__torso/__head/__headc/__hat`). The head and hat tilt with the
  head; `hat` in cast.ts swaps (`"v42_soldier__hat"`) or removes (`null`) it.

Ingest after generating:

```powershell
docker compose run --rm remotion python3 scripts/v4/compose_card.py torsos assets_src/v4/lib/raw/_v42_proto/torsos_v4.png assets_src/v4/lib/raw/_v42_proto/parts soldier general servant villager
```

```powershell
docker compose run --rm remotion python3 scripts/v4/compose_card.py headwear assets_src/v4/lib/raw/_v42_proto/hair_v3.png assets_src/v4/lib/raw/_v42_proto/parts hair_bun_lock hair_short hair_band_bun hair_old_grey
```

```powershell
docker compose run --rm remotion python3 scripts/v4/compose_card.py headwear assets_src/v4/lib/raw/_v42_proto/hats_v3.png assets_src/v4/lib/raw/_v42_proto/parts hat_official hat_tassel_helmet hat_scholar hat_straw_dented
```

## 1. Torsos -> `torsos_v4.png` (v3 came back with drawn shine and a shadow bar)

```
2D flat cartoon costume pieces, FRONT VIEW, landscape canvas 1536x1024. Four separate TORSOS in a row, evenly spaced, empty background around each, bottoms on one baseline. Keep the bottom-right corner of the canvas empty. Draw ONLY the torso: NO head, NO neck, NO arms, NO legs, NO hands.
EACH TORSO is one plain straight-sided can, all four the same size and shape, about 1.5 times as tall as it is wide, symmetrical: straight vertical sides, rounded shoulders, a rounded bottom, a shallow dip at the top centre where a head will sit. Keep the silhouette plain and straight: the code bends it into a tapered box, a pear, a flared cup or a barrel and makes the two sides uneven, so all the character is in the paint. SLEEVELESS: nothing sticks out past the outline: no sleeves, no cape, no loose cloth.
CLOTHES ARE PAINT: the costume is painted onto the can as flat colour areas and bold simple patterns; no fabric folds, no wrinkles, no 3D armour plates.
LINES AND COLOUR: bold black outline, the same weight on all four (about 1.2 % of the canvas width); thinner lines for pattern edges; completely flat saturated colours: NO shading, NO shine, NO gloss, NO highlight streak, NO shadow underneath (light and gloss are added later by the renderer).
1 an enemy infantryman: orange-red, four horizontal bands of round dark rivets across the chest and belly, a thin black collar band, a dark belt band.
2 an old general: an open teal robe painted down both sides, a wide red-and-orange inner garment showing down the middle, two thick gold chains hanging across the chest, a small round gold buckle at the belly.
3 a young servant: a plain off-white sleeveless vest, a grey band across the middle, thin orange trim down both outer edges.
4 a villager: a mustard-yellow tunic, a brown rope belt with a knot, a square tan patch with stitch marks on the lower left.
BACKGROUND: perfectly flat solid magenta #FF00FF, nothing else; no shadow, no ground, no text, no watermark.
```

## 2. Painted hair -> `hair_v3.png`

```
2D flat cartoon hair, FRONT VIEW, square canvas 1024x1024, a 2x2 grid of four hairstyles, each centred in its quarter with empty background around it. Keep the bottom-right corner of the canvas empty.
In every quarter there is a STAND-IN HEAD: a flat solid cyan #00FFFF circle with NO outline, no face, no shading, exactly the same size in all four (about 45 % of a quarter's width).
THE HAIR IS PAINT ON THE HEAD, like paint on a wooden doll: a flat colour area lying ON the cyan circle and never outside it. Where the hair reaches the circle's edge it stops exactly on the edge and follows its curve. Nothing hangs outside the circle at the sides; only a bun, a topknot or two or three small tufts on top may stick out. The hairline (where hair meets the face) is one clean bold shape; the lower half of the circle stays bare cyan for the face. Do NOT outline the circle itself.
Draw ONLY hair (and the headband in item 3): no hat, no face, no ears, no neck, no body.
1 top left: black hair covering the top third, a round bun on top that sticks out with a black tie, one thick lock painted down the left side of the circle to ear height (inside the circle).
2 top right: short neat black hair, a side parting, the fringe sweeping to the right, covering the top quarter.
3 bottom left: black hair covering the top third with a small bun on top, a painted white headband with a blue zigzag pattern across the hair, a tiny knot on the right side (inside the circle).
4 bottom right: an old man's grey hair: bare crown, a painted grey patch on each side of the head at ear height, a thin grey topknot sticking up.
LINES AND COLOUR: bold black outline (about 4 % of the circle's width) along the hairline and around anything that sticks out; thinner lines for strands; completely flat colours: NO shading, NO shine, NO highlight (added later by the renderer).
BACKGROUND: perfectly flat solid magenta #FF00FF, nothing else; no shadow, no text, no watermark.
```

## 3. Hats -> `hats_v3.png`

```
2D flat cartoon hats, FRONT VIEW, square canvas 1024x1024, a 2x2 grid of four hats, each centred in its quarter with empty background around it. Keep the bottom-right corner of the canvas empty.
In every quarter there is a STAND-IN HEAD: a flat solid cyan #00FFFF circle with NO outline, no face, no shading, exactly the same size in all four (about 40 % of a quarter's width).
EACH HAT IS AN OBJECT SITTING ON TOP OF THE HEAD: it rests on the top of the circle and covers only its top quarter to third; the hat is solid (no cyan shows through it), wider than or as wide as the head, and drawn straight (not tilted). No hair, no face, nothing else on the head.
1 top left: a black official's hat with a wide flat brim much wider than the head, a low round crown, a gold knob on top, a thin red band.
2 top right: a round iron soldier's helmet with a short spike and a red tassel on top, a narrow rim.
3 bottom left: a tall black scholar's cap, flat-topped and slightly wider at the top, with two short flat black wings sticking out at the back on both sides.
4 bottom right: a farmer's dented straw hat with a wide floppy brim, straw weave lines and a frayed edge.
LINES AND COLOUR: bold black outline (about 4 % of the circle's width); thinner lines for details; completely flat saturated colours: NO shading, NO shine, NO highlight (added later by the renderer).
BACKGROUND: perfectly flat solid magenta #FF00FF, nothing else; no shadow, no text, no watermark.
```
