# Characters

## Construction

2D flat stick figures in the 3D world, always facing the camera, lit by the scene, casting ground shadows.
Proportions in head diameters (HD; 1 HD = 0.493 m for an adult, so an adult is about 1.80 m):

- Head: a circle, off-white, a very soft shade on the side away from the light; no nose, ears or cheeks; black
  outline about 0.045 HD.
- Torso: rounded bean with a drawn outfit, about 1.25 HD tall, 0.85-0.95 wide (stout 1.05); no neck.
- Limbs: thin black "noodle" lines that bend in a smooth arc at elbows and knees; short chibi legs about 1.05 HD
  (stout 0.95, kids 0.75); arms about 1.1 HD ending in black dot hands.
- About 3.3 HD plus hat (the head is about a third of the height, so faces read on a phone); kids about 2.5 HD.
  Seats stay at hip height 0.95 HD, so a seated adult's feet hang a little above the ground.
- Hats sit LOW, covering the top 25-40 % of the head. Many characters have hair instead.
- Outline near-black `#121212`, saturated flat colours with one soft shade; patches, stripes, dots and buttons.

The generated image is only the **bust card**: head with a blank face, hat or hair, clothed torso. The engine
draws faces, arms, legs, hands and props.

## Library outfits

| card | look |
|---|---|
| farmer | straw hat, red handlebar moustache, polka-dot bandana, striped shirt, patched overalls |
| banker | top hat with red band, grey moustache, pinstripe suit, red tie, sash |
| hooded | burlap sack head, black cloak |
| baker, neighbor_redcap, neighbor_greencap, bowler_man | chef's toque and apron; red cap and blue overalls; green cap and yellow shirt; bowler with feather and green vest |
| grandma, lady_red, bonnet_woman, kerchief_woman | grey bun, glasses, purple dress; red dress; blue dress and teal bonnet; orange dress and headscarf |
| boater_gent, redcoat_townsman, flatcap_man, blacksmith, oldman_bald | teal jacket and boater; red jacket; flat cap; leather apron; bald with side tufts |
| kid_ginger, girl_pigtails | kids |

Extras (drawn on top): `mst_*` moustaches, `glasses_round`, `beard_white`, `sack_mask_head`, `sack_mask_hand`.
The full list with prompts is `prompts/library.json`.

## Cast (`cast.ts`)

```ts
export const CAST: Record<string, CharacterDef> = {
  farmer: { card: "farmer" },
  farmer_masked: { card: "farmer", mask: "sack_mask_head" },   // unmask later with mask: false or action "unmask"
  banker: { card: "banker", build: "stout" },                 // build: adult | stout | kid
  small: { card: "flatcap_man", scale: 0.9, extras: ["glasses_round"] },
  stranger: { card: "stranger", extras: ["eye_mask_black"] },   // a mask with eye holes: see "Masks" below
};
```

`eyeSpread` (multiplier) moves the eyes apart; not needed for a holed mask, which sets the spacing itself.

## Actors in a shot (`shots.ts`)

```ts
{ id: "farmer", at: [-0.9, 0, 0.45], facing: 1, action: "hammer", expr: "determined",
  keys: [ { at: "w4", expr: "smug" }, { at: "w5", action: "point", params: { angle: 70 } } ] }
```

| field | meaning |
|---|---|
| `at` | `[x,y,z]` metres, a named spot (`sign`, `porch_chair`, `porch_deck`, `porch_steps`, `windmill`, `gazebo`, `table`) or `"hole:<id>"` (stand beside it, tool towards it) |
| `action` | see below; default idle |
| `expr` | see below; default neutral |
| `facing` | -1 screen left, 1 screen right, 0 camera |
| `look` | eyes, -1..1 |
| `to`, `until` | walk (or sneak) there, arriving at `until`; turns to idle on arrival |
| `carry` | tool on the shoulder while walking |
| `prop` | library prop id, or `null` for none |
| `mask` | `false` removes the head mask |
| `keys` | changes at anchors (any of the fields above) |
| `speaks` | `[[wA, wB]]` word ranges this character says aloud (mouth flap) |
| `lantern` / `lit` | carries a light / is lit by one (night) |
| `fx` | `false` stops this actor's automatic particles |
| `seed` | changes idle motion and blink timing |

