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
Anchors  w13, w13-2 (2 frames before word 13), +10 (after the shot starts), end-4
         "w5-6" is word 5 minus 6 frames, not a range
-->

## Cast
farmer: farmer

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
Camera: base MS (dist 2.4, h 1.35, fov 34) | REVEAL_OUT at w5-6 dur 40 | HOLD_PUSH 0.0015
Cast: farmer left of the sign, action hammer from +0; expr determined@+0, smug@w4
World: sign; field cracked, no holes
Motion: windmill, smoke, clouds
VFX: nails and chips on each hammer impact
SFX: hammer@+10 x3/14
Callouts: none
Speaks: none
