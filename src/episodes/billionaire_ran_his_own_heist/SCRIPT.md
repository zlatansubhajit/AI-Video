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
Words: w0-w65
Narration: A billionaire watched thieves rob his vault live, then held the door for them. Deep under his Vegas casino sits a hundred and sixty million dollars, behind a door nobody can crack. Then his phone rings, and a calm voice says, check your monitors. Masked men are stuffing his cash into duffel bags. Walk out with half, the voice says, or we blow up the rest.
Look: the opening sweep: along the glowing monitor wall (masked men on the centre screen) round to the billionaire's smug face in his leather chair; over his shoulder onto the centre screen (the shut vault, the cash, the round door); down to the desk phone as it rings; he answers, turns to the screens, and the camera pushes into the centre screen until the CCTV feed fills the frame: masked men stuffing cash into duffels, the boss on a phone points at a blinking bomb
Location: casino_booth | Light: interior_warm
Imitates: R1 + R1b (opening sweep along the set onto the hero), then R13 (track into a detail)
Camera: close along the monitor wall (1.4 m, h 1.6, fov 32) | GLIDE ending w3 dur 30 arc 0.6 to MCU billionaire seated (2.4 m, h 1.35, fov 30) | GLIDE ending w17 dur 26 to OTS high behind his right shoulder onto the centre screen (h 1.9, fov 34) | GLIDE ending w34-1 dur 18 down to the desk phone (0.9 m, h 1.0, fov 30) | GLIDE ending w38 dur 20 back to MS billionaire (2.6 m, h 1.3, fov 32) | GLIDE ending w44-1 dur 30 into the centre screen until it fills the frame | ARC 85 | HOLD_PUSH 0.004
Cast: billionaire at BOOTH.chair, action sit_rock, facing -1 (toward the monitor wall), look -1; expr smug@+0, scheming@w9-2, smug@w14, determined@w28-2, small_surprise@w35-2, skeptical@w39, determined@w42-2
World: monitor wall on, the feed (## Engine needs 2) on the centre screen; a crisp prop_hundred_bill rolled in his front hand from +0 (he flicks it on "hundred", w21, and drops it on the desk at w33); prop_phone on the desk until w35-4, then in his back hand at his ear; a gold watch glint; the casino floor behind the glass (slots blinking, neon); the feed from w44: boss_mask, crew_a_mask, crew_b_mask, two prop_duffel_open, cash shelves, the bomb
Motion: slot machine lights chase, neon flicker, chandelier glow breathes, monitor scan lines roll
VFX: the desk phone's screen pulses blue with each ring (w32-w35); on the feed: a red LED blink on the bomb from w62 (every 15f), red glow on the bomb on w62
SFX: walla@+0 gain -18, ding@w32 x3/12, cloth@w35-4, whoosh@w42 gain -6, coins@w47, snap@w62
Callouts: none
Speaks: none
Acting: "watched" -> billionaire's eyes on the screens, fingers steepled (handF + handB "chest"), leaning back 10 degrees; "held the door" -> billionaire.hand_f opens to an after-you palm toward the screens ("offer", wind-up 2f, open 6f, settle 4f), head tilts 8; "rings" -> the phone buzzes on the desk (it lies still, only its screen pulses); "answers" (picks up) -> billionaire.hand_b reaches the desk phone (lean 15 into the reach, 8f), lifts it to his ear (ear gesture, 8f); "stuffing" -> on the feed crew_a_mask.hand_f pushes cash stacks into a duffel (lean 35 into it, three pushes); "blow up" -> on the feed boss_mask.hand_f points at the bomb; faces: smug -> scheming on "held the door" -> determined on "crack" -> small_surprise on "rings" -> skeptical on "calm voice" -> determined on "check your monitors"
Continuity: start: billionaire seated in the chair, hands together at his chest rolling a hundred-dollar bill (prop prop_hundred_bill on hand_f), phone on the desk, monitors on (feed: the vault quiet, door shut); he flicks the bill taut on w21 (handF forward, 6f) and drops it on the desk at w33 (prop null). End: seated, phone at his left ear in his back hand, front hand on the armrest; the feed full frame showing the masked men and the bomb. Keys: sit_rock, handF/handB chest, handF offer at w9, handB to the phone at w35-4 (prop prop_phone, propHand back), handB ear at w36 (## Engine needs 4)
Sightlines: billionaire looks at the monitor wall (facing -1, look -1); down at the phone on w33; back to the centre screen on w41; never the lens
Depth: monitor bezels sliding past the lens in the first glide; the desk edge and the phone in the foreground of the OTS; the billionaire at about 45 % of the frame in the MS; the chandeliers and neon above the casino floor through the glass fill the top third; the world reacts: the monitor glow on his face brightens as the camera nears the screen

#### Beats
| at | s | track | beat |
|---|---|---|---|
| +0 | 0.00 | CAM | close along the monitor wall, arcing toward the chair, push 0.004 |
| +0 | 0.00 | LIGHT | interior_warm: cool blue monitor glow from screen left is his key; pink and gold neon behind the glass |
| +0 | 0.00 | ENV | slots chase, neon flickers, monitor scan lines roll; feed: the quiet vault, door shut |
| +0 | 0.00 | billionaire.body | seated, leaning back 10 degrees, still |
| +0 | 0.00 | billionaire.hand_f | steepled at the chest with the back hand (held) |
| w3-30 | 0.20 | CAM | GLIDE 30f in-out, arc 0.6 m, round onto his face (MCU) |
| w2 | 0.80 | billionaire.eyes | half-lidded on the screens (smug), one slow blink at w5 |
| w9-3 | 3.03 | billionaire.hand_f | after-you palm toward the screens (offer), 8f gesture |
| w9-2 | 3.07 | billionaire.mouth | expr scheming |
| w10 | 3.40 | billionaire.head | tilts 8 degrees, held for the phrase |
| w14 | 4.33 | billionaire.hand_f | back to the steeple (8f); expr smug; head level |
| w17-26 | 4.27 | CAM | GLIDE 26f in-out up and over his right shoulder onto the centre screen (the feed: the vault door shut, cash shelves) |
| w21 | 6.27 | ENV | feed: the CCTV view pans slowly along the cash shelves (the feed camera, not ours) |
| w21-2 | 6.20 | billionaire.hand_f | flicks the hundred-dollar bill taut toward the screen (forward, 6f), then back to the chest |
| w33 | 10.00 | billionaire.hand_f | drops the bill on the desk (prop gone from the hand) |
| w28-2 | 8.37 | billionaire.mouth | expr determined; small nod 0.15 ("nobody can crack") |
| w32 | 9.70 | SFX | ring (ding x3, every 12f) |
| w32 | 9.70 | VFX | the desk phone's screen pulses blue on each ring |
| w33-1 | 9.97 | billionaire.eyes | drop to the phone |
| w34-18 | 9.57 | CAM | GLIDE 18f down to the phone on the desk, his hand entering the frame |
| w35-4 | 10.33 | billionaire.body | leans 15 degrees forward into the reach |
| w35-2 | 10.40 | billionaire.mouth | expr small_surprise |
| w35-4 | 10.33 | billionaire.hand_b | takes the phone (8f, wind-up 2f), the desk phone gone |
| w36 | 11.03 | billionaire.hand_b | phone to his left ear (ear, 8f); lean back to 10 |
| w38-20 | 10.63 | CAM | GLIDE 20f in-out back to MS, his face and the monitor wall |
| w39 | 11.60 | billionaire.brows | expr skeptical (one brow up) at the calm voice |
| w41-2 | 12.33 | billionaire.head | turns toward the screens (turn -0.4, 6f) |
| w42-2 | 12.57 | billionaire.mouth | expr determined |
| w42 | 12.63 | SFX | soft whoosh as the push starts |
| w44-30 | 12.43 | CAM | GLIDE 30f in-out into the centre screen until the feed fills the frame (scan lines, REC dot) |
| w44 | 13.43 | ENV | feed: masked men in the vault, boss_mask at the centre with a phone at his ear |
| w47-3 | 14.13 | ENV | feed: crew_a_mask leans 35 degrees into the duffel and shoves cash stacks in, three pushes (w47, w49, w51) |
| w47 | 14.23 | SFX | coins (cash thrown into the bag) |
| w53 | 16.07 | ENV | feed: boss_mask holds up five fingers then flat palm ("half") |
| w62-2 | 18.13 | ENV | feed: boss_mask points at the bomb on the floor |
| w62 | 18.20 | VFX | feed: red LED on the bomb starts blinking (every 15f), red glow |
| w62 | 18.20 | SFX | snap (the arming click) |

## Shot S02
Words: w66-w122
Narration: The billionaire leans back and smirks, [style:sarcastic] "Take your time, boys, I've got all night." Under the desk, his thumb texts the cops, and SWAT rolls up in two minutes. Then a blast lights up every screen, and smoke fills the vault. He grins, the fools just blew up their only way out, and sends SWAT charging in.
Look: the mocker's big close-up, low and leaning into the lens with the phone at his ear; down under the desk where his other thumb texts on a second phone; up behind him through the glass as three SWAT officers jog in from the far doors in red and blue light; whip back to his face as an orange blast lights every screen, then smoke-grey; he grins and points, and the SWAT team runs for the vault stairs behind the glass
Location: casino_booth | Light: interior_warm
Imitates: ref mocker close-up (MOTION.md shot grammar), R9 (closer on the speaker), R12 (pan to the reveal)
Camera: low CU billionaire (1.9 m, h 1.15, fov 28) | GLIDE ending w76-1 dur 8 ease out closer on "boys" (fov 25) | GLIDE ending w80+2 dur 20 down under the desk onto his front hand (0.8 m, h 0.55, fov 30) | GLIDE ending w90 dur 26 arc -0.8 up to OTS behind his left shoulder through the glass onto the casino floor (h 1.6, fov 36) | QUICK_PAN ending w97-1 dur 7 back to MCU billionaire with the monitor wall | GLIDE ending w108 dur 20 to MCU on the grin with the grey screens (fov 27) | GLIDE ending w119-1 dur 24 to MS two-plane: him in the foreground, the SWAT team behind the glass | ARC -70 | HOLD_PUSH 0.004
Cast: billionaire at BOOTH.chair, action sit_rock, facing -1, prop prop_phone in the back hand at his ear; expr smug@+0, smug@w71-2, scheming@w76-2, determined@w85-2, scheming@w91, shock@w97-2, grin_teeth@w107-2, yell_happy@w110, determined@w119-2
Cast: boss on the casino floor from w89: walk from the front doors (0.8, 0, -15) to (0.6, 0, -6) until w94, idle, facing 0; walk at w119 to the vault stair (-3, 0, -9) until w122
Cast: crew_a walk from (-0.4, 0, -15.5) to (-0.7, 0, -6.6) until w94; walk at w119+3 to the vault stair until end
Cast: crew_b walk from (1.6, 0, -16) to (1.5, 0, -7.2) until w94; walk at w119+5 to the vault stair until end
World: a second prop_phone in his front hand under the desk from w80; monitor wall with the feed: the masked men until w97, the blast at w97 (orange whiteout 3f), smoke from w103; the far doors with the SWAT truck's red/blue lights outside from w89
Motion: slots chase, neon flicker, monitor scan lines roll, police lights pulse red/blue from w89
VFX: a phone-screen glow on his thumb (w85); orange flash from the whole monitor wall at w97 (lights his face and the desk), smoke-grey screens from w103; a dust shiver off the desk at w97
SFX: hmph@w68, pop@w85 x3/4, swell@w89 gain -6, walla@w89 gain -16, thud@w97, crackle@w97, whoosh@w97-8, sting@w107, whoosh@w119-24 gain -6
Callouts: none
Speaks: billionaire w72-w79
Acting: "leans back" -> billionaire.body leans back 20 degrees (lean -20, 8f, overshoot); "smirks" -> expr smug with one brow; "texts" -> billionaire.hand_f low under the desk with the second phone, thumb taps (three 4f dips of the hand); "rolls up" -> SWAT walk in (legs); "blast" -> the world: the orange flash from the screens hits his face, he snaps back 30 degrees (lean + head tilt, snap 2f), shake 6f; "grins" -> grin_teeth, head thrown back 12; "sends" -> billionaire.hand_f points hard at the stair beyond the glass (anticipation back 2f, thrust 6f), lean 20 forward into it; faces: smug -> scheming on "boys" -> determined on "texts" -> shock on "blast" -> grin_teeth on "grins" -> yell_happy on "fools" -> determined on "sends"
Continuity: start (from S01 end): seated, phone at his left ear in the back hand, front hand on the armrest. Changes: lean back on w68; a second phone appears in his front hand under the desk at w80 (prop on hand_f, it was in his jacket: handF to chest at w80-8, then low at w80); front hand comes back up empty at w95 (second phone back in the jacket: handF chest, prop null); points on w119. End: seated, phone still at his ear, front hand pointing at the stair; SWAT running toward the stair behind the glass
Sightlines: billionaire looks at the monitor wall while he talks (facing -1); down at his thumb on w84; over his shoulder at the SWAT team on w91 (head turn 0.4); back at the screens on the blast; at the SWAT team when he points; never the lens. SWAT face the booth (facing 0) when they stop, then run screen left
Depth: the desk edge and his shoulder as the foreground; the monitor wall glow on the left; the SWAT team at about 15 % of frame behind the glass (far plane), the chandeliers and neon in the top third; the world reacts: red/blue light washes the glass when SWAT arrives, the orange flash and a desk-dust shiver on the blast, the light cools and dims when the screens go grey

#### Beats
| at | s | track | beat |
|---|---|---|---|
| +0 | 19.13 | CAM | low CU, the billionaire leaning into the lens, arc 50 degrees left over the setup, push 0.004 |
| +0 | 19.13 | LIGHT | interior_warm, monitor glow key from screen left |
| +0 | 19.13 | billionaire.hand_b | phone at his ear (held all setup) |
| w68-6 | 19.70 | billionaire.body | leans back 20 degrees (8f, overshoot 2f, settle) |
| w68 | 19.90 | SFX | hmph (a pleased breath) |
| w71-2 | 20.60 | billionaire.mouth | expr smug, one brow up |
| w72 | 21.33 | billionaire.head | tilts 7 degrees (phrase 1) |
| w76-9 | 22.20 | CAM | GLIDE 8f ease-out closer, ends 1f before "I've" |
| w76-2 | 22.43 | billionaire.head | tilts -7 degrees (phrase 2); expr scheming |
| w79 | 23.07 | billionaire.eyes | one slow blink |
| w80-8 | 23.23 | billionaire.hand_f | to his jacket (chest), takes out the second phone |
| w80+2 | 23.57 | CAM | GLIDE 20f in-out down under the desk onto his front hand (ending) |
| w80 | 23.50 | billionaire.hand_f | low under the desk with the second phone (prop prop_phone on hand_f) |
| w85-2 | 24.73 | billionaire.mouth | expr determined |
| w85 | 24.80 | billionaire.hand_f | three thumb taps: small 4f dips at w85, w86, w87 |
| w85 | 24.80 | VFX | phone-screen glow on his thumb, three small blue pulses |
| w89 | 26.07 | LIGHT | red/blue police pulse washes in from the far doors (alternating every 10f) |
| w89 | 26.07 | crew_a.legs | SWAT jog in from the doors (boss, crew_a, crew_b staggered), arrive w94 |
| w90-26 | 25.57 | CAM | GLIDE 26f in-out, arc -0.8 m, up behind his left shoulder through the glass onto the SWAT team |
| w91 | 26.70 | billionaire.head | turns over his shoulder toward them (turn 0.4, 6f); expr scheming |
| w94 | 27.13 | boss.body | stops, faces the booth; small nod (listener) at w94+8 |
| w95 | 27.57 | billionaire.hand_f | back up empty to the armrest (second phone away) |
| w97-8 | 27.60 | CAM | QUICK_PAN 7f back onto his face and the monitor wall, motion blur |
| w97-2 | 27.80 | billionaire.mouth | expr shock (eyes snap wide) |
| w97 | 27.87 | VFX | orange flash from every screen, the whole wall whites out 3f; desk dust shivers |
| w97 | 27.87 | LIGHT | then: orange flash light from the monitor wall on his face, fades back over 20f |
| w97 | 27.87 | billionaire.body | snaps back 30 degrees, head tilt back 10 (snap 2f), shake 6f, recovers 4f |
| w97 | 27.87 | SFX | thud + crackle (the blast through the speakers) |
| w103 | 29.53 | VFX | screens go smoke-grey and stay |
| w103 | 29.53 | LIGHT | then.fade 30: the monitor glow cools and dims |
| w108-20 | 30.23 | CAM | GLIDE 20f in-out to MCU on the grin, the grey screens behind |
| w107-2 | 30.63 | billionaire.mouth | expr grin_teeth |
| w107 | 30.70 | SFX | sting |
| w110 | 31.63 | billionaire.head | thrown back 12 degrees, expr yell_happy (laughing at the fools) |
| w113 | 32.47 | billionaire.head | level again (6f) |
| w119-24 | 33.07 | CAM | GLIDE 24f in-out to the two-plane MS: him close, SWAT behind the glass |
| w119-2 | 33.80 | billionaire.mouth | expr determined |
| w119-3 | 33.77 | billionaire.hand_f | points hard at the stair beyond the glass (anticipation back 2f, thrust 6f); lean 20 forward |
| w119 | 33.87 | boss.legs | runs for the vault stair; crew_a at w119+3, crew_b at w119+5 |
| end-7 | 35.20 | OUT | dip to dark 7f each side (minutes later) |

## Shot S03
Words: w123-w139
Narration: Minutes later, the squad marches back out with heavy black gear bags, and he holds the door.
Look: inside the casino front doors, night street beyond the glass with the SWAT truck's red/blue lights and a grey van across the street; the three SWAT officers march past the camera toward the doors, each lugging a heavy black gear bag; the billionaire, beaming, pushes the glass door open and holds it, nodding each one through
Location: casino_doors | Light: interior_warm
Imitates: R3 (people cross in front of the camera), R2 (medium, then close on the key word)
Camera: MS three-quarter on the doors from inside (3.6 m, h 1.4, fov 36), the billionaire right of the doors | GLIDE ending w137-1 dur 22 to MCU billionaire at the door, the officers passing between us and the glass | ARC 24 | HOLD_PUSH 0.004
Cast: billionaire at (1.3, 0, -15.6), action idle, facing -1 (toward the officers); expr happy_closed@+0, smug@w131, grin_teeth@w137-2
Cast: boss walk from (-1.8, 0, -11.5) to (0.3, 0, -16.6) until w139, prop prop_gear_bag in the front hand low, lean 12 to the bag side; facing 1; expr neutral@+0
Cast: crew_a walk from (-2.6, 0, -11) to (-0.4, 0, -15.4) until end, prop prop_gear_bag, lean 12; facing 1; expr neutral@+0
Cast: crew_b walk from (-3.4, 0, -10.6) to (-1.2, 0, -14.6) until end, prop prop_gear_bag in both hands at the chest, lean 8; facing 1; expr neutral@+0
World: the right door leaf (## Engine needs 3) shut until w137-6, pushed open and held from w137; outside: SWAT truck with lights pulsing at (-4, 0, -22), the grey van across the street at (3, 0, -26), street lamps
Motion: police lights pulse red/blue through the glass, neon sign outside flickers, chandelier glow breathes
VFX: dust puff off each bag's bottom as the heavy bags swing (w127, w131); a warm glint on the opened glass at w137
SFX: walla@+0 gain -20, thud@w127 x3/10 gain -6, creak@w137-4
Callouts: none
Speaks: none
Acting: "marches" -> each officer's legs in step (walk), heavy bags pulling their bodies 12 degrees to the bag side, the bags swing with each step; "hauling heavy" -> crew_b hugs his bag at the chest, effort lean; "holds the door" -> billionaire.hand_b reaches the push bar (lean 20 into the push, wind-up 2f, push 6f, settle 4f) and the leaf swings open, then he stays holding it, front hand making a small after-you sweep; faces: happy_closed (pleased) -> smug as they pass -> grin_teeth on "door"
Continuity: start (after S02, minutes later): billionaire standing by the closed right door leaf, hands at his sides (no phone, it is in his jacket); the officers walking from the stair side with bags. End: billionaire holding the door open with his back hand, front hand in an after-you sweep; boss at the threshold, crew_a and crew_b following
Sightlines: billionaire looks at the passing officers (facing -1), nods to the boss; officers look ahead at the doors (facing 1), the boss gives him one glance at w135 (head turn -0.3) and looks away; nobody looks at the lens
Depth: a slot machine edge and a velvet rope post in the foreground; the officers at about 40 % of the frame passing close; the billionaire at about 40 %; the tall glass doors and the neon sign outside rise into the top third; the street with the SWAT truck and the van fills the background (the van is the payoff's van); the world reacts: the police lights wash the floor

#### Beats
| at | s | track | beat |
|---|---|---|---|
| +0 | 35.43 | CAM | MS three-quarter on the doors, arc 24 degrees right, push 0.004 |
| +0 | 35.43 | LIGHT | interior_warm lobby, night street beyond, red/blue pulse every 10f |
| +0 | 35.43 | billionaire.body | standing still by the door, hands at his sides; expr happy_closed |
| +0 | 35.43 | boss.legs | the squad marches in step toward the doors (staggered 8f) |
| w127 | 36.67 | VFX | dust puff off the swinging bags (w127, w131) |
| w127 | 36.67 | SFX | heavy footfalls with the bag thumps (thud x3) |
| w131 | 37.63 | billionaire.mouth | expr smug as the first officer nears |
| w133 | 38.17 | crew_b.mouth | expr effort, hugging the bag (lean 8) |
| w135 | 38.97 | boss.head | glances at the billionaire (turn -0.3, 6f), then forward at w136+4 |
| w135+6 | 39.17 | billionaire.head | nods 0.2 to him (listener reacts) |
| w137-22 | 38.53 | CAM | GLIDE 22f in-out to MCU billionaire at the door, the officers passing between us and the glass |
| w137-6 | 39.07 | billionaire.hand_b | reaches the push bar (lean 20, wind-up 2f, push 6f), the door leaf swings open |
| w137-4 | 39.13 | SFX | creak (the door) |
| w137-2 | 39.20 | billionaire.mouth | expr grin_teeth |
| w137 | 39.27 | VFX | warm glint along the opened glass |
| w138 | 39.57 | billionaire.hand_f | small after-you sweep (offer, 8f) |
| end | 40.07 | OUT | hard cut |

## Shot S04
Words: w140-w163
Narration: Then he steps into his vault, looks down at the floor, and his stomach drops. You see, that live feed wasn't live at all.
Look: inside the real vault looking out through the open round door: the billionaire steps in, still smug, under the one cold lamp; he looks down at the gold crown logo at his feet, clean and bright, and his face falls; the camera rises to the CCTV camera in the corner, its red light blinking
Location: vault | Light: interior_warm
Imitates: R21 (tilt down to the discovery), R13 (slide onto a detail)
Camera: MS from inside the vault toward the round door (3.4 m, h 1.4, fov 34) | GLIDE ending w147 dur 20 to a high three-quarter over the logo onto his face (h 2.2, fov 32) | GLIDE ending w159 dur 28 up to the CCTV camera in the corner, him small below | ARC -30 | HOLD_PUSH 0.004
Cast: billionaire walk from (0, 0, -4.4) to (0.1, 0, -1.3) until w145, idle; expr smug@+0, neutral@w146, small_surprise@w150-2, shock@w153-2, scared@w158
World: round door open; cash shelves dim at the sides (state.shelvesEmpty true, kept in shadow so the emptiness is saved for S06); the gold logo at VAULT.logo lit by the cold lamp; the CCTV camera with a red LED blinking every 15f; no smoke, no scorch
Motion: the cold lamp hums (glow breathes), the CCTV LED blinks
VFX: a cold glint across the logo as he looks down (w148); the light dims a step on "drops" (LIGHT row)
SFX: cloth@w142, swell@w150 gain -8, sting@w153-2, shimmer@w159 gain -10
Callouts: none
Speaks: none
Acting: "steps" -> walk (legs), arms relaxed; "looks down" -> billionaire.head nods 0.5 down (6f), eyes down, lean 25 forward over the logo; "stomach drops" -> billionaire.hand_f to his stomach (low "chest" gesture, 6f), the body sags (lean 10 more), knees soften (crouch-light) with the shock jolt; faces: smug -> neutral -> small_surprise on "floor" -> shock on "drops" -> scared under "wasn't live"
Continuity: start: billionaire standing in the round doorway, hands at his sides (after holding the door in S03). End: standing over the logo, bent forward 30 degrees, front hand on his stomach, back hand hanging; looking down
Sightlines: billionaire looks around the vault as he enters (facing 0), then down at the logo (head nod); never the lens; the CCTV camera "looks" down at him (its lens toward him)
Depth: the round door's thick steel rim framing him in the opening shot; the logo in the foreground of the high angle; the shelves as tall dark columns at the edges and the corner camera in the top third; the world reacts: the cold lamp dims a step on "drops"

#### Beats
| at | s | track | beat |
|---|---|---|---|
| +0 | 40.07 | CAM | MS from inside toward the open round door, arc 30 degrees left, push 0.004 |
| +0 | 40.07 | LIGHT | interior_warm base, one cold white lamp cone over the logo (light shaft), vignette 0.4 |
| +0 | 40.07 | billionaire.legs | steps in through the door (walk to w145) |
| w142 | 40.43 | SFX | cloth (his steps) |
| w146 | 41.60 | billionaire.mouth | expr neutral, the smile gone |
| w147-20 | 41.17 | CAM | GLIDE 20f in-out up to a high three-quarter over the logo onto his face |
| w147-1 | 41.80 | billionaire.head | nods 0.5 down (6f), eyes down; lean 25 forward |
| w148 | 42.00 | VFX | a cold glint slides across the gold logo |
| w150-2 | 42.13 | billionaire.mouth | expr small_surprise |
| w153-2 | 42.67 | billionaire.mouth | expr shock (eyes snap wide, double-take wobble 8 degrees each way over 10f) |
| w153-1 | 42.70 | billionaire.hand_f | to his stomach (6f), body sags 10 more, knees soften |
| w153 | 42.73 | LIGHT | then.fade 12: the cold lamp dims a step |
| w153-2 | 42.67 | SFX | sting |
| w159-28 | 43.60 | CAM | GLIDE 28f in-out up to the CCTV camera in the corner, him small below |
| w158 | 44.23 | billionaire.mouth | expr scared |
| w159 | 44.53 | ENV | the CCTV red LED blinks (every 15f) |
| end-8 | 45.67 | OUT | dip to dark 8f each side (weeks earlier) |

## Shot S05
Words: w164-w197
Narration: Weeks earlier, the crew built a copy of his vault and filmed the whole robbery there. Like a cooking show, where the cake was baked the night before. But the fake floor was bare,
Look: a warehouse: the plywood copy of the vault, open at the front; crew_b hammers the last shelf board; then the boss behind a film camera on a tripod directs crew_a, in a ski mask, stuffing cash into a duffel; glide to the prop table where crew_a, still in the ski mask, plays TV chef and lifts out a finished cake; down to the copy's bare grey floor
Location: vault_replica | Light: interior_warm
Imitates: R18 (travel through the set), R26 (macro on a table detail)
Camera: wide over the warehouse onto the copy (5.5 m, h 2.4, fov 40) | GLIDE ending w175 dur 26 to MS behind the boss and the film camera, the copy in frame (h 1.5, fov 34) | GLIDE ending w182 dur 24 arc 0.7 to MS at the prop table (2.4 m, h 1.3, fov 32) | GLIDE ending w195 dur 26 down to the bare floor inside the copy (1.2 m, h 0.5, fov 32) | ARC 40 | HOLD_PUSH 0.004
Cast: crew_b_plain at (1.7, 0, -1.4), action hammer, facing 1 (at the shelf), until w172; walk at w172 off screen right to (3.4, 0, 1.2) until w178
Cast: boss_plain at REPLICA.camera, action idle, facing -1 (into the copy), handF on the film camera; expr scheming@+0, smug@w175, happy_closed@w188
Cast: crew_a_mask at (-0.8, 0, -1.2), action idle, facing 1; walk at w179 to the prop table (-1.6, 0, 2.2) until w182; expr neutral@+0, happy_closed@w186-2
World: the copy (no logo, bare grey floor, cash shelves full, the round door painted plywood); an open prop_duffel_open in the copy; the bomb prop (unlit); the work light with its warm shaft; prop_cake on the prop table under a cloth until w184-4; a smoke machine and cables
Motion: work light hums, dust motes in the shaft drift, the film camera's red tally light blinks
VFX: sawdust and splinters off each hammer blow (w165, w167, w169); dust motes in the shaft; a small sparkle off the cake when it appears (w186)
SFX: hammer@w165 x3/9, snap@w175, cloth@w184-4, shimmer@w186, whoosh@w192-6 gain -8
Callouts: none
Speaks: none
Acting: "built" -> crew_b_plain.hand_f swings the hammer onto the shelf board (wind-up 2f, strike 5f, recoil 3f, lean 15); "filmed" -> boss_plain.hand_f on the film camera, then a "point" at the actors (action!) on w175, the tally light on; crew_a_mask.hand_f shoves cash into the duffel (lean 35, two pushes) for the take; "baked the night before" -> crew_a_mask.hand_b whips the cloth off and both hands lift the finished cake to chest height (hold, 8f), presenting it like a TV chef; faces: crew_a neutral -> happy_closed with the cake; boss scheming -> smug -> happy_closed (the crew's world)
Continuity: start: crew_b_plain at the shelf with the hammer, boss_plain behind the film camera, crew_a_mask inside the copy by the duffel; the cake under a cloth on the prop table. End: crew_a_mask at the prop table holding the cake at chest height; boss behind the camera; the camera low on the copy's bare floor
Sightlines: crew_b_plain at the board; boss at the copy (facing -1); crew_a_mask at the duffel, then at the camera on the film tripod while presenting the cake (the in-world camera, not our lens)
Depth: scaffold poles and cables in the foreground; the copy's open front framing the actors at about 40 %; the work light stand and the scaffold rising into the top third; the world reacts: sawdust in the work-light shaft on each blow

#### Beats
| at | s | track | beat |
|---|---|---|---|
| +0 | 45.93 | CAM | wide over the warehouse onto the copy, arc 40 degrees right, push 0.004 |
| +0 | 45.93 | LIGHT | interior_warm, one warm work-light shaft slanting into the copy |
| +0 | 45.93 | ENV | dust motes drift in the shaft |
| w165-3 | 46.27 | crew_b_plain.hand_f | hammer: anticipation 2f, strike 5f, recoil 3f, on w165, w167, w169; lean 15 |
| w165 | 46.37 | VFX | sawdust and splinters off each blow |
| w175-26 | 47.70 | CAM | GLIDE 26f in-out down behind the boss and the film camera |
| w172 | 47.83 | crew_b_plain.legs | walks off screen right with the hammer |
| w175-3 | 48.47 | boss_plain.hand_f | points at the actors (action!), 8f; expr smug |
| w175 | 48.57 | ENV | the film camera's red tally light on |
| w176 | 48.83 | crew_a_mask.hand_f | shoves cash into the duffel, lean 35, two pushes (w176, w178) |
| w179 | 49.60 | crew_a_mask.legs | walks to the prop table |
| w182-24 | 49.47 | CAM | GLIDE 24f in-out, arc 0.7 m, to the prop table |
| w184-4 | 50.87 | crew_a_mask.hand_b | whips the cloth off the cake (6f) |
| w186-6 | 51.10 | crew_a_mask.hand_f | both hands lift the cake to chest height, presenting (8f); expr happy_closed at w186-2 |
| w186 | 51.30 | VFX | small sparkle off the cake |
| w188 | 51.70 | boss_plain.mouth | expr happy_closed (laughs, head tilt 8) |
| w195-26 | 52.60 | CAM | GLIDE 26f in-out down into the copy, low over its bare grey floor |
| end-8 | 54.03 | OUT | dip to dark 8f each side (back to the real vault) |

## Shot S06
Words: w198-w218
Narration: and his real floor has a brand new gold logo. Not one scorch mark on it, and every shelf is empty.
Look: low over the real floor, the gold crown logo shining under the cold lamp, the camera slides across it: clean, no scorch, no smoke; it rises to the billionaire standing among bare steel shelves, his hand on an empty one
Location: vault | Light: interior_warm
Imitates: R22 (macro on the key object, then the change), R21 (tilt to the person)
Camera: low macro over the logo (1.1 m, h 0.35, fov 32) | DRIFT right 0.5 m | GLIDE ending w207-1 dur 8 ease out closer on "gold" (fov 27) | GLIDE ending w215 dur 28 up to MS billionaire among the empty shelves (2.8 m, h 1.4, fov 34) | ARC -28 | HOLD_PUSH 0.004
Cast: billionaire at (1.3, 0, -1.6), action idle, facing 1 (toward the right shelves); expr shock@+0, sad_cry@w216-2
World: the gold logo at VAULT.logo, spotless; state.shelvesEmpty true (bare steel, one paper cash band on a shelf); no smoke, no scorch
Motion: the cold lamp glow breathes, a cash band flutters in the air vent draft
VFX: a slow glint across the logo on "gold" (w206); dust motes in the lamp cone
SFX: shimmer@w206 gain -6, creak@w214 gain -8, crickets@w216 gain -8
Callouts: none
Speaks: none
Acting: "every shelf is empty" -> billionaire.hand_f slides along the empty shelf (lean 20 toward it, hand moves along over 12f), then lifts the lone paper band off it (prop swap); faces: shock -> sad_cry on "empty"
Continuity: start: billionaire standing (from S04: bent, hand on stomach; he has straightened and turned to the shelves, front hand at his side). End: front hand on the empty shelf holding a paper cash band, sagging 15 degrees
Sightlines: billionaire looks at the empty shelves (facing 1), then down at the band in his hand; never the lens
Depth: the logo filling the bottom of the frame in the macro; the shelves as tall bare frames into the top third; the billionaire at about 40 %; the world reacts: the lamp fades dimmer on "empty"

#### Beats
| at | s | track | beat |
|---|---|---|---|
| +0 | 54.30 | CAM | low macro over the logo, drifting right 0.5 m, arc 28 degrees left, push 0.004 |
| +0 | 54.30 | LIGHT | interior_warm, cold white lamp cone on the logo, vignette 0.5 |
| w207-9 | 55.93 | CAM | GLIDE 8f ease-out closer on the logo, ends 1f before "logo" |
| w206 | 55.97 | VFX | slow glint across the gold logo |
| w208 | 56.80 | ENV | camera passes over the clean floor: no scorch, no smoke |
| w215-28 | 57.53 | CAM | GLIDE 28f in-out up to MS of the billionaire among the empty shelves |
| w214 | 58.30 | billionaire.hand_f | slides along the empty shelf (lean 20, 12f) |
| w216-2 | 58.63 | billionaire.mouth | expr sad_cry |
| w216 | 58.70 | LIGHT | then.fade 30: the lamp dims |
| w217 | 59.00 | billionaire.hand_f | lifts the lone paper band off the shelf (prop swap to the band) |
| end | 59.70 | OUT | hard cut |

## Shot S07
Words: w219-w251
Narration: That SWAT team he waved out the front door was the crew. And those gear bags held every dollar of his hundred and sixty million. He didn't just get robbed, he got directed.
Look: the back of the grey van at night, three SWAT officers on the benches with the gear bags at their feet; on "was the crew" they pull their helmets off, calm faces; the boss unzips a gear bag: cash glows inside; the camera glides past them to the rear windows: across the street the billionaire still stands in the lit casino doorway, holding the door; back to the boss, who raises a clapperboard and snaps it shut on "directed", and winks
Location: getaway_van | Light: night
Imitates: R23 (mask comes off), R28 (ends on a wink with a punch-in)
Camera: MS across the van from the rear corner (2.3 m, h 1.25, fov 36) | GLIDE ending w230 dur 22 to MS on the boss and crew_a | GLIDE ending w236 dur 20 down to the bag at their feet (1.2 m, h 0.7, fov 32) | GLIDE ending w246 dur 30 arc -0.5 past the crew to the rear windows and the casino doors across the street (fov 30) | GLIDE ending w251-1 dur 18 back to MCU boss (2 m, h 1.15, fov 28) | ARC 45 | HOLD_PUSH 0.004
Cast: boss seated at (-0.6, 0, -0.6), action sit_rock, facing 1; hat off at w229-2 (## Engine needs 5); expr neutral@+0, calm_closed@w229, smug@w235, smug@w249, wink@w251-2
Cast: crew_a seated at (0.6, 0, -0.4), action sit_rock, facing -1; hat off at w229+2; expr neutral@+0, happy_closed@w230
Cast: crew_b seated at (0.6, 0, -1.4), action sit_rock, facing -1; hat off at w229+5; expr neutral@+0, grin_teeth@w231
Cast: billionaire across the street at (0.4, 0, -24), action idle, facing 0, handB on the door; expr happy_closed@+0
World: two prop_gear_bag on the floor; one opens at w233: prop_gear_bag gone at w233, prop_duffel_open in its place; the boss's back hand lifts one prop_hundred_bill out of it on "hundred" (w240) and snaps it taut; prop_clapperboard on the bench by the boss until w249-6, then in his front hand; the casino front across the street with the door held open
Motion: the dome lamp hums, casino neon flickers across the street, a passing car's headlight sweep at w240
VFX: warm gold glow rising out of the opened bag (w235); a neon pink rim on the rear windows; a small dust puff from the clapper snap (w251)
SFX: cloth@w229-2 x3/4, coins@w235, whoosh@w244-30 gain -8, snap@w251-1
Callouts: none
Speaks: none
Acting: "was the crew" (helmets off) -> each officer's hand_f grips the helmet and lifts it off (wind-up 2f, lift 6f), helmet to the lap (staggered 4f); "held" (bags) -> boss.hand_f unzips the gear bag at his feet (lean 35 down into it, zip pull 8f), cash glows; "directed" -> boss.hand_f raises the clapperboard and snaps the arm shut (anticipation 2f, snap 3f, recoil 3f), then a wink; faces: neutral (helmets on) -> calm_closed / happy_closed / grin_teeth as they come off -> boss smug -> wink on "directed"; the billionaire far away keeps beaming (happy_closed)
Continuity: start (from S03 end): the three officers in SWAT kit and helmets, seated on the benches, gear bags on the floor; the billionaire still at the casino door holding it, across the street. End: helmets in laps, one bag open with cash, the boss holding the clapperboard, snapped shut
Sightlines: the crew look at each other as the helmets come off (facing toward each other); the boss looks down into the bag, then out of the rear window at the casino (head turn -0.3, w244), then at the lens only for the final wink (deliberate)
Depth: a bench edge and a helmet in the foreground; the crew at about 45 %; the rear windows' frame and the casino's neon sign across the street in the top third; the billionaire small in the lit doorway; the world reacts: the gold glow from the bag lights their faces, a headlight sweep across the van

#### Beats
| at | s | track | beat |
|---|---|---|---|
| +0 | 59.70 | CAM | MS across the van from the rear corner, arc 45 degrees right, push 0.004 |
| +0 | 59.70 | LIGHT | night: warm dome lamp, casino neon pink through the rear windows, vignette 0.7 |
| +0 | 59.70 | boss.body | seated still, helmet on, gear bag at his feet |
| w230-22 | 61.30 | CAM | GLIDE 22f in-out to the boss and crew_a |
| w229-2 | 61.83 | boss.hand_f | grips the helmet and lifts it off (wind-up 2f, lift 6f), to his lap; expr calm_closed |
| w229+2 | 61.97 | crew_a.hand_f | helmet off (6f); expr happy_closed at w230 |
| w229+5 | 62.07 | crew_b.hand_f | helmet off (6f); expr grin_teeth at w231 |
| w229-2 | 61.83 | SFX | cloth x3 (helmets off) |
| w233-6 | 62.70 | boss.hand_f | leans 35 down into the gear bag and pulls the zip (8f) |
| w236-20 | 62.97 | CAM | GLIDE 20f in-out down onto the open bag |
| w235 | 63.40 | VFX | warm gold glow rises out of the bag, cash stacks visible |
| w235 | 63.40 | SFX | coins |
| w235 | 63.40 | boss.mouth | expr smug |
| w240-6 | 64.23 | boss.hand_b | lifts one hundred-dollar bill out of the bag and snaps it taut (prop prop_hundred_bill, 8f) |
| w240 | 64.43 | ENV | a passing car's headlights sweep across the van |
| w246-30 | 65.10 | CAM | GLIDE 30f in-out, arc -0.5 m, past the crew to the rear windows: across the street the billionaire still holds the casino door |
| w244 | 65.70 | boss.head | turns to the rear window (turn -0.3, 6f) |
| w246 | 66.10 | billionaire.hand_f | small wave toward the street (far, 10f) |
| w249-6 | 66.63 | boss.hand_f | picks up the clapperboard from the bench, raises it (8f) |
| w249 | 66.83 | boss.mouth | expr smug, head level |
| w251-18 | 66.50 | CAM | GLIDE 18f in-out back to MCU boss |
| w251-1 | 67.07 | boss.prop | the clapper arm snaps shut (anticipation 2f, snap 3f, recoil 3f) |
| w251-1 | 67.07 | SFX | snap (the clapper) |
| w251-2 | 67.03 | boss.eyes | wink to the lens (deliberate) |
| w251 | 67.10 | VFX | small dust puff off the clapper |
