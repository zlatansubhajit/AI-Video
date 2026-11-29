# Episode: two_digit_check
Title: Rigging the Banks With Two Digits
Voice: elevenlabs:nPczCjzI2devNBz1zQrb
Pace: 3.3
Captions: single_word
Locations: bank_lobby, macro_tabletop, fbi_office, mailroom, porch, plane_cabin
Music: auto

## Cast
kid: kid_forger, build kid, scale 1.15
kid_pilot: kid_pilot, build kid, scale 1.15
agent: agent
teller: teller
teller_b: teller, scale 0.97
banker: banker, build stout
clerk: flatcap_man
clerk_b: neighbor_greencap
neighbor: grandma
customer_a: lady_red
customer_b: boater_gent
customer_c: bowler_man
passenger_a: bonnet_woman
passenger_b: redcoat_townsman

## Assets

### character kid_forger
Headwear: hair
Build: kid
Moustache: none
Background: magenta
Description: sixteen-year-old boy, slick dark-brown side-parted hair with a neat quiff, covering the top third of the head. TORSO: navy blue blazer slightly too big at the shoulders, crisp white shirt, thin black tie, a small gold pin on the lapel.

### character kid_pilot
Headwear: low_hat
Build: kid
Moustache: none
Background: magenta
Description: the same teenage boy as kid_forger, now an airline captain. HAT: navy pilot's cap with a black visor and a gold wing badge, sitting low over the top third of the head, dark-brown hair peeking at the sides. TORSO: navy pilot jacket with four gold stripes on each cuff, gold wings on the chest, white shirt, black tie.

### character agent
Headwear: low_hat
Build: adult
Moustache: none
Background: magenta
Description: veteran FBI fraud agent. HAT: grey felt fedora with a black band, pulled low over the top third of the head, a slight dent in the crown. TORSO: rumpled tan trench coat open over a white shirt, brown tie loosened and crooked, a small FBI badge clipped to the breast pocket.

### character teller
Headwear: low_hat
Build: adult
Moustache: none
Background: green
Description: 1960s bank teller. HAT: translucent green visor cap over neatly combed brown hair, covering the top third of the head. TORSO: white short-sleeved shirt with red sleeve garters on both upper arms, a thin navy bow tie, a pen in the shirt pocket.

### prop prop_check
Length: 0.9
Axis: center
Background: green
Description: a pale blue 1960s bank check seen flat from the front, wavy guilloche border, bank name in black script at the top left, a scrawled signature line, the amount box reading $10,000, and a row of magnetic routing digits along the bottom edge. One small model-airplane decal is stuck on as the bank logo, its edge slightly lifting.

### prop prop_check_bounced
Length: 0.9
Axis: center
Background: green
Description: the same pale blue check as prop_check, now crumpled at one corner, with a big red rubber stamp across it reading RETURNED and a red ink smudge.

### prop prop_cash_stack
Length: 0.7
Axis: center
Background: magenta
Description: a thick stack of green 1960s dollar bills tied with a paper band printed $10,000, seen from a three-quarter angle.

### prop prop_typewriter
Length: 1.1
Axis: center
Background: magenta
Description: a cream and mint-green 1960s portable typewriter seen from the front, round black keys, silver carriage with a sheet of paper sticking up.

### prop prop_sticker_sheet
Length: 0.8
Axis: center
Background: green
Description: a sheet of model-airplane water-slide decals: little blue and red wings, stars, letters and a bank-style eagle emblem, one decal half peeled off.

### prop prop_glue_pot
Length: 0.5
Axis: upright_top
Background: magenta
Description: a small glass pot of white craft glue with a wooden brush sticking out, a drip down the side.

### prop prop_envelope_tokyo
Length: 0.8
Axis: center
Background: magenta
Description: a white airmail envelope with a red-and-blue striped border, a small stamp, and the word TOKYO scrawled big in black marker in the corner.

### prop prop_globe
Length: 1.2
Axis: upright_top
Background: magenta
Description: a classic desk globe on a curved brass stand, blue oceans, cream and green continents.

