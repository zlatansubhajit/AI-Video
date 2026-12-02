# World

Code: `src/engine/v3/world/`. Soft-shaded `MeshStandardMaterial` (roughness 0.9, no metalness), textures from the
asset library at real-world scale, one shadow-casting sun plus hemisphere fill, **no ink outlines**.

## Locations and anchor cameras

`location` on a shot picks a set. `porch` and `macro_ground` are the farm set framed differently.

| location | set | hero camera (pos → target, fov) | wide | aerial / other |
|---|---|---|---|---|
| farm | farm | [-0.9,1.35,3.0] → [-0.9,1.2,0.45], 32 | [0,1.8,9.4] → [0,0.85,1], 38 | [0,19,21] → [0,0,4], 50 |
| porch | farm | [7.3,1.45,-1.6] → [7.2,1.15,-5.4], 40 | [3.2,2.3,7] → [6.8,1.1,-4.5], 44 | |
| macro_ground | farm | [0.22,0.34,1.8] → [0.22,0.34,0.35], 36 | | closer: fov 24 |
| town_square | town_square | [0,2.0,2.6] → [0,1.75,-2], 32 | [0,1.7,6.4] → [0,1.5,-2], 40 | |
| macro_tabletop | macro_tabletop | [0,1.5,1.15] → [0,0.82,0], 34 | | |
| bank_lobby | bank_lobby | [-2.3,1.35,2.9] → [0.15,1.1,-0.1], 34 (window `bank_window`) | [-2.4,2.4,7] → [-1.5,1.2,-1], 42 | teller side: [2.1,1.4,-2.8] → [0.9,1.1,-5.2], 34 |
| fbi_office | fbi_office | [0.2,1.4,1.6] → [0.15,1.25,-1.35], 28 (`fbi_desk`) | [-0.2,1.5,2.9] → [0,1.2,-1.2], 36 | |
| mailroom | mailroom | [0.9,1.3,1.3] → [0.6,1.1,-1.4], 32 (`mail_table`) | [-0.4,1.8,5] → [0,1.4,-2], 40 | slot CU: `mailSlot(city)` + [0.1,0.45,1.3] |
| plane_cabin | plane_cabin | [0.12,1.35,-4.4] → [0,1.2,-7], 30 (aisle) | [0.3,1.7,0.2] → [0,1.1,-6], 38 | window seat `cabin_seat` |
| cliff_top | cliff_top | [-0.35,1.15,2.8] → [-0.55,0.95,0.3], 32 (seat_left) | [1.4,4.6,12.5] → [-0.6,0.4,-2.2], 44 | |

**Farm layout** (metres; a default camera looks toward -Z, +X is screen right): sign (0,0,0) facing +Z; cottage
(7.5,0,-9.5) with porch reaching z=-4; front fence at z=-0.3 from x=3.4 to 12 (gap 6.5-7.6); windmill
(13,0,-15); barn (-13,0,-22); back fence z=-8; trees z=-30 to -45; hills 90-190 m; dig field x -18..18,
z -2..25.

**Town square:** octagonal gazebo at (0,0,-2), floor 0.5 m, radius 2.2; brick fronts behind; bunting.
**Macro tabletop:** plank table top at y=0.75.
**Bank lobby:** counter along z at x=0.4 (top 1.05), customers on -x, tellers on +x, windows at z 0, -2.6, -5.2.
**FBI office:** desk top 0.78 at z=-0.6, cork board back-left, blinds back-right. **Mailroom:** pigeonhole wall
at z=-3 with city labels (`MAIL.cities`), sorting table at z=-0.9. **Plane cabin:** aisle along z, seat pairs at
x=+-1.05, rows `CABIN.rows`. Seated actors: `count_coins` (seated by default) at floor level.
A world prop that moves must be held, thrown or falling: no vial floating up, no goblets sliding on a table.
A `mark` with `?`, `X` or `!` is banned (the build warns); paint a world sign or let the set react.

