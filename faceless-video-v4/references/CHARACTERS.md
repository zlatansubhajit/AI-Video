# Characters

## Construction

2D flat stick figures in the 3D world, always facing the camera, lit by the scene, casting ground shadows.
Proportions in head diameters (HD; 1 HD = 0.493 m for an adult, so an adult is about 1.80 m):

- Head: a circle, off-white, a very soft shade on the side away from the light; no nose, ears or cheeks; black
  outline about 0.045 HD.
- Torso: rounded bean with a drawn outfit, about 1.25 HD tall, 0.85-0.95 wide (stout 1.05); no neck.
- Limbs: thin black "noodle" lines that bend in a smooth arc at elbows and light knee bends, with a small
  rounded corner at a deep knee bend (seated, kneeling, crouching); short chibi legs about 1.05 HD
  (stout 0.95, kids 0.75); arms about 1.1 HD ending in black dot hands.
- About 3.3 HD plus hat (the head is about a third of the height, so faces read on a phone); kids about 2.5 HD.
  Seats stay at hip height 0.95 HD (about 0.47 m). Seated (`sit_rock` and every action built on it: sip,
  sip_tea, count_coins, play_lute, hold with `seated: true`), the thighs come level out of the front of the body,
  a corner at the knee, the shins straight down to the feet flat on the floor, as in the reference. `kneel`:
  thighs slope forward to the knees on the ground, shins flat behind.
- Hats sit LOW, covering the top 25-40 % of the head. Many characters have hair instead.
- Outline near-black `#121212`, saturated flat colours with one soft shade; patches, stripes, dots and buttons.

The generated image is only the **bust card**: head with a blank face, hat or hair, clothed torso. The engine
draws faces, arms, legs, hands and props.

### Modular characters (v4.2, the default for new videos)

A character is a recipe, composed by `scripts/v4/compose_card.py` from parts:

| part | made by | in the recipe |
|---|---|---|
| head | code: close to a circle, one short almost-straight stretch (its ends curve a little tighter), brush outline | `head: { h, seed, lump }` (height / width, which shape, how strong the flats are) |
| torso | generated plain and straight, costume painted flat; the code bends it | `torso`, `torsoShape` (`can`, `taper`, `pear`, `cup`, `barrel`), `torsoSeed` (which side is straighter, where it bulges), `torsoW` (width in head widths, usually 0.7-1.1), `torsoH`, `torsoHue` (degrees: one torso, several outfits) |
| hair | generated on a cyan stand-in head; painted onto the code head by a polar warp, so its edge lands on the outline | `hair` |
| hat | generated on a cyan stand-in head; an object on the head's top, not warped | `hat`, `hatTilt` |

Plus `legs`, `build`, `extras` (beards, moustaches, glasses as before). Ingest writes a whole card `<id>.png`
(crowd atlas, army) and the parts `<id>__torso`, `__head`, `__headc` (hair trimmed, worn under a hat) and
`__hat`. The rig draws the parts separately: head tilts and nods turn the head, its painted hair and the hat
together. `hat` in `cast.ts` swaps the hat (`"soldier__hat"`) or removes it (`null`). Torso and head are fixed
per recipe (make another recipe to change them).

- Library: `assets_src/v4/lib/recipes.json`, parts in `assets_src/v4/lib/parts/` cut from the sheets in
  `library.json` `partSheets` (`soldier` and `soldier_b`-`soldier_j` for armies, `mandarin`, `servant_boy`,
  `villager`, `scholar`, `old_villager`).
- A video: `assets_src/v4/<slug>/parts.json` lists only the NEW parts (`{ "torso": [{ id, text }], "hair": [...],
  "hat": [...] }`; `assets_request.py` turns them into sheets of four, prompts from `prompts/parts.md`), and
  `assets_src/v4/<slug>/recipes.json` the cast (library parts are found too). Reuse library parts and recolour with
  `torsoHue` before asking for new ones.
- Build: `docker compose run --rm remotion python3 scripts/v4/compose_card.py make --slug <slug>` (`--lib` for the
  library) cuts the sheets that exist and composes every recipe into `public/assets/v3/<folder>/`.