### prop prop_us_map
Length: 3.0
Axis: center
Background: magenta
Description: a flat cartoon map of the United States seen from directly above, pastel state colours, a red pin at New York and a red pin at California, a dashed travel line between them, thick black outline.

### prop prop_champagne
Length: 0.5
Axis: upright_top
Background: magenta
Description: a tall champagne flute with golden bubbly champagne and tiny bubbles rising.

### prop prop_rubber_stamp
Length: 0.5
Axis: upright_top
Background: magenta
Description: a wooden-handled rubber stamp with a red ink pad base.

### location bank_lobby
Description: a 1960s New York bank lobby: marble floor, tall brass teller cages with little arched windows, a wall clock, green banker's lamps on the counter, a velvet rope queue
Second time: day
Backdrop: none

### location fbi_office
Description: a cramped 1960s FBI office at night: a wooden desk under a green desk lamp, overflowing in-tray, a cork board of mugshots and red string, venetian blinds with city lights behind
Second time: night
Backdrop: city skyline at night through the blinds

### location mailroom
Description: a 1960s bank clearing mailroom: a tall wall of wooden pigeonholes labelled by city and region, canvas mail carts, a long sorting table, hanging lamps
Second time: day
Backdrop: none

### location plane_cabin
Description: the first-class cabin of a 1960s airliner: wide cream leather seats, round windows with a bright blue ocean and clouds far below, a small drinks cart
Second time: golden
Backdrop: ocean and clouds seen from high altitude

## Shot S01
Words: w0-w6
Narration: A teenager handed a New York bank
Look: the kid in his oversized blazer slides a check under a brass teller window
Location: bank_lobby | Light: interior_warm
Imitates: R1/R1b (medium shot with action, then reveal-out)
Camera: base MS kid at the window (dist 2.4, h 1.3, fov 34) | REVEAL_OUT at w4-6 dur 36 to WS of the lobby (8 m back, h 2.8) | HOLD_PUSH 0.0015
Cast: kid at the teller window, facing 1, action point at the counter from +0; expr smug@+0, grin_teeth@w4
Cast: teller behind the window, facing -1; expr neutral@+0
Cast: customer_a waits in the velvet-rope queue
Cast: customer_b walks left to right in the back
World: brass teller cages, wall clock, banker's lamps
Motion: ceiling fan, lamp glow
VFX: none
SFX: cloth@+4, walla@+0 gain -10
Callouts: none
Speaks: none

## Shot S02
Words: w7-w9
Narration: a fake check.
Look: macro of the check on the marble counter; a model-airplane decal is the bank logo
Location: bank_lobby | Light: interior_warm
Imitates: R13 (macro track slide onto the key object)
Camera: macro on the counter (0.6 m, h 1.15, fov 30) | TRACK_SLIDE offset 0.4 m | SNAP_IN ending at w8-2 to the decal (fov 20) | HOLD_PUSH 0.002
Cast: none
World: prop_check flat on the counter under the window
Motion: lamp glow
VFX: sparkle on the decal at w8
SFX: shimmer@w8-2
Callouts: none

## Shot S03
Words: w10-w15
Narration: They handed him ten thousand dollars.
Look: the teller pushes a fat cash stack through the window; the kid's eyes go wide, then smug
Location: bank_lobby | Light: interior_warm
Imitates: R2 (medium shot, snap-in on the key word)
Camera: MS over the counter (2.2 m, h 1.3, fov 32) | SNAP_IN ending at w13-2 to MCU kid (fov 24) | HOLD_PUSH 0.002
Cast: teller action count_coins from +0, slides prop_cash_stack forward at w11; expr neutral@+0
Cast: kid idle, hands_back at w12; expr small_surprise@w10, grin_teeth@w13-2, smug@w15
World: as S01
Motion: lamp glow
VFX: none
SFX: coins@w11, ding@w13-2
Callouts: "$10,000"@w13-2

