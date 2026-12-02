# Bust card template

`<CHARACTER>` and `<BG>` are filled in by `scripts/v3/assets_request.py`. `<BG>` is `magenta #FF00FF` unless the character needs `green #00FF00` (purple, pink or magenta clothing).

```
Same art style, line weight and colours as the attached reference image. 2D flat vector cartoon stick-figure character, FRONT VIEW, centred, portrait canvas 1024x1536.
Draw ONLY the head and the clothed torso: NO arms, NO legs, NO hands, NO feet (they are added later as separate lines).
SLEEVELESS: the clothing stops at the shoulders. NO sleeves of any kind (no wide robe sleeves, no cuffs, no rolled sleeves), NO cape, cloak or cloth hanging beside the torso, nothing sticking out at the sides: the torso is one smooth rounded shape and its side outline is a clean curve (thin stick arms come out of the shoulders later; drawn sleeves make them look fake).
SHAPE: the whole torso is one SHORT rounded bean about as tall as the head is wide (no taller than 1.5 head widths), ending at the hips; NO long robe, skirt, gown or armour reaching down.
HEAD: perfectly round plain white circle with a bold black outline. The face must be COMPLETELY BLANK: no eyes, no eyebrows, no mouth, no nose, no moustache, no glasses (they are added later).
Head about 30 % of the canvas width, top of the head (or hat) about 8 % from the top of the canvas, torso directly below, the head overlapping the top of the torso slightly, no neck.
Bold uniform black outline about 4 % of the head width; thinner inner lines for seams, pockets and patches; flat saturated colours with one soft shade on the right side; no texture noise.
<CHARACTER>
BACKGROUND: perfectly flat solid <BG> with nothing else; no shadow, no ground, no text, no watermark.
```

Never describe sleeves, cuffs or a cape in `<CHARACTER>`: the sleeveless line wins only if the description agrees with it.

Each request entry also states `headwear` (none / hair / low_hat / sack), `moustache` (extra id or none) and `build` (adult / stout / kid).