- Mix in every cast: torso shapes, `torsoW` (big heads on small torsos read best), head seeds, hats and bare hair.

### Proportions (v4.1 painted-can cards, older videos)

Characters do not share one body. Each card entry in a request picks `proportions`:

| `proportions` | head vs torso | reads as |
|---|---|---|
| `big_head` | head about 1.3x the torso's width, torso about 0.9x the head's height | kids, nervous advisors, comic sidekicks |
| `balanced` (default) | head as wide as the torso, torso about 1.2x the head's height | most people |
| `tall_body` | head about 0.8x the torso's width, torso about 1.6x the head's height | soldiers, generals, bullies |

Mix at least two in every cast so a line-up never looks cloned. Legs vary too: the request's `legs` (share of the
standing height, 0.3-0.45, stored as the card's `legHD`), or per cast entry `legs` in `cast.ts`, which wins.
The head always sits directly on the torso: a card with a neck or a gap is regenerated.

Standing height (feet to head top, in head diameters): the reference figures stand about 3.5-4 heads. The engine
lengthens a card's legs to at least 3.3 heads for adults and 3.1 for stout builds (`MIN_HD`, `cutout/Cutout2D.tsx`);
kids are left alone. With a torso of about 2 heads (hip to head top) that means legs of 1.3-1.5 heads, a `legs`
share of about 0.4-0.45 in a request; ask for that, not 0.3. A cast entry's own `legs` is used as written, so
set it only for a deliberately short character.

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

Extras (drawn on top): `mst_*` moustaches, `glasses_round`, `beard_white`, `sack_mask_head`, `sack_mask_hand`. A short solid beard that joins the sideburns is painted with the hair (`hair_thin_beard`), open round the mouth, so the drawn mouth stays visible. Code-drawn parts (`torso_sweater_argyle`, `hair_thin_beard`) have no part sheet: they live only in `assets_src/v4/lib/parts/`.
The full list with prompts is `prompts/library.json`.

## Cast (`cast.ts`)