## Shot S04
Words: w16-w20
Narration: He'd glued that check together
Look: night, a motel table under a lamp: glue brush, scissors and the half-built check
Location: macro_tabletop | Light: night
Imitates: R26 (macro on a table)
Camera: macro tabletop (1.1 m, h 1.3, fov 30) | HOLD_PUSH 0.003
Cast: kid behind the table, action crouch from +0, lean 15; expr effort@w17, determined@w19
World: prop_glue_pot, prop_check, scissors on the table; one lamp pool
Motion: lamp flicker
VFX: none
SFX: snap@w17
Callouts: none

## Shot S05
Words: w21-w24
Narration: in a motel room.
Look: pull back to a cheap motel room: flowery wallpaper, neon sign blinking through the window
Location: macro_tabletop | Light: night
Imitates: R1b (reveal-out)
Camera: CU of the table | REVEAL_OUT at +0 dur 30 to MWS of the room (4 m, h 1.6, fov 40) | HOLD_PUSH 0.0015
Cast: kid hunched at the table, lean 15; expr determined@+0, scheming@w23
World: as S04, motel wallpaper on the back wall, neon VACANCY glow
Motion: neon blink, lamp flicker
VFX: none
SFX: whoosh@+0
Callouts: none

## Shot S06
Words: w25-w27
Narration: Model airplane stickers.
Look: macro slide across a decal sheet, the kid's fingers peeling one
Location: macro_tabletop | Light: night
Imitates: R13 (track slide)
Camera: macro (0.5 m, h 0.95, fov 28) | TRACK_SLIDE offset 0.6 m | HOLD_PUSH 0.002
Cast: none
World: prop_sticker_sheet on the table
Motion: lamp flicker
VFX: none
SFX: cloth@w26
Callouts: none

## Shot S07
Words: w28-w29
Narration: A typewriter.
Look: punch shot of the typewriter, keys striking
Location: macro_tabletop | Light: night
Imitates: R15 (single-word punch shot)
Camera: macro (0.8 m, h 1.0, fov 30) | PUNCH_IN_SMALL at w29-2 scale 1.12 | HOLD_PUSH 0.002
Cast: none
World: prop_typewriter on the table
Motion: carriage nudges on each key strike
VFX: none
SFX: snap@w28 x3/5
Callouts: none

## Shot S08
Words: w30-w35
Narration: Across town, an FBI fraud agent
Look: night, a dim FBI office, the agent hunched over his desk under a green lamp, red-string cork board behind
Location: fbi_office | Light: night
Imitates: R10 (night, slow)
Camera: MWS (3.4 m, h 1.5, fov 36) | DRIFT right 0.4 m | HOLD_PUSH 0.002
Cast: agent at the desk, facing 0, action hands_back from +0; expr tired@+0, skeptical@w33
World: desk lamp pool, overflowing in-tray, cork board with red string, blinds with city lights
Motion: blinds glow, lamp hum
VFX: none
SFX: none
Callouts: none

## Shot S09
Words: w36-w42
Narration: slapped the bounced check on his desk.
Look: the agent slams the stamped check down; papers jump
Location: fbi_office | Light: night
Imitates: R2 (medium, snap-in on the key word)
Camera: MS (2.2 m, h 1.35, fov 32) | SNAP_IN ending at w36-2 to the desk and hand (fov 24) | HOLD_PUSH 0.002
Cast: agent action point at the desk at w36-4 (angle 20), lean 12; expr angry_yell@w36-2, effort@w39
World: prop_check_bounced lands on the desk at w36
VFX: papers puff up off the desk at w36
Motion: lamp sways on impact
SFX: thud@w36-2, cloth@w36+4
Callouts: none

## Shot S10
Words: w43-w46
Narration: "A kid? With stickers?"
Look: close on the agent, furious, holding the check up
Location: fbi_office | Light: night
Imitates: R9 (close on a shouting speaker)
Camera: MCU agent (2.4 m, h 1.4, fov 26) | PUNCH_IN_SMALL at w45-2 scale 1.12 | HOLD_PUSH 0.0025
Cast: agent holds prop_check_bounced up, action point from +0 (angle 70); expr shock@w43, angry_yell@w45-2
World: as S08
Motion: blinds glow
VFX: none
SFX: hmph@w43
Callouts: none
Speaks: agent w43-w46