Moving props: `{ type: "prop", ..., to, via?, from, until, trail? }` slides the card from `at` through `via` to
`to` (eased); `trail: true` leaves red dashes. `{ type: "mark", text, size, from }` pops painted text in ("?" over
something); with `bg` and `flat` it patches flat art (new digits on a check); with `wipe` and `until` a blank
cover wipes off left to right (a word writing on). `{ type: "globe", at, radius }` is a spinning 3D desk globe.
**Variants:** `bank_lobby_b` is a second bank (green walls, revolving door at `BANK.door`). `macro_tabletop` at
night is a motel room (wallpaper, blinking VACANCY neon). Farm `state: { neighbor: true }` adds the next-door
cottage and porch (`neighbor_deck`, `neighbor_mat`, `neighbor_steps`) and a red mailbox by our porch steps.
**Cliff top:** plateau ending in a rock cliff at z = -6 over a valley (backdrop `cliff_top_backdrop`); checked picnic cloth at `cloth` (0,0,0.3); seat boulders behind `seat_left` (-0.55,0,0.3) and `seat_right` (0.6,0,0.3) (hip height for `sit_rock`); `princess_rock` (-1.5,0,-1.3); plinths `CLIFF.plinths` (top y 0.96); bare `outcrop` (-2.6,0,-4.5); a crooked tree sways. A backdrop named `<location>_backdrop` in the episode assets now loads for any location.
**Cockpit:** `cockpit` location; captain's seat at `COCKPIT.seat` (seated actor facing 1), instrument panel and a
wraparound windscreen over the moving ocean; hero [-1.5,1.4,2.9] → [0.15,1.05,-0.45], 36.

**Named places** for actors and objects: `sign`, `porch_chair`, `porch_deck`, `porch_steps`, `windmill`,
`gazebo`, `table`, `hole:<id>`.

**State per shot:** `state: { fieldTilled: 0..1, harvest: true, holesHidden: true }`. Episode level:
`signText` ("LINE ONE\nLINE TWO") and `priceText` (porch price board).

## Light presets

| `light` | sun | sky (top → horizon) | use |
|---|---|---|---|
| day | warm white, high | `#3d8fe0` → `#a9d6f5` | default |
| sunrise | orange, low, long shadows | `#7fb6ea` → `#ffd9a8` | dawn |
| golden | warm, low | `#5aa0e6` → `#ffe0b0` | afternoon |
| overcast_bright | cool, soft | `#9fbfe0` → `#e6eef7` | flat, tired scenes |
| night | blue moon, stars, glowing windows | `#0b1640` → `#24407a` | night; give actors `lantern: true` |
| interior_warm | warm key and fill | n/a | indoor locations |
| golden_drama | very low orange sun (8 degrees), dark violet fill, deep shadow side on the cards | `#3f6cc0` → `#ffb070` | the punchline close-up; pair with `vignette: 0.7` |

### Lighting rules (v4, MOTION.md)

- One light mood per setup; characters always take the scene tint. Exteriors default to `golden`, not `day`:
  the warm low sun reads as "film", flat noon reads as "default".
- Save the most dramatic light for the main line: `light: "golden_drama"` plus `vignette: 0.7` (0..1, darkened
  frame edges) on that one setup, with the camera gliding to head and shoulders.
- Time passing is shown by the light, not a caption: `night` for "years of practice", flashbacks entered and
  left through `out: { type: "dip_black" }`. A mid-shot switch: `then: { at, light }` (a cut in the light:
  alarm, lamp); a change of time or mood inside a setup: `then: { at, light, fade: 30-60 }` blends the two
  presets. Let the light follow the story arc: sink `golden` -> `golden_drama` as the stakes rise (the drink,
  the fall) and fade back when the tension releases.
- Lantern-lit actors at night: `lit: true` / `lantern: true`.

## Holes

```ts
holes: [ { id: "H1", at: [-1.8, 3.4], r: 0.45, digStart: "w23-2", dur: 102 } ]   // episode level; or digEnd
```

Growth is a function of the global frame, so a hole continues across cuts and stays until `hideFrom` or
`state.holesHidden`. For a crowd of holes use `scatterHoles` (see `examples/no_treasure_sign/shots.ts`):

```ts
scatterHoles("M", 60, { bounds: { x: [-15, 15], z: [-2, 20] }, digStart: [0, 50], duration: 144, seed: 17, avoid: FARM_KEEP_OUT })
```

## Objects, effects and callouts on a shot

