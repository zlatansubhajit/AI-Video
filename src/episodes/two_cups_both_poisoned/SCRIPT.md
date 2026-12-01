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
Done: cliff_top set (CliffTop.tsx), topple action, ko expression.
v4 motion pass (2026-12-01): 33 cuts regrouped into 20 setups (references/MOTION.md); each setup has a Beats table.
The three busts are Plato, Aristotle and Socrates (plinths 1-3, the order the genius names them).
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
Description: a black cloth bandana tied tight over the top of the head (knot and short tails at the back), a loose black long-sleeved peasant shirt with a laced V neck, a plain black belt; all black with dark-grey inner lines; calm, lean shape

### character genius
Headwear: hair
Build: adult
Moustache: none
Background: magenta
Description: completely bald on top with a short dark-brown fringe around the sides and back; a dark brown velvet doublet with gold-and-dark-red embroidered bands, brown fur collar trim, cream shirt collar; round, self-important torso

### character princess
Headwear: hair
Build: adult
Moustache: none
Background: magenta
Description: long straight golden-auburn hair parted in the middle, past the shoulders; a simple flowing bright red gown with a wrapped V neckline, loose wide sleeves and a thin dark-red cord belt

### extra eye_mask_black
Slot: glasses
Width: 2.45
Background: magenta
Description: a plain black cloth eye mask, a band across the eyes with two large round eye holes cut out (the holes show the flat background), short tails tied at the side

### extra blindfold
Slot: glasses
Width: 2.1
Background: magenta
Description: a wide strip of pale grey-white cloth tied across the eyes, no holes, a small knot and two short tails at one side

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

### prop prop_bust_plato
Length: 0.9
Axis: upright_top
Background: magenta
Description: a white marble bust of the ancient Greek philosopher Plato, modelled on the famous Roman copy: a long full wavy beard and moustache, thick wavy hair held by a thin band (fillet) across the forehead, straight nose, heavy brow, calm and serious, blank eyes, on a short square base

### prop prop_bust_aristotle
Length: 0.9
Axis: upright_top
Background: magenta
Description: a white marble bust of the ancient Greek philosopher Aristotle, modelled on the famous Roman copy: short receding hair combed forward, a short neatly trimmed beard, a thin face with a long straight nose and deep-set eyes, blank eyes, on a short square base

### prop prop_bust_socrates
Length: 0.9
Axis: upright_top
Background: magenta
Description: a white marble bust of the ancient Greek philosopher Socrates, modelled on the famous Roman copy: a bald domed head with a little hair at the sides, a broad snub nose, a wide round face, bulging brow, a full bushy curly beard and moustache, blank eyes, on a short square base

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

### prop prop_ghost_pepper_bitten
Length: 0.5
Axis: diagonal
Background: magenta
Description: the same wrinkled red ghost pepper with a big crescent bite taken out of its top end (tooth notches, pale flesh and a few seeds showing), green stem intact

### location cliff_top
Description: a grassy, rocky hilltop at a cliff edge: a small red-and-white checked picnic cloth between two flat seat boulders, a larger boulder behind for the princess, three short stone plinths, a lone crooked tree, a bare rock outcrop further back, the cliff edge dropping to a green valley
Second time: night
Backdrop: a wide green valley with a river and blue mountains far away

## Shot S01
Words: w0-w3
Narration: He poisoned both cups,
Look: macro on the cloth; a vial tips green poison into one goblet, glides over, tips into the other; fumes rise
Location: cliff_top | Light: golden
Imitates: ref 0-6.4 s (one set, the camera glides between framings)
Camera: macro on G1 (0.9 m, h 0.36, fov 30) | GLIDE at w1+5 dur 12 onto G2 | ARC -8 | HOLD_PUSH 0.003
Cast: none
World: goblets G1 and G2 on the cloth; prop_vial in the air, tilted to pour
VFX: green drops, a green flash and green fumes at each goblet; green sparkle at w3-2
SFX: pop@w1, pop@w2
Callouts: none
Speaks: none
Motion: clouds, tree sway

#### Beats
| at | s | track | beat |
|---|---|---|---|
| +0 | 0.00 | CAM | macro, low over G1, dof on the goblets; arc 8 degrees left over the setup, push 0.3 %/frame |
| +0 | 0.00 | LIGHT | golden: warm low sun from the left, long soft shadows on the cloth |
| w1-3 | 0.20 | VFX | three glowing green drops fall from the tipped vial into G1 (every 3f) |
| w1+3 | 0.40 | VFX | green flash on the wine of G1 (6f) |
| w1+4 | 0.43 | CAM | GLIDE 12f in-out onto G2, following the vial |
| w1+4 | 0.43 | ENV | the vial slides over to G2 (smooth), still tilted |
| w2-2 | 0.67 | VFX | three green drops into G2; flash at w2+4; green fumes curl up from both at w1+6, w2+7 |
| w3-2 | 0.93 | VFX | small green sparkle on G2 |