## Shot S11
Words: w47-w54
Narration: How was nobody catching him at the window?
Look: the agent throws his hands up; behind him the cork board is a mess of red string
Location: fbi_office | Light: night
Imitates: R11 (frustrated beat, handheld sway)
Camera: MS (3.0 m, h 1.4, fov 34) | HANDHELD_SWAY amp 0.02 | QUICK_PAN at w53-4 to the cork board mugshot of a smiling kid
Cast: agent action shrug at w47, expr angry_yell@w47, tired@w51
World: cork board with one fuzzy kid sketch, a big question mark pinned beside it
Motion: blinds glow
VFX: question mark pops beside the sketch at w53
SFX: pop@w53-2
Callouts: none

## Shot S12
Words: w55-w61
Narration: Meanwhile, the kid was two blocks away,
Look: day, a second bank across the street, the kid strolls in through the revolving door, hands in pockets
Location: bank_lobby | Light: day
Imitates: R6 (wide, someone walks in)
Camera: WS of the lobby (8 m, h 2.4, fov 42) | FOLLOW kid lag 0.7 | HOLD_PUSH 0.0015
Cast: kid walks in from the left, to the teller window, until w61, action walk; expr calm_closed@w55, smug@w59
Cast: customer_c waits in the queue
Cast: customer_a walks right to left in the back
World: a different bank: green walls, a second row of teller cages
Motion: revolving door turns, ceiling fan
VFX: none
SFX: walla@+0 gain -10
Callouts: "2 BLOCKS"@w59-2

## Shot S13
Words: w62-w66
Narration: smiling at the next teller.
Look: the kid leans on the counter and flashes a grin at a new teller, who smiles back
Location: bank_lobby | Light: day
Imitates: R2 (medium, snap-in)
Camera: MS over the counter (2.2 m, h 1.3, fov 32) | SNAP_IN ending at w62-2 to MCU kid (fov 24) | HOLD_PUSH 0.002
Cast: kid at the window, lean 8, action wave at w64; expr grin_teeth@w62-2, wink@w65
Cast: teller_b behind the window, expr small_surprise@w64, happy_closed@w66
World: as S12, prop_check on the counter
Motion: ceiling fan
VFX: sparkle on the kid's grin at w62
SFX: ding@w62-2
Callouts: none

## Shot S14
Words: w67-w72
Narration: So how does a fake check
Look: the check alone on the counter, a slow push, a question mark rising over it
Location: bank_lobby | Light: interior_warm
Imitates: R20 (very slow push)
Camera: macro on the counter (0.7 m, h 1.2, fov 30) | HOLD_PUSH 0.0035
Cast: none
World: prop_check on the counter
Motion: lamp glow
VFX: question mark pops over the check at w68
SFX: pop@w68-2
Callouts: none

## Shot S15
Words: w73-w78
Narration: clear right under a banker's nose?
Look: the bank manager peers at the check through round glasses; tilt up from the check to his nose
Location: bank_lobby | Light: interior_warm
Imitates: R21 (quick tilt)
Camera: CU check held up (1.6 m, h 1.2, fov 28) | QUICK_TILT at w77-4 to the banker's face | HOLD_PUSH 0.002
Cast: banker holds prop_check close, facing 0, look 0; expr skeptical@w73, small_surprise@w78
World: as S01
Motion: lamp glow
VFX: none
SFX: hmph@w77
Callouts: none

## Shot S16
Words: w79-w82
Narration: You see, back then,
Look: a busy bank mailroom: clerks stuffing checks into a tall wall of pigeonholes
Location: mailroom | Light: interior_warm
Imitates: R3 (wide group beat)
Camera: WS (6 m, h 1.8, fov 40) | DRIFT right 0.4 m | HOLD_PUSH 0.0015
Cast: clerk sorting at the pigeonholes, action point from +0 (angle 90)
Cast: clerk_b pushes a canvas cart left to right, action walk
World: pigeonhole wall labelled by region, mail carts, sorting table, hanging lamps
Motion: hanging lamps sway
VFX: none
SFX: cloth@+6, walla@+0 gain -12
Callouts: none

