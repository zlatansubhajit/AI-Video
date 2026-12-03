# Bust card template (v4.1, "painted can"): older videos only

New videos compose characters from parts (`parts.md`, `references/CHARACTERS.md` "Modular characters"); a video
whose `recipes.json` names a character gets no bust-card request for it.

`<CHARACTER>`, `<PROPORTIONS>` and `<BG>` are filled in by `scripts/v3/assets_request.py`. `<BG>` is `magenta #FF00FF`
unless the character needs `green #00FF00` (purple, pink or magenta clothing). `<PROPORTIONS>` comes from the entry's
`proportions`: `big_head`, `balanced` (default) or `tall_body` (CHARACTERS.md: mix them in every cast).

```
2D flat cartoon stick-figure character, FRONT VIEW, centred, portrait canvas 1024x1536. Draw ONLY the head and the torso: NO arms, NO legs, NO hands, NO feet (they are added later as thin separate lines).
HEAD: a round plain white circle with a bold black outline. The face must be COMPLETELY BLANK: no eyes, no eyebrows, no mouth, no nose, no moustache, no glasses (they are added later). A hat, helmet or hair sits snugly on the head.
TORSO: ONE simple rounded can shape, like a small painted tin can: straight or slightly bulging sides, rounded shoulders and a rounded bottom at the hips. SLEEVELESS: nothing sticks out at the sides, no sleeves, no cape, no loose cloth, no layered garments hanging past the can's outline.
HEAD ON TORSO: the head sits DIRECTLY ON TOP of the can and overlaps its top edge, pressed onto it like a snowman's head: NO neck, NO gap, no background visible anywhere between the head and the torso.
PROPORTIONS: <PROPORTIONS>.
CLOTHES ARE PAINT: the costume is painted onto the can as flat colour areas and simple bold patterns (bands, stripes, zigzags, dots, a painted collar, a painted belt, buttons, a crest), all following the can's surface. No fabric folds, no wrinkles, no 3D armour plates.
LINES AND COLOUR: bold clean black outline about 4 % of the head width; thinner lines for pattern edges; flat saturated colours with one soft shade down the right side of the can. Do NOT draw any shine, gloss or white highlight (it is added later).
Top of the head (or hat) about 8 % from the top of the canvas, the figure centred.
<CHARACTER>
BACKGROUND: perfectly flat solid <BG> with nothing else; no shadow, no ground, no text, no watermark.
```

Never describe sleeves, cuffs, a cape or folds in `<CHARACTER>`: describe the costume as painted colours and patterns.

Each request entry also states `headwear` (none / hair / low_hat / sack), `moustache` (extra id or none), `build`
(adult / stout / kid), `proportions` and optionally `legs` (share of the standing height, 0.3-0.45; the ingest turns
it into the card's `legHD`).
