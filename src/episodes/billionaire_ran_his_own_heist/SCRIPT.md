# Episode: billionaire_ran_his_own_heist
Title: How a Mastermind Tricked a Billionaire into Running His Own Heist
Voice: elevenlabs:<voice_id from config.json>
Pace: 3.7
Captions: none
Locations: casino_booth, casino_doors, vault, vault_replica, getaway_van
Music: auto

<!--
Layout (metres, a default camera looks toward -Z, +X is screen right). Built in phase 6 (## Engine needs).
casino set (locations casino_booth, casino_doors):
  security booth: desk along x at z 0 (top 0.78), leather chair BOOTH.chair (0.35, 0, 0.45); the monitor wall on the
  left wall at x -1.7 (3 x 3 screens, centre screen 1.2 m wide at y 1.6, facing +x); a desk phone at (0.05, 0.78, 0.1);
  tinted glass window wall behind the chair at z -1.6 (the booth is a closed surveillance office overlooking the
  floor, not a cubicle on it); beyond it the casino floor (z -2 .. -16): rows of slot machines with blinking tops,
  red carpet, neon signs, chandeliers; a closed grey steel staff-only door on the floor's left wall at (-3, 0, -9)
  with a small lit sign and a velvet rope (the vault stair is behind it, never shown; no open stair hole);
  the front glass doors at the far end (z -16, x -1.2 .. 1.2) onto the night street.
  front doors (casino_doors): the same doors seen from inside, CASINO.door (0.6, 0, -16) is the right leaf's push
  bar side; the street outside: a black SWAT truck with red/blue lights at (-4, 0, -22), the plain grey van across
  the street at (3, 0, -26), street lamps.
vault set (locations vault, vault_replica):
  a 5 x 7 m steel room; the round door (2.4 m) open in the back wall at z -4; cash shelves along both side walls
  (x +-2.1, five levels of banded cash bricks); the floor logo, a gold crown in a gold ring (r 0.8), at VAULT.logo
  (0, 0, -0.6); the CCTV camera high in the back-right corner (2, 2.6, -3.7) with a red LED (the feed's point of
  view); one cold white ceiling lamp over the logo (light shaft).
  vault_replica: the same room built of painted plywood with no logo (bare grey floor) and the front wall (z +3)
  missing; around it a warehouse: concrete floor, scaffold, one work light on a stand at (-2.6, 0, 3.6) with a
  warm shaft, a film camera on a tripod at REPLICA.camera (0.5, 0, 3.4), a folding prop table at (-1.7, 0, 2.6),
  a smoke machine, cables.
getaway_van set: van interior along z, benches at x +-0.65 (seat height 0.45), gear bags on the floor at
  (0, 0, -0.9), a warm dome lamp at (0, 1.5, -0.6); rear doors with two windows at z -2.2; through them, across the
  street, the casino front: neon sign, lit glass doors, the billionaire still holding the door at (0.4, 0, -24).
The feed: the monitors show a pre-rendered CCTV recording of vault_replica from the corner camera (## Engine
needs 2), synced to the global frame: quiet vault with the door shut until w44; from w44 boss_mask on a phone at the
centre, crew_a_mask and crew_b_mask stuffing banded cash into open duffel bags; on w62 boss_mask points at a bomb
on the floor (red LED blinking); on w97 the bomb blasts (orange flash, the picture whites out 3f), smoke fills it
from w103 and it stays grey with smoke. In S05 the same scene is seen being filmed.
Clue staging: the feed's floor is bare (no logo) on every frame it shows; the real vault's floor has the logo.
-->

## Cast
billionaire: billionaire, build stout, scale 1.05
boss: crew_boss_swat
crew_a: crew_a_swat
crew_b: crew_b_swat
boss_plain: crew_boss
crew_b_plain: crew_b
boss_mask: crew_boss_bare, extras ski_mask_black
crew_a_mask: crew_a_bare, extras ski_mask_black
crew_b_mask: crew_b_bare, extras ski_mask_black

## Light arc
Act I, the call (S01): interior_warm after hours on the casino floor behind the glass (neon pink and gold, slot-machine
glow); the key on the billionaire is the cool blue glow of the monitor wall from screen left; the feed is CCTV grey.
Act II, the trap (S02): the same, plus red/blue police light washing in from the far doors once SWAT arrives (w89);
on "blast" (w97) then: an orange flash from the monitor wall on his face, fading back over 20f; from w103 the
monitors go smoke-grey, so his face goes cooler and dimmer (then.fade 30), vignette 0.3.
Act III, the walk-out (S03): interior_warm lobby, the night street through the glass, red/blue flicker from the
SWAT truck on the floor and on his face.
Act IV, the discovery (S04): the real vault: interior_warm base, one cold white lamp cone over the logo (the only
shaft); darker at the edges; vignette 0.4.
Cutaway, weeks earlier (S05): the warehouse film set: interior_warm with one warm work-light shaft (the brightest,
friendliest light of the video: it is the crew's world).
Act V (S06): back in the vault, the cold lamp; then.fade 30 dimmer on "empty", vignette 0.5.
Payoff (S07): night in the van: a warm dome lamp on the crew, casino neon through the rear windows, vignette 0.7
(the most dramatic light, on the last line).

## Music arc
intrigue@w0
tension@w32
drama@w95
intrigue@w123
tension@w140
intrigue@w155
cut@w218 0.5
triumph@w219

## Engine needs
1. Sets: `casino` (locations casino_booth, casino_doors: booth, monitor wall, glass wall, casino floor with slot
   machines, neon, chandeliers, staff door to the vault stair, front glass doors, the night street with the SWAT truck and the van),
   `vault` (locations vault, vault_replica: steel room, round door, cash shelves with `state.shelvesEmpty`, the gold
   floor logo (vault only), CCTV corner camera; vault_replica adds the warehouse, film camera on a tripod, work light,
   prop table, smoke machine, and drops the logo), `getaway_van` (interior, dome lamp, rear windows onto the casino
   front). Casino props (slot machines, neon, chandeliers), cash bricks, the bomb and the film camera are built in code.
2. Security feed: a `screen` object whose texture is a pre-rendered `<id>Feed` video (vault_replica from the CCTV
   corner, the feed's own actors and VFX) sampled at the global frame; CCTV look (scan lines, cool desaturated grade,
   slight barrel, a red REC dot); the monitor wall shows it on the centre screen and the vault cameras on the rest.
   S01's GLIDE into the centre screen ends with the screen filling the frame (camera at the glass, fov matched).
3. A hinged glass door object (`door`, `openAt`, `closeAt`) whose push bar a hand key can reach (S03).
4. `ear` gesture for handF/handB (phone at the ear).
5. Helmet off: a key that takes the hat off into the hand (`hat: "hand"`: the hat part becomes a held prop, then
   `hat: null` + prop set down) (S07).
6. Bomb object with a blinking red LED; scorch-free gold logo decal; `blast` VFX (orange flash + smoke fill) for the
   feed; red/blue police light pulse (two point lights alternating) for S02-S03.

## Assets
<!-- Characters are v4.2 recipes (assets_src/v4/billionaire_ran_his_own_heist/recipes.json); new parts are in
parts.json: torsos tux_white, tactical_black, swat_vest_navy; hair hair_slick_silver; hat hat_swat_helmet.
Reused from the library: hair_short, hair_band_bun, hair_bun_lock, prop_hammer. -->

### extra ski_mask_black
Slot: glasses
Width: 2.5
Background: magenta
Description: a plain black knitted ski mask (balaclava) covering the whole head, one slim wide slot across the eyes and an oval mouth hole below it (both show the flat background), ribbed knit lines, no logo (the mouth hole and the slim slot are cut in code, 0.46 head radii apart, so the eyes and the mouth show through)

### extra mst_short_black
Slot: moustache
Width: 0.85
Background: magenta
Description: a short neat near-black moustache, slightly arched, ends trimmed short and rounded (not curled)

### prop prop_phone
Length: 0.45
Axis: center
Background: magenta
Description: a modern black smartphone seen from the front, thin gold edge, the screen lit pale blue with a simple green call icon

### prop prop_cash_stack
Length: 0.35
Axis: center
Background: magenta
Description: one thick stack of green hundred-dollar bills held by a paper band, seen at a slight angle from above

### prop prop_duffel_open
Length: 1.4
Axis: center
Background: magenta
Description: a big black nylon duffel bag lying open, its zip pulled back, stuffed with banded stacks of green cash, two grey straps

### prop prop_gear_bag
Length: 1.3
Axis: center
Background: magenta
Description: a heavy black tactical gear bag, zipped shut and bulging, two short grab handles on top and a long shoulder strap, a small grey patch with no writing

### prop prop_cake
Length: 0.7
Axis: upright_top
Background: magenta
Description: a perfect round two-layer cake with white frosting, a red cherry on top and neat piped rosettes, on a white cake stand

### prop prop_clapperboard
Length: 0.6
Axis: center
Background: magenta
Description: a classic film clapperboard: black slate with white diagonal stripes on the hinged clapper arm, the slate left blank

### prop prop_exec_chair
Length: 1.3
Axis: center
Background: magenta
Description: a big comfortable high-back executive office chair in glossy black leather with deep button tufting, a tall padded headrest, thick padded armrests and a chrome swivel base, seen from a three-quarter side view with its seat facing screen left, empty

### prop prop_slot_a
Length: 1.9
Axis: center
Background: magenta
Description: a tall upright casino slot machine seen from the front: an arched pink and gold neon marquee on top, a lit screen with three spinning reels showing red sevens and cherries, a row of round glowing buttons, a coin tray, a purple and gold cabinet with chrome trim

### prop prop_slot_b
Length: 1.9
Axis: center
Background: magenta
Description: a tall upright casino slot machine seen from the front: an arched blue and gold neon marquee on top, a lit screen with three reels showing gold bars and diamonds, a row of round glowing buttons, a coin tray, a deep red and gold cabinet with chrome trim

### prop prop_swat_van
Length: 4.8
Axis: center
Background: magenta
Description: a black armoured SWAT van seen from the side, facing screen right, flat roof with a red and blue light bar, a bold white SWAT on its side, small barred windows, big black tyres, a front bull bar, no people

### prop prop_getaway_van
Length: 4.4
Axis: center
Background: magenta
Description: a plain dull grey panel van seen from the side, facing screen right, no windows in the back, no writing, slightly dirty, black tyres, no people

### prop prop_dough_bowl
Length: 0.55
Axis: center
Background: magenta
Description: a big round steel mixing bowl heaped with a smooth pale lump of raw dough dusted with flour, a wooden spoon resting in it, seen from the front at a slight angle from above

### prop prop_clapperboard_closed
Length: 0.6
Axis: center
Background: magenta
Description: a classic film clapperboard snapped shut: black slate with the white diagonal-striped clapper arm closed flat on top, the slate left blank, same design as the open clapperboard

### location casino
Description: a Las Vegas casino after hours: a closed surveillance office with a desk, a leather chair and a wall of monitors, looking out through a tinted glass window wall; beyond it a red-carpeted casino floor with rows of slot machines with glowing tops, pink and gold neon, crystal chandeliers, a closed grey steel staff-only door to the vault stairs on the left wall, and tall glass front doors onto a night street
Second time: none
Backdrop: none

### location vault
Description: a steel bank vault under the casino: a huge round vault door standing open, steel shelves on both side walls stacked with banded green cash, a gold crown logo inlaid in the dark floor, a CCTV camera in the corner; and its plywood copy in a warehouse with a film camera on a tripod and a work light
Second time: none
Backdrop: none

### location getaway_van
Description: the back of a plain grey van at night: two benches, black gear bags on the floor, a warm dome lamp, two rear windows looking across the street at the casino's neon front doors
Second time: none
Backdrop: none

## Shot S01
Words: w0-w13
Narration: A billionaire watched thieves rob his vault live, then held the door for them.
Look: the opening sweep: along the glowing CRT monitor wall (the vault feed on the centre screen) smoothly round to the billionaire leaning back in his big leather executive chair, smug, then the camera pushes back into the centre screen until the feed fills the frame
Location: casino_booth | Light: interior_warm
Imitates: R1 (opening sweep onto the hero)
Camera: close along the monitor wall (h 1.6, fov 36) | GLIDE ending w4 dur 36 to MS billionaire in his chair (3.2 m, h 1.35, fov 34) | GLIDE ending w13 dur 22 into the centre screen until it fills the frame | ARC 5 | HOLD_PUSH 0.004
Cast: billionaire at BOOTH.chair, action sit_rock, facing -1, look -1; expr smug@+0, scheming@w9-2, smug@w13-6
World: CRT monitor wall on, the vault feed on the centre screen; the executive chair; the enclosed surveillance office with its glass wall over the casino floor
Motion: slot lights chase beyond the glass, neon flickers, monitor scan lines roll
VFX: none
SFX: none
Callouts: none
Speaks: none
Acting: "watched" -> eyes on the screens, fingers steepled (handF + handB chest), leaning back 10 degrees; "held the door" -> handF after-you palm (offer, 8f); faces: smug -> scheming on held the door -> smug
Continuity: start: billionaire seated in the chair, hands together at his chest; end: same, the feed filling the frame
Sightlines: looks at the monitor wall (facing -1); never the lens
Depth: monitor housings sliding past the lens in the first glide; the desk edge; the casino floor and chandeliers through the glass in the top third

#### Beats
| at | s | track | beat |
|---|---|---|---|
| +0 | 0.00 | CAM | close along the monitor wall arcing round onto him, push 0.004 |
| +0 | 0.00 | LIGHT | interior_warm, cool monitor glow from screen left |
| w9-3 | 3.03 | billionaire.hand_f | after-you palm toward the screens (offer) |
| w13-22 | 3.20 | CAM | GLIDE 22f into the centre screen until the feed fills the frame |

## Shot S02
Words: w14-w31
Narration: Deep under his Vegas casino sits a hundred and sixty million dollars, behind a door nobody can crack.
Look: the feed: a CCTV view from the open side of the film-set vault, the camera falls a long way down into the room: shelves packed with banded cash that glints, then the huge steel round vault door at the back
Location: vault_replica | Light: interior_warm
Imitates: R13 (track into a detail)
Camera: wide high from the open front (pos 0.5, 3.6, 13, fov 56) | GLIDE ending w19 dur 70 down a long way into the vault (h 1.8, fov 44) | GLIDE ending w26 dur 36 along the packed cash shelves | GLIDE ending w31 dur 44 to the strong round vault door (fov 36) | ARC 5 | HOLD_PUSH 0.004
Cast: none
World: the vault interior with full cash shelves glinting and the thick round door at the back; CCTV overlay (scan lines, REC dot, cool grade)
Motion: cash glints twinkle, dust motes drift, CCTV scan lines roll
VFX: none
SFX: none
Callouts: none
Speaks: none
Acting: none: the feed is empty of people; the camera does the acting (a long descent, then the door)
Continuity: start: a CCTV wide of the empty vault set; end: close on the round steel door
Sightlines: none
Depth: scaffold and a film camera in the foreground of the first wide; shelves as columns; the door filling the back

#### Beats
| at | s | track | beat |
|---|---|---|---|
| +0 | 4.27 | CAM | wide high CCTV, then a long descent into the vault, push 0.004 |
| +0 | 4.27 | ENV | cash glints, CCTV overlay |
| w21 | 6.27 | VFX | the cash shines (hundred) |
| w26-36 | 6.80 | CAM | GLIDE 36f along the packed shelves |
| w31-44 | 7.73 | CAM | GLIDE 44f to the round door |

## Shot S03
Words: w32-w43
Narration: Then his phone rings, and a calm voice says, check your monitors.
Look: back in the office: the desk phone rings and lights up, he picks it up and holds it to his ear, listening calmly with one eyebrow up
Location: casino_booth | Light: interior_warm
Imitates: R9 (closer on the speaker)
Camera: MS billionaire seated (3.0 m, h 1.3, fov 34) | GLIDE ending w35 dur 18 down to the desk phone (1.2 m, h 1.0, fov 32) | GLIDE ending w40 dur 20 back to MS billionaire (3.2 m, h 1.3, fov 34) | ARC 4 | HOLD_PUSH 0.004
Cast: billionaire at BOOTH.chair, action sit_rock, facing -1, look -1; expr smug@+0, small_surprise@w35-2, skeptical@w39, determined@w42-2
World: prop_phone on the desk until w35-4, then at his ear
Motion: phone screen pulses blue with each ring, monitor glow
VFX: the desk phone's screen pulses blue with each ring (w32-w35)
SFX: ding@w32 x3/12, cloth@w35-4
Callouts: none
Speaks: none
Acting: "rings" -> the phone buzzes on the desk; "answers" -> handB reaches the phone (lean 15, 8f), lifts it to his ear (ear, 8f); faces: smug -> small_surprise -> skeptical -> determined
Continuity: start: seated, hands at the chest, phone on the desk; end: phone at his ear in his back hand
Sightlines: down at the phone, then at the screens
Depth: the desk edge and the phone in the foreground; the glass wall behind him

#### Beats
| at | s | track | beat |
|---|---|---|---|
| +0 | 9.63 | CAM | MS, arc, push 0.004 |
| w32 | 9.70 | SFX | ring |
| w32 | 9.70 | VFX | phone screen pulses blue |
| w34-18 | 9.57 | CAM | GLIDE 18f down to the phone |
| w35-4 | 10.33 | billionaire.hand_b | takes the phone (8f) |
| w36 | 11.03 | billionaire.hand_b | phone to his ear (ear) |
| w38-20 | 10.63 | CAM | GLIDE 20f back to MS |

## Shot S04
Words: w44-w65
Narration: Masked men are stuffing his cash into duffel bags. Walk out with half, the voice says, or we blow up the rest.
Look: the feed again: from the open front of the vault set a CCTV view of three masked men stuffing banded cash into open duffel bags; the boss on a phone at the centre points at a blinking bomb on the floor
Location: vault_replica | Light: interior_warm
Imitates: R3 (people in a detail)
Camera: CCTV high from the open front (pos 1.4, 2.8, 5.4, fov 54) | GLIDE ending w52 dur 40 closer onto the stuffing crew (fov 44) | GLIDE ending w62 dur 30 to the boss and the bomb | ARC 4 | HOLD_PUSH 0.004
Cast: boss_mask at (0.3, 0, -3.4), action idle, facing 0; expr determined@+0
Cast: crew_a_mask at (-1.1, 0, -2.0), action idle, facing 1; expr neutral@+0
Cast: crew_b_mask at (1.3, 0, -1.8), action idle, facing -1; expr neutral@+0
World: two prop_duffel_open on the floor, stacks of cash (prop_cash_stack) thrown in; a bomb with a red blinking LED from w62; CCTV overlay
Motion: cash glints, scan lines, the bomb LED blinks
VFX: red LED blink on the bomb from w62 (every 15f)
SFX: coins@w47, snap@w62
Callouts: none
Speaks: none
Acting: "stuffing" -> crew_a_mask.hand_f shoves cash into a duffel (lean 35, three pushes); crew_b_mask the same on the other bag; "half" -> boss_mask shows five fingers then a flat palm; "blow up" -> boss_mask.hand_f points at the bomb; the boss's back hand holds a phone at his ear
Continuity: start: masked crew in the vault with duffels, the bomb on the floor; end: boss pointing at the blinking bomb
Sightlines: the crew look at the bags; the boss at the bomb; no one looks at the lens
Depth: the vault shelves behind them; the bomb in the foreground

#### Beats
| at | s | track | beat |
|---|---|---|---|
| +0 | 13.37 | CAM | CCTV high wide, push 0.004 |
| w47-3 | 14.13 | crew_a_mask.hand_f | leans 35 into the duffel and shoves cash in, three pushes |
| w53 | 16.07 | boss_mask.hand_f | five fingers then flat palm (half) |
| w62-2 | 18.13 | boss_mask.hand_f | points at the bomb |
| w62 | 18.20 | VFX | bomb LED starts blinking |

## Shot S05
Words: w66-w87
Narration: The billionaire leans back and smirks, [style:sarcastic] "Take your time, boys, I've got all night." Under the desk, his thumb texts the cops,
Look: the mocker's medium close-up in his big chair: leaning back and smirking with the phone at his ear, then down under the desk his thumb texts the cops
Location: casino_booth | Light: interior_warm
Imitates: ref mocker close-up
Camera: MS billionaire (3.0 m, h 1.25, fov 32) | GLIDE ending w76-1 dur 10 ease out closer (2.5 m, fov 28) | GLIDE ending w84 dur 24 down to MS including his hands and the desk (3.0 m, h 0.95, fov 36) | ARC -5 | HOLD_PUSH 0.004
Cast: billionaire at BOOTH.chair, action sit_rock, facing -1, prop prop_phone in the back hand at his ear; expr smug@+0, smug@w71-2, scheming@w76-2, determined@w85-2
World: his phone at his ear; a second phone appears under the desk edge in his front hand
Motion: monitor glow, slot lights beyond the glass
VFX: none
SFX: hmph@w68, pop@w85 x3/4
Callouts: none
Speaks: billionaire w72-w79
Acting: "leans back" -> lean back 20 degrees; "smirks" -> smug; "texts" -> handF low under the desk, thumb taps (three 4f dips); faces: smug -> scheming on boys -> determined on texts
Continuity: start: seated, phone at his ear; end: seated, front hand low under the desk texting
Sightlines: looks at the monitor wall, then down at his thumb
Depth: desk edge foreground; the glass wall and the casino floor behind

#### Beats
| at | s | track | beat |
|---|---|---|---|
| +0 | 19.13 | CAM | MS, arc, push 0.004 |
| w68-6 | 19.70 | billionaire.body | leans back 20 degrees |
| w72 | 21.33 | billionaire.head | tilts 7 degrees |
| w76-10 | 22.17 | CAM | GLIDE 10f closer on boys |
| w80 | 23.50 | billionaire.hand_f | low under the desk |
| w85 | 24.80 | billionaire.hand_f | three thumb taps |
| w84-24 | 23.73 | CAM | GLIDE 24f down to include the desk |

## Shot S06
Words: w88-w94
Narration: and SWAT rolls up in two minutes.
Look: outside the casino at night: a black SWAT van rolls in from the right and brakes at the kerb; three SWAT officers step out and hurry along the pavement to the front doors; the van pulls away
Location: casino_doors | Light: interior_warm
Imitates: R3 (people cross the frame)
Camera: wide street view of the casino front from across the road (pos 0, 1.7, -27, fov 40) | GLIDE ending w93 dur 36 closer on the doors and pavement (fov 34) | ARC 4 | HOLD_PUSH 0.004
Cast: boss at (4.2, 0, -16.6), action idle, facing 1, visible false; walk from w90 to (0.9, 0, -14.4)
Cast: crew_a at (4.9, 0, -16.8), action idle, facing 1, visible false; walk from w90+3 to (0.2, 0, -14.4)
Cast: crew_b at (5.5, 0, -16.6), action idle, facing 1, visible false; walk from w90+6 to (-0.5, 0, -14.4)
World: the prop_swat_van card arrives, brakes and leaves; the casino facade, awning and neon; police lights pulse red and blue from w88
Motion: police lights pulse, neon flickers
VFX: none
SFX: swell@w88
Callouts: none
Speaks: none
Acting: "rolls up" -> the van drives in and brakes; officers step out and walk (legs) along the pavement to the doors; the van leaves
Continuity: start: the empty street; end: the officers at the doors, the van gone
Sightlines: the officers look ahead at the doors; nobody looks at the lens
Depth: the road and kerb in the foreground, the casino front with its neon in the top third

#### Beats
| at | s | track | beat |
|---|---|---|---|
| +0 | 25.77 | CAM | wide street, arc, push 0.004 |
| w88 | 25.83 | LIGHT | red/blue police pulse |
| w88 | 25.83 | ENV | the SWAT van rolls in from the right |
| w90 | 26.43 | boss.legs | walks to the doors, crew_a and crew_b follow |
| w93 | 26.93 | ENV | the van drives off |

## Shot S07
Words: w95-w122
Narration: Then a blast lights up every screen, and smoke fills the vault. He grins, the fools just blew up their only way out, and sends SWAT charging in.
Look: back in the office: an orange blast lights every screen and he snaps back, the screens go smoke-grey, he grins and laughs, then points hard; behind the glass the SWAT team has filed in and, on his word, runs for the staff door
Location: casino_booth | Light: interior_warm
Imitates: R12 (pan to the reveal)
Camera: MS billionaire with the monitor wall (3.0 m, h 1.3, fov 34) | GLIDE ending w108 dur 20 to MCU on the grin with the grey screens (2.8 m, fov 30) | GLIDE ending w119-1 dur 24 to MS two-plane: him in the foreground, the SWAT team behind the glass | ARC -5 | HOLD_PUSH 0.004
Cast: billionaire at BOOTH.chair, action sit_rock, facing -1, prop prop_phone in the back hand at his ear; expr shock@w97-2, grin_teeth@w107-2, yell_happy@w110, determined@w119-2
Cast: boss at the casino floor, walk from the front doors; crew_a; crew_b
World: monitor wall: the blast at w97 (orange whiteout), smoke-grey from w103; the casino floor beyond the glass; police light washing the glass
Motion: police lights pulse, monitor scan lines
VFX: orange flash from the whole monitor wall at w97; a dust shiver off the desk
SFX: thud@w97, crackle@w97, sting@w107, whoosh@w119-24
Callouts: none
Speaks: none
Acting: "blast" -> snaps back 30 degrees with a shake; "grins" -> grin_teeth, head thrown back; "sends" -> handF points hard at the staff door beyond the glass; the SWAT team walks in and then runs
Continuity: start: seated, phone at his ear; end: pointing at the stair; the SWAT team running to the staff door
Sightlines: at the screens, then at the SWAT team; never the lens
Depth: the desk edge and his shoulder foreground; the hall with its slot machines and chandeliers behind the glass

#### Beats
| at | s | track | beat |
|---|---|---|---|
| +0 | 27.50 | CAM | MS, arc, push 0.004 |
| w97 | 27.87 | VFX | orange flash from every screen |
| w97 | 27.87 | billionaire.body | snaps back 30 degrees, shake 6f |
| w103 | 29.53 | VFX | screens go smoke-grey |
| w108-20 | 30.23 | CAM | GLIDE 20f to MCU on the grin |
| w119-24 | 33.07 | CAM | GLIDE 24f to the two-plane MS |
| w119 | 33.87 | boss.legs | runs for the staff door |

## Shot S08
Words: w123-w139
Narration: Minutes later, the squad marches back out with heavy black gear bags, and he holds the door.
Look: inside the casino front doors: the three SWAT officers march along the hall from the staff door to the glass doors, each lugging a heavy black gear bag; the billionaire, beaming, pushes the glass door open and holds it
Location: casino_doors | Light: interior_warm
Imitates: R3 (people cross in front of the camera)
Camera: MS across the hall toward the doors from inside (pos -3.2, 1.4, -6.8, fov 40) | GLIDE ending w137-1 dur 22 to MCU billionaire at the door | ARC 5 | HOLD_PUSH 0.004
Cast: billionaire at (1.9, 0, -12.2), action idle, facing -1; expr happy_closed@+0, smug@w131, grin_teeth@w137-2
Cast: boss walk from the staff door to the glass door with prop prop_gear_bag
Cast: crew_a walk with prop prop_gear_bag
Cast: crew_b walk with prop prop_gear_bag
World: the right door leaf swings open from w137-6; police light through the glass; the street beyond
Motion: police lights pulse
VFX: none
SFX: thud@w127 x3/10, creak@w137-4
Callouts: none
Speaks: none
Acting: "marches" -> legs in step, heavy bags; "holds the door" -> handB reaches the push bar, the leaf swings open, then an after-you sweep
Continuity: start: the officers by the staff door; end: the billionaire holding the door, the officers at the threshold
Sightlines: officers look ahead; the billionaire at the passing officers
Depth: slot machines in the foreground; the glass doors and neon beyond

#### Beats
| at | s | track | beat |
|---|---|---|---|
| +0 | 35.43 | CAM | MS across the hall, arc, push 0.004 |
| +0 | 35.43 | boss.legs | the squad marches toward the doors |
| w137-6 | 39.07 | billionaire.hand_b | reaches the push bar, the door swings open |
| w138 | 39.57 | billionaire.hand_f | after-you sweep |

## Shot S09
Words: w140-w163
Narration: Then he steps into his vault, looks down at the floor, and his stomach drops. You see, that live feed wasn't live at all.
Look: he steps through the round vault door into his vault under one cold lamp, looks down at the clean gold crown logo and his stomach drops; the camera rises to the CCTV camera in the corner
Location: vault | Light: interior_warm
Imitates: R21 (tilt down to the discovery)
Camera: MS from inside the vault toward the round door (pos 0.5, 1.4, 2.2, fov 38) | GLIDE ending w147 dur 20 to a high three-quarter over the logo onto his face | GLIDE ending w159 dur 28 up to the CCTV camera in the corner | ARC -5 | HOLD_PUSH 0.004
Cast: billionaire walk from (0, 0, -7.4) to (0.1, 0, -2.4); expr smug@+0, neutral@w146, small_surprise@w150-2, shock@w153-2, scared@w158
World: the thick round door open, the corridor behind; shelves empty in shadow; the gold crown logo under the cold lamp; the CCTV camera with its LED
Motion: the cold lamp hums, the CCTV LED blinks
VFX: none
SFX: cloth@w142, swell@w150, sting@w153-2, shimmer@w159
Callouts: none
Speaks: none
Acting: "steps" -> walk; "looks down" -> head nods down, lean 25; "stomach drops" -> handF to his stomach, the body sags; faces: smug -> neutral -> small_surprise -> shock -> scared
Continuity: start: in the round doorway; end: bent over the logo, hand on his stomach
Sightlines: around the vault, then down at the logo
Depth: the door's steel rim; the logo in the foreground

#### Beats
| at | s | track | beat |
|---|---|---|---|
| +0 | 40.07 | CAM | MS toward the door, arc, push 0.004 |
| +0 | 40.07 | billionaire.legs | steps in through the door |
| w147-20 | 41.17 | CAM | GLIDE 20f up to a high three-quarter |
| w153-1 | 42.70 | billionaire.hand_f | to his stomach |
| w159-28 | 43.60 | CAM | GLIDE 28f up to the CCTV camera |

## Shot S10
Words: w164-w197
Narration: Weeks earlier, the crew built a copy of his vault and filmed the whole robbery there. Like a cooking show, where the cake was baked the night before. But the fake floor was bare,
Look: weeks earlier in a large warehouse: a three-sided vault set open at the front, the crew hammers a shelf, the boss directs from behind a film camera, the masked crew stuffs a duffel; at the prop table the masked crew member takes a bowl of dough and swaps in a finished cake; the camera drops to the bare floor
Location: vault_replica | Light: interior_warm
Imitates: R18 (travel through the set), R26 (macro on a table detail)
Camera: wide over the warehouse onto the set (pos 1.2, 3.0, 11, fov 46) | GLIDE ending w175 dur 26 to MS behind the boss and the film camera | GLIDE ending w182 dur 24 arc 0.7 to MS at the prop table | GLIDE ending w195 dur 26 down to the bare floor inside the set | ARC 5 | HOLD_PUSH 0.004
Cast: crew_b_plain at (1.9, 0, -2.4), action hammer, facing 1; expr determined@+0
Cast: boss_plain at (2.4, 0, 6.0), action idle, facing -1; expr scheming@+0, smug@w175, happy_closed@w188
Cast: crew_a_mask at (-1.0, 0, -1.4), action idle, facing 1; expr neutral@+0, happy_closed@w186-2
World: the vault set (three walls, open front) inside the warehouse; a bowl of dough (prop_dough_bowl) on the prop table, swapped for prop_cake at w185; prop_duffel_open; the film camera with its red tally light; two work lights with warm shafts
Motion: work lights hum, dust motes drift, the tally light blinks
VFX: none
SFX: hammer@w165 x3/9, snap@w175, cloth@w184-4, shimmer@w186, whoosh@w192-6
Callouts: none
Speaks: none
Acting: "built" -> crew_b_plain swings the hammer on a shelf board; "filmed" -> the boss points at the actors; "cake baked the night before" -> crew_a_mask lifts the dough bowl off the table (both hands), sets it aside, and places a cake where it stood, presenting it like a TV chef; faces: neutral -> happy_closed
Continuity: start: crew_b_plain at the shelf, the boss behind the film camera, crew_a_mask by the duffel, a bowl of dough on the table; end: crew_a_mask presenting the cake on the table; the camera low on the bare floor
Sightlines: crew_b at the board; the boss into the set; crew_a at the table, then at the film camera
Depth: scaffold and cables in the foreground; the open set framing the actors; the work lights and trusses above

#### Beats
| at | s | track | beat |
|---|---|---|---|
| +0 | 45.93 | CAM | wide over the warehouse, arc, push 0.004 |
| w165-3 | 46.27 | crew_b_plain.hand_f | hammer blows on w165, w167, w169 |
| w175-26 | 47.70 | CAM | GLIDE 26f behind the boss |
| w182-24 | 49.47 | CAM | GLIDE 24f to the prop table |
| w184 | 51.00 | crew_a_mask.hand_f | lifts the dough bowl off the table |
| w186 | 51.30 | crew_a_mask.hand_f | places the cake where the bowl stood |
| w195-26 | 52.60 | CAM | GLIDE 26f down to the bare floor |

## Shot S11
Words: w198-w218
Narration: and his real floor has a brand new gold logo. Not one scorch mark on it, and every shelf is empty.
Look: low over the real floor, the gold crown logo shining under the cold lamp, clean with no scorch; the camera rises to the billionaire among bare steel shelves, his hand on an empty one
Location: vault | Light: interior_warm
Imitates: R22 (macro on the key object, then the change)
Camera: low macro over the logo (1.4 m, h 0.4, fov 34) | GLIDE ending w207-1 dur 8 ease out closer | GLIDE ending w215 dur 28 up to MS billionaire among the empty shelves | ARC -5 | HOLD_PUSH 0.004
Cast: billionaire at (1.5, 0, -2.2), action idle, facing 1; expr shock@+0, sad_cry@w216-2
World: the logo spotless; bare shelves with one paper band; no smoke, no scorch
Motion: the cold lamp breathes
VFX: none
SFX: shimmer@w206, creak@w214, crickets@w216
Callouts: none
Speaks: none
Acting: "every shelf is empty" -> handF slides along the empty shelf, lean 20; faces: shock -> sad_cry
Continuity: start: standing, front hand at his side; end: hand on the empty shelf, sagging
Sightlines: at the empty shelves, then down
Depth: the logo filling the bottom of the frame; tall bare shelves

#### Beats
| at | s | track | beat |
|---|---|---|---|
| +0 | 54.30 | CAM | low macro, drift, push 0.004 |
| w206 | 55.97 | VFX | a slow glint across the logo |
| w215-28 | 57.53 | CAM | GLIDE 28f up to MS billionaire |
| w214 | 58.30 | billionaire.hand_f | slides along the empty shelf |
| w216 | 58.70 | LIGHT | the lamp dims |

## Shot S12
Words: w219-w251
Narration: That SWAT team he waved out the front door was the crew. And those gear bags held every dollar of his hundred and sixty million. He didn't just get robbed, he got directed.
Look: the back of the grey van at night: three SWAT officers lean in around the gear bags on two close benches and take their helmets off, calm faces; the boss opens a bag of glowing cash; the camera glides to the rear windows where the billionaire still holds the casino door across the street; back to the boss who snaps a clapperboard shut on directed and winks
Location: getaway_van | Light: night
Imitates: R23 (mask comes off), R28 (ends on a wink)
Camera: MS across the van (pos 0, 1.25, 1.5, fov 56) | GLIDE ending w230 dur 22 to the boss and crew_a | GLIDE ending w236 dur 20 down to the bag | GLIDE ending w246 dur 30 arc -0.5 to the rear windows | GLIDE ending w251-1 dur 18 back to MCU boss with the clapperboard in frame | ARC 4 | HOLD_PUSH 0.004
Cast: boss seated at (-0.42, 0, -0.7), action sit_rock, facing 1; hat off at w229-2; expr neutral@+0, calm_closed@w229, smug@w235, wink@w251-2
Cast: crew_a seated at (0.42, 0, -0.5), action sit_rock, facing -1; hat off at w229+2; expr neutral@+0, happy_closed@w230
Cast: crew_b seated at (0.42, 0, -1.3), action sit_rock, facing -1; hat off at w229+5; expr neutral@+0, grin_teeth@w231
Cast: billionaire across the street at (0.4, 0, -24), action idle, facing 0; expr happy_closed@+0
World: two prop_gear_bag on the floor, one opens (prop_duffel_open) at w233; prop_clapperboard on the bench, prop_clapperboard_closed when it snaps; the casino front across the street
Motion: the dome lamp hums, the neon flickers, a car's headlights sweep at w240
VFX: none
SFX: cloth@w229-2 x3/4, coins@w235, whoosh@w244-30, snap@w251-1
Callouts: none
Speaks: none
Acting: "was the crew" -> each officer lifts his helmet off (hatOff) and rests it in his lap, leaning in; "held" -> the boss unzips the gear bag; "directed" -> the boss raises the clapperboard to face height and snaps it shut, then winks
Continuity: start: three officers in helmets on the benches, bags at their feet; end: helmets in laps, the bag open, the boss holding the shut clapperboard at his face
Sightlines: the crew look at each other; the boss at the bag, then the window, then the lens for the wink
Depth: a bench edge and helmets in the foreground; the rear windows frame the casino neon

#### Beats
| at | s | track | beat |
|---|---|---|---|
| +0 | 59.70 | CAM | MS across the van, arc, push 0.004 |
| w229-2 | 61.83 | boss.hand_f | lifts the helmet off to the lap |
| w233-6 | 62.70 | boss.hand_f | unzips the bag |
| w246-30 | 65.10 | CAM | GLIDE 30f to the rear windows |
| w249-6 | 66.63 | boss.hand_f | raises the clapperboard to face height |
| w251-1 | 67.07 | boss.prop | the clapper snaps shut |
| w251-2 | 67.03 | boss.eyes | wink to the lens |