## Shot S02
Words: w4-w9
Narration: drank one, and walked away alive.
Look: the stranger drains a goblet, sets it down, stands and strolls toward the camera; a wink
Location: cliff_top | Light: golden
Imitates: ref 38.4-40.6 s (slow push, a gesture on each word)
Camera: MS seated stranger (2.5 m, h 1.3, fov 34) | GLIDE at w7-2 dur 20 to a close shot of him standing | ARC 8 | HOLD_PUSH 0.002
Cast: stranger seated, action sip with prop_goblet; walk at w6 to (-0.95, 0.95) until w8, idle at w8; expr smug@w5, wink@w9-2
World: G2 on the cloth; G1 set back down at w6
VFX: none
SFX: clink@w5
Callouts: none
Speaks: none
Motion: clouds, tree sway

#### Beats
| at | s | track | beat |
|---|---|---|---|
| +0 | 1.30 | CAM | medium shot of him seated, arc 8 degrees right, slow push |
| +0 | 1.30 | stranger.hand_f | goblet at his lips, tipping (sip) |
| +0 | 1.30 | stranger.eyes | closed while he drinks |
| w5+6 | 1.90 | stranger.eyes | open; expr smug |
| w6 | 2.03 | stranger.body | sets the goblet down, stands and walks toward camera-left (walk to w8) |
| w7-2 | 2.17 | CAM | GLIDE 20f in-out with him, ending on a close shot as he stops |
| w8 | 2.53 | stranger.body | stops, turns to face the camera |
| w8+6 | 2.73 | stranger.hand_f | hand to hip (8f, anticipation + settle) |
| w9-2 | 2.73 | stranger.head | tilts 7 degrees; expr wink |
| end-6 | 3.13 | OUT | dip to dark 6f each side (time jump to "1987") |

## Shot S03
Words: w10-w22
Narration: 1987. A masked stranger challenges a tiny genius to a battle of wits.
Look: close on the picnic, then a big reveal of the hilltop over the valley; glide back in to the two-shot across the cloth
Location: cliff_top | Light: golden
Imitates: ref 9-13 s (crane out over the set, then back down)
Camera: MS picnic (3 m, h 1.3, fov 34) | REVEAL_OUT at +2 dur 40 to the wide hilltop | GLIDE ending w20 dur 30 to the two-shot | ARC 10 | HOLD_PUSH 0.0015
Cast: stranger seated, idle; expr smug@w12
Cast: genius seated, look -1; expr grin_teeth@w16-2
Cast: princess_blind seated on the back boulder, idle; expr neutral@+0
World: goblets on the cloth, the three busts on their plinths
VFX: none
SFX: swell@w10-4, birds@+0, whoosh@w18-4
Callouts: none
Speaks: none
Motion: clouds, tree sway, a gust at w10+6

#### Beats
| at | s | track | beat |
|---|---|---|---|
| +2 | 3.40 | CAM | REVEAL_OUT 40f, front-loaded: up and back over the whole hilltop and the valley |
| w10+6 | 3.60 | ENV | wind gust: the tree leans and shakes, then settles |
| w12 | 4.70 | stranger.mouth | expr smug |
| w13+4 | 5.23 | stranger.eyes | one slow blink |
| w16-2 | 6.13 | genius.head | tilts back 6 degrees; expr grin_teeth ("tiny genius" grins) |
| w18-4 | 6.80 | SFX | whoosh as the camera starts back in |
| w20-30 | 6.17 | CAM | GLIDE 30f in-out down to the two-shot across the cloth, ending at w20 |
| w20 | 7.17 | genius.body | leans in 7 degrees (8f) |
| w21 | 7.50 | genius.hand_f | finger to his temple ("wits") |
| w22-2 | 7.57 | stranger.brows | one brow up; leans back 3 degrees (listener reacts) |
| w22+8 | 7.90 | genius.hand_f | hand back down |

## Shot S05
Words: w23-w29
Narration: The genius sneers: "Plato? Aristotle? Socrates? Morons!"
Look: the genius before the busts of Plato, Aristotle and Socrates; the camera flicks to each bust on its name ("?" over each), then snaps back onto his yell
Location: cliff_top | Light: golden
Imitates: ref 3.2-4.6 s (quick reframes along the set)
Camera: MS genius by the plinths (3 m, h 1.3, fov 34) | GLIDE ending w26-1 dur 8 to bust 1 | GLIDE ending w27-1 dur 8 to bust 2 | GLIDE ending w28-1 dur 8 to bust 3 | GLIDE ending w29-1 dur 8 to MCU genius | ARC 6 | HOLD_PUSH 0.002
Cast: genius standing by the plinths, idle, facing 1; expr smug@+0, skeptical@w26-2, angry_yell@w29-3
World: prop_bust_plato, prop_bust_aristotle, prop_bust_socrates on plinths 1-3; mark "?" over bust 1 at w26, bust 2 at w27, bust 3 at w28
VFX: none
SFX: hmph@w25, pop@w26, pop@w27, pop@w28, sting@w29-2
Callouts: none
Speaks: genius w26-w29
Motion: clouds, tree sway, a gust at w29