## Shot S17
Words: w83-w89
Narration: every paper check had to fly home
Look: a check is sealed into an envelope and dropped into a sack marked AIR MAIL; a plane zips across the window
Location: mailroom | Light: interior_warm
Imitates: R2 (medium, snap-in)
Camera: MS sorting table (2.2 m, h 1.3, fov 32) | SNAP_IN ending at w88-2 to the AIR MAIL sack (fov 24) | HOLD_PUSH 0.002
Cast: clerk at the table, action point at w86 (angle 30); expr neutral@+0, determined@w86
World: prop_check on the table, air-mail sack, high window with sky
Motion: none
VFX: a tiny plane crosses the high window at w88
SFX: whoosh@w88-2
Callouts: none

## Shot S18
Words: w90-w96
Narration: to its own bank to be verified.
Look: in a far-off bank back office, a clerk compares the check with a ledger and lifts a rubber stamp
Location: bank_lobby | Light: interior_warm
Imitates: R4 (slow push on an action)
Camera: MS back counter (2.6 m, h 1.3, fov 34) | HOLD_PUSH 0.003
Cast: teller_b holds prop_rubber_stamp, action hammer at w95-6 (one stroke); expr skeptical@w90, determined@w95
World: prop_check on a ledger, a VERIFY tray
Motion: none
VFX: none
SFX: thud@w95
Callouts: none

## Shot S19
Words: w97-w101
Narration: And the first two digits
Look: macro along the routing number at the bottom of the check; the first two digits glow
Location: macro_tabletop | Light: day
Imitates: R22 (macro snap-in)
Camera: macro on the check (0.5 m, h 0.9, fov 30) | TRACK_SLIDE offset 0.3 m | SNAP_IN ending at w100-2 to the first two digits (fov 18) | HOLD_PUSH 0.002
Cast: none
World: prop_check flat on the table
Motion: none
VFX: sparkle on the two digits at w100
SFX: shimmer@w100-2
Callouts: "2 DIGITS"@w100-2

## Shot S20
Words: w102-w108
Narration: of the routing number told the mailroom
Look: the clerk reads the digits, then points at the matching pigeonhole marked NEW YORK
Location: mailroom | Light: interior_warm
Imitates: R12 (pan to the reveal)
Camera: MS clerk (2.6 m, h 1.35, fov 32) | QUICK_PAN at w107-4 to the pigeonhole wall | HOLD_PUSH 0.002
Cast: clerk holds prop_check, action point at w106 (angle 80); expr skeptical@w102, small_surprise@w106
World: pigeonholes labelled NEW YORK, BOSTON, CHICAGO, SAN FRANCISCO, LOS ANGELES
Motion: hanging lamps sway
VFX: none
SFX: whoosh@w107-4
Callouts: none

## Shot S21
Words: w109-w112
Narration: where to send it.
Look: the envelope slides into the NEW YORK slot
Location: mailroom | Light: interior_warm
Imitates: R15 (single punch shot)
Camera: CU slot (1.4 m, h 1.6, fov 30) | PUNCH_IN_SMALL at w111-2 scale 1.12 | HOLD_PUSH 0.002
Cast: none
World: envelope slides into NEW YORK at w111
Motion: none
VFX: none
SFX: pop@w111
Callouts: none

## Shot S22
Words: w113-w118
Narration: He just swapped the East Coast
Look: back in the motel, the kid hammers the typewriter keys with a sly grin
Location: macro_tabletop | Light: night
Imitates: R2 (medium, snap-in)
Camera: MS kid behind the typewriter (1.8 m, h 1.2, fov 32) | SNAP_IN ending at w115-2 to MCU (fov 24) | HOLD_PUSH 0.002
Cast: kid behind the table, action hammer from +0 (typing), lean 10; expr scheming@w113, grin_teeth@w115-2
World: prop_typewriter, prop_check on the table
Motion: lamp flicker, neon blink
VFX: none
SFX: snap@+2 x4/6
Callouts: none

