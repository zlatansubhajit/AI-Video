# Episode: no_treasure_sign
Voice: en-US-ChristopherNeural
Rate: +10%
FPS: 30
Captions: on

## Shot: sign_posted
Scene: farm_valley
State: { holes: 0, cropHeight: 0, time: "day", signText: "NO TREASURE\nBURIED HERE", soilCrackIntensity: 0.75 }
Camera: crane_reveal 0 -> 1
Kick: 0.32 on richest
Overlay: none
VFX: none
SFX: two hammer thuds on the signpost, dry breeze
Narration: One farmer posted a sign: "No treasure buried here." It made him the richest man around.

## Shot: nobody_cared
Scene: farm_valley
State: { holes: 0, cropHeight: 0, time: "day", signText: "NO TREASURE\nBURIED HERE", soilCrackIntensity: 0.7 }
Camera: push 0 -> 1.2
Kick: none
Overlay: none
VFX: none
SFX: lonely wind, a single fly buzz
Narration: At first, nobody cared.

## Shot: baker_first_hole
Scene: farm_valley
State: { holes: 1, cropHeight: 0, time: "day", signText: "NO TREASURE\nBURIED HERE", soilCrackIntensity: 0.65 }
Crowd: none
Camera: snap_zoom 1.0 -> 1.28
Kick: 0.24 on check
Overlay: none
VFX: dirt_burst at the baker's shovel
SFX: one shovel scrape, dirt clod thump
Narration: Then a baker dug one small hole, just to check.

## Shot: neighbors_three_holes
Scene: farm_valley
State: { holes: 5, cropHeight: 0, time: "golden", signText: "NO TREASURE\nBURIED HERE", soilCrackIntensity: 0.55 }
Crowd: none
Camera: whip_pan left -> right
Kick: 0.22 on check
Overlay: none
VFX: three small dirt_bursts
SFX: three overlapping shovel scrapes
Narration: Next day, three neighbors dug too, just to check.

## Shot: banker_scoffs
Scene: farm_valley
State: { holes: 5, cropHeight: 0, time: "golden", signText: "NO TREASURE\nBURIED HERE", soilCrackIntensity: 0.5 }
Camera: push 0 -> 0.9
Kick: 0.36 on fool
Overlay: none
VFX: none
SFX: snooty "hmph" sting, cane tap
Narration: The town banker scoffed: "Only a fool trusts a sign."

## Shot: banker_night_check
Scene: farm_valley
State: { holes: 6, cropHeight: 0, time: "night", lanternOn: true, signText: "NO TREASURE\nBURIED HERE", soilCrackIntensity: 0.45 }
Camera: push 0 -> 1.4
Kick: 0.2 on check
Overlay: none
VFX: none
SFX: crickets, soft footsteps, lantern glass rattle
Narration: That night, he crept back with a lantern, just to check.

## Shot: someone_yells_gold
Scene: farm_valley
State: { holes: 6, cropHeight: 0, time: "night", lanternOn: true, signText: "NO TREASURE\nBURIED HERE", soilCrackIntensity: 0.45 }
Camera: whip_pan left -> right
Kick: 0.42 on Gold
Overlay: "GOLD!" on Gold
VFX: none
SFX: crickets cut out, distant shout, comic sting
Narration: Then someone yelled in the dark: "Gold!"

## Shot: gleaming_stone
Scene: prop_insert_rock
State: { mode: "gleam", time: "golden" }
Camera: push 0 -> 0.8
Kick: 0.3 on gleaming
Overlay: none
VFX: gold sparkle glint
SFX: magical shimmer, single coin ping
Narration: One gleaming stone sat beneath the sign.

## Shot: whole_town_digs
Scene: farm_valley
State: { holes: 42, cropHeight: 0, time: "day", signText: "NO TREASURE\nBURIED HERE", soilCrackIntensity: 0.2 }
Crowd: { count: 34, action: "dig" }
Camera: crane_reveal 0 -> 1
Kick: 0.3 on digging
Overlay: none
VFX: dirt_bursts across the field
SFX: crowd digging bed, shovel scrapes, pickaxe clinks
Narration: By sunrise, the whole town was digging. Shovels, pickaxes, even soup spoons.