#### Beats
| at | s | track | beat |
|---|---|---|---|
| +0 | 8.07 | CAM | medium shot of the genius with the plinths behind, soft focus on the busts |
| +0 | 8.07 | genius.hand_b | on his hip (held all setup) |
| w25 | 8.73 | genius.head | nose up, tilts back 9 degrees; one brow raised (sneer) |
| w26-2 | 9.33 | genius.hand_f | points at the busts (8f gesture); expr skeptical |
| w26-9 | 9.10 | CAM | GLIDE 8f ease-out onto Plato, ends 1f before the word; "?" pops on w26 |
| w27-9 | 9.73 | CAM | GLIDE 8f onto Aristotle; "?" on w27 |
| w27-2 | 9.97 | genius.eyes | blink; head eases to 4 degrees |
| w28-9 | 10.63 | CAM | GLIDE 8f onto Socrates; "?" on w28 |
| w28-2 | 10.87 | genius.head | back to 10 degrees, smug |
| w29-9 | 11.47 | CAM | GLIDE 8f ease-out back to a close shot of the genius |
| w29-3 | 11.67 | genius.hand_f | both fists up (5f); expr angry_yell; head level |
| w29 | 11.77 | ENV | gust: the tree jerks |

## Shot S07
Words: w30-w41
Narration: The stranger poisons the wine behind his back: "Where is the poison?"
Look: standing by his seat boulder, smiling at the genius, the stranger's hidden hand tips the vial over both goblets behind him; the camera glides into his face for the question
Location: cliff_top | Light: golden
Imitates: ref 28-33 s (one hold, slow push, the face changes on each phrase)
Camera: MS stranger with the boulder behind him and the genius in the background (3.7 m, h 1.2, fov 38) | GLIDE ending w38-1 dur 14 to MCU | GLIDE ending w41-1 dur 6 fov 23 | ARC 10 | HOLD_PUSH 0.002
Cast: stranger standing, action idle, look 1, prop_vial in the far hand behind his back; expr smug@+0, scheming@w41-2
Cast: genius seated in the background, look -1; expr skeptical@+0, scheming@w40
World: both goblets on the stranger's seat boulder, behind him
VFX: green drops, a green flash and green fumes at each goblet as he pours
SFX: pop@w32, pop@w35, whoosh@w38-14
Callouts: none
Speaks: stranger w38-w41
Motion: clouds, tree sway, a gust at w32

#### Beats
| at | s | track | beat |
|---|---|---|---|
| +0 | 12.43 | CAM | medium-wide: stranger centre, boulder with both goblets behind him (screen left), genius soft in the background right; arc 10 degrees, slow push |
| +0 | 12.43 | stranger.body | standing still, facing the genius |
| +0 | 12.43 | stranger.hand_f | on his hip, relaxed |
| +0 | 12.43 | stranger.hand_b | behind his back holding the vial (drawn behind the body) |
| +0 | 12.43 | stranger.eyes | on the genius; smug, one brow raised |
| w32-6 | 12.97 | stranger.hand_b | glides down over G1 (6f smooth) |
| w32-1 | 13.13 | stranger.prop | vial tips 75 degrees (5f): three green drops |
| w32 | 13.17 | ENV | gust: the tree leans |
| w32+5 | 13.33 | VFX | green flash in G1, then green fumes |
| w32+8 | 13.43 | stranger.prop | vial back upright (4f) |
| w33+6 | 13.87 | genius.body | leans in 7 degrees, squinting (listener reacts) |
| w34+8 | 14.03 | genius.brows | one up, one down: suspicious |
| w35-5 | 13.90 | stranger.hand_b | over G2 (6f); tips at w35-1; flash and fumes at w35+5 |
| w36 | 14.40 | stranger.head | small satisfied nod; eyes half-lidded |
| w37+2 | 14.63 | stranger.hand_b | vial gone up his sleeve, hand back to rest; head level |
| w38-15 | 14.53 | CAM | GLIDE 14f in-out into his face |
| w39 | 15.33 | stranger.hand_f | open palm toward the genius ("Where is...") |
| w40 | 15.43 | genius.mouth | expr scheming |
| w41-7 | 15.33 | CAM | quick push 6f ease-out to fov 23, ends 1f before "poison" |
| w41-2 | 15.50 | stranger.head | tilts 8 degrees; expr scheming |