## Shot S23
Words: w119-w123
Narration: digits for West Coast ones.
Look: macro of the typewriter striking new digits over the old ones on the check
Location: macro_tabletop | Light: night
Imitates: R22 (macro snap-in)
Camera: macro (0.5 m, h 0.95, fov 26) | SNAP_IN ending at w121-2 (fov 18) | HOLD_PUSH 0.002
Cast: none
World: prop_check in the typewriter carriage
Motion: none
VFX: the two digits flip to new ones at w121
SFX: snap@w119 x2/6, ding@w123
Callouts: "EAST → WEST"@w121-2

## Shot S24
Words: w124-w125
Narration: Two digits.
Look: the kid holds the check up to the lamp and winks
Location: macro_tabletop | Light: night
Imitates: R28 (ends on a wink, punch-in)
Camera: MCU kid (1.8 m, h 1.3, fov 26) | PUNCH_IN_SMALL at w125-2 scale 1.14 | HOLD_PUSH 0.002
Cast: kid holds prop_check up, action point (angle 80); expr smug@w124, wink@w125-2
World: as S22
Motion: lamp flicker
VFX: sparkle at w125
SFX: pop@w125-2
Callouts: none

## Shot S25
Words: w126-w130
Narration: It's like mailing a letter
Look: golden afternoon, a grandma drops a letter into a mailbox at her porch steps
Location: porch | Light: golden
Imitates: R19 (medium villager with a prop)
Camera: MS (2.6 m, h 1.35, fov 34) | HOLD_PUSH 0.0025
Cast: neighbor at porch_steps, holds prop_envelope_tokyo, action point at w129 (angle 40); expr neutral@w126, happy_closed@w129
World: a red mailbox at the porch steps
Motion: windmill, smoke, clouds
VFX: none
SFX: birds@+0 gain -10, clink@w130
Callouts: none

## Shot S26
Words: w131-w134
Narration: to your next-door neighbor,
Look: quick pan across the fence to the cottage right next door, ten steps away
Location: porch | Light: golden
Imitates: R12 (quick pan to the reveal)
Camera: MWS (5 m, h 1.6, fov 38) | QUICK_PAN at w133-4 to the next-door porch | HOLD_PUSH 0.0015
Cast: neighbor waves at w133, expr happy_closed@w133
World: two porches side by side over a low fence
Motion: windmill, smoke, clouds
VFX: none
SFX: whoosh@w133-4
Callouts: none

## Shot S27
Words: w135-w140
Narration: but writing "Tokyo" in the corner.
Look: macro of the envelope, a black marker scrawls TOKYO in the corner
Location: macro_tabletop | Light: day
Imitates: R22 (macro snap-in)
Camera: macro envelope (0.6 m, h 1.0, fov 30) | SNAP_IN ending at w137-2 to the corner (fov 20) | HOLD_PUSH 0.002
Cast: none
World: prop_envelope_tokyo flat on the table
Motion: none
VFX: the word writes on at w136
SFX: sting@w137-2
Callouts: none

## Shot S28
Words: w141-w144
Narration: It circles the globe
Look: a desk globe spins; a tiny paper envelope orbits it like a plane
Location: macro_tabletop | Light: day
Imitates: R27 (crane over the object)
Camera: macro globe (1.2 m, h 1.1, fov 32) | DRIFT left 0.4 m | HOLD_PUSH 0.002
Cast: none
World: prop_globe spinning, prop_envelope_tokyo orbiting
Motion: none
VFX: dashed trail behind the envelope
SFX: whoosh@w142
Callouts: none

