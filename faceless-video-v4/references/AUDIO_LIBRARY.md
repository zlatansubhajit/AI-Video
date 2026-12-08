# Audio library

Reusable music and SFX made by the user for earlier videos. **Check this list before writing a cue sheet**: reuse
what fits, re-time it, and ask the user only for sounds nothing here covers. At the end of every video, add its new
cue files here (SKILL.md phase 8).

Where the files live (git-ignored: the user's audio stays on disk; this catalog is tracked):

- Music: `public/audio/music/<mood>/<name>.wav`. `build_audio.py` plays the first file (by name) of each mood folder
  named in a script's `## Music arc`; `scripts/v4/cue_mix.py` places any file by hand at cue-sheet times.
- SFX: `public/audio/sfx/<name>.wav`. A file named like a built-in synthesised sound (`scripts/v3/sfx_lib.py`: gasp,
  whoosh, sting, creak, thud, clink, snap, ding, hmph, shimmer, crickets, ...) replaces that sound in every video;
  `script_build.py` accepts every file name here as an SFX name.

## Music

| File | Mood | Length | Sound | Good for | From |
|---|---|---|---|---|---|
| `calm/pipa_calm_melody.wav` | calm | 20.2 s | slow solo pipa (Chinese lute), major pentatonic, 70-80 BPM | a calm hero, an unbothered character, ancient East Asian settings | stopping_150000 |
| `drama/war_drums_suspense.wav` | drama / suspense | 15.0 s | big war drums (taiko) with a low horn, about 100 BPM | an army approaching, rising stakes, any suspense build | stopping_150000 |
| `intrigue/pipa_curious_plucks.wav` | intrigue | 10.0 s | light curious plucked strings with a soft pad | the explainer middle, "how does this work?", puzzles (low-pass it for night) | stopping_150000 |
| `tension/pipa_dread_drone.wav` | tension | 8.0 s | the calm pipa tune over a low uneasy drone | dread, a villain realising something | stopping_150000 |
| `battle/retreat_drums_horn.wav` | battle | 4.0 s | fast war drums and a horn blast | a charge, a retreat, a stampede | stopping_150000 |
| `triumph/pipa_flourish_button.wav` | triumph | 3.0 s | one bright pipa flourish ending on a gong | the ironic last line, a button ending | stopping_150000 |
| `drama/z_heist_drama_pulse.wav` | drama | 11.0 s | synth: driving low pulse and hits (original, scripts/v4/heist_audio.py) | a blast, a charge in, the stakes peak | billionaire_ran_his_own_heist |
| `intrigue/z_heist_noir_intrigue.wav` | intrigue | 18.5 s | synth: noir bass walk and soft keys | a con, a heist set-up, the explainer middle (low-pass for flashbacks) | billionaire_ran_his_own_heist |
| `tension/z_heist_tension_drone.wav` | tension | 8.0 s | synth: low uneasy drone | a threat on the phone, waiting, dread | billionaire_ran_his_own_heist |
| `triumph/z_heist_triumph_stab.wav` | triumph | 3.0 s | synth: one bright stab ending | the ironic last line | billionaire_ran_his_own_heist |

## SFX

| File | Length | Sound | From |
|---|---|---|---|
| `army_fade_birds` | 2.4 s | a distant army rumble fading away, then birds | stopping_150000 |
| `army_march` | 3.0 s | thousands of footsteps in step, armour rattle, distant drums | stopping_150000 |
| `broom_sweep` | 0.6 s | one bamboo broom stroke on stone (loop it) | stopping_150000 |
| `clink` | 0.8 s | porcelain cup lifted off a saucer (replaces the synth clink) | stopping_150000 |
| `creak` | 1.5 s | heavy wooden gate creak, long and low (replaces the synth creak) | stopping_150000 |
| `ding` | 1.0 s | bright "idea" ding (replaces the synth ding) | stopping_150000 |
| `footsteps_cobble` | 1.0 s | 4-5 quick footsteps on cobbles | stopping_150000 |
| `gasp` | 1.0 s | a sharp gasp (replaces the synth gasp) | stopping_150000 |
| `gasp_small` | 0.8 s | a small surprised gasp | stopping_150000 |
| `heartbeat_sweat` | 1.2 s | 2-3 heartbeats and a sweat drip | stopping_150000 |
| `hmph` | 1.2 s | a low thoughtful male "hmm" (replaces the synth hmph) | stopping_150000 |
| `horse_whinny` | 1.5 s | a horse whinny | stopping_150000 |
| `knee_thud` | 0.8 s | knees hitting stone | stopping_150000 |
| `lute_pluck_muted` | 1.2 s | one lute string plucked, then muted by the hand | stopping_150000 |
| `night_city_ambience` | 8.0 s | night alley: distant city, faint wind (loop it) | stopping_150000 |
| `rock_rattle` | 1.0 s | small rocks rattling on the ground | stopping_150000 |
| `rumble_hooves` | 3.5 s | ground rumble with galloping hooves, swelling | stopping_150000 |
| `shimmer` | 1.0 s | a soft sparkle shimmer (replaces the synth shimmer) | stopping_150000 |
| `snap` | 0.6 s | a hard mechanical trap click (replaces the synth snap) | stopping_150000 |
| `stampede` | 2.0 s | thousands running, armour clatter, panicked crowd | stopping_150000 |
| `sting` | 1.5 s | a dramatic orchestral stab (replaces the synth sting) | stopping_150000 |
| `sword_clink` | 1.0 s | a soft metal tap on a sheathed sword | stopping_150000 |
| `tea_sip` | 1.0 s | a small polite tea sip | stopping_150000 |
| `thud` | 1.0 s | a deep wooden thud, gates hitting their stops (replaces the synth thud) | stopping_150000 |
| `crickets` | 1.8 s | crickets, the comic silence (replaces the synth crickets) | stopping_150000 |
| `war_cry_male` | 1.5 s | one male battle shout, no words | stopping_150000 |
| `whoosh` | 1.0 s | a soft fast whoosh (replaces the synth whoosh) | stopping_150000 |
| `whoosh_dust` | 1.5 s | a wind whoosh carrying dust | stopping_150000 |
| `whoosh_long_airy` | 3.6 s | a long airy fly-over whoosh with a faint murmur | stopping_150000 |
| `wind_gust_dust` | 2.0 s | a light wind gust with a little dust | stopping_150000 |
| `wind_room_tone` | 2.5 s | light wind, room tone for a silence (loop it) | stopping_150000 |
| `heist_amb_casino_floor` | 12.0 s | synth: casino floor room tone, slot chimes (loop it) | billionaire_ran_his_own_heist |
| `heist_amb_siren_far` | 5.0 s | synth: distant police siren (loop it) | billionaire_ran_his_own_heist |
| `heist_amb_van_idle` | 5.0 s | synth: van engine idling (loop it) | billionaire_ran_his_own_heist |
| `heist_amb_vault_hum` | 6.0 s | synth: low vault air hum (loop it) | billionaire_ran_his_own_heist |
| `heist_amb_warehouse_hum` | 6.0 s | synth: big empty warehouse room tone (loop it) | billionaire_ran_his_own_heist |
| `heist_blast` | 2.2 s | synth: an explosion with a low tail | billionaire_ran_his_own_heist |
| `heist_bomb_beep` | 0.12 s | synth: one timer beep (repeat it) | billionaire_ran_his_own_heist |
| `heist_car_pass` | 2.2 s | synth: a vehicle pulling away | billionaire_ran_his_own_heist |
| `heist_cash_riffle` | 0.7 s | synth: a riffle through a stack of bills | billionaire_ran_his_own_heist |
| `heist_clapper` | 0.3 s | synth: a film clapperboard snap | billionaire_ran_his_own_heist |
| `heist_cloth` | 0.5 s | synth: a cloth rustle | billionaire_ran_his_own_heist |
| `heist_hammer` | 0.9 s | synth: a hammer blow on wood | billionaire_ran_his_own_heist |
| `heist_phone_ring` | 0.45 s | synth: one phone ring burst (repeat it) | billionaire_ran_his_own_heist |
| `heist_pop` | 0.11 s | synth: a tiny pop, a key tap | billionaire_ran_his_own_heist |
| `heist_walla_swell` | 2.1 s | synth: a crowd murmur swelling | billionaire_ran_his_own_heist |
| `stamp_thunk` | 0.5 s | synth: a rubber stamp thumped on a letter (`scripts/v4/eiffel_audio.py`) | sold_eiffel_tower_twice |
| `paper_slap` | 0.4 s | synth: a newspaper or letter laid flat on a table | sold_eiffel_tower_twice |
| `paper_rustle` | 0.9 s | synth: a newspaper or letters crinkling | sold_eiffel_tower_twice |
| `envelope_slip` | 0.5 s | synth: an envelope slid into a hand | sold_eiffel_tower_twice |
| `key_lock` | 1.0 s | synth: a key, tumblers and a bolt sliding home (bolt lands at 0.6 s) | sold_eiffel_tower_twice |
| `chandelier_tinkle` | 2.0 s | synth: crystal drops tinkling in a gust | sold_eiffel_tower_twice |
| `suitcase_latch` | 0.6 s | synth: a lid dropped shut, two catches clicking | sold_eiffel_tower_twice |
| `bill_unroll` | 1.4 s | synth: a long paper roll flapping open, the end landing on stone | sold_eiffel_tower_twice |
| `rotary_dial` | 2.2 s | synth: a candlestick phone lifted, three digits dialled | sold_eiffel_tower_twice |
| `door_burst` | 1.8 s | synth: double doors kicked in, splinters, bounce off the walls | sold_eiffel_tower_twice |
| `ship_horn` | 3.2 s | synth: a deep two-note liner horn | sold_eiffel_tower_twice |
| `cigar_puff` | 0.9 s | synth: a draw on a cigar, the ember crackling | sold_eiffel_tower_twice |
| `coin_palm` | 0.7 s | synth: a coin pinging into a palm | sold_eiffel_tower_twice |
| `limo_pull_away` | 4.0 s | synth: an old car idling up and driving off, panning left | sold_eiffel_tower_twice |
| `cafe_murmur` | 10.0 s | synth: café chatter, cutlery and cups (one-shot, covers a 9 s setup) | sold_eiffel_tower_twice |
| `amb_tower_base_day` | 14.0 s | synth: Paris boulevard: breeze, far traffic, sparrows, a horn (loop; auto-plays under `tower_base`) | sold_eiffel_tower_twice |
| `amb_hotel_salon_day` | 12.0 s | synth: a grand room: room tone, clock tick, muffled corridor (loop; auto-plays under `hotel_salon`) | sold_eiffel_tower_twice |
| `amb_macro_tabletop_day` | 10.0 s | synth: a heavy curtained room, clock tick, far street (loop; auto-plays under `macro_tabletop`) | sold_eiffel_tower_twice |
| `amb_fbi_office_day` | 10.0 s | synth: office: lamp buzz, clock, a typewriter in the next room (loop; auto-plays under `fbi_office`) | sold_eiffel_tower_twice |
| `amb_harbour_ny_night` | 14.0 s | synth: night dock: water lap, idling liner, rope creak, bell buoy (loop; auto-plays under `harbour_ny`) | sold_eiffel_tower_twice |