## Shot S09
Words: w42-w57
Narration: A clever man poisons his own cup, so "clearly not the wine in front of you."
Look: the genius paces and lectures with a finger up; the camera follows him, then glides down onto the stranger's goblet: a red X
Location: cliff_top | Light: golden
Imitates: ref 13-21 s (camera travels with the subject, then settles on the object)
Camera: MS genius walking (3.3 m, h 1.3, fov 34) | FOLLOW genius | GLIDE at w49-2 dur 22 down to macro G1 | GLIDE ending w57-2 dur 6 fov 24 | ARC -8 | HOLD_PUSH 0.002
Cast: genius walks from (0.95, -0.3) to (-0.15, -0.35) until w43, facing -1; expr scheming@+0, grin_teeth@w44, smug@w46-1
Cast: stranger seated, idle; expr calm_closed@+0
World: goblets on the cloth; red X over G1 at w57-2
VFX: none
SFX: whoosh@w49-2, ding@w57-2
Callouts: none
Speaks: genius w42-w57
Motion: clouds, tree sway

#### Beats
| at | s | track | beat |
|---|---|---|---|
| +0 | 16.13 | CAM | follows the walking genius (lag 0.7), arc 8 degrees left |
| w43-1 | 16.33 | genius.hand_f | finger up ("clever"), 7f gesture |
| w43 | 16.37 | genius.legs | stops walking |
| w44 | 16.70 | genius.head | tilts back 6 degrees; expr grin_teeth |
| w44 | 16.70 | stranger.eyes | slide to the genius (listener) |
| w46-1 | 17.37 | genius.hand_f | hand to his own chest ("his own"); expr smug; head level |
| w48+4 | 17.90 | genius.hand_f | hand down |
| w49-2 | 17.97 | CAM | GLIDE 22f in-out down to a macro of G1, genius soft behind |
| w53 | 19.27 | stranger.brows | one brow up |
| w57-8 | 19.63 | CAM | quick push 6f to fov 24, ends 2f before "you" |
| w57-2 | 19.83 | VFX | red X pops over G1; ding |

## Shot S11
Words: w58-w71
Narration: But you knew I'd know, so "clearly not the wine in front of me."
Look: the genius spins round and taps his temple; the camera drops onto his own goblet: a second X
Location: cliff_top | Light: golden
Imitates: ref 31-33 s (close on the speaker, gestures on each stressed word)
Camera: MCU genius (2.4 m, h 1.2, fov 28) | QUICK_PAN at w58-4 dur 6 onto the genius | GLIDE at w63-6 dur 20 down to macro G2 | GLIDE ending w71-2 dur 6 fov 24 | ARC 8 | HOLD_PUSH 0.002
Cast: genius standing, idle, facing -1 then 1 at w58; expr skeptical@+0, scheming@w60-1, determined@w62
World: goblets on the cloth; X on G1 from the start, X on G2 at w71-2
VFX: none
SFX: whoosh@w58-4, whoosh@w63-6, ding@w71-2
Callouts: none
Speaks: genius w58-w71
Motion: clouds

#### Beats
| at | s | track | beat |
|---|---|---|---|
| w58-4 | 20.10 | CAM | quick pan 6f in-out onto the genius (motion blur) |
| w58 | 20.23 | genius.body | spins to face screen right |
| w60-1 | 20.53 | genius.hand_f | finger to temple, 8f gesture ("knew"); expr scheming |
| w61 | 20.77 | genius.eyes | blink |
| w62 | 20.93 | genius.hand_f | points at the stranger ("know"); head tilts 5; expr determined |
| w63-6 | 21.03 | CAM | GLIDE 20f in-out down to a macro of G2 |
| w63+6 | 21.43 | genius.hand_f | hand down |
| w71-8 | 22.80 | CAM | quick push 6f to fov 24 |
| w71-2 | 23.00 | VFX | red X over G2 (both cups now crossed out); ding |

## Shot S13
Words: w72-w80
Narration: The stranger sighs: "Truly, you have a dizzying intellect."
Look: the stranger, chin on his fist, bored; behind him the genius takes it as praise and preens
Location: cliff_top | Light: golden
Imitates: ref 28-33 s (listener reacts behind the speaker)
Camera: MS stranger seated, genius behind (2.7 m, h 1.15, fov 32) | GLIDE ending w79-2 dur 10 to MCU (fov 24) | ARC 8 | HOLD_PUSH 0.002
Cast: stranger seated, idle; expr tired@+0, calm_closed@w75, skeptical@w79-2
Cast: genius standing behind, idle, facing -1; expr smug@+0, happy_closed@w80
World: goblets on the cloth
VFX: none
SFX: hmph@w74
Callouts: none
Speaks: stranger w75-w80
Motion: clouds

#### Beats
| at | s | track | beat |
|---|---|---|---|
| +0 | 23.47 | stranger.hand_f | chin on fist (held); body leans 10 degrees forward; expr tired |
| w74-6 | 24.00 | stranger.head | slumps: nod down 0.4 over 10f; eyes tired |
| w75 | 24.83 | stranger.eyes | closed (calm_closed) |
| w77 | 25.50 | stranger.head | lifts back up over 10f |
| w79-12 | 25.40 | CAM | GLIDE 10f closer, ends 2f before "dizzying" |
| w79-2 | 25.73 | stranger.brows | one brow up; expr skeptical |
| w80-8 | 26.03 | genius.head | tilts 9 degrees, hand to chest, eyes happy-closed (preens), 8f |
| w80+6 | 26.50 | genius.hand_b | to hip |