## Shot S29
Words: w145-w149
Narration: before it reaches their porch.
Look: the next-door porch; the envelope flutters down onto the doormat, travel-stained and stamped all over
Location: porch | Light: golden
Imitates: R21 (quick tilt down to the arrival)
Camera: MS porch (3 m, h 1.4, fov 34) | QUICK_TILT at w148-4 down to the doormat | HOLD_PUSH 0.002
Cast: neighbor at porch_deck, expr small_surprise@w148, tired@w149
World: prop_envelope_tokyo lands on the doormat at w148
Motion: none
VFX: dust puff on landing
SFX: thud@w148
Callouts: none

## Shot S30
Words: w150-w153
Narration: So a two-day check
Look: overhead on a big US map; the check sits on New York
Location: macro_tabletop | Light: day
Imitates: R14 (aerial)
Camera: aerial over the table (1.6 m up, looking down 70 degrees, fov 40) | HOLD_PUSH 0.002
Cast: none
World: prop_us_map flat on the table, prop_check on New York
Motion: none
VFX: none
SFX: pop@w152-2
Callouts: "2 DAYS"@w152-2

## Shot S31
Words: w154-w159
Narration: became a two-week trip across America.
Look: the check flies like a paper plane along a dashed line from New York to California and back
Location: macro_tabletop | Light: day
Imitates: R25 (crane and pan)
Camera: aerial over the map | CRANE_DOWN at +0 dur 45 to a low angle across the map | HOLD_PUSH 0.0015
Cast: none
World: prop_us_map; prop_check flying along a dashed line
Motion: none
VFX: dashed trail behind the check
SFX: whoosh@w154, sting@w156-2
Callouts: "2 WEEKS"@w156-2

## Shot S32
Words: w160-w166
Narration: By the time New York found out,
Look: back in the New York bank, the manager stares at the RETURNED check, then at the empty window
Location: bank_lobby | Light: interior_warm
Imitates: R2 (medium, snap-in)
Camera: MS banker (2.4 m, h 1.35, fov 32) | SNAP_IN ending at w165-2 to MCU (fov 24) | HOLD_PUSH 0.002
Cast: banker holds prop_check_bounced, facing 0; expr skeptical@w160, shock@w165-2
Cast: teller behind him, action shrug at w165; expr scared@w165
World: as S01, the kid's window empty
Motion: lamp glow, wall clock
VFX: sweat drop on the banker at w165
SFX: gasp@w165-2
Callouts: none

## Shot S33
Words: w167-w173
Narration: the kid was wearing a pilot's uniform.
Look: an airliner cabin; reveal the kid in a captain's uniform striding down the aisle, passengers staring
Location: plane_cabin | Light: day
Imitates: R1b (reveal-out)
Camera: MCU kid_pilot (2.0 m, h 1.3, fov 28) | REVEAL_OUT at w171-6 dur 34 to MWS of the aisle (5 m, h 1.6, fov 38) | HOLD_PUSH 0.0015
Cast: kid_pilot in the aisle, action walk toward camera until w173; expr smug@w167, grin_teeth@w172
Cast: passenger_a in a seat, look -1, expr small_surprise@w172
Cast: passenger_b in a seat, look 1, expr happy_closed@w172
World: cream leather seats, round windows with ocean far below
Motion: clouds drift past the windows
VFX: none
SFX: swell@w170
Callouts: none

## Shot S34
Words: w174-w178
Narration: Sipping champagne over the Atlantic.
Look: the kid in his captain's seat by the window sips champagne; the ocean glitters far below; ends on a wink
Location: plane_cabin | Light: day
Imitates: R28 (ends on a wink, punch-in)
Camera: MS by the window (2.2 m, h 1.25, fov 30) | PUNCH_IN_SMALL at w177-2 scale 1.14 | HOLD_PUSH 0.002
Cast: kid_pilot seated by the window, holds prop_champagne, action sit_rock from +0 (seated, no rock); expr calm_closed@w174, wink@w177-2
World: round window with the Atlantic and clouds
Motion: clouds drift past the window
VFX: sparkle on the glass at w175
SFX: clink@w175
Callouts: none
