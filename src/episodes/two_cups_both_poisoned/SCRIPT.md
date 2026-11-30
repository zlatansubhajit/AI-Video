# Episode: two_cups_both_poisoned
Title: Both Cups Were Poisoned
Voice: elevenlabs:<voice_id from config.json>
Pace: 3.3
Captions: single_word
Locations: cliff_top, macro_tabletop
Music: auto

<!--
Layout used below (cliff_top, metres, camera looks toward -Z):
  picnic cloth centre (0,0,0.3); stranger's seat boulder (-0.55,0,0.3), he faces screen right (1);
  genius's seat boulder (0.6,0,0.3), he faces screen left (-1); goblet G1 (stranger's) (-0.22,0,0.42),
  goblet G2 (genius's) (0.24,0,0.42); princess on a boulder (-1.5,0,-1.3); three bust plinths behind the
  genius at x 1.3/1.8/2.3, z -1.6; empty far outcrop (-2.6,0,-4.5) (what the genius points at);
  cliff edge at z -6, valley and mountain backdrop beyond.
Engine work this script needs (phase 6): the cliff_top set; a "topple" fall for S22 (lean only bends the
upper body today); a "ko" expression (eye_x, brow_none, mouth_tongue_out, all already in the library).
Until then the script uses dizzy for the dead face.
-->

## Cast
stranger: stranger, extras eye_mask_black
genius: genius, scale 0.8
princess_blind: princess, extras blindfold
princess: princess

## Assets

### character stranger
Headwear: low_hat
Build: adult
Moustache: none
Background: magenta
Description: a dark charcoal hood pulled low over the top of the head, a loose black cloak with a high collar, black shirt with a thin silver clasp, a plain leather belt; calm, lean shape

### character genius
Headwear: low_hat
Build: adult
Moustache: none
Background: magenta
Description: an oversized square scholar's cap with a gold tassel, sitting low; a mustard-yellow academic robe with wide sleeves, a white ruff collar, a quill tucked behind the cap; round, self-important torso

### character princess
Headwear: hair
Build: adult
Moustache: none
Background: magenta
Description: long wavy chestnut hair to the shoulders under a thin silver circlet; a pale sky-blue gown with a lighter lace bodice, a rope loosely tied around the waist

### extra eye_mask_black
Slot: glasses
Width: 0.9
Background: magenta
Description: a plain black cloth eye mask, a band across the eyes with two large round eye holes cut out (the holes show the flat background), short tails tied at the side

### extra blindfold
Slot: glasses
Width: 1.0
Background: magenta
Description: a strip of off-white linen tied across the eyes, no holes, a small knot and two short tails at one side

### prop prop_goblet
Length: 0.55
Axis: upright_top
Background: magenta
Description: a pewter wine goblet with a short stem and round base, filled near the brim with dark red wine

### prop prop_vial
Length: 0.3
Axis: upright_top
Background: magenta
Description: a tiny clear glass vial with a cork stopper, a little white powder inside

### prop prop_thimble_cup
Length: 0.18
Axis: upright_top
Background: magenta
Description: a very small pewter cup the size of a thimble, empty

### prop prop_marble_bust
Length: 0.9
Axis: upright_top
Background: magenta
Description: a white marble bust of a generic bearded ancient philosopher with blank eyes, on a short square base

### prop prop_jalapeno_sliver
Length: 0.2
Axis: center
Background: magenta
Description: one thin green ring of sliced jalapeño with a pale pith centre and two seeds

### prop prop_ghost_pepper
Length: 0.5
Axis: diagonal
Background: magenta
Description: a wrinkled, bumpy fiery red ghost pepper with a green stem, pointed tip

### location cliff_top
Description: a grassy, rocky hilltop at a cliff edge: a small red-and-white checked picnic cloth between two flat seat boulders, a larger boulder behind for the princess, three short stone plinths, a lone crooked tree, a bare rock outcrop further back, the cliff edge dropping to a green valley
Second time: night
Backdrop: a wide green valley with a river and blue mountains far away

## Shot S01
Words: w0-w3
Narration: He poisoned both cups,
Look: macro on the cloth; a tiny vial dips in from above, taps white powder into one goblet, slides over, taps into the other
Location: cliff_top | Light: day
Imitates: R13 (macro track slide onto the object)
Camera: macro low on the cloth (0.9 m from G1, h 0.35, fov 30) | TRACK_SLIDE right 0.45 m from +0 | HOLD_PUSH 0.003
Cast: none
World: goblets G1 and G2 on the cloth; prop_vial slides from above G1 (+0) to above G2 (until w2); powder puffs into G1 at w1, into G2 at w2
VFX: dust (white, small) at w1 and w2 above each goblet; sparkle on the wine at w3-2
SFX: pop@w1, pop@w2
Callouts: none
Speaks: none
Motion: grass sway, clouds

## Shot S02
Words: w4-w9
Narration: drank one, and walked away alive.
Look: the stranger drains a goblet, sets it down, stands and strolls past the camera
Location: cliff_top | Light: day
Imitates: R2 (medium shot, snap-in on the key word)
Camera: MS stranger seated (2.4 m, h 1.2, fov 34) | SNAP_IN ending at w9-2 to MCU (fov 24) | HOLD_PUSH 0.002
Cast: stranger seated on his boulder, action sip from +0 holding prop_goblet; at w6 stands (idle), walks toward camera-left until end; expr calm_closed@+0, smug@w6, wink@w9-2
World: as S01; G2 still full on the cloth
VFX: none
SFX: clink@w5
Callouts: none
Speaks: none
Motion: grass sway, clouds, tree sway

## Shot S03
Words: w10-w17
Narration: 1987. A masked stranger challenges a tiny genius
Look: big reveal of the hilltop: two tiny figures across a picnic cloth at the cliff edge, valley behind
Location: cliff_top | Light: day
Imitates: R1b (reveal-out)
Camera: base MS on the cloth (3 m, h 1.4, fov 34) | REVEAL_OUT at +2 dur 40 to WS (12 m back, h 4.5, fov 44) | HOLD_PUSH 0.0015
Cast: stranger seated on his boulder, idle; expr calm_closed@+0, neutral@w13
Cast: genius seated on his boulder, idle, look -1; expr smug@+0, grin_teeth@w17-2
Cast: princess_blind seated on the back boulder, idle; expr neutral@+0
World: cloth, both goblets, busts on plinths, far outcrop
VFX: none
SFX: swell@w10-4, birds@+0
Callouts: "1987"@w10
Speaks: none
Motion: clouds, grass sway, tree sway

## Shot S04
Words: w18-w22
Narration: to a battle of wits.
Look: two-shot across the cloth, the goblets between them
Location: cliff_top | Light: day
Imitates: R7 (medium two-shot, slow drift)
Camera: MS from the cloth's front edge (2.8 m, h 1.1, fov 36) | DRIFT right 0.25 m | HOLD_PUSH 0.0025
Cast: stranger seated, idle, facing 1; expr calm_closed@w18, skeptical@w22-2
Cast: genius seated, idle, facing -1, lean 6 from w20; expr scheming@w18, grin_teeth@w22-2
World: as S03
VFX: none
SFX: none
Callouts: none
Speaks: none
Motion: clouds, grass sway

## Shot S05
Words: w23-w28
Narration: The genius sneers: "Plato? Aristotle? Socrates?
Look: the genius stands in front of three marble busts; a "?" pops over each name
Location: cliff_top | Light: day
Imitates: R12 (quick pan along subjects)
Camera: MS genius (3 m, h 1.3, fov 34) | QUICK_PAN at w26-4 toTarget bust 1 | QUICK_PAN at w27-4 toTarget bust 2 | QUICK_PAN at w28-4 toTarget bust 3 | HOLD_PUSH 0.002
Cast: genius standing by the plinths, action point at w26 (angle 70), facing 1; expr smug@w23, skeptical@w26, skeptical@w27, skeptical@w28
World: prop_marble_bust on each plinth; mark "?" over bust 1 at w26, bust 2 at w27, bust 3 at w28
VFX: none
SFX: hmph@w25, pop@w26, pop@w27, pop@w28
Callouts: none
Speaks: genius w26-w28
Motion: clouds, grass sway

## Shot S06
Words: w29-w29
Narration: Morons!"
Look: punch close-up, the genius yells; the three busts behind him
Location: cliff_top | Light: day
Imitates: R15 (single-word punch shot)
Camera: MCU genius (2.2 m, h 1.25, fov 26) | HOLD_PUSH 0.0035
Cast: genius standing, action cheer from w29-4; expr angry_yell@w29-2
World: busts behind, slightly out of focus
VFX: none
SFX: sting@w29-2
Callouts: none
Speaks: genius w29-w29
Motion: clouds

## Shot S07
Words: w30-w37
Narration: The stranger poisons the wine behind his back:
Look: the stranger holds both goblets behind his back and grins at the genius
Location: cliff_top | Light: day
Imitates: R4 (medium, slow push)
Camera: MS stranger (2.6 m, h 1.2, fov 32) | HOLD_PUSH 0.003
Cast: stranger standing, action hands_back from +0 (goblets hidden behind him), look +1; expr scheming@w30, smug@w36
Cast: genius seated in the background right, idle, look -1; expr skeptical@w30
World: cloth empty of goblets
VFX: dust (white, small) puffing from behind the stranger's back at w32 and w35
SFX: cloth@w32, pop@w35
Callouts: none
Speaks: none
Motion: clouds, grass sway

## Shot S08
Words: w38-w41
Narration: "Where is the poison?"
Look: the stranger sets the goblets down and leans in; close on his masked face
Location: cliff_top | Light: day
Imitates: R2 (snap-in on the key word)
Camera: MS stranger seated (2.3 m, h 1.15, fov 32) | SNAP_IN ending at w41-2 to MCU (fov 22) | HOLD_PUSH 0.002
Cast: stranger seated, action hold from +0 (seated true) with prop_goblet, then idle at w39; lean 8 from w40; expr smug@w38, determined@w41-2
World: goblets G1 and G2 back on the cloth from w39
VFX: none
SFX: clink@w39
Callouts: none
Speaks: stranger w38-w41
Motion: clouds

## Shot S09
Words: w42-w48
Narration: A clever man poisons his own cup,
Look: the genius springs up and paces, one finger in the air
Location: cliff_top | Light: day
Imitates: R6 (walk across, lateral drift)
Camera: MS genius (3.2 m, h 1.3, fov 34) | FOLLOW genius lag 0.7
Cast: genius walks from his boulder 1.2 m screen left until w48, action point (angle 150, finger up) at w43; expr scheming@w42, grin_teeth@w44, smug@w47
Cast: stranger seated in the background, idle; expr calm_closed@w42
World: as S08
VFX: none
SFX: none
Callouts: none
Speaks: genius w42-w48
Motion: clouds, grass sway

## Shot S10
Words: w49-w57
Narration: so "clearly not the wine in front of you."
Look: macro on goblet G1 in front of the stranger; a red X pops over it
Location: cliff_top | Light: day
Imitates: R13 (macro slide onto the object)
Camera: macro low (0.8 m from G1, h 0.3, fov 30) | TRACK_SLIDE left 0.3 m from +0 | SNAP_IN ending at w57-2 (fov 22) | HOLD_PUSH 0.002
Cast: none
World: G1 in focus, the stranger's knees behind it; mark "X" (red) over G1 at w57-2
VFX: none
SFX: ding@w57-2
Callouts: none
Speaks: none
Motion: grass sway

## Shot S11
Words: w58-w63
Narration: But you knew I'd know, so
Look: the genius spins around, taps his temple, eyes narrowed
Location: cliff_top | Light: day
Imitates: R9 (closer on the speaker)
Camera: MCU genius (2.4 m, h 1.25, fov 28) | QUICK_PAN at w58-4 toTarget genius | HOLD_PUSH 0.003
Cast: genius standing, facing flips -1 to 1 at w58, action point (angle 165, finger to temple) at w59; expr skeptical@w58, scheming@w60, determined@w62
World: as S09
VFX: none
SFX: whoosh@w58-4
Callouts: none
Speaks: genius w58-w63
Motion: clouds

## Shot S12
Words: w64-w71
Narration: "clearly not the wine in front of me."
Look: macro on goblet G2 in front of the genius; a second red X pops, now both cups are crossed out
Location: cliff_top | Light: day
Imitates: R13 (macro slide onto the object)
Camera: macro low (0.8 m from G2, h 0.3, fov 30) | TRACK_SLIDE right 0.3 m from +0 | SNAP_IN ending at w71-2 (fov 22) | HOLD_PUSH 0.002
Cast: none
World: G2 in focus, G1 soft behind with its X; mark "X" (red) over G2 at w71-2
VFX: none
SFX: ding@w71-2
Callouts: none
Speaks: none
Motion: grass sway

## Shot S13
Words: w72-w80
Narration: The stranger sighs: "Truly, you have a dizzying intellect."
Look: the stranger, chin on fist, bored; behind him the genius preens as if praised
Location: cliff_top | Light: day
Imitates: R2 (medium, snap-in on the key word)
Camera: MS stranger seated (2.5 m, h 1.15, fov 32) | SNAP_IN ending at w79-2 to MCU (fov 24) | HOLD_PUSH 0.002
Cast: stranger seated, idle, lean 10 from +0; expr tired@w72, calm_closed@w75, skeptical@w79-2
Cast: genius standing in the background right, action cheer at w79; expr happy_closed@w79
World: both goblets on the cloth with their X marks faded out
VFX: none
SFX: hmph@w74
Callouts: none
Speaks: stranger w75-w80
Motion: clouds, grass sway

## Shot S14
Words: w81-w83
Narration: The genius points:
Look: the genius thrusts his arm out at something far behind the stranger, eyes huge
Location: cliff_top | Light: day
Imitates: R9 (speaker close)
Camera: MCU genius (2.3 m, h 1.25, fov 28) | PUNCH_IN_SMALL 1.12 ending at w83-2 | HOLD_PUSH 0.003
Cast: genius standing, action point (angle 95) at w82-2, facing -1; expr shock@w82-2
World: as S13
VFX: none
SFX: whoosh@w82-3
Callouts: none
Speaks: none
Motion: clouds

## Shot S15
Words: w84-w90
Narration: "What in the world can that be?"
Look: whip pan from the genius's arm to the empty rock outcrop; a "?" pops over it
Location: cliff_top | Light: day
Imitates: R12 (quick pan to the reveal)
Camera: MS over the genius's shoulder (3 m, h 1.4, fov 36) | QUICK_PAN at w86-4 toTarget the far outcrop | HOLD_PUSH 0.002
Cast: genius standing in the foreground, action point (angle 95), facing -1; expr shock@w84
World: far outcrop, nothing on it; mark "?" over the outcrop at w89
VFX: none
SFX: whoosh@w86-4, pop@w89
Callouts: none
Speaks: genius w84-w90
Motion: clouds, grass sway, tree sway

## Shot S16
Words: w91-w93
Narration: The stranger turns.
Look: the stranger twists on his boulder to look away, toward the outcrop
Location: cliff_top | Light: day
Imitates: R3 (static beat)
Camera: MS stranger seated (2.5 m, h 1.15, fov 32) | HOLD_PUSH 0.003
Cast: stranger seated, idle, facing 1 then -1 at w93-2, look -1; expr small_surprise@w92
World: as S13
VFX: none
SFX: cloth@w93-2
Callouts: none
Speaks: none
Motion: clouds, grass sway

## Shot S17
Words: w94-w98
Narration: The genius swaps the cups.
Look: macro on the cloth: the two goblets slide past each other and trade places
Location: cliff_top | Light: day
Imitates: R22 (macro object, snap-in)
Camera: macro low centred between G1 and G2 (1.0 m, h 0.35, fov 32) | SNAP_IN ending at w96-2 (fov 26) | HOLD_PUSH 0.002
Cast: none
World: prop G1 moves from (-0.22,0,0.42) to (0.24,0,0.42) via (0,0,0.55) from w96-2 until w98; prop G2 moves the other way via (0,0,0.3)
VFX: dust (small) on the cloth as they land at w98
SFX: whoosh@w96-2, clink@w98
Callouts: none
Speaks: none
Motion: grass sway

## Shot S18
Words: w99-w101
Narration: They both drink.
Look: two-shot, both seated, goblets raised, sipping at the same moment
Location: cliff_top | Light: day
Imitates: R7 (medium two-shot)
Camera: MS two-shot (2.8 m, h 1.1, fov 36) | HOLD_PUSH 0.0025
Cast: stranger seated, action sip from w100-4 with prop_goblet, facing 1; expr calm_closed@w100
Cast: genius seated, action sip from w100-4 with prop_goblet, facing -1, look -1; expr scheming@w99, smug@w101
World: cloth without goblets (both in hand)
VFX: none
SFX: clink@w100
Callouts: none
Speaks: none
Motion: clouds, grass sway

## Shot S19
Words: w102-w107
Narration: The genius howls: "I switched glasses
Look: the genius jumps to his feet laughing, pointing at the stranger
Location: cliff_top | Light: day
Imitates: R9 (closer on the shouting speaker)
Camera: MS genius (2.6 m, h 1.25, fov 30) | SNAP_IN ending at w106-2 to MCU (fov 24) | HOLD_PUSH 0.003
Cast: genius standing, action point (angle 80) at w104, hopAt w105, facing -1; expr yell_happy@w104-2, grin_teeth@w106-2
World: cliff behind
VFX: none
SFX: sting@w105-2
Callouts: none
Speaks: genius w105-w107
Motion: clouds

## Shot S20
Words: w108-w112
Narration: when your back was turned!"
Look: wider: the genius cackles in the foreground, the stranger sits perfectly calm behind him
Location: cliff_top | Light: day
Imitates: R7 (depth two-shot)
Camera: MS over the genius (3.2 m, h 1.3, fov 34) | DRIFT left 0.2 m | HOLD_PUSH 0.002
Cast: genius standing in the foreground right, action cheer, facing -1; expr yell_happy@w108, happy_closed@w111
Cast: stranger seated behind, idle with prop_goblet, facing 1; expr calm_closed@w108, smug@w112
World: as S18
VFX: none
SFX: none
Callouts: none
Speaks: genius w108-w112
Motion: clouds, grass sway

## Shot S21
Words: w113-w118
Narration: "Never go in against a Sicilian..."
Look: the genius, back on his boulder, throws his head back mid-boast
Location: cliff_top | Light: day
Imitates: R11 (close-up)
Camera: MCU genius seated (2.2 m, h 1.0, fov 26) | HOLD_PUSH 0.0035
Cast: genius seated, action sit_rock, lean -8 from w116, facing -1; expr yell_happy@w113, happy_closed@w116, grin_teeth@w118
World: cliff and valley behind
VFX: none
SFX: none
Callouts: none
Speaks: genius w113-w118
Motion: clouds

## Shot S22
Words: w119-w122
Narration: Mid-laugh, he drops dead.
Look: the laugh freezes, then he tips straight over backward off the boulder, feet up
Location: cliff_top | Light: day
Imitates: R24 (static, then the gag lands)
Camera: MS genius seated (2.8 m, h 1.1, fov 32) | HOLD_PUSH 0.002
Cast: genius seated, action sit_rock, frozen from w120 (no breathing, no blink); topples backward from w121 (engine addition "topple"); expr yell_happy@w119, dizzy@w121 (to become "ko")
World: his goblet drops onto the cloth at w121
VFX: dust puff where he lands at w122
SFX: sting@w120, thud@w122
Callouts: none
Speaks: none
Motion: clouds, grass sway

## Shot S23
Words: w123-w128
Narration: But the stranger drank poison too.
Look: macro of the stranger's empty goblet, tilt up to the stranger dabbing his mouth, unbothered
Location: cliff_top | Light: day
Imitates: R21 (quick tilt to the subject)
Camera: macro on the stranger's goblet in his lap (1.0 m, h 0.6, fov 30) | QUICK_TILT at w125-4 toTarget the stranger's face | HOLD_PUSH 0.002
Cast: stranger seated, action hold (seated true) with prop_goblet, facing 0; expr calm_closed@w123, neutral@w127
World: the genius's feet stick up behind his boulder, soft
VFX: none
SFX: none
Callouts: none
Speaks: none
Motion: grass sway

## Shot S24
Words: w129-w133
Narration: Why is he still breathing?
Look: close on the stranger breathing slowly; a "?" pops above his hood
Location: cliff_top | Light: day
Imitates: R2 (snap-in on the key word)
Camera: MS stranger (2.4 m, h 1.15, fov 30) | SNAP_IN ending at w133-2 to MCU (fov 22) | HOLD_PUSH 0.002
Cast: stranger seated, idle, facing 0; expr neutral@w129, calm_closed@w132, smug@w133-2
World: mark "?" above the stranger at w129
VFX: none
SFX: pop@w129
Callouts: none
Speaks: none
Motion: clouds, grass sway

## Shot S25
Words: w134-w141
Narration: You see, he'd spent the last few years
Look: on a plank table, a row of thimble cups; the vial taps one grain of powder into the nearest
Location: macro_tabletop | Light: day
Imitates: R13 (macro track slide)
Camera: macro low along the row of cups (1.1 m, h 0.95, fov 32) | TRACK_SLIDE right 0.5 m from +0 | HOLD_PUSH 0.002
Cast: none
World: five prop_thimble_cup in a row; prop_vial tips over the front cup at w137, w139 and w141
VFX: sparkle (small) at each tap
SFX: pop@w137, pop@w139, pop@w141
Callouts: none
Speaks: none
Motion: none

## Shot S26
Words: w142-w145
Narration: building up an immunity.
Look: night on the hilltop, the stranger alone by a lantern, downs a thimble cup and doesn't flinch
Location: cliff_top | Light: night
Imitates: R10 (night, lantern pool)
Camera: MS stranger seated (2.6 m, h 1.15, fov 32) | HOLD_PUSH 0.003
Cast: stranger seated on his boulder, action sip with prop_thimble_cup, lit; expr determined@w142, calm_closed@w144, smug@w145-2
World: a lantern on the cloth; stars, moon
VFX: sparkle around the stranger at w145-2
SFX: shimmer@w144, crickets@+0
Callouts: none
Speaks: none
Motion: clouds, lantern flicker, grass sway

## Shot S27
Words: w146-w148
Narration: It's called mithridatism.
Look: macro of the vial and a thimble cup on the table; the word lands on screen
Location: macro_tabletop | Light: day
Imitates: R22 (macro, snap-in)
Camera: macro (0.9 m, h 0.9, fov 30) | SNAP_IN ending at w148-2 (fov 24) | HOLD_PUSH 0.002
Cast: none
World: prop_vial and one prop_thimble_cup
VFX: none
SFX: ding@w148-2
Callouts: "MITHRIDATISM"@w148-2
Speaks: none
Motion: none

## Shot S28
Words: w149-w154
Narration: Picture a sliver of jalapeño daily,
Look: one jalapeño ring alone on the table; more rings drop in beside it, one by one
Location: macro_tabletop | Light: day
Imitates: R26 (macro, things piling up)
Camera: macro top-down-ish (1.0 m, h 1.4, fov 32) | HOLD_PUSH 0.003
Cast: none
World: prop_jalapeno_sliver at the centre from +0; four more drop in at w152, w153, w154, w154+6
VFX: none
SFX: pop@w152, pop@w153, pop@w154
Callouts: none
Speaks: none
Motion: none

## Shot S29
Words: w155-w161
Narration: until you can chew a ghost pepper
Look: the stranger, back on the hilltop, holds up a fat red ghost pepper and inspects it
Location: cliff_top | Light: day
Imitates: R19 (medium with a prop)
Camera: MS stranger seated (2.4 m, h 1.15, fov 30) | SNAP_IN ending at w160-2 to MCU (fov 24) | HOLD_PUSH 0.002
Cast: stranger seated, action hold (seated true) with prop_ghost_pepper, facing 0; expr skeptical@w155, smug@w160-2
World: the genius's feet still up behind his boulder
VFX: none
SFX: none
Callouts: none
Speaks: none
Motion: clouds, grass sway

## Shot S30
Words: w162-w164
Narration: like an apple.
Look: he takes a huge crunchy bite, totally relaxed
Location: cliff_top | Light: day
Imitates: R28 (punch-in on the wink)
Camera: MCU stranger (2.1 m, h 1.2, fov 24) | PUNCH_IN_SMALL 1.12 ending at w164-2 | HOLD_PUSH 0.002
Cast: stranger seated, action sip with prop_ghost_pepper (pepper to the mouth), facing 0; expr happy_closed@w162, calm_closed@w164
World: as S29
VFX: woodchip-style red flecks off the bite at w163 (splinters, tinted red)
SFX: snap@w163
Callouts: none
Speaks: none
Motion: clouds

## Shot S31
Words: w165-w172
Narration: Whichever cup the genius took, he was dead.
Look: both goblets in the foreground; quick pan from one to the other, a red X on each, the genius's feet up behind
Location: cliff_top | Light: day
Imitates: R12 (quick pans between subjects)
Camera: macro low (1.1 m, h 0.35, fov 32) on G1 | QUICK_PAN at w166-4 toTarget G2 | QUICK_PAN at w170-4 toTarget the genius's feet | HOLD_PUSH 0.002
Cast: genius lying behind his boulder, feet up (as S22 end); expr dizzy@+0
World: goblets on the cloth; mark "X" (red) over G1 at w166, over G2 at w169
VFX: none
SFX: ding@w166, ding@w169, sting@w172-2
Callouts: none
Speaks: none
Motion: grass sway, clouds

## Shot S32
Words: w173-w175
Narration: The princess gasps:
Look: the stranger slips the blindfold off the princess; her eyes go wide
Location: cliff_top | Light: day
Imitates: R11 (close reaction)
Camera: MCU princess (2.3 m, h 1.2, fov 28) | SNAP_IN ending at w175-2 (fov 24) | HOLD_PUSH 0.003
Cast: princess_blind seated on the back boulder until w174-2, then princess (blindfold gone); expr neutral@+0, shock@w175-2
Cast: stranger standing beside her, action point (angle 150, hand at her blindfold) at w174-6, lifts it off at w174-2, facing -1
World: the cliff edge and valley behind
VFX: none
SFX: cloth@w174-4, gasp@w175-2
Callouts: none
Speaks: none
Motion: clouds, grass sway

## Shot S33
Words: w176-w182
Narration: "It was your cup that was poisoned."
Look: she points at the stranger's goblet, then at him; he looks down at it
Location: cliff_top | Light: day
Imitates: R7 (depth two-shot)
Camera: MS two-shot, princess front-left, stranger behind-right (3 m, h 1.25, fov 34) | DRIFT right 0.2 m | HOLD_PUSH 0.002
Cast: princess standing, action point (angle 60) at w178, facing 1; expr shock@w176, skeptical@w180
Cast: stranger standing, idle with prop_goblet, facing -1, look -1 at w179; expr neutral@w176, smug@w182
World: as S32
VFX: none
SFX: none
Callouts: none
Speaks: princess w176-w182
Motion: clouds, grass sway

## Shot S34
Words: w183-w188
Narration: He shrugs. "They were both poisoned."
Look: the stranger shrugs, tosses the goblet over his shoulder and lands the line with a wink
Location: cliff_top | Light: day
Imitates: R28 (hero ends on a wink, punch-in)
Camera: MS stranger (2.4 m, h 1.25, fov 30) | PUNCH_IN_SMALL 1.12 ending at w188-2 | HOLD_PUSH 0.002
Cast: stranger standing, action shrug at w184-2, then idle at w185; expr calm_closed@w183, smug@w185, wink@w188-2
World: valley behind; the genius's feet up at frame edge
VFX: none
SFX: whoosh@w184
Callouts: none
Speaks: stranger w185-w188
Motion: clouds, grass sway