## Shot S14
Words: w81-w93
Narration: The genius points: "What in the world can that be?" The stranger turns.
Look: the genius thrusts his arm out; whip to the empty outcrop ("?"); whip back as the stranger turns to look
Location: cliff_top | Light: golden
Imitates: ref 9-12 s (fast moves between subjects, blurred)
Camera: MCU genius (2.7 m, h 1.35, fov 28) | QUICK_PAN at w84-6 dur 7 to the outcrop | QUICK_PAN at w91-6 dur 7 to the stranger | ARC 6 | HOLD_PUSH 0.002
Cast: genius standing, idle, facing -1; expr scheming@+0, shock@w82-2
Cast: stranger seated; expr neutral@+0, small_surprise@w92
World: goblets on the cloth; mark "?" over the outcrop at w89
VFX: none
SFX: whoosh@w84-6, pop@w89, whoosh@w91-6, cloth@w93-2
Callouts: none
Speaks: genius w84-w90
Motion: clouds, tree sway

#### Beats
| at | s | track | beat |
|---|---|---|---|
| w82-8 | 26.93 | genius.hand_f | arm thrusts out pointing screen left (6f, anticipation back first); leans 6; expr shock |
| w83 | 27.60 | genius.eyes | wide |
| w84-6 | 27.93 | CAM | whip pan 7f to the empty outcrop, motion blur |
| w89 | 28.83 | VFX | "?" pops over the outcrop |
| w91-6 | 29.20 | CAM | whip pan 7f back to the stranger, motion blur |
| w92 | 29.57 | stranger.mouth | expr small_surprise |
| w93-8 | 29.70 | stranger.head | turns away to look (face slides 0.4 left, 6f), body turns to screen left, eyes left |

## Shot S17
Words: w94-w101
Narration: The genius swaps the cups. They both drink.
Look: macro on the cloth: the two goblets slide past each other and trade places; pull back as both pick one up and drink
Location: cliff_top | Light: golden
Imitates: ref 0-6.4 s (one set, the camera travels from a close detail to the wide)
Camera: low macro on the cloth (1.6 m, h 0.45, fov 34) | GLIDE at w98+3 dur 18 back to the two-shot | ARC -8 | HOLD_PUSH 0.002
Cast: stranger seated, facing -1 (still looking away), look -1; hold prop_goblet at w99-4, sip at w100-4; expr neutral@+0
Cast: genius seated; hold prop_goblet at w99-4, sip at w100-4; expr scheming@+0, smug@w101
World: the goblets on the cloth slide past each other (w96-2 to w98), gone at w99-4 (picked up)
VFX: dust on the cloth at w98
SFX: whoosh@w96-2, clink@w98, clink@w100
Callouts: none
Speaks: none
Motion: clouds

#### Beats
| at | s | track | beat |
|---|---|---|---|
| +0 | 30.47 | CAM | low macro on the cloth, both seated figures soft behind |
| w96-2 | 31.00 | ENV | the goblets slide past each other on curved paths (smooth), land at w98 |
| w98 | 31.50 | VFX | small dust puff as they land; clink |
| w98+3 | 31.60 | CAM | GLIDE 18f in-out up and back to the two-shot |
| w99-6 | 31.90 | stranger.body | turns back to face the genius |
| w99-4 | 31.97 | stranger.hand_f | picks up his goblet (the cloth goblets go) |
| w99-4 | 31.97 | genius.hand_f | picks up his goblet |
| w100-4 | 32.17 | stranger.hand_f | both raise and sip at the same moment |
| w101 | 32.57 | genius.mouth | expr smug over the rim |

## Shot S19
Words: w102-w118
Narration: The genius howls: "I switched glasses when your back was turned!" "Never go in against a Sicilian..."
Look: the genius jumps up cackling and points; wider to the calm stranger behind; then back on his boulder, head thrown back, boasting
Location: cliff_top | Light: golden
Imitates: ref 38.4-40.6 s (one set, the camera reframes between the speaker and the listener)
Camera: MS genius standing (2.6 m, h 1.2, fov 30) | GLIDE ending w106-2 dur 8 to MCU | GLIDE ending w110 dur 22 to the wide two-shot | GLIDE ending w115 dur 18 to MCU genius seated | ARC 8 | HOLD_PUSH 0.002
Cast: genius standing at (0.75, 0.6), idle, facing -1; cheer at w108; walk at w112+2 to his seat until w113+2; sit_rock at w113+2; expr yell_happy@w104-2, grin_teeth@w106-2, yell_happy@w108, happy_closed@w111, happy_closed@w116, grin_teeth@w118
Cast: stranger seated, action hold with prop_goblet; expr smug@w112
World: none
VFX: none
SFX: sting@w105-2
Callouts: none
Speaks: genius w105-w118
Motion: clouds

