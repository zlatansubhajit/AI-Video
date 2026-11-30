# Characters

## Construction

2D flat stick figures in the 3D world, always facing the camera, lit by the scene, casting ground shadows.
Proportions in head diameters (HD; 1 HD = 0.493 m for an adult, so an adult is about 1.80 m):

- Head: a circle, off-white, a very soft shade on the side away from the light; no nose, ears or cheeks; black
  outline about 0.045 HD.
- Torso: rounded bean with a drawn outfit, about 1.25 HD tall, 0.85-0.95 wide (stout 1.05); no neck.
- Limbs: thin black lines; legs about 1.4 HD; arms about 1.1 HD ending in black dot hands.
- About 3.65 HD plus hat; kids about 2.8 HD.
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
};
```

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

Automatic behaviour: hammer, dig, pickaxe and plow throw particles on impact; hammering near the sign shakes it;
`sit_rock` at `porch_chair` rocks the chair.

## Faces

Expressions swap instantly. Land them 0-2 frames before the stressed word (`at: "w13-2"`); during emphasis change
every 4-10 frames. Blinks and breathing are automatic. The narrator is off screen: only `speaks` flaps a mouth.

| expr | eyes | brows | mouth | emote |
|---|---|---|---|---|
| neutral | dots | short | small smile | |
| smug | lidded | flat | smirk | |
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
`assets_src/v3/<slug>/overrides.json` and run `prepare_cutouts.py` again, for example
(values in pixels of the ingested PNG):

```json
{ "mayor": { "head": { "r": 150 }, "face": { "mouthY": 0.5 } } }
```

Rules for a good card: ask for no arms, no legs and no face; one flat background colour; the same line weight as
the style master. `prepare_cutouts.py` warns when the head outline differs from the target.