**Actions:** idle, walk, sneak, dig, swing_pick, spoon_dig, hammer, shrug, megaphone_yell, lantern_hold,
tremble, sit_rock, count_coins, plow_push, unmask, point, wave, cheer, peek, crouch, hands_back, carry, sip (glass at the mouth; seated unless `seated: false`), hold (prop held still in front of the chest; `seated: true` to sit), topple (seated, tips over backward in 9 frames and stays down, feet up; `seated: false` from standing).

Automatic props: dig → shovel, swing_pick → pickaxe, spoon_dig → spoon, hammer → hammer, megaphone_yell →
megaphone, lantern_hold and sneak → lantern, count_coins → coin, unmask → yellow paintbrush.

**Params:** `angle` (point; 90 = level), `pumps` (megaphone fist pumps, anchors), `seated: false`, `lean`
(degrees forward), `tremble: true`, `hopAt` (anchor).

Automatic behaviour: hammer, dig, pickaxe and plow throw particles on impact; hammering near the sign shakes it.
**v4: characters are still by default** (MOTION.md): `idle`, `hold` and `sit_rock` only breathe (no rocking,
no arm swing). Movement comes from part keys, each landing on a word.

## Part keys: acting with separate body parts (v4)

Any actor field or key can also carry part keys. They layer on top of the action, and each one **arrives** at
its anchor after `ease` frames (so write the anchor of the moment the move lands, usually `w<n>-1`).

| key | values | default ease, style |
|---|---|---|
| `handF` / `handB` | a gesture name, `[x, y]` HD from the hip (x forward, y up), `[gesture, dx, dy]`, or `null` (back to the action's arm) | 8 f, gesture |
| `head` | `{ tilt: deg (+ back), nod: -1..1 (+ down), turn: -1..1 (face slides toward screen right) }` | 6 f, smooth |
| `lean` | degrees forward, on top of the action | 6 f, smooth |
| `eyes` / `brows` / `mouth` | a feature id, or `"left/right"` (`brows: "brow_flat/brow_raised"` = one brow up); `null` clears | instant |
| `blink` | `true`: one blink starting at the key | |
| `prop` + `propHand` / `propTilt` / `propBehind` | which hand holds it, tilt in degrees (+ tips forward, eased), drawn behind the body | instant / 6 f |
| `ease`, `style` | frames to arrive; `gesture` (2-3 f anticipation, ease-out, 1-2 f overshoot, settle), `smooth`, `snap` | |

Gestures (`handF`): `hip`, `chest`, `chin`, `mouth`, `temple`, `raise` (fist up), `point` (level, forward),
`point_up`, `offer` (open palm), `forward`, `behind` (behind the back), `low`. Forward = the facing side.

```ts
stranger({ expr: "tired", lean: 10, handF: "chin", keys: [            // chin on fist from the start
  { at: "w74+4", head: { nod: 0.4 }, eyes: "eye_lidded_tired", ease: 10 },   // the sigh: slumps over 10 f
  { at: "w79-2", expr: "skeptical", brows: "brow_flat/brow_raised" },
] })
{ id: "genius", ..., keys: [
  { at: "w60-1", handF: "temple", expr: "scheming" },          // tap lands on "knew"
  { at: "w62", handF: "point", head: { tilt: 5 } },
  { at: "w63+6", handF: null },                                // hand back down
] }
```

### Acting rules that worked (two_cups_both_poisoned)

- One or two parts per beat, landing on the word; the listener reacts 6-10 f later (a lean, a brow, a blink).
- Face first: the expression changes 1-2 f before the gesture peaks. Hold a smug face with one slow `blink`.
- **Cards always face the camera**, so "behind his back" is staged with the far hand: `propHand: "back"`,
  `propBehind: true`, `handB` to `[-0.7, 0]` (behind and low). The prop peeks out past the torso.
- A hand reaching behind the shoulder bends its elbow down automatically.
- `hold` holds a prop flat (pointing forward, like a paper). For a goblet held upright, use `idle` with
  `handB`/`handF` and `propHand` (the default prop angle is upright).
- Keep a held prop on the side away from other characters (`propHand: "back"` on the far side), or it hides
  behind them.
- Eating: bring the food to the mouth with `handF: ["mouth", 0.5, -0.1]` and `propTilt: -170` (the tip turns
  back to the lips), then swap `prop` to a "bitten" version on the word, add small red/green chunks
  (`splinters` with `color`), chew with `mouth` keys alternating every 4 f (`mouth_chew` /
  `mouth_closed_smile_wide`) and a 0.1 `nod` on each, and lower the hand so the bite shows. Draw the bitten prop
  as a separate asset (same pepper, a third gone).
- Never shift the eyes of a masked character with `look` or `head.turn`: the pupils slide under the band.

### Masks and glasses with eye holes

At ingest, a `glasses` slot extra's two enclosed holes are found and stored (`holes`, `anchor` = their
midpoint). The engine puts that midpoint on the eyes and spaces the eyes to the holes, so the eyes always sit in
the holes, whatever the art. Size the mask with `Width:` in head radii: a full-face mask is about 2.6 (the band
runs slightly past both sides; the knot hangs off the edge). A blindfold (no holes) is about 2.1 and covers the
eyes.