#### Beats
| at | s | track | beat |
|---|---|---|---|
| w104-2 | 33.60 | genius.mouth | expr yell_happy |
| w104 | 33.67 | genius.hand_f | points at the stranger (6f); a hop at w105 |
| w106-10 | 33.97 | CAM | quick push 8f ease-out to MCU, ends 2f before "switched" |
| w106-2 | 34.23 | genius.mouth | expr grin_teeth |
| w108 | 35.03 | genius.body | cheers, both arms up |
| w110-22 | 34.57 | CAM | GLIDE 22f in-out wide: the stranger sits perfectly calm behind |
| w111 | 35.50 | genius.eyes | happy-closed |
| w112 | 35.63 | stranger.mouth | expr smug; slow blink at w112+8 |
| w112+2 | 35.70 | genius.legs | shuffles back to his boulder and sits (w113+2) |
| w115-18 | 36.00 | CAM | GLIDE 18f to a close shot of him seated |
| w114 | 36.47 | genius.hand_f | finger up, lecturing |
| w116 | 36.70 | genius.head | thrown back 12 degrees (6f); hand on hip; eyes happy-closed |
| w118 | 37.10 | genius.mouth | expr grin_teeth |

## Shot S22
Words: w119-w122
Narration: Mid-laugh, he drops dead.
Look: the laugh freezes, then he tips straight over backward off the boulder, feet up
Location: cliff_top | Light: golden
Imitates: ref 39.3 s (the beat lands with a punch-in)
Camera: MS genius seated (3.1 m, h 1.1, fov 36) | GLIDE ending w121 dur 6 fov 31 | ARC -6 | HOLD_PUSH 0.002
Cast: genius seated, action hold with prop_goblet; topple at w121; expr yell_happy@+0, ko@w121
World: his goblet flies off as he falls
VFX: dust where he lands at w122
SFX: sting@w120, thud@w122
Callouts: none
Speaks: none
Motion: clouds

#### Beats
| at | s | track | beat |
|---|---|---|---|
| +0 | 37.77 | genius.head | thrown back 10 degrees, laughing (yell_happy) |
| w120 | 38.50 | genius.eyes | the laugh freezes: tiny pupils, worried brows, head level (3f) |
| w121-6 | 38.40 | CAM | quick push 6f ease-out |
| w121 | 38.60 | genius.body | topples backward off the boulder in 9f, feet up; expr ko; the goblet flies off |
| w122 | 38.93 | VFX | dust puff where he lands; thud |

## Shot S23
Words: w123-w133
Narration: But the stranger drank poison too. Why is he still breathing?
Look: low on his empty goblet, rise to the stranger dabbing his mouth, push in as he breathes slowly; a "?" pops above him
Location: cliff_top | Light: golden
Imitates: ref 28-33 s (slow push on a still face)
Camera: low macro on his goblet (1.3 m, h 0.74, fov 32) | GLIDE at w125-6 dur 14 up to MS | GLIDE ending w133-2 dur 10 to CU (fov 22) | ARC 8 | HOLD_PUSH 0.002
Cast: stranger seated, action hold with prop_goblet; expr neutral@+0, smug@w133-2
World: the genius lying behind his boulder, feet up; mark "?" above the stranger at w129
VFX: none
SFX: pop@w129
Callouts: none
Speaks: none
Motion: clouds

#### Beats
| at | s | track | beat |
|---|---|---|---|
| w125-6 | 39.50 | CAM | GLIDE 14f in-out up from the goblet to a medium shot |
| w126 | 40.17 | stranger.hand_b | dabs his mouth (8f gesture) |
| w128+2 | 40.97 | stranger.hand_b | back down |
| w129 | 41.33 | VFX | "?" pops above him |
| w130 | 41.63 | stranger.eyes | to the camera |
| w131 | 41.77 | stranger.body | slow breath: leans 3 degrees over 10f, eyes closed |
| w133-12 | 41.73 | CAM | GLIDE 10f to a close-up |
| w133-2 | 42.07 | stranger.mouth | settles back; expr smug, eyes open |
| end-8 | 42.47 | OUT | dip to dark 8f each side (into the flashback) |

## Shot S25
Words: w134-w141
Narration: You see, he'd spent the last few years
Look: on a plank table, a row of thimble cups; the tilted vial taps a grain of green powder into each in turn
Location: macro_tabletop | Light: golden
Imitates: ref 33.5-36 s (slow slide over a table detail)
Camera: macro along the table (0.6 m, h 0.9, fov 32) | DRIFT right 0.14 m | ARC 6 | HOLD_PUSH 0.002
Cast: none
World: five thimble cups in a row; prop_vial slides along them from w137 to w141
VFX: green sparkle at each tap (w137, w139, w141)
SFX: pop@w137, pop@w139, pop@w141
Callouts: none
Speaks: none
Motion: none

