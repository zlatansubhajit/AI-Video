# Episode: voldemort_in_mirzapur
Title: Voldemort in Mirzapur Picked the Wrong Haveli
Voice: elevenlabs:<voice_id from config.json>
Pace: 3.7
Captions: single_word
Locations: haveli_courtyard
Music: auto

<!--
Layout (haveli_courtyard, metres, the default camera looks toward -Z, +X is screen right). One connected set, three zones:
  courtyard centre: stone-flag floor 12 x 12 round (0,0,0); a tulsi planter (0.9,0,-1.6); a brass water pot and a
  marigold string on the foreground edge; `apparate_spot` (-0.3,0,1.0) where the Dark Lord lands (S01 and S05 end).
  veranda (back, z -3.2 .. -5.5, floor raised 0.3 m) under three carved sandstone arches, a first-floor gallery with a
  wooden balustrade and green jali shutters above; `kaleen_chair` (0.3,0.3,-3.9): a heavy carved wooden armchair with a
  small brass tea table beside it; rolled carpets stacked on both sides of the chair `carpets_l` (-1.5,0.3,-4.4) and
  `carpets_r` (2.0,0.3,-4.4), more piled along the gallery (reds, indigos, saffron).
  stairs: stone stairs up the left wall (-4.5,0,-1 .. -4.5,3,-4.5); `munna_pillar` (-1.9,0,-1.9), the veranda's front
  left pillar Munna leans on.
  gym corner (front right): a dumbbell rack, a flat bench and a pull-up bar `gym` (3.3,0,1.4).
  iron gate in the front wall behind the camera with a painted board "TRIPATHI HAVELI" (seen in the S01 crane).
Light: golden afternoon (chai time), sun from the back left over the walls, one light shaft slanting under the middle arch
  onto Kaleen's chair. Sky only above the walls (no horizon is visible from inside the courtyard).
Loop: S05 ends on the S01 opening framing (high wide over the courtyard) at the moment the Dark Lord lands on
  `apparate_spot` in a burst of black smoke and dust; S01 opens on that burst clearing. Light matches (golden).
Overlays: the user's original brief had a top banner and a red-cross pop-up check. The approved story speaks both
  instead (the 99% line; the letter's two reasons). The engine already has `banner` and `checklist` overlays (used by
  earlier crossover videos); they are NOT in this script unless the user asks for them.
Drawn parts (phase 3, assets_src/v4/voldemort_in_mirzapur/draw_parts.py; nothing generated for the cast):
  torsos robe_dark_lord, vest_gym_chain, shirt_munna_print, kurta_shawl; hat hat_sorting (with a face). Recipes are in
  assets_src/v4/voldemort_in_mirzapur/recipes.json. Library: hair_crop_black, hair_side_volume_black,
  hair_side_part_black, mst_short_black, prop_chai_cup.
-->

## Cast
dark_lord: dark_lord
guddu: guddu
munna: munna
kaleen: kaleen

## Light arc
golden for the arrival and the spell duel (S01-S03), with the green spell flooding the courtyard green for the
"budget" line (a green practical lamp on the wand tip, w34-w46) and dying back to golden when the beam fizzles; fades to
golden_drama (then.fade 30) as Kaleen sips his tea (S04, w112), golden_drama + vignette 0.7 on Kaleen's line and the
carpet reveal; S05 opens in golden_drama and fades back to golden (fade 20) on the drop (w161) so the last frame matches
the first.

## Music arc
intrigue@w0
drama@w27
comedy@w46
tension@w112
cut@w125 0.4
triumph@w132
comedy@w144

## Engine needs
1. Set `haveli_courtyard` (WORLD.md set-builder recipe): stone-flag floor, two-storey ochre plaster walls with carved
   sandstone arches, wooden gallery balustrade, green jali shutters, stone stairs, veranda, carved armchair and brass tea
   table, rolled-carpet stacks (3D cylinders with painted carpet ends), gym corner (rack, bench, pull-up bar), tulsi
   planter, brass pot, marigold strings (sway, gusts), pigeons on the gallery rail that take off on a gust, painted gate
   board "TRIPATHI HAVELI", light shaft under the middle arch, interior-courtyard sky above the walls. Named places above.
2. Apparate: a column of black smoke that twists in and bursts out with a crack (reuse `portal` with a near-black
   `color` and a smoke `vfx` burst, or a small `apparate` object); the same burst ends S05 for the loop.
3. Avada beam from the wand: reuse `beam` (actor dark_lord, hand front, green `#3dff6a`) but it must shrink to a thread
   and end in a tiny green puff 0.3 m short of Guddu (a `fizzleAt` anchor: length eases to 0, puff at the tip), plus a
   green lamp on the wand tip that floods the courtyard while the beam lives.
