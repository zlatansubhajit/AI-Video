# Episode: <slug>
Title: <title>
Voice: <engine>:<voice name or id>
Pace: 3.3
Captions: single_word
Locations: farm, porch, town_square
Sign: LINE ONE|LINE TWO
Music: auto

<!--
FORMAT (scripts/v3/script_build.py reads this file; comments are ignored)

Header   Sign: text of the story sign, | = new line (delete if there is no sign)
         Music: a file name in public/audio/music/, or auto
         ## Music arc (optional section): lines "intrigue@w0", "tension@w60", "cut@w150 0.5", "drama@w152"
Cast     one line per rig id:  <id>: <card>[, mask <extra>][, build adult|stout|kid][, extras a+b][, scale 1.1]
Assets   only NEW assets, each as a "### <type> <id>" block (examples below)
Shot     "## Shot <id>", in order. Every line below Words is required ("none" if empty), except Speaks.
         Narration  this shot's words, exactly as in STORY.md; all shots together = the whole narration
         Words      the word indices of those words, counted from 0 over the whole narration
         Location   farm | porch | town_square | macro_ground | macro_tabletop | a new one, then "| Light: x"
         Camera     base framing in words, then move names from references/CAMERA.md
         Cast       one "Cast:" line per character, starting with its id.
                    "action <name>" and "expr name@anchor, name@anchor" are checked
         SFX        name@anchor [xN/period] [gain +-N], comma separated
         Callouts   "TEXT"@anchor, or none
         Speaks     <id> wA-wB  (a character saying those words aloud)
         Acting     every action verb in the narration -> whose hand does it on which prop (wind-up -> action
                    -> recoil, a lean of 30-45 degrees into work); the 2-3 faces this setup chains through
         Continuity each character's start -> end state: standing / seated / kneeling, what each hand holds,
                    where its props lie; picks up from the previous setup's end. Open in the "before" state and
                    act the change on camera; every object the line names is on screen, even a negated one
                    ("without drawing a sword" -> he holds the sheathed sword, sets it down, then takes the lute).
                    Name the action or keys for each change; anything the engine cannot do yet goes under
                    "## Engine needs"
         Sightlines who looks at whom or what (facing, look, head.turn); "lens" only for a deliberate wink
         Depth      foreground detail / characters with props / tall element in the top third; character
                    height in frame (35-50 % in medium beats); how the world reacts (gust, dust, light fade)
                    instead of a floating icon; cutaways staged on a surface of the same set
Story    "## Light arc" (once, after Cast): which light each act uses and where it fades (then.fade)
Anchors  w13, w13-2 (2 frames before word 13), +10 (after the shot starts), end-4
         "w5-6" is word 5 minus 6 frames, not a range
Beats    "#### Beats" table under each shot: one row per event on one track, in time order, following
         references/MOTION.md. Columns: at (anchor) | s (seconds, optional, filled once the voice exists) |
         track | beat. Write durations in frames ("8f") and name the ease.
         Tracks: CAM, ENV (wind, clouds, particles), LIGHT, VFX, SFX, OUT (transition into the next shot),
         and per character <id>.body | .head | .eyes | .brows | .mouth | .hand_f | .hand_b | .legs | .prop
         (hand_f = the hand nearer the camera). A beat moves one or two parts; listeners react 6-10 frames later.
         A spoken line (Speaks) gets 1-3 .eyes or .brows rows, each on the word that turns the feeling, and never a
         .mouth row: the engine lip-syncs it.
-->

## Cast
farmer: farmer

## Light arc
golden for the setup and the work; fades to golden_drama (then.fade 45) at the turn; golden_drama + vignette on
the last line

## Assets
<!--
Copy a block below this comment and edit it. Allowed values:
  character: Headwear low_hat | none | sack | hair; Build adult | stout | kid; Moustache an extra id or none;
             Background magenta, or green for purple, pink or magenta clothes
  prop:      Length in head diameters; Axis diagonal | upright_top | center
  extra:     Slot moustache | glasses | beard | mask | hand; Width as a fraction of the head width
  texture:   Tile yes | no
  location:  Second time of day; Backdrop a short description, or none

### character mayor
Headwear: low_hat
Build: stout
Moustache: mst_banker_grey
Background: magenta
Description: top hat with a purple band, navy tailcoat, gold chain

### prop prop_bell
Length: 0.9
Axis: upright_top
Background: magenta
Description: a brass hand bell with a wooden handle

### extra monocle
Slot: glasses
Width: 0.5
Background: magenta
Description: a gold monocle with a thin chain

### texture tex_thatch
Tile: yes
Description: straw thatch seen from the front

### location market
Description: a cobbled market with striped stalls and a well
Second time: night
Backdrop: village rooftops
-->

## Shot S01
Words: w0-w8
Narration: <the first 9 words>
Look: <what the viewer sees, one line>
Location: farm | Light: day
Imitates: R1 (medium shot with action)
Camera: base MS (dist 2.4, h 1.35, fov 34) | REVEAL_OUT at w5-6 dur 40 | ARC 30 | HOLD_PUSH 0.004
Cast: farmer left of the sign, action hammer from +0; expr determined@+0, smug@w4
World: sign; field cracked, no holes
Motion: windmill, smoke, clouds
VFX: nails and chips on each hammer impact
SFX: hammer@+10 x3/14
Callouts: none
Speaks: none
Acting: "hammers" -> farmer.hand_f swings the hammer onto the nail: wind-up 2f, strike 5f, recoil 3f, leaning 15
  degrees into each blow; faces determined -> effort on the third blow -> smug at w4
Sightlines: farmer looks at the nail head while hammering, then at the sign on w4 (not the lens)
Depth: foreground tufts and a dirt path leading in; farmer at about 40 % frame height beside the sign; windmill
  rising behind; a gust on w4 shakes the sign (world reaction)

#### Beats
| at | s | track | beat |
|---|---|---|---|
| +0 | | CAM | MS from the left, dolly in 5 % over the setup, arc 3 degrees right, soft start |
| +0 | | ENV | light breeze: windmill turning, grass sway small |
| +0 | | farmer.body | standing still at the sign, hammer raised |
| w3-3 | | farmer.hand_f | anticipation up 2f, strikes 5f (ease-out), settles 3f |
| w3-1 | | VFX | nails and chips burst from the strike |
| w4-2 | | farmer.brows | one brow up (smug), holds |
| w4 | | farmer.eyes | slide to camera 3f |
| w5-6 | | CAM | REVEAL_OUT 40f, front-loaded |
| end-6 | | OUT | dip to dark 6f |