#### Beats
| at | s | track | beat |
|---|---|---|---|
| +0 | 42.73 | CAM | slides right along the cups, arc 6 degrees |
| w137 | 43.67 | ENV | the tilted vial moves along the row, tapping |
| w137 | 43.67 | VFX | green sparkle over cup 1; then cup 2 at w139, cup 3 at w141 |
| end-6 | 44.47 | OUT | dip to dark 6f each side (time moves on) |

## Shot S26
Words: w142-w145
Narration: building up an immunity.
Look: night on the hilltop, the stranger alone by a lantern, downs a thimble cup and doesn't flinch
Location: cliff_top | Light: night
Imitates: ref 26-28 s (night exterior, warm lamp against blue moonlight)
Camera: MS stranger seated by the lantern (2.7 m, h 1.15, fov 32) | ARC 8 | HOLD_PUSH 0.003
Cast: stranger seated, action sip with prop_thimble_cup, lit by the lantern; expr determined@+0, calm_closed@w144, smug@w145-2
World: a lantern on the ground beside him
VFX: sparkle around him at w145-2
SFX: shimmer@w144, crickets@+0
Callouts: none
Speaks: none
Motion: stars, lantern flicker

#### Beats
| at | s | track | beat |
|---|---|---|---|
| +0 | 44.67 | CAM | medium shot by the lantern, arc 8 degrees right, push 0.3 %/frame |
| +0 | 44.67 | LIGHT | night: blue moonlight, warm lantern on his face |
| +0 | 44.67 | stranger.hand_f | thimble cup to his lips (sip) |
| w144 | 45.17 | stranger.eyes | closed, calm |
| w145-2 | 45.17 | stranger.head | small tilt 6 degrees; expr smug; sparkle around him |

## Shot S27
Words: w146-w151
Narration: Picture a sliver of jalapeño daily,
Look: one jalapeño ring alone on the table; more rings drop in beside it, one by one
Location: macro_tabletop | Light: golden
Imitates: ref 33.5-36 s (top-down detail)
Camera: top-down on the table (1.6 m, fov 36) | ARC -8 | HOLD_PUSH 0.003
Cast: none
World: a jalapeño ring; more drop in at w149, w150, w151, w151+2
VFX: none
SFX: pop@w149, pop@w150, pop@w151
Callouts: none
Speaks: none
Motion: none

#### Beats
| at | s | track | beat |
|---|---|---|---|
| +0 | 45.80 | CAM | top-down, slow arc and push |
| w149-4 | 46.53 | ENV | rings drop in one by one (4f each) on w149, w150, w151, w151+6 |
| end-6 | 47.70 | OUT | dip to dark 6f each side (back to the hilltop) |

## Shot S28
Words: w152-w161
Narration: until you can chew a ghost pepper like an apple.
Look: the stranger holds up a fat red ghost pepper, inspects it, brings the tip to his open mouth and bites a third of it off; he chews, grinning, the bitten pepper lowered so the missing end shows
Location: cliff_top | Light: golden
Imitates: ref 38.4-40.6 s (push in, the action lands on the word)
Camera: MS stranger seated (2.4 m, h 1.15, fov 30) | GLIDE ending w157-2 dur 10 fov 25 | GLIDE ending w160-1 dur 6 fov 27 | ARC 8 | HOLD_PUSH 0.002
Cast: stranger seated, action hold with prop_ghost_pepper raised, prop_ghost_pepper_bitten from w160; expr skeptical@+0, smug@w157-2, happy_closed@w160-2, calm_closed@w161
World: the genius lying behind his boulder
VFX: red flecks off the bite at w160
SFX: snap@w160
Callouts: none
Speaks: none
Motion: clouds

#### Beats
| at | s | track | beat |
|---|---|---|---|
| +0 | 47.90 | stranger.hand_f | holds the pepper up, inspecting; expr skeptical |
| w155 | 48.43 | stranger.head | tilts 8 degrees (8f), studying it |
| w157-12 | 48.33 | CAM | GLIDE 10f closer |
| w157-2 | 48.67 | stranger.mouth | expr smug; head level |
| w160-10 | 49.17 | stranger.hand_f | pepper up to his mouth, turned so the tip meets his lips (8f gesture); mouth wide open; eyes happy-closed |
| w160-7 | 49.27 | CAM | small push 6f ease-out, ends 1f before "apple" |
| w160 | 49.50 | stranger.prop | crunch: swaps to the bitten pepper, a third gone |
| w160 | 49.50 | VFX | small red flecks burst off the bite; snap |
| w160 | 49.50 | stranger.mouth | chewing: chew / closed grin every 4f, small nod on each, to the end |
| w160+6 | 49.70 | stranger.hand_f | lowers to his chest, the bitten end up and visible (7f) |
| w161 | 49.60 | stranger.eyes | calm_closed while he chews |