## Shot: porch_shovel_rental
Scene: farm_valley_porch
State: { holes: 48, cropHeight: 0, time: "day", signText: "NO TREASURE\nBURIED HERE", soilCrackIntensity: 0.15 }
Crowd: { count: 8, action: "idle" }
Camera: truck -1 -> 1
Kick: 0.28 on two
Overlay: "$2" on two
VFX: coin_stack beside the farmer
SFX: cash register ka-ching, coins clinking, porch wood creak
Narration: The farmer sat on his porch, renting shovels for two dollars each.

## Shot: five_days_digging
Scene: farm_valley
State: { holes: 60, cropHeight: 0, time: "overcast", signText: "NO TREASURE\nBURIED HERE", soilCrackIntensity: 0.05 }
Crowd: { count: 38, action: "exhausted" }
Camera: truck -1 -> 1
Kick: 0.28 on days
Overlay: "5 DAYS" on five
VFX: sparse dirt_bursts, dust
SFX: tired crowd murmur, slow shovels, wind
Narration: For five days, they turned every inch of dirt. Nobody found another stone.

## Shot: painted_yellow
Scene: prop_insert_rock
State: { mode: "peel", time: "overcast" }
Camera: push 0 -> 0.9
Kick: 0.32 on painted
Overlay: none
VFX: paint_flakes peeling off the rock
SFX: paint flake crunch, hollow stone tap
Narration: Because that stone was not gold. It was painted yellow.

## Shot: voice_was_farmer
Scene: farm_valley
State: { holes: 60, cropHeight: 0, time: "night", lanternOn: true, signText: "NO TREASURE\nBURIED HERE", soilCrackIntensity: 0.05 }
Camera: snap_zoom 1.0 -> 1.3
Kick: 0.38 on farmer
Overlay: none
VFX: smoke_poof on the farmer
SFX: comic poof, crickets, sly chuckle
Narration: And the voice that yelled "Gold!"? That was the farmer.

## Shot: hard_earth_flashback
Scene: farm_valley
State: { holes: 0, cropHeight: 0, time: "golden", signText: "NO TREASURE\nBURIED HERE", soilCrackIntensity: 1.0 }
Camera: snap_zoom 1.0 -> 1.32
Kick: 0.34 on break
Overlay: none
VFX: dirt_burst at the plow share
SFX: plow snap, hard earth crunch
Narration: His earth was baked hard as stone. No plow could break it.

## Shot: town_plowed_paid
Scene: farm_valley
State: { holes: 60, cropHeight: 0.18, time: "day", signText: "NO TREASURE\nBURIED HERE", soilCrackIntensity: 0.05 }
Crowd: { count: 30, action: "dig" }
Camera: crane_reveal 0 -> 1
Kick: 0.3 on paid
Overlay: "$$$" on paid
VFX: coin_stack beside the farmer
SFX: crowd digging, cash register ka-ching, coin cascade
Narration: So he made the town plow it, and they paid him.

## Shot: autumn_harvest
Scene: farm_valley
State: { holes: 0, cropHeight: 1.0, time: "golden", signText: "NO TREASURE\nBURIED HERE", soilCrackIntensity: 0 }
Crowd: { count: 12, action: "cheer" }
Camera: crane_reveal 0 -> 1
Kick: 0.3 on harvest
Overlay: none
VFX: none
SFX: warm harvest swell, birds
Narration: That autumn, he grew the biggest harvest in the valley.

## Shot: sign_never_lied
Scene: farm_valley
State: { holes: 0, cropHeight: 1.0, time: "golden", signText: "NO TREASURE\nBURIED HERE", soilCrackIntensity: 0 }
Camera: push 0 -> 1.1
Kick: 0.26 on lied
Overlay: none
VFX: none
SFX: final comedic sting, sign creak, wink pop
Narration: And the best part? The sign never lied.