```ts
export const CAST: Record<string, CharacterDef> = {
  farmer: { card: "farmer" },
  farmer_masked: { card: "farmer", mask: "sack_mask_head" },   // unmask later with mask: false or action "unmask"
  banker: { card: "banker", build: "stout" },                 // build: adult | stout | kid
  small: { card: "flatcap_man", scale: 0.9, extras: ["glasses_round"] },
  lanky: { card: "soldier", legs: 0.42 },                     // legs as a share of the standing height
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
| `speaks` | `[[wA, wB]]` word ranges this character says aloud: the engine lip-syncs them (see Faces) |
| `lantern` / `lit` | carries a light / is lit by one (night) |
| `fx` | `false` stops this actor's automatic particles |
| `seed` | changes idle motion and blink timing |

**Actions:** idle, walk, sneak, dig, swing_pick, spoon_dig, hammer, shrug, megaphone_yell, lantern_hold,
tremble, sit_rock, count_coins, plow_push, unmask, point, wave, cheer, peek, crouch, hands_back, carry, sleep (on the back, breathing; `params.bedH` = mattress height in HD, a bed 0.97, a floor mattress 0.2; `params.dangle` hangs the feet over the edge; hand keys still work, so a pose can carry over from a dream), sit_up (bolt upright out of sleep: same place and the same `params` in the key, `blend: 5`), sip (glass at the mouth; seated unless `seated: false`), hold (prop held still in front of the chest; `seated: true` to sit), topple (seated, tips over backward in 9 frames and stays down, feet up; `seated: false` from standing).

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
| `eyes` / `brows` / `mouth` | a feature id, or `"left/right"` (`brows: "brow_flat/brow_raised"` = one brow up); the next `expr` clears it, so does `null`. `mouth` is for silent moments only: while the character speaks, speech wins | instant |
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

The eyes and the mouth are two separate channels (LOOK_TARGETS.md "Faces").

- **The expression owns the eyes, brows, emote and body**, plus the resting mouth of a silent character. Land it 0-2
  frames before the key word (`at: "w13-2"`), never mid-word, and hold it for the phrase: one to three changes in a
  spoken line, each on the word that turns the feeling ("explode", "dead"), not on every word.
- **Speech owns the mouth.** Inside `speaks` the engine draws the mouth from the letters of the words
  (`cutout/visemes.ts`, `cutout/mouth.ts`): shut on m/b/p, pucker, O, wide open, clenched, lip bite. Never key
  `mouth` to fake talking. Changing `expr` in the middle of a line is safe: the mouth goes on talking.
- **The mood colours the spoken mouth** (`moods` and `mood` in expressions.json): flat, smile, smirk, frown, snarl
  (wide, teeth, corners down), gasp. A new expression needs a row in `mood`.
- After a line the speaker keeps a closed mouth until the next `expr` or `mouth` key, so key the face that follows.
- **Blinks** are automatic, four frames, and never touch the mouth. A calm change hides behind a blink (brows and
  eyes swap while the lids are shut); the expressions in `snap` (shock, scared, small_surprise, angry_yell,
  yell_happy) hit on their frame without one.
- Silent characters act with the same two channels: keep `eyes`/`brows` and change only `mouth` (a smirk, a
  swallow), or the other way round, instead of swapping the whole `expr`.
- A feature sprite is drawn for the **screen-left** eye (its nose side is the right edge); the engine mirrors it for
  the other one. A sprite drawn the other way turns anger into sorrow.
- The narrator is off screen: only `speaks` moves a mouth to words.

```ts
// "A bomb that doesn't even explode? Get out of my tent." Two changes; the mouth needs no key at all.
{ id: "captain", expr: "smug", speaks: [[40, 50]], keys: [
  { at: "w45-1", expr: "shock" },        // "explode?": eyes snap wide
  { at: "w46-1", expr: "angry_yell" },   // "Get out": brows slam down
] }
```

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
| curious | wide dots | one high arc | small o | leans in 6: a puzzled question, not anger |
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
| asleep | closed lines | flat | smile | sleeping: a zzz rises, upright whichever way the head lies; key `mouth_o_small` for 24 frames on each snore |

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

Crowds and armies sit in the same light as the cast (`cutout/crowdShade.ts`): the scene tint with the cards'
normalisation, the shadow floor where a cast shadow falls on them (they receive shadows, so rear army rows sit in the
front rows' shade), the torso gradient toward the sun side and the lavender far side. Banners take the same light.
Never tint a crowd by hand in a shot. Check: V3WorldTest 4 (aerial diggers) and 9 (army in golden light).

### Drawn characters (the default since 2026-12-16)

Generation costs time and tokens and the drawn CID cast of dune_x_cid read as well as the generated Paul, so the
parts of a new character are drawn in code, in the episode's `assets_src/v4/<slug>/draw_parts.py`:

- torso: `torso(name, paint)` on the 400 x 730 can outline, or your own silhouette (the mascot's tee over shorts
  with two leg openings, 760 tall); flat costume paint, ink lines 3-6 units, no sleeves, no shine.
- hair: `hair(name, colour, strand, outer, inner, strokes, brim)`: contours in head radii (+y down) on the 620 px
  stand-in (head radius 260), strand strokes, the outline round the union; writes `headwear.json` meta. For
  detailed hair build it from tapered locks (`lock(spine, width)`, as `wavy_paul`): each lock its own shade and a
  thin ink edge, back to front, over a dark base cap; a canvas taller than 620 when the crown stands high.
- moustaches and glasses: raw extras on magenta (`moustache`, `glasses_rect_black` in dune_x_cid's draw_parts.py, branch `video/dune_x_cid`), ingested by
  `prepare_cutouts.py` like generated ones (request.json entries of type "extra").
- the face in the recipe: `skin` [r, g, b] (default white), `head.jaw` {cheek, w, y, chin, drop, sharp} (the
  variable jaw, head radii; w 0.82 chin 0.34 is a soft one). A corner wider than the cheek (w > cheek) reads as
  jowls, a fat face. A chiselled jaw (the mascot, from the user's reference): straight sides (cheek = w = 1.0), the
  corner low (y 0.8), a short diagonal to a wide flat chin (chin 0.58, drop 1.15) and `sharp: 1` (crisp corners;
  default 3 rounds them), with `head.h` 1.1 and a shallow `sink` 0.1 so the chin sits on the collar.
  `head.cleft` true: a short chin crease; `head.chinLines` true: two ink ticks down onto the chin corners (the chin
  reads as a block).
- a head that must match a reference exactly: `head.outline`, the right half traced from the picture as points
  (x by the head's half width, y by its half height, +y down) from the top centre round to the bottom centre, with
  `head.h` = half height / half width (`cut`, default 0.1, crisps the corners). It replaces the circle and the
  jaw. Measure the reference per row (the white face's extent plus the ink) rather than guessing; the mascot's head
  was traced from the user's reference this way.
- after recomposing cards, bundle again before rendering: the bundle carries its own copy of `public/`.
- bare arms and legs (a tee, shorts): `limbs: { width: 1.5, color: "#f4f3ef" }` in cast.ts.

Run `python3 assets_src/v4/<slug>/draw_parts.py assets_src/v4/<slug>/parts`, then `compose_card.py make --slug <slug>`.
Generated parts stay for what is hard to draw (creatures, realistic props).

- a back view for over-the-shoulder frames: `torsoBack` in the recipe (a second torso drawing on the same outline); the key
  `view: "back"` then shows it. Only for a bald head (the head is the same from both sides). Cards always face the lens, so
  keep the camera on one side of the action and turn the character, never the camera.
- a hat with its own face: draw the hat once per face on one silhouette, give each a recipe, and swap with the key
  `hat: "<id>__hat"`; talk = wide / half-open art from the loudness in `_env.json` (voldemort_in_mirzapur `hatTalk`).

### The channel mascot

`mascot` (assets_src/v4/light_demo: recipes.json, draw_parts.py): Paul Atreides' hair (`hair_wavy_paul`, built
from tapered locks by `lock()`: crown parted in the centre, curtains curling into two forehead lobes, side locks
that hook in or flick out, a shade per lock, strands and shine streaks), a head traced from the user's
reference (`head.outline`, h 1.16: widest at the cheekbones, near-straight sides, crisp corners low down, a long
shallow diagonal to a wide flat chin, chin lines and a cleft) on the taller body the user prefers (`tee_shorts_zz`
400 x 760 units, torsoW 1.15, torsoH 0.9, sink 0.1; the reference's short body was tried and turned down), a red crew-neck
tee (#E82728, the channel red) with the channel's ZZ logo on the chest (`tee_shorts_zz`; `logo_zz.png` is the
user's logo with its red keyed out), navy shorts, bare white limbs. Cast entry:
`{ card: "mascot", limbs: { width: 1.5, color: "#f4f3ef" }, torsoNoMirror: true }` (torsoNoMirror keeps the
logo readable when he faces left). He appears in every long-form video; promote him to the library with the next
video's phase 11.

### Relight (real light on drawn parts)

`relight: true` on the episode (or `CharacterDef.relight`) gives every part a normal map inferred from its own
silhouette when the art loads (`cutout/textures.ts normalMapOf`: a rounded bevel). The head is a flat face with a
thin rolled rim (`HEAD_RIM` 0.22 of the radius, `cutout/Cutout2D.tsx`): a full dome put the whole jaw in shade
under a lamp above or behind and read as a beard (user, 2026-12-18), so the shade is a thin crescent on the outline. The card
shader (`look/cardshade.ts` RELIGHT) then shades each part from the sun or moon and from every lamp, lantern
and spot, where they are: a cool form shadow away from each light (`uRelitFloor` 0.55), cast shadow = form
shadow, a highlight on the edge that faces each light, and lamp light up to ~1.5 x the albedo. Eyes, mouth and
moustache take the head's normal where they sit (flat in the face, rolling only inside the rim). Cards also cast their cut-out shadow from point lights
(`cardDistanceMaterial`). Off by default, so older episodes render as before. Check: `V4LightDemo` vs
`V4LightDemoBefore` (16:9, 5 s, day sun sweep and a night with a lamp post, a sign light and a lantern).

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