## Shot S30
Words: w162-w169
Narration: Whichever cup the genius took, he was dead.
Look: both goblets in the foreground; quick pan from one to the other, a red X on each; rise to the genius's feet up behind the boulder
Location: cliff_top | Light: golden
Imitates: ref 3.2-4.6 s (quick reframes)
Camera: macro G1 (1.2 m, h 0.35, fov 32) | QUICK_PAN at w163-4 to G2 | GLIDE at w167-4 dur 8 up to the boulder | ARC -6 | HOLD_PUSH 0.002
Cast: genius lying behind his boulder, feet up; expr ko@+0
World: goblets on the cloth; X on G1 at w163, X on G2 at w166
VFX: none
SFX: ding@w163, ding@w166, sting@w169-2
Callouts: none
Speaks: none
Motion: clouds

#### Beats
| at | s | track | beat |
|---|---|---|---|
| w163-4 | 50.40 | CAM | quick pan to G2 (5f) |
| w163 | 50.53 | VFX | X over G1; ding |
| w166 | 51.30 | VFX | X over G2; ding |
| w167-4 | 51.70 | CAM | GLIDE 8f ease-out up to the boulder: the genius's legs in the air behind it |

## Shot S31
Words: w170-w179
Narration: The princess gasps: "It was your cup that was poisoned."
Look: the stranger slips the blindfold off the princess; her eyes go wide; pull back as she points at his goblet and he looks down at it
Location: cliff_top | Light: golden
Imitates: ref 28-33 s (close reaction, then wider for the reply)
Camera: two-shot princess seated, stranger behind (2.3 m, h 1.2, fov 40) | GLIDE ending w172-1 dur 6 to CU princess | GLIDE at w173 dur 20 back to the two-shot | ARC -8 | HOLD_PUSH 0.002
Cast: princess_blind seated on the back boulder until w172-4; expr neutral@+0
Cast: princess seated (blindfold gone) from w172-4; expr shock@w172, skeptical@w177
Cast: stranger standing behind her, action point at her blindfold, then hold with prop_goblet at w173; expr calm_closed@+0, smug@w179
World: none
VFX: none
SFX: cloth@w172-6, gasp@w172-2
Callouts: none
Speaks: princess w173-w179
Motion: clouds

#### Beats
| at | s | track | beat |
|---|---|---|---|
| +0 | 52.60 | stranger.hand_f | at her blindfold (point 150 degrees) |
| w172-4 | 53.13 | stranger.hand_f | lifts it off (angle 165): the blindfold is gone |
| w172-7 | 53.03 | CAM | quick push 6f ease-out to a close-up of her, ends 1f before "gasps" |
| w172 | 53.27 | princess.mouth | expr shock |
| w173 | 53.87 | CAM | GLIDE 20f in-out back to the two-shot |
| w173 | 53.87 | stranger.hand_f | now holds his goblet |
| w175 | 54.20 | princess.hand_f | points at his goblet (7f gesture) |
| w176+2 | 54.47 | stranger.head | looks down at the goblet (nod 0.45, 6f) |
| w177 | 54.63 | princess.brows | one angry, one skeptical; expr skeptical |
| w178+2 | 54.83 | stranger.head | back up |
| w179 | 54.90 | stranger.mouth | expr smug |

## Shot S33
Words: w180-w185
Narration: He shrugs. "They were both poisoned."
Look: the stranger shrugs, tosses the goblet over his shoulder and lands the line with a wink
Location: cliff_top | Light: golden_drama
Imitates: ref 41-43 s (close final beat with a small punch-in)
Camera: MS stranger standing, the fallen genius behind (3.4 m, h 1.4, fov 34) | GLIDE ending w184 dur 26 to MCU (head and shoulders) | GLIDE ending w185-1 dur 6 fov 27 | ARC 6 | HOLD_PUSH 0.002
Cast: stranger standing, action sip with prop_goblet; shrug at w181-2; idle at w182; expr calm_closed@+0, smug@w182, wink@w185-2
World: low orange sun raking from the left, long shadows, deep violet shadow side, vignette 0.7
Cast: genius lying behind his boulder; expr ko@+0
World: the goblet arcs over his shoulder and lands behind him
VFX: none
SFX: whoosh@w181
Callouts: none
Speaks: stranger w182-w185
Motion: clouds, tree sway

#### Beats
| at | s | track | beat |
|---|---|---|---|
| +0 | 55.43 | LIGHT | golden_drama: the sun drops to 8 degrees, warm rim and long shadows; frame edges vignetted |
| w181-2 | 55.60 | stranger.body | shrugs (12f); the goblet leaves his hand and arcs over his shoulder |
| w182 | 56.33 | stranger.mouth | expr smug, one brow raised |
| w183 | 56.50 | stranger.eyes | slow blink |
| w184-26 | 55.77 | CAM | GLIDE 26f in-out to head and shoulders as he delivers the line |
| w184 | 56.63 | stranger.head | tilts 7 degrees; hand to hip (8f) |
| w185-7 | 56.67 | CAM | small push 6f ease-out, ends 1f before "poisoned" |
| w185-2 | 56.83 | stranger.eyes | wink |
