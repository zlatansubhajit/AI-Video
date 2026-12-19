# World

Code: `src/engine/v3/world/`. Soft-shaded `MeshStandardMaterial` (roughness 0.85-0.95 for architecture/terrain;
0.35-0.65 allowed for metallic/tactile hero 3D props like swords, bombs, teacups and instruments, once 3D hero props exist), real-world
scale textures from the asset library, one shadow-casting sun plus cool hemisphere fill and practical point
lights, **no ink outlines**.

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
| phulera | phulera | [0.9,0.55,5.6] → [0,1.2,1.4], 36 (low hero) | [0,1.3,7.8] → [0,1.25,2.4], 38 | yard [0.5,1.4,2.4] → [-0.1,0.9,-1.8], 36; tank hook [1.5,1.2,7] → [4.5,11.5,-9], 44; reverse [-0.35,1.75,-4.7] → [0.15,0.95,0], 42 |
| haveli_courtyard | haveli_courtyard | [-0.2,1.45,4.2] → [-0.26,1.42,1.0], 31 (`apparate_spot`) | [0.2,2.25,5.6] → [0.05,1.86,-0.8], 47 | over the gate [0,6.8,10.2] → [-0.3,0.9,0.3], 44; gym [1.55,1.45,4.3] → [3.2,1.35,1.4], 42 |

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
`to` (eased); `trail: true` leaves red dashes. `{ type: "mark", text, size, from }` pops painted text in; with
`bg` and `flat` it patches flat art (new digits on a check); with `wipe` and `until` a blank cover wipes off
left to right (a word writing on). `{ type: "globe", at, radius }` is a spinning 3D desk globe.
**Variants:** `bank_lobby_b` is a second bank (green walls, revolving door at `BANK.door`). `macro_tabletop` at
night is a motel room (wallpaper, blinking VACANCY neon). Farm `state: { neighbor: true }` adds the next-door
cottage and porch (`neighbor_deck`, `neighbor_mat`, `neighbor_steps`) and a red mailbox by our porch steps.
**Cliff top:** plateau ending in a rock cliff at z = -6 over a valley (backdrop `cliff_top_backdrop`); checked
picnic cloth at `cloth` (0,0,0.3); seat boulders behind `seat_left` (-0.55,0,0.3) and `seat_right` (0.6,0,0.3)
(hip height for `sit_rock`); `princess_rock` (-1.5,0,-1.3); plinths `CLIFF.plinths` (top y 0.96); bare `outcrop`
(-2.6,0,-4.5); a crooked tree sways. A backdrop named `<location>_backdrop` in the episode assets loads for any
location.
**Phulera** (north Indian panchayat yard, golden afternoon; `PHULERA` in anchors.ts): dirt road along x at z 0.5..4.5 (`road_mark` (0,0,1.4)), packed yard z -5.5..0.5; table `phulera_table` (0,0.75,-1.4) with red plastic chairs `chair_sachiv` (0,0,-2.0), `chair_pradhan` (-0.8,0,-1.3), `chair_vikas` (0.8,0,-1.5) (seated actors at floor level); office front wall z -5.5 (x -5..5, 3.6 m) with a veranda slab (bottom y 2.62) on columns x +-3.2, a painted board, hand pump (-2.8,0,-0.6), neem (-4.8,0,-2.5), broken solar `streetlight` (2.0,0,0.9); water tank on a four-leg stand at (4.5,0,-9), `tank_top` (4.5,11,-9); across the road (+Z) wheat and mustard fields, boundary at z 6.8, houses (-7,0,13) and (8,0,16), peepal (4.5,0,10). Trees, the solar panel and bunting move on the frame and `state.gust`.
**Haveli courtyard** (a carpet merchant's haveli, north India; `HAVELI` in anchors.ts): every camera looks toward -Z; courtyard z -2.4..6, three cusped arches at z -2.6, veranda floor y 0.3 with the armchair `kaleen_chair` (0,0.3,-3.9), gallery above with hung carpets and pigeons; `apparate_spot` on the rangoli, `tulsi_spot`, `munna_pillar`, `haveli_gym`. The side walls cast no shadow: key the sun from behind the camera (az -128, el 36). Objects: `apparate` (black smoke column, `full`, `burstAt`), `flying_carpet` (`openAt`, `riseAt`), `beam` with `aim`, `fizzleAt`, `lamp` and `hand: "tip"` (a wand); a moving prop takes `spin` (turns). A thrown prop: `linear: true`, and a GLIDE with `ease: "linear"` over the same frames keeps it in frame.
**Cockpit:** `cockpit` location; captain's seat at `COCKPIT.seat` (seated actor facing 1), instrument panel and a
wraparound windscreen over the moving ocean; hero [-1.5,1.4,2.9] -> [0.15,1.05,-0.45], 36.

**Named places** for actors and objects: `sign`, `porch_chair`, `porch_deck`, `porch_steps`, `windmill`,
`gazebo`, `table`, `hole:<id>`.

**State per shot:** `state: { fieldTilled: 0..1, harvest: true, holesHidden: true }`. Episode level:
`signText` ("LINE ONE\nLINE TWO") and `priceText` (porch price board).

## Light presets

| `light` | sun | sky (top → horizon, 4 stops in `LIGHTS3`) | use |
|---|---|---|---|
| day | warm white, high | `#4284d3` → `#c9d5f0` | default |
| sunrise | peach, low key behind the subject, pale airy sky | `#7fa6e0` → `#ffd9a8` | dawn / payoff progression |
| golden | warm, low | `#8c78c4` → `#ffd08a` | afternoon / standard exterior |
| overcast_bright | cool, soft | `#9fbfe0` → `#e6eef7` | flat, tired scenes |
| night | blue moon, stars, glowing windows | `#2c467e` → `#3d5890` (slate blue) | night; pair with practical `PointLight` lanterns/fires |
| dusk | sun on the horizon, lamps lit | `#365296` → `#ff9a5c` | between golden_drama and night |
| interior_warm | dim warm base, lilac fill; the room lamps are the key | n/a | indoor locations (Indoor light rule below) |
| golden_drama | very low orange sun (8 degrees), dark violet/indigo fill, deep shadow side on the cards | `#3f6cc0` → `#ffb070` | the punchline close-up; pair with `vignette: 0.7` |

### Lighting rules (v4.1, MOTION.md)

- **Warm-vs-cool separation:** Never bathe an entire exterior in flat, uniform orange-beige haze where sky,
  ground, walls and armor merge together. Always pair a warm directional key/rim (sun, lantern, campfire) with
  a cool hemisphere/ambient shadow fill (slate blue, indigo or violet) so silhouettes pop cleanly.
- **Practical light pools:** Every lantern, torch, brazier or campfire must emit a real local `PointLight` plus
  a soft additive glow sprite that illuminates nearby walls, ground and character rims — never an unlit flat
  orange sphere.
- **Grounded character shadows:** Every grounded character and crowd cutout must sit over a soft dark radial
  contact-shadow decal (`y = 0.01`) and receive scene lighting tint/rim so characters never look pasted onto
  cobblestone or dirt floors.
- One light mood per setup; characters always take the scene tint. Exteriors default to `golden`, not `day`:
  the warm low sun reads as "film", flat noon reads as "default".
- Save the most dramatic light for the main line: `light: "golden_drama"` plus `vignette: 0.7` (0..1, darkened
  frame edges) on that one setup, with the camera gliding to head and shoulders.
- **Follow the light arc:** Time passing and rising stakes are shown by the light evolving across acts, not a
  caption: `night` -> `sunrise` for overnight waits, or `golden` -> `golden_drama` as tension peaks. Use
  `then: { at, light }` for hard switches (lamp/alarm) and `then: { at, light, fade: 30-60 }` for smooth
  in-setup shifts. Flashbacks enter and leave through `out: { type: "dip_black" }`.
- Lantern-lit actors at night: `lit: true` / `lantern: true`.

### Preset palette rules (v4.2, measured against LOOK_TARGETS.md)

These live in `LIGHTS3` (`world/lights.ts`); a new or retuned preset follows them, an episode never patches them.
- **The light carries the hue, not the albedo.** Low-sun presets set `sat` (world albedo saturation, 0.75 for
  golden) so grass and walls take the sun's colour instead of staying daylight green. Characters are not affected.
- **Warm key, violet fill:** golden sun `#ffb878`, fill `#b0a4e4`. A blue-grey fill turns sunset shade grey.
- **Painted backdrops take the air colour:** `haze` (golden 0.4, sunrise 0.3, golden_drama 0.45, dusk 0.5) washes
  the backdrop toward the fog colour, so a daylit painting reads as sunset distance. Day leaves it at 0.
- **Grade last, gently:** the grade fixes tone (lifted shadows, mids), never hue. Pushing hue in the grade tints
  the white heads.
- **Per-preset fit (2026-12-05, V3WorldTest):** day: sun 2.2, fill `#c6cdf5` at 1.5, `cool` 0.65 (shade
  pulled toward the lilac fill, not brown), `sat` 1 (below 1 the day turns muddy: vivid fell to 0.02 at 0.8), day
  grade mids 0.6. Night: a slate sky (`#3d5890`, C* about 33), never a saturated royal blue (vivid doubled to 0.49);
  night grade highlights lifted (0.78 / 0.94) so lamps and heads stay bright. Sunrise: a low key behind the
  subject (`key` az 25, el 14) like golden, `sat` 0.85, golden grade at 0.6: a front-lit sunrise washes out.
  golden_drama and dusk met their bands unchanged (dusk p50 about 33: darker than sunset, brighter than night).
- **Indoor light (2026-12-05, V3WorldTest 6 bank, 7 hab, 8 FBI office):** the room's own lamps are the key;
  `interior_warm` is only the base (sun 1.3, lilac fill `#c4c0ea` at 0.85, `cool` 0.6, `sat` 0.9). A room
  `PointLight` sits about 2 m from the heads at 10-20 cd (bank chandeliers 10, hab key 20), a desk lamp at 0.3-0.5 m
  at about 9. Lamp light gets a soft knee in the engine: world surfaces unchanged up to 0.8 and never above 1.5
  (`shade.ts`), a card's summed lamp light unchanged up to 0.25 of the albedo and never above 0.6
  (`cardshade.ts`), so a lamp beside paper or a head reads as light, not a white blob. Do not raise a room light
  to brighten a dim room: lower the grade or add a second lamp. Interiors measured: bank L* p50 57, hab 64 (white tent),
  FBI 38 (a dark office lit by one lamp on purpose). No environment map: twoTone zeroes indirect light.
- **Light shafts (2026-12-05, V3WorldTest 10 low sun, 11 FBI window):** the reference shows light as visible
  shapes: a fan of soft rays around a low sun, cones under hanging lamps and spotlights, beams through windows.
  Sun rays are automatic: every preset with the sun below 20 degrees draws them with the disc and halo
  (`lights.ts` `rays`), so a low-sun shot should frame the sun over a low horizon (farm hills, open sea);
  a tall backdrop or wall in front of it hides disc and rays. Lamps and windows take `lightShaft(from, to, r0, r1,
  color, k, sides)` from `world/Vfx.tsx`: 32 sides for a round lamp cone (k about 0.2, beside a real
  SpotLight as in the dark alley), 4 sides for a window beam (k about 0.35, the window's light colour, slanting
  down 40-60 degrees so the camera sees its sides, not its end). One shaft per room or street, where the eye
  should go; the shaft is the light's shape, not a light, so it brightens nothing.
- **No ink outlines on the world (A/B 2026-12-05, V3WorldTest 0-9):** world ink (`toggles.ink`, QA switch
  `qa_stills.mjs --props '{"ink":true}'`) scratches up trees, grass tufts and cloud rims, speckles aerials and
  pulls the shadow end down (L* p2 7.8 -> 3.8, reference 8.6), vivid share 0.151 -> 0.138. The reference
  world has no outlines. Keep it off.
- **Check a preset on stills with `scripts/v4/look_metrics.py`** against the LOOK_TARGETS pass bands, not by eye.

### Surfaces

Every world surface is painted in code (`world/painters.ts`): flat colour fields, thin soft joints, broad soft
variation, no outlines and no photo noise. A new surface gets a painter, not an image file: same tile size in
metres as its `textured()` uses, every random element drawn through `wrapX`/`wrap2` (or whole-cycle sines) so it
tiles, and its mean colour close to the old image's so set tints still hold. 3D kit models: `MODELS.md`.

### Mandatory exterior horizon & atmosphere rig

Every exterior location MUST include all three layers so the ground never terminates in a hard straight line
against an empty void:
1. **3D skydome gradient** with drifting soft cloud layers and a sun or moon disc (subtle bloom).
2. **Distant silhouette terrain ring** (layered low-poly mountains, rolling hills, ridges or treelines around
   the full visible perimeter, 80-220 m out).
3. **Distance fog** (the scene fog in `lights.ts`, a linear `THREE.Fog`: tune its colour and near/far) colour-matched to the lower horizon band so terrain, distant
   structures and clouds blend seamlessly.

## Moving and practical lights (2026-12-16)

- `keyTo: { az, el }` on a shot turns the key light from `key` to there over the setup, eased: a time-lapse sun
  whose cast shadows swing (relit characters turn their lit side with it).
- Object `{ type: "lamp", at, color, intensity, distance, shadow, post, to, via, from, until, swing, on, bulb }`
  (`world/Lamp.ts`): a bulb, a halo and a point light that lights the set and the cast and (shadow, default true)
  casts shadows; `post` stands a fixed lamp on a street-lamp post; `to`/`via` move it between `from` and
  `until`; `swing` (radians) hangs it like a lantern; `on` switches it on with a stutter. A street lamp is
  about 22 at 10 m, a sign light 14 at 7 m. Put lamps behind the cast so their shadows fall toward the lens.
- An actor with `lantern: true` carries a moving warm light.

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

**Effects that read (MOTION.md):** every plot action gets a 3D world-scale effect at least 10 % of the frame,
coloured by meaning. Poison = three glowing green drips into the cup, a small green `flash` 6 f later, green
`steam` 3 f after that. Scale effects to the shot: a macro wants `scale` 0.05-0.2, a medium shot 0.15-0.5, a
wide army/crowd beat 0.8-2.0 (rising dust plumes, fluttering banners, volumetric smoke/embers, ground cracks).
A single small white puff or 2D comic sticker is never enough for a plot point. A `flash` also lights the
ground, cloth and rocks around it in its colour (not the cards).

**Soft volumetric beams (no hard cones):** Spotlights, god-rays and dramatic shafts MUST use an additive
Fresnel-faded cone shader with soft edge falloff — never a solid or flat-alpha geometric triangle slicing
across a character's face.

**The world reacts, not icons.** Before reaching for a floating mark (`?`, `X`, sparkle) or 2D clipart sticker,
make the set answer the line: a gust and dust off the rocks when the camera whips to an empty spot, dust clouds
under marching or fleeing troops, dust shaking off busts on an insult, a light fade as tension builds. Keep
marks for what the world cannot show (a logic step being crossed off).

**Cutaways stay in the world.** An explanation insert, analogy or internal-thought visualization (e.g., an
exploded mechanism, ghosted ambush silhouettes, or props demonstrating a trap) is staged on a surface or
vantage point of the **same set** with the active world behind it — never by jumping to an unrelated blank
location or anachronistic alley. Use a separate macro location only when the story genuinely leaves the place.

**Fill the frame in depth.** A vertical frame has three zones: foreground ground with detail (rocks, flowers,
tufts, wheel-rutted path edges) in the bottom 15-25 %, the characters with human-scale props in the middle, and
something tall (trees, gates, columns, banners, cliffs) rising into the top third. A wide shot with half the
frame bare ground needs set dressing, not a different angle.

## Crowds and armies

- Every crowd or instanced army must render from a baked atlas of **at least 10-16 distinct character
  variants** (mixing 4+ hats/helmets, 3+ armor/outfit palettes and 4+ simple readable faces). Blank-head
  1-clone grids are banned and fail QA.
- Break rigid rows with deterministic seeded X/Z stagger, +/- 8 % height/scale jitter, and phase-offset
  marching or swaying motion.
- Moving or retreating crowds must emit scale-matched `dust` plumes behind them so mass motion reads as
  physical weight rather than a sliding flat sheet.

## Background motion

Only these move on their own, all on the global frame: windmill wheel, clouds, chimney smoke, plant sway,
grass tufts (every `*grass_tuft` card sways, and leans with each gust), bunting, banners, lantern flicker,
crowd actions, hole growth, the cliff tree. Adding anything else that wiggles reads as a bug. Wind is keyed,
never random: `gusts` at plot turns (a reveal, a yell, the poisoning).

## Set pieces

Cottage, Porch, Sign, Windmill, Fences, Sunflowers, Corn, Pumpkins, Trees, Hills, Clouds, Smoke, Backdrop,
TownSquare, Tabletop, Plow, Barn, Ground, DigHoles. `WorldKit.tsx` assembles them into locations.
GLB models from free kits (cars, buildings, street props) are placed with `put()`: see `MODELS.md`.

## Set-builder recipe (new location)

1. Read its concept sheet (`assets_src/v4/<slug>/raw/<location>_concept.png`): layout, palette, key shapes.
2. Block it out with primitives in metres (a character is 1.8 m tall). Helpers in `materials.ts`: `box`, `rod`,
   `shadowed`, seeded `rng`; `Piece = { root, update?(ctx) }`. Add bevels, eaves, buttresses, timber framing
   or trim ledges so buildings never read as bare 90-degree boxes.
3. **Texture every major surface** with library or new textures at real-world scale (`mats.textured(id, tint)`;
   UVs in metres per repeat) plus roughness/bump maps. Ban raw flat untextured colours on walls, roofs and
   roads, and ban jarring off-palette neon/magenta trims. Flat colours (`mats.flat`) are strictly for tiny
   hardware accents. Feather road/path edges with decals, wheel ruts, pebbles and grass tufts instead of sharp
   rectangles over repeating ground tiles.
4. Soft shading only: `MeshStandardMaterial`, no outlines, cast and receive shadows. Add local `PointLight` +
   glow sprites to any visible lanterns, torches or fires.
5. **Wire the exterior horizon rig** (skydome + distant silhouette hills/mountains/treeline ring + horizon-
   matched scene fog in `lights.ts`) so the ground plane never ends in a hard line.
6. Add 2-3 slow background motions driven by `ctx.frame` (the global frame).
7. Add the location to `WorldKit.tsx` (`LocationId`, `setOf`, `buildLocation`), its named places to
   `anchors.ts`, its id to `LOCATIONS` in `scripts/v3/script_build.py`, and a row to the table above with hero,
   wide and aerial cameras. A backdrop is picked up by `buildBackdrop(mats, "<location>_backdrop")`.
8. Render a test still (copy the pattern in `src/engine/v3/qa/WorldTests.tsx`) and compare it with the concept
   sheet — checking horizon blend, warm-vs-cool contrast, texture scale and grounded shadows — before writing
   shots. Commit as `v4-engine: <location>`.

QA compositions: `V3StyleTest` (one frame: sign scene), `V3WorldTest` (frames 0-4: farm, porch, town square,
night farm, dug-field aerial), `V3PoseTest` (actions and expressions).
