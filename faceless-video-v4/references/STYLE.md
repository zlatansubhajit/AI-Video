# Style: what v3 reproduces, and what it must not do

## Format

| Property | Rule |
|---|---|
| Frame | 1080x1920, 30 fps; draft 540x960 |
| Cuts | at most 6 hard cuts per Short; one camera travels through a connected world between beats |
| Camera | holds with a slow push, punctuated by snap-ins, quick pans and tilts, a reveal, a fly-through, a crane; impact shake only on heavy hits, never handheld |
| Captions | one word at a time, hard swap, white rounded bold sans, black outline, centred at about 71 % height, punctuation kept |
| Callouts | big white text with a black outline in the upper third ("$1", "7 DAYS"); no badge, no tilt |
| Audio | energetic narrator over a light continuous music bed, SFX on actions |
| Ending | the video ends on the last word |

## World

- Soft-shaded, textured 3D with **no ink outlines** (A/B measured, WORLD.md). Only the 2D characters have black outlines.
- Light you can see: sun rays around a low sun, cones under lamps, beams through windows (WORLD.md "Light shafts").
- Clean stylised surfaces: grey roof tiles, white plaster, wood planks, red brick, painted signs; soft shadows,
  ambient occlusion, bright saturated colours, bloom on lit windows and lanterns.
- Ground: sun-baked cracked earth (tan `#c8a468`, cracks `#7d5a34`) with pale dead-grass tufts. Dug ground is
  darker, with 3D holes (dark centre, lumpy raised rim, loose clods).
- Dressing: white cottage with chimney smoke and porch (rocking chair, table, pumpkins), lattice windmill, rail
  fences, sunflower rows, corn at harvest, red barn, trees, rolling hills, fluffy clouds; town square with gazebo,
  bunting and brick fronts.
- Sky: day `#3d8fe0` to `#a9d6f5`; night `#0e1a4a` with stars and moon, warm windows `#ffd27a`, warm lantern pools.
- Background motion: windmill wheel, chimney smoke, clouds, slight plant sway, crowd actions. Nothing else.

## Characters

Flat 2D stick figures standing in the 3D world, facing the camera, lit by the scene, casting shadows. Details in
`CHARACTERS.md`.

v4.2 characters are modular (CHARACTERS.md "Modular characters", the user's reference Short): a white head drawn in
code (close to a circle, one short almost-straight stretch whose ends curve a little tighter, a brush outline),
pressed onto a simple painted torso (no neck, no gap) that the code bends into a tapered box, pear, flared cup or
barrel with uneven sides; hair painted on the head like the costume on the torso; hats as objects sitting on top.
The costume is flat colours and bold patterns (bands, rivets, chains, painted collar and belt). The art is
completely flat: no drawn shade, shine or highlight. The engine lights it: the side gradient and a reflected-light sheen
that bends around the form: a crescent at a fixed inset from the light-side outline (up and toward the sun), over the
shoulder and down the torso side, over the hair, hat and cheek. Never a straight vertical stripe, never on the
outline, faint on the white face (`cutout/materials.ts`, strength per light preset `char.sheen`, default 0.3, night
0.12; peak about 0.21 on the torso). Head-to-torso ratios and torso shapes differ in every cast. Still sleeveless, no capes.

## Framing

- Character shots: camera height 1.1-1.6 m, long lens; wides 3-6 m high; aerials 14-25 m.
- A vertical frame is narrow: its width is about `distance x 0.34` at fov 34. Stage groups in depth, not side by
  side.
- Keep faces above the caption band (above about 65 % of the height).
- Name tags: when characters stand for ideas (Motivation, Discipline), name each one as the narration first says it:
  `ui: [{ kind: "name_tag", text, at, until, pos }]`, `pos` = the world point just above the head. White text with an arrow; it
  follows the camera. Name a twist character on the twist word, not before.
- Mild depth of field only in close-ups, medium close-ups and macro shots; no motion blur.

## Do not

| Do not | Do instead |
|---|---|
| use 3D capsule or "pill" people | 2D cutout rigs |
| put a flat disc hat on top of a head | cards whose hats sit low over the top 25-40 % of the head |
| reuse 4-5 colour swaps for a crowd | at least 10 different outfits in a crowd shot |
| hold one face through a whole line, or swap the whole face to make it talk | eyes and brows change on the key word; the mouth follows the letters by itself |
| draw ink outlines on the world, flat untextured packs | textured soft-shaded materials |
| fake holes with flat dark discs that pop in | `DigHoles`: rims that grow while someone digs and persist |
| rotate a model about the wrong origin | rotate a group placed at the hub or joint |
| restart background motion at each cut | drive it from the global frame |
| hold a shot for 4 s with nothing new | keep the drift going and glide to a new framing every 3-4 s |
| handheld shake, or a kick on light moments | snap-ins, quick pans, smooth handheld sway for fear |
| use two-word coloured uppercase captions or badge callouts | one white word; plain big callouts |
| use a flat robotic voice or noise beds | a lively natural voice; pluck-and-bass music, sparse ambience (supplied ambience files are fine; no synthetic hiss beds) |