## Faces

Expressions swap instantly. Land them 0-2 frames before the stressed word (`at: "w13-2"`); change them on every
phrase (about every 1-1.5 s for the speaker), never mid-word. Override single features with part keys. Blinks and breathing are automatic. The narrator is off screen: only `speaks` flaps a mouth.

| expr | eyes | brows | mouth | emote |
|---|---|---|---|---|
| neutral | dots | short | small smile | |
| smug | lidded | flat + one raised | smirk | |
| determined | lidded, slanted | V | dash | |
| grin_teeth | lidded | raised | teeth grin | |
| happy_closed | happy arcs | raised | open happy | |
| wink | one arc, one dot | one raised | wide smile | |
| calm_closed | closed lines | flat | smile | |
| skeptical | sideways | one raised | dash | |
| small_surprise | dots | raised | small o | |
| shock | big white circles | high arcs | big O | |
| scared | big, small pupils | worried | gritted teeth | sweat drop |
| angry_yell | lidded angry | thick V | yell | steam puff |
| sad_cry | downward arcs | worried | sad open | tears |
| tired | droopy lids | droop | wavy | sweat drop |
| effort | squeezed > < | V | gritted | steam puff |
| yell_happy | wide dots | high arcs | big laugh | |
| scheming | sly | one raised | wide closed smile | |
| dizzy | spirals | worried | wavy | |
| ko | crosses | none | tongue out | knocked out or dead |

Automatic on top of the table (expressions.json `lean`, `browLift`, `shake`, `tint`):
- **Body lean** (eased over 6 frames, added to keyed `lean`): shock -9, scared -7, yell_happy -5,
  small_surprise -4, smug -3 (back); angry_yell 10, effort 12, sad_cry 9, tired 8, determined 5, scheming 4
  (forward). In a tight close-up leave room on the facing side for a forward lean.
- **Jolt:** shock, scared, small_surprise, angry_yell and yell_happy start with a quick stretch of the upper body
  that rings out over 12 frames. Falls (topple) and hops squash on landing; walking squashes on each step.
- **Floating brows:** shock, scared, small_surprise and yell_happy lift the brows off the eyes.
- **Shake:** scared, angry_yell and effort jitter the face every 2 frames.
- **Skin tint** (creeps in over 12 frames): angry_yell red, effort flushed, scared pale blue, ko sickly green.
- A turned face (side facing, or `head.turn`) draws the eyes closer and the far eye narrower; a leaning body's
  head takes back half the lean, so the character keeps looking at what it leans toward.

## Crowds

- Near crowd: full rigs in `cast` (up to about 14 per shot), different cards, varied actions and seeds.
- Far crowd: sprites baked from every library outfit.

```ts
crowd: [ { count: 60, area: { x: [-12, 12], z: [-8, 6] }, actions: ["dig", "swing_pick"], seed: 4 } ]
crowd: [ { holes: "M" } ]      // one digger beside every hole whose id starts with "M"
```

Crowd actions: dig, spoon_dig, swing_pick. Rebake after adding a library character:
`docker compose run --rm remotion python3 scripts/v3/bake_crowd.py`.

Keep the far draft crowd at or below about 80 for render time.

## New characters

Add a `### character <id>` block under `## Assets` in SCRIPT.md (headwear, build, moustache, background,
description). Ingest measures the head circle, shoulders and hips. If a measurement is off, write
`assets_src/v4/<slug>/overrides.json` and run `prepare_cutouts.py` again, for example
(values in pixels of the ingested PNG):

```json
{ "mayor": { "head": { "r": 150 }, "face": { "mouthY": 0.5 } } }
```

Rules for a good card: ask for no arms, no legs and no face; one flat background colour; the same line weight as
the style master. `prepare_cutouts.py` warns when the head outline differs from the target.