4. Talking Sorting Hat: munna's worn `hat_sorting`, tilted sideways, gets its own face: two crease eyes that look down
   into his head (w99-w102), sweat drops (w103-w104), and a mouth in the brim fold that lip-syncs `speaks` w107-w111
   (today `speaks` only drives a head's mouth). Munna's own mouth stays shut (he grins).
5. Owl: moving prop `prop_owl` with `swap: { id: "prop_owl_flap", every: 3 }` along a `via` path (exists); the letter
   it carries drops from its feet into the Dark Lord's hand: a falling prop `prop_letter_rejected` handed to the actor
   (`prop` key) at the catch frame.
6. Flying carpet: a carpet that unrolls off the top of `carpets_r` on Kaleen's hand flick (w136) and rises to hover
   0.6 m above the veranda with a slow ripple and tassels swinging (w138-w143).
7. Apparate attempt and drop: the Dark Lord spins (facing flips every 3 f with the smoke column around him) and lifts
   0.8 m off the floor (w145-w150); after the clang he falls back onto `apparate_spot` with a squash on landing. Needs an
   actor height offset key (`y`) with a fall ease; check whether `to`/`until` can carry y today.
8. Thrown dumbbell: `prop_dumbbell` thrown on an arc (`via`) from Guddu's hand to the Dark Lord's head, spinning, then
   dropping to the floor (`gone` not needed). Moving props exist; a spin (`turn` over time) may not.
9. Shine on the bald head: a sparkle/glint on the Dark Lord's head at w122 (`vfx` sparkle at the head, scale 0.3).

## Assets

### extra nose_slits
Slot: moustache
Width: 0.26
Background: magenta
Description: (drawn in code) two thin slanted nostril slits, no nose

### prop prop_wand_pale
Length: 0.7
Axis: diagonal
Background: magenta
Description: (drawn in code) a long thin pale bone-white magic wand, slightly knobbly, a curved hooked handle end and a pointed tip

### prop prop_katta
Length: 0.5
Axis: diagonal
Background: magenta
Description: (drawn in code) a crude home-made single-shot country pistol: a short dull steel barrel, an exposed hammer, a rough brown wooden grip wrapped with black tape, flat cartoon style

### prop prop_dumbbell
Length: 0.55
Axis: center
Background: magenta
Description: (drawn in code) a heavy black iron gym dumbbell: two round black plates on each end of a short knurled steel bar, side view

### prop prop_letter_rejected
Length: 0.5
Axis: center
Background: magenta
Description: (drawn in code) an old cream parchment letter held open, a red wax seal at the top, neat green ink handwriting, two big red rubber-stamp crosses across it (upper half and lower half), uneven stamp ink

### prop prop_owl
Length: 0.6
Axis: center
Background: magenta
Description: a small round brown barn-style owl flying toward the viewer, wings spread wide and level, big round eyes, a rolled letter in its feet, flat cartoon style

### prop prop_owl_flap
Length: 0.6
Axis: center
Background: magenta
Description: the same small brown owl with the rolled letter in its feet, wings swept down below its body in the downstroke, same size and pose otherwise

### location haveli_courtyard
Description: (drawn in code) the inner courtyard of an old north-Indian haveli at afternoon chai time: stone-flag floor, two-storey ochre and peach plastered walls, carved sandstone arches over a raised veranda, a wooden first-floor gallery with green jali shutters, stone stairs up one wall, a heavy carved wooden armchair and a brass tea table on the veranda, stacks of rolled handmade carpets in deep red, indigo and saffron, a tulsi planter, marigold strings, a home-gym corner with a dumbbell rack and a pull-up bar, an iron gate with a painted board
Second time: none
Backdrop: none

## Shot S01
Words: w0-w26
Narration: The darkest wizard alive just apparated into the wrong haveli in Mirzapur. No nose, no hair, hunting the Elder Wand, and three calm men stare right back.
Look: high over the courtyard a black smoke column cracks open and the Dark Lord rises out of it; the camera cranes down to his chalk-white noseless face and bald dome, then orbits behind his shoulder onto three unbothered men: Guddu by the tulsi planter, Munna leaning on a pillar in a sideways hat, Kaleen in his armchair with chai
Location: haveli_courtyard | Light: golden
Imitates: MOTION.md opening establishing sweep (one crane down into the place, then an orbit reveal)
Camera: base high wide over the courtyard (pos 0,6.5,9 target -0.3,0.8,0.5 fov 44) | CRANE_DOWN at w5 ending w12-1 (about 60 f, front-loaded) down to an MCU of his face and bald dome (dist 2.3, h 1.55, fov 28) | GLIDE ending w24-1 dur 30 arc 1.2 orbit behind his left shoulder onto the trio (fov 36) | ARC 35 | HOLD_PUSH 0.004
Cast: dark_lord at apparate_spot, crouched in the smoke at +0, rises to standing at w5, action idle, prop prop_wand_pale in hand_f, facing -1 then 1; expr determined@+0, smug@w8-2, skeptical@w20-2, small_surprise@w24-2
Cast: guddu standing by the tulsi planter (1.3,0,-1.2), action idle, facing -1, prop_katta tucked at his hip (hand_b), arms low; expr neutral@+0, skeptical@w24-2
Cast: munna leaning on munna_pillar, action idle, lean -6, facing 1, hat_sorting on sideways (recipe); expr smug@+0
Cast: kaleen seated in kaleen_chair, action sip_tea, prop prop_chai_cup, facing 0; expr calm_closed@+0, neutral@w24-2
World: haveli set; gate board "TRIPATHI HAVELI" seen in the crane; carpet stacks on the veranda; gym corner front right
Motion: marigold strings sway, pigeons on the gallery rail, light shaft dust motes
VFX: black smoke column bursts outward at w5 (scale 0.8, dark grey with violet edges), dust ring across the flags
SFX: whoosh@+0, snap@w5-1, thud@w5, cloth@w16, birds@w20
Callouts: none
Speaks: none
Acting: "apparated" -> the Dark Lord unfolds from a crouch inside the bursting smoke (crouch -> stand 8f, overshoot up, settle), wand hand sweeping out to the side; "hunting" -> he turns his head left then right (head.turn -0.6 -> 0.6) with the wand raised like a dowsing rod; faces: determined -> smug -> skeptical -> small_surprise
Continuity: start: dark_lord crouched inside the smoke at apparate_spot, wand in his front hand (matches the S05 landing); guddu standing, katta tucked at his hip, both hands empty; munna leaning on the pillar, hat on sideways, hands in pockets (handF/handB "low"); kaleen seated, chai cup in his front hand. End: dark_lord standing at apparate_spot facing the trio (screen right), wand raised; the others unchanged
Sightlines: dark_lord looks out over the courtyard (head turns) then at the trio; guddu, munna and kaleen all look at him from w20 (look -1/1 toward him), never the lens
Depth: foreground brass water pot and marigold string on the bottom edge; the Dark Lord at about 40 % frame height in the MS; arches and the gallery rise into the top third; pigeons flutter on the rail at w20 (world reaction to the stare-down)

#### Beats
| at | s | track | beat |
|---|---|---|---|
| +0 | 0.00 | CAM | high wide over the courtyard, gate board passing below the lens, slow arc right |
| +0 | 0.00 | ENV | marigolds sway; pigeons on the gallery rail; dust motes in the light shaft |
| +0 | 0.00 | VFX | black smoke column swirling at apparate_spot (the S05 landing burst still clearing) |
| +0 | 0.00 | dark_lord.body | crouched in the smoke, wand hand low |
| w5-2 | 1.37 | dark_lord.body | rises out of the crouch 8f (gesture), overshoot up 2f, settles |
| w5-1 | 1.40 | SFX | crack |
| w5 | 1.43 | VFX | smoke bursts outward, dust ring across the flags |
| w5 | 1.43 | CAM | CRANE_DOWN about 60f, front-loaded, landing on an MCU of his face and bald dome 1f before "No" |
| w8-2 | 2.27 | dark_lord.brows | smug: one brow up, chin lifts 6 degrees |
| w14 | 4.63 | VFX | small glint rolls over the bald dome on "no hair" |
| w16-2 | 5.40 | dark_lord.head | turns left (turn -0.6) 6f, wand up like a dowsing rod |
| w18-2 | 5.83 | dark_lord.head | turns right (turn 0.6) 6f |
| w20-2 | 6.53 | dark_lord.eyes | skeptical, eyes narrow toward screen right |
| w20 | 6.60 | ENV | gust: marigolds lift, pigeons flutter on the rail |
| w20 | 6.60 | CAM | GLIDE 30f in-out, arc 1.2 m, orbit behind his left shoulder onto the trio |
| w22+6 | 7.20 | guddu.head | slow 10-degree tilt, eyes on the wizard (listener) |
| w23 | 7.30 | kaleen.prop | lowers the cup 6f, eyes up over the rim |
| w24-2 | 7.57 | munna.brows | one brow up, smirk holds |
| w24-2 | 7.57 | dark_lord.eyes | small_surprise: eyes widen at the three of them |

## Shot S02
Words: w27-w67
Narration: He raises his wand and screams, [voice:dark_lord style:shouting] "Avada Kedavra!" Ninety-nine percent of this cartoon's budget goes into that green flash, and Guddu doesn't even blink. He cocks a desi katta. [voice:guddu style:sarcastic] "Ye lakdi ka chamach apne paas rakho, yahan sirf bhaukaal chalta hai."
Look: low-angle big close-up of the Dark Lord screaming the curse into the lens; a gigantic green beam with lightning floods the whole courtyard green, pigeons explode off the rail, marigolds blow flat; the camera rides the beam across to Guddu, where it thins to a thread and dies in a tiny green puff on his vest; Guddu has not blinked; he pulls a katta from his hip, cocks it, taps the wand aside with the barrel and delivers the line over the wizard's shoulder
Location: haveli_courtyard | Light: golden
Imitates: MOTION.md shot grammar: the mocker's big close-up leaning into the lens, then an over-the-shoulder hold on the hero
Camera: base low-angle MCU of the Dark Lord (pos -0.1,1.0,2.4 target -0.4,1.55,1.0 fov 28) | SNAP_IN ending w33-1 to fov 24 | GLIDE at w35 dur 28 arc 0.8 riding the beam to a wide profile two-shot (fov 40) | GLIDE ending w47-1 dur 20 to over-the-shoulder of the Dark Lord onto Guddu MCU (fov 30) | GLIDE ending w65-1 dur 8 ease out push to fov 26 on "bhaukaal" | ARC -55 | HOLD_PUSH 0.004
Cast: dark_lord at apparate_spot facing 1, action idle, prop prop_wand_pale in hand_f; expr smug@+0, angry_yell@w32-2, shock@w47-2, scared@w52-2, scared@w65-2
Cast: guddu by the tulsi planter facing -1, action idle, prop_katta at his hip, handF low; expr neutral@+0, smug@w56-2, determined@w65-2
Cast: munna leaning on munna_pillar (soft, background), facing 1; expr smug@+0, grin_teeth@w48+6
Cast: kaleen seated in kaleen_chair (soft, background), action sip_tea; expr calm_closed@+0
World: haveli set
Motion: marigolds sway; gust at w34 (everything blows flat toward the back wall), pigeons take off at w34
VFX: wand tip charges green from w32; beam from w34 to w46 (green #3dff6a, lightning sparks crawling along it, green flash lighting the flags and walls); beam thins over w45-w47 and ends in a tiny green puff on Guddu's vest at w48; a small spark at the katta hammer at w52
SFX: whoosh@w32-6, crackle@w34 gain +4, swell@w36, pop@w48 gain -8, snap@w52, sting@w65
Callouts: none
Speaks: dark_lord w33-w34, guddu w56-w67
Acting: "raises his wand" -> dark_lord.hand_f lifts the wand overhead (wind-up down 3f, raise 6f, overshoot), leaning back 10 degrees; "screams" -> big beat: upper body and head snap forward 30 degrees into the lens on "Avada" (lean + head.tilt, snap), wand thrust forward on "Kedavra"; "cocks a desi katta" -> guddu.hand_b draws the katta from his hip to chest height (6f), guddu.hand_f pulls the hammer back (3f wind-up, click on "cocks"); "lakdi ka chamach" -> guddu.hand_b taps the wand aside with the barrel (w58, the wand tip dips 30 degrees); faces: Dark Lord smug -> angry_yell -> shock -> scared; Guddu neutral (no blink) -> smug -> determined
Continuity: start: dark_lord standing at apparate_spot facing the trio, wand in his front hand, held low (S01 end); guddu standing, katta tucked at his hip. Change on camera: wand raised at w28, beam fires at w34, beam fizzles at w48; the katta comes out at w51-w52 and stays in Guddu's back hand, pointed at the wizard; the wand is pushed aside at w58 and stays lowered. End: dark_lord standing, wand lowered and tipped down, scared; guddu standing with the katta levelled at him
Sightlines: dark_lord glares at Guddu (facing 1); Guddu stares back at the wizard the whole time, deadpan, with no blink from w44 to w52 (blink off); munna and kaleen watch from the background
Depth: in the close-up, the Dark Lord's head and wand fill the upper frame with the arches behind; the wide shows the full beam crossing the courtyard with the tulsi planter in the foreground; the over-the-shoulder keeps the Dark Lord's soft shoulder and bald head in the left foreground, Guddu at about 45 % frame height; the world reacts to the beam (green light on every wall, pigeons off the rail, marigolds blown flat)

#### Beats
| at | s | track | beat |
|---|---|---|---|
| +0 | 9.47 | CAM | low-angle MCU of the Dark Lord, arches above him, slow arc left |
| +0 | 9.47 | guddu.body | standing still, katta at his hip, hands low |
| w28-3 | 9.53 | dark_lord.hand_f | wand dips 3f, then rises overhead 6f (gesture), overshoot 2f |
| w28 | 9.63 | dark_lord.body | leans back 10 degrees |
| w32-2 | 10.53 | dark_lord.eyes | angry_yell: brows slam down, steam puff |
| w32 | 10.60 | VFX | green glow charging on the wand tip |
| w33-7 | 11.27 | CAM | SNAP_IN 6f ease-out to fov 24, ends 1f before "Avada" |
| w33-2 | 11.43 | dark_lord.body | snaps forward 30 degrees into the lens (lean + head.tilt, snap 2f), holds with a 4-degree drift |
| w34-1 | 11.80 | dark_lord.hand_f | thrusts the wand forward 4f |
| w34 | 11.83 | VFX | beam fires: huge green beam, lightning crawling along it, green flash on the flags and walls |
| w34 | 11.83 | LIGHT | green wand-tip lamp floods the courtyard (rises 4f) |
| w34 | 11.83 | ENV | gust: marigolds blown flat, pigeons burst off the rail |
| w35 | 12.87 | CAM | GLIDE 28f in-out, arc 0.8 m, riding the beam out to a wide profile two-shot |
| w44 | 15.63 | guddu.eyes | locked open; blink disabled until w52 |
| w45 | 15.97 | VFX | beam thins to a thread over 6f |
| w47-21 | 16.27 | CAM | GLIDE 20f in-out to over the Dark Lord's shoulder onto Guddu MCU |
| w47-2 | 16.90 | dark_lord.eyes | shock: eyes snap wide |
| w48 | 17.27 | VFX | tiny green puff on Guddu's vest; the beam is gone |
| w48 | 17.27 | LIGHT | green lamp dies 6f, golden again |
| w48+6 | 17.47 | munna.mouth | grin_teeth (listener reacts, background) |
| w51-2 | 18.37 | guddu.hand_b | draws the katta from his hip to chest height 6f (gesture) |
| w52-3 | 18.43 | guddu.hand_f | pulls the hammer back 3f; click lands on "cocks" |
| w52 | 18.53 | VFX | small spark at the katta hammer |
| w52-2 | 18.47 | dark_lord.eyes | scared, pale tint creeping in |
| w56-2 | 19.77 | guddu.brows | smug: one brow up, lids heavy |
| w58-1 | 20.20 | guddu.hand_b | taps the wand aside with the barrel 5f; the wand tip dips 30 degrees |
| w60+6 | 20.87 | dark_lord.body | shrinks back 8 degrees (listener reacts) |
| w62 | 21.17 | guddu.head | tilts 7 degrees on "rakho", holds |
| w65-9 | 21.90 | CAM | GLIDE 8f ease-out push to fov 26, ends 1f before "bhaukaal" |
| w65-2 | 22.13 | guddu.brows | determined: brows down, head level |
| w65-2 | 22.13 | dark_lord.eyes | scared: double-take wobble 8 degrees each way |
| end-4 | 22.97 | OUT | hard cut (new subject: the owl) |

## Shot S03
Words: w68-w111
Narration: An owl drops a Hogwarts letter with two red crosses. No magic licence in UP, and Sorting Hat confiscated by Munna Bhaiya. Munna's wearing it sideways, like a cap. The hat peeks inside his head, starts sweating, and yells, [voice:hat style:panicked] "Gryffindor nahi... MIRZAPUR KI GADDI!"
Look: an owl flaps down over the gallery and drops a letter into the Dark Lord's hand; he holds it up to read, two big red crosses pulse on each reason; a whip to Munna leaning on the pillar with the patched Sorting Hat on sideways like a cap; the hat's crease eyes look down into his head, it starts sweating and screams up at the sky while Munna grins
Location: haveli_courtyard | Light: golden
Imitates: two_cups S05 (quick reframes along the set on each named item), then a whip to the punchline
Camera: base MS of the Dark Lord looking up, gallery and sky above (pos 0.6,1.1,3.3 target -0.2,1.9,0.8 fov 38) | FOLLOW the owl from +0 | GLIDE ending w73-1 dur 22 down to the letter in his hands (insert, dist 1.2, fov 30) | QUICK_PAN ending w88-1 dur 6 whip to Munna on "Munna" | GLIDE ending w99-1 dur 20 in on the hat (MCU, fov 26) | SNAP_IN ending w109-1 dur 6 to fov 22 on "MIRZAPUR" | ARC 60 | HOLD_PUSH 0.004
Cast: dark_lord at apparate_spot facing 1, action idle, wand in hand_b (lowered), catches prop prop_letter_rejected in hand_f at w70, then action hold from w72; expr scared@+0, curious@w72-2, skeptical@w78-2, shock@w86-2
Cast: munna leaning on munna_pillar facing 1, action idle, hat_sorting sideways (recipe), hands low; expr smug@+0, scheming@w93-2, yell_happy@w109+6
Cast: guddu walks from the tulsi planter to the gym corner in the background (to gym, until w104), carries the katta tucked; expr neutral@+0
Cast: kaleen seated in kaleen_chair (background), action sip_tea; expr calm_closed@+0
World: haveli set; owl prop_owl swapping with prop_owl_flap every 3 f, flying in over the gallery rail along a via path from +0 to w71, then out over the right wall until w77
Motion: marigolds sway; gust at w109 (the hat's yell blows the marigolds and Munna's hair)
VFX: letter falls from the owl's feet at w70 into his hand (prop drop); a red flash pulse on cross 1 at w79 and cross 2 at w85 (scale 0.15); sweat drops flicking off the hat at w103-w104 (accent); golden flash ring around the hat at w109
SFX: owl@+0, cloth@w70, whoosh@w88-6, sting@w79 gain -6, sting@w85 gain -6, gasp@w103, swell@w109
Callouts: none
Acting: "drops" -> the owl's feet open over the Dark Lord, the letter tumbles 12f into his front hand (hand_f reaches up 6f, catches, recoil down); he unfolds and holds it up to read (action hold, lean 15 forward); "wearing it sideways" -> munna.hand_f flicks the hat's brim like a cap (3f wind-up, 5f flick, settle) on "cap"; "peeks inside his head" -> the hat's eyes roll down toward his head and its tip bends over (Engine needs 4); "starts sweating" -> sweat drops, the hat trembles; "yells" -> the hat's brim mouth gapes and yells, lip-synced (Engine needs 4); faces: Dark Lord scared -> curious -> skeptical -> shock; Munna smug -> scheming -> yell_happy
Continuity: start: dark_lord standing at apparate_spot, wand lowered in his front hand (S02 end) - the wand moves to his back hand at w68 to free the front hand; guddu standing with the katta levelled, lowers it and tucks it at his hip at w68, then walks to the gym (arrives w104, stands by the rack, the katta still at his hip); munna leaning on the pillar, hat sideways, hands low. Change on camera: the letter arrives in the Dark Lord's front hand at w70 and stays there; Munna's front hand goes to the hat brim at w95 and back down at w97. End: dark_lord standing holding the letter (front) and the wand (back), shocked; munna leaning, grinning, hat screaming; guddu at the gym rack
Sightlines: dark_lord looks up at the owl (look up, head.tilt back 15), then down at the letter, then whips to Munna on w88; munna looks at the Dark Lord, then rolls his eyes up toward the hat at w100; the hat's eyes look down into his head, then up at the sky as it yells
Depth: the gallery rail and jali shutters fill the top third for the owl; the insert keeps the courtyard soft behind the letter; Munna's MCU has the pillar's carved edge in the left foreground and the veranda carpets soft behind; the world reacts to the yell with a gust and a golden ring of light, not a sticker

#### Beats
| at | s | track | beat |
|---|---|---|---|
| +0 | 23.10 | CAM | MS of the Dark Lord looking up; FOLLOW the owl across the gallery, slow arc right |
| +0 | 23.10 | SFX | wingbeats |
| w68-2 | 23.10 | dark_lord.hand_b | takes the wand into his back hand 6f; front hand free |
| w68 | 23.17 | guddu.hand_b | lowers the katta and tucks it at his hip 8f, then walks toward the gym |
| w69-2 | 23.20 | dark_lord.head | tilts back 15 degrees, eyes up at the owl |
| w70-1 | 23.50 | VFX | the letter tumbles from the owl's feet |
| w70+8 | 23.80 | dark_lord.hand_f | reaches up 6f and catches the letter; recoil down 4f |
| w72-2 | 23.87 | dark_lord.body | action hold: the letter up at reading height, leans 15 forward; expr curious |
| w73-23 | 23.47 | CAM | GLIDE 22f in-out down onto the letter (insert) |
| w77-2 | 25.17 | dark_lord.prop | the letter tips toward the lens 6f so both crosses read |
| w78-2 | 25.93 | dark_lord.brows | skeptical: one brow up |
| w79 | 26.17 | VFX | red flash pulse on cross 1 |
| w85 | 27.97 | VFX | red flash pulse on cross 2 |
| w86-2 | 28.10 | dark_lord.eyes | shock: eyes snap wide |
| w88-7 | 28.77 | CAM | QUICK_PAN 6f whip to Munna on the pillar, blurred |
| w93-2 | 30.30 | munna.brows | scheming: sly lids, one brow up |
| w95-1 | 31.10 | munna.hand_f | flicks the hat's brim like a cap 5f (gesture), settles back down by w97 |
| w99-21 | 31.40 | CAM | GLIDE 20f in-out in on the hat (MCU) |
| w100-2 | 32.27 | munna.eyes | roll up toward the hat |
| w100 | 32.33 | munna.head | the hat's crease eyes look down into his head; its tip bends over 8f |
| w103-2 | 33.10 | munna.head | the hat sweats: drops flick off, it trembles 2f jitter |
| w104+6 | 33.60 | guddu.body | arrives at the gym rack, picks up nothing yet (background) |
| w106 | 34.20 | munna.head | the hat's brim mouth gapes open |
| w107 | 34.80 | munna.head | the hat yells w107-w111, lip-synced (Engine needs 4); Munna's own mouth stays shut |
| w109-7 | 35.93 | CAM | SNAP_IN 6f ease-out to fov 22, ends 1f before "MIRZAPUR" |
| w109 | 36.17 | ENV | gust: marigolds and Munna's hair blow back |
| w109 | 36.17 | VFX | golden flash ring around the hat |
| w109+6 | 36.37 | munna.eyes | yell_happy: eyes wide, big laugh (listener reacts to his own hat) |
| end-4 | 37.37 | OUT | hard cut (the boss) |

## Shot S04
Words: w112-w143
Narration: Then Kaleen Bhaiya sips his tea and stares at that shiny bald head. [voice:kaleen] "Shakti chahiye? Pehle kaleen ka dhanda samjho." Turns out, kaleen means carpet, and Voldemort's own world banned flying carpets.
Look: Kaleen in his carved armchair under the arch, the light shaft on him, sipping chai while the light sinks to a deep orange; the camera slides over his shoulder onto the Dark Lord's bald dome, which glints; back to Kaleen for the line in drama light and vignette; then the camera pulls back to reveal carpets piled everywhere, and at a flick of his hand the top carpet unrolls and floats up, while the Dark Lord's eyes go huge
Location: haveli_courtyard | Light: golden then: { at: w112, light: golden_drama, fade: 30 } | vignette 0.7 from w124
Imitates: MOTION.md "save the most dramatic light for the main line", then REVEAL_OUT onto the place
Camera: base MS of Kaleen in the armchair, carpets either side, arch above (pos 0.4,1.2,-1.1 target 0.3,1.05,-3.9 fov 32) | GLIDE ending w121-1 dur 24 arc -1.0 over Kaleen's shoulder onto the Dark Lord's head (fov 30) | GLIDE ending w125-1 dur 18 to Kaleen head and shoulders (fov 26) | REVEAL_OUT at w132 dur 40 to a wide of the veranda and gallery piled with carpets (fov 42) | ARC -45 | HOLD_PUSH 0.004
Cast: kaleen seated in kaleen_chair facing 0, action sip_tea, prop prop_chai_cup; expr calm_closed@+0, neutral@w118-2, smug@w128-2
Cast: dark_lord at apparate_spot facing 1 (seen over Kaleen's shoulder and in the wide), action hold, prop_letter_rejected in hand_f, wand in hand_b; expr shock@+0, scared@w125+8, small_surprise@w137-2
Cast: munna leaning on munna_pillar (wide only), expr grin_teeth@+0
Cast: guddu at the gym rack (wide only), action idle; expr neutral@+0
World: haveli set; carpet stacks carpets_l and carpets_r plus the gallery piles; the flying carpet (Engine needs 6)
Motion: marigolds sway; dust motes in the light shaft; gust at w141 (the flying carpet's tassels and the marigolds)
VFX: glint sparkle on the Dark Lord's dome at w122 (scale 0.3); soft dust off the carpet as it unrolls at w136; a faint warm shimmer under the hovering carpet w138-w143
SFX: spoon@w115, clink@w118, shimmer@w122, cloth@w136, whoosh@w138, shimmer@w141
Callouts: none
Speaks: kaleen w125-w131
Acting: "sips" -> kaleen.hand_f brings the cup to his lips (sip_tea: lift 8f, sip, lower 6f), the cup set down on the brass table at w118 (clink); "stares" -> no hand: his eyes rise slowly and hold on the dome, head still; at "carpet" kaleen.hand_f flicks open (offer gesture, 3f wind-up, 5f flick) toward carpets_r and the top carpet unrolls and rises on his flick; faces: Kaleen calm_closed -> neutral (the stare) -> smug on "dhanda"; the Dark Lord shock -> scared -> small_surprise (wanting the carpet)
Continuity: start: kaleen seated, cup in his front hand (S01 state); dark_lord standing at apparate_spot holding the letter and the wand (S03 end). Change on camera: the cup goes down onto the tea table at w118 and stays there; Kaleen's front hand rests on the armrest until the flick at w136, then rests open; the carpet unrolls off carpets_r at w136 and hovers from w138. End: kaleen seated, hand open on the armrest, smug; the carpet hovering over the veranda; dark_lord standing with the letter and wand, eyes huge
Sightlines: kaleen looks at the Dark Lord's head (look -1 toward the courtyard, head.turn 0.2), never the lens; the Dark Lord looks at Kaleen, then at the hovering carpet (head.tilt back 10) from w138
Depth: the armchair's carved arm and the tea cup in the foreground of the over-the-shoulder; Kaleen at about 45 % frame height in the MS with the arch and light shaft above; the reveal shows carpets in the bottom third, the cast in the middle, the gallery piled with carpets in the top third; the light fading to golden_drama is the world's answer to the boss, not an icon

#### Beats
| at | s | track | beat |
|---|---|---|---|
| +0 | 37.50 | CAM | MS of Kaleen in the armchair under the arch, light shaft on him, slow arc left |
| +0 | 37.50 | kaleen.body | seated still, cup at chest height |
| w112 | 37.57 | LIGHT | fade to golden_drama over 30f |
| w115-8 | 38.27 | kaleen.hand_f | brings the cup to his lips 8f; sip lands on "sips" |
| w115+6 | 38.73 | kaleen.hand_f | lowers the cup 6f |
| w118-1 | 40.10 | kaleen.prop | cup set down on the brass table (clink); hand to the armrest |
| w118-2 | 40.07 | kaleen.eyes | open slowly from calm_closed to a level stare (hides behind a blink) |
| w121-25 | 39.93 | CAM | GLIDE 24f in-out, arc -1.0 m, over Kaleen's shoulder onto the Dark Lord's head |
| w122 | 40.93 | VFX | glint sparkle on the bald dome |
| w123+4 | 41.47 | dark_lord.body | shrinks back 6 degrees, eyes darting (listener reacts) |
| w124 | 41.67 | LIGHT | vignette 0.7 eases in |
| w125-19 | 41.63 | CAM | GLIDE 18f in-out to Kaleen head and shoulders |
| w125 | 42.27 | kaleen.head | one slow 6-degree tilt on "Shakti", holds |
| w128-2 | 43.53 | kaleen.brows | smug: one brow up, lids heavy, closed side smile between phrases |
| w130 | 44.13 | kaleen.eyes | one slow blink |
| w132 | 45.13 | CAM | REVEAL_OUT 40f, fast start, long settle, to a wide of the carpet-piled veranda and gallery |
| w136-2 | 46.30 | kaleen.hand_f | flicks open toward carpets_r 5f (gesture) |
| w136 | 46.37 | VFX | the top carpet unrolls off carpets_r, dust puff |
| w137-2 | 46.93 | dark_lord.eyes | small_surprise: eyes huge on the carpet |
| w138 | 47.13 | VFX | the carpet rises and hovers 0.6 m over the veranda, slow ripple |
| w141 | 48.23 | ENV | gust: tassels swing, marigolds lift |
| w141+6 | 48.43 | munna.head | tilts 10 degrees, grinning (listener) |
| end-4 | 49.83 | OUT | hard cut (the escape attempt) |

## Shot S05
Words: w144-w166
Narration: He tries to apparate home to Hogwarts, and Guddu hurls a dumbbell from the gym. Clang. He drops right back into the courtyard.
Look: centre frame, the Dark Lord drops the letter, spins inside a rising column of black smoke and lifts off the flags; a whip to Guddu in the gym corner winding up and hurling a dumbbell; the camera rides the dumbbell back to the wizard - clang on the dome, sparks, the smoke collapses; he drops back onto the flags in a burst of smoke and dust as the camera cranes up to the same high wide the video opened on
Location: haveli_courtyard | Light: golden_drama then: { at: w161, light: golden, fade: 20 }
Imitates: MOTION.md "the payoff is a wide, centred shot with the event coming at the lens", ending on the S01 opening frame
Camera: base wide centred on the Dark Lord, gym corner in frame right (pos 0.2,1.6,5.2 target 0.4,1.2,0.6 fov 38) | QUICK_PAN ending w153-1 dur 6 whip to Guddu in the gym | FOLLOW prop_dumbbell from w153 | GLIDE ending w159-1 dur 12 back onto the Dark Lord (MS) | CRANE_UP at w161 dur 40 to the S01 base (pos 0,6.5,9 target -0.3,0.8,0.5 fov 44) | ARC 32 | HOLD_PUSH 0.004 | shake at w159 amp 0.04 frames 8
Cast: dark_lord at apparate_spot facing 1, action idle, wand in hand_f (letter dropped at w144); spins w145-w150 (Engine needs 7), rises 0.8 m; expr determined@w144-2, effort@w147-2, ko@w159, dizzy@w162
Cast: guddu at the gym rack facing -1, action idle; picks up prop_dumbbell at w151-6 into hand_f, hurls it at w153; expr determined@w151-2, smug@w160
Cast: kaleen seated in kaleen_chair (background, soft), action sip_tea; expr smug@+0
Cast: munna leaning on munna_pillar (background, soft); expr grin_teeth@+0, yell_happy@w159+6
World: haveli set; the flying carpet still hovering over the veranda; the letter lying on the flags where it fell
Motion: marigolds sway; gust at w145 (the smoke column), gust at w161 (the landing)
VFX: black smoke column twisting up around him w145-w158 (scale 0.8); orange-white sparks and a flash at the dome at w159; the column collapses at w159; black smoke and dust burst at apparate_spot on landing w162 (the S01 opening burst)
SFX: cloth@w144, whoosh@w145 gain +2, crackle@w147, whoosh@w153-6, thud@w153, hammer@w159 gain +6, sting@w159, thud@w162 gain +4
Callouts: none
Speaks: none
Acting: "tries to apparate" -> the Dark Lord drops the letter (hand_f opens 3f, letter falls), raises the wand overhead and spins (facing flips every 3 f, wand arm out), rising out of the frame bottom; "hurls" -> guddu.hand_f lifts the dumbbell off the rack, winds up behind his head (lean back 25, 4f), throws (lean forward 35, 5f, ease-out), follow-through and recoil; "Clang" -> the dumbbell hits the dome, his head snaps back 30 degrees (snap 2f), ko face; "drops" -> he falls straight down 10f onto apparate_spot, squash on landing, crouched (the S01 opening pose); faces: Dark Lord determined -> effort -> ko -> dizzy; Guddu determined -> smug
Continuity: start: dark_lord standing at apparate_spot holding the letter (front) and the wand (back) (S04 end) - the letter drops at w144 and stays on the flags; the wand moves to his front hand at w145; guddu standing at the gym rack, katta at his hip, hands empty; the carpet hovering. Change on camera: Guddu picks the dumbbell up at w151 and throws it at w153; it bounces off the dome at w159 and rolls away on the flags; the Dark Lord rises at w145-w150, falls at w160-w162. End: dark_lord crouched in smoke at apparate_spot with the wand in his front hand (= the S01 opening state); guddu at the gym rack, empty-handed, smug; camera on the S01 opening framing
Sightlines: dark_lord looks up (head.tilt back 15) as he spins, eyes shut on effort; guddu looks at the wizard (facing -1) as he throws; kaleen and munna watch the wizard
Depth: the wide keeps the tulsi planter and a dropped letter in the foreground, the Dark Lord centred at about 35 % frame height, the arches and the floating carpet in the top third; the gym rack frames the right edge for the whip; the world reacts with gusts, sparks and the smoke burst

#### Beats
| at | s | track | beat |
|---|---|---|---|
| +0 | 49.97 | CAM | wide centred on the Dark Lord, gym corner frame right, slow arc right |
| w144-2 | 49.97 | dark_lord.hand_f | opens 3f; the letter falls to the flags |
| w145-2 | 50.03 | dark_lord.hand_f | takes the wand and raises it overhead 6f (gesture) |
| w145 | 50.10 | VFX | black smoke column starts twisting up around him |
| w145 | 50.10 | ENV | gust from the column |
| w146 | 50.30 | dark_lord.body | spins: facing flips every 3f, rising 0.8 m over w146-w150 |
| w147-2 | 50.40 | dark_lord.eyes | effort: squeezed shut, steam puff |
| w151-6 | 51.50 | guddu.hand_f | lifts the dumbbell off the rack 6f |
| w151-2 | 51.63 | guddu.eyes | determined |
| w153-7 | 51.83 | CAM | QUICK_PAN 6f whip to Guddu, blurred |
| w153-5 | 51.90 | guddu.body | winds up: leans back 25 degrees, dumbbell behind his head 4f |
| w153-1 | 52.03 | guddu.hand_f | hurls 5f ease-out, leaning forward 35 degrees; follow-through and recoil 4f |
| w153 | 52.07 | VFX | the dumbbell flies on an arc toward the column, spinning |
| w153 | 52.07 | CAM | FOLLOW the dumbbell back across the courtyard |
| w159-13 | 53.53 | CAM | GLIDE 12f ease-out onto the Dark Lord (MS), ends 1f before "Clang" |
| w159-1 | 53.93 | VFX | the dumbbell hits the dome: orange-white sparks and a flash; the smoke column collapses |
| w159 | 53.97 | dark_lord.head | snaps back 30 degrees 2f; expr ko |
| w159 | 53.97 | CAM | shake 8f amp 0.04 |
| w159+6 | 54.17 | munna.mouth | yell_happy (background listener) |
| w160 | 54.60 | guddu.brows | smug: one brow up, dusts off his hands |
| w160 | 54.60 | dark_lord.body | falls straight down 10f |
| w161 | 54.67 | LIGHT | fade back to golden over 20f |
| w161 | 54.67 | CAM | CRANE_UP 40f to the S01 opening framing (high wide over the courtyard) |
| w162 | 54.87 | dark_lord.body | lands on apparate_spot, squash, crouched (the S01 opening pose); expr dizzy |
| w162 | 54.87 | VFX | black smoke and dust burst at apparate_spot (matches S01 +0) |
| w162 | 54.87 | ENV | gust from the landing |