```ts
objects: [
  { type: "gold_rock", at: [0.22, 0, 0.35], scale: 1, peelAt: "w117" },     // paint flakes off to grey stone
  { type: "coin_rain", at: "table", from: "w152-18", count: 40, height: 0.5, spread: 0.22 },
  { type: "plow", at: [0, 0, 5], with: "farmer", breakAt: "w141", bounce: true },
  { type: "prop", id: "prop_shovel", at: [1, 0, 2], length: 1.2, turn: 30, flat: true },
  { type: "lantern", at: [0.5, 0, 1] },
],
vfx: [ { kind: "dust", at: "+4", pos: [0, 0, 1], every: 10, count: 3, scale: 1.2 } ],  // nails clods rocks splinters dust sparkle steam spark flash
gusts: ["w32"],                                   // wind gusts peaking at these anchors: the tree leans and shakes
callouts: [ { text: "$2", at: "w95" } ],
```

v4 additions: every `vfx` kind takes `color` (chunks too: red pepper flecks, green poison fumes); `drip` objects take
`color` (glowing drops) and `count`; world props take `gone` (hidden from an anchor: picked up, eaten).

**Effects that read (MOTION.md):** every plot action gets an effect at least 10 % of the frame, coloured by meaning.
Poison = three glowing green drips into the cup, a small green `flash` 6 f later, green `steam` 3 f after that.
Scale effects to the shot: a macro wants `scale` 0.05-0.2, a medium shot 0.15-0.5. A single small white dust
puff is never enough for a plot point. A `flash` also lights the ground, cloth and rocks around it in its colour
(not the cards).

**The world reacts, not icons.** Before reaching for a floating mark (`?`, `X`, sparkle), make the set answer the
line: a gust and dust off the rocks when the camera whips to an empty spot, dust shaking off the busts on an
insult, a light fade as tension builds. Keep marks for what the world cannot show (a logic step being crossed off).

**Cutaways stay in the world.** An explanation insert (props, a demonstration, an analogy) is staged on a
surface of the same set (the picnic cloth, a crate, a bench) with the set behind it, not on a separate blank
location. Use a separate macro location only when the story leaves the place.

**Fill the frame in depth.** A vertical frame has three zones: foreground ground with detail (rocks, flowers,
tufts, a path leading in) in the bottom 15-25 %, the characters with human-scale props in the middle, and
something tall (trees, a column, a cliff, banners) rising into the top third. A wide shot with half the frame
bare lawn needs set dressing, not a different angle.

## Background motion

Only these move on their own, all on the global frame: windmill wheel, clouds, chimney smoke, plant sway,
grass tufts (every `*grass_tuft` card sways, and leans with each gust), bunting, lantern flicker, crowd actions,
hole growth, the cliff tree. Adding anything else that wiggles reads as a
bug. Wind is keyed, never random: `gusts` at plot turns (a reveal, a yell, the poisoning).

## Set pieces

Cottage, Porch, Sign, Windmill, Fences, Sunflowers, Corn, Pumpkins, Trees, Hills, Clouds, Smoke, Backdrop,
TownSquare, Tabletop, Plow, Barn, Ground, DigHoles. `WorldKit.tsx` assembles them into locations.

## Set-builder recipe (new location)

1. Read its concept sheet (`assets_src/v4/<slug>/raw/<location>_concept.png`): layout, palette, key shapes.
2. Block it out with primitives in metres (a character is 1.8 m tall). Helpers in `materials.ts`: `box`, `rod`,
   `shadowed`, seeded `rng`; `Piece = { root, update?(ctx) }`.
3. Texture every surface with library or new textures at real-world scale (`mats.textured(id, tint)`; UVs in
   metres per repeat). Flat colours (`mats.flat`) only for trim and small parts.
4. Soft shading only: `MeshStandardMaterial`, no outlines, cast and receive shadows.
5. Add 2-3 slow background motions driven by `ctx.frame` (the global frame).
6. Add the location to `WorldKit.tsx` (`LocationId`, `setOf`, `buildLocation`), its named places to
   `anchors.ts`, its id to `LOCATIONS` in `scripts/v3/script_build.py`, and a row to the table above with hero,
   wide and aerial cameras. A backdrop is picked up by `buildBackdrop(mats, "<location>_backdrop")`.
7. Render a test still (copy the pattern in `src/engine/v3/qa/WorldTests.tsx`) and compare it with the concept
   sheet before writing shots. Commit as `v3-engine: <location>`.

QA compositions: `V3StyleTest` (one frame: sign scene), `V3WorldTest` (frames 0-4: farm, porch, town square,
night farm, dug-field aerial), `V3PoseTest` (actions and expressions).
