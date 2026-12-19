# Audio library

Reusable music and SFX from earlier videos. **Check this list before writing a cue sheet**: reuse
what fits, re-time it, and make only the sounds nothing here covers (`fv-audio`). At the very end of every video,
`fv-promote` adds its new files here (SKILL.md phase 11).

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
| `intrigue/paris_noir_jazz.wav` | intrigue | 20.0 s | ElevenLabs SFX endpoint: 1920s noir jazz, muted trumpet, brushed snare, upright bass | Paris/con-man intrigue; loops | sold_eiffel_tower_twice |
| `tension/paris_tension_strings.wav` | tension | 10.0 s | ElevenLabs SFX endpoint: low string tremolo, soft pizzicato pulse | suspense, a deal going wrong; loops | sold_eiffel_tower_twice |
| `comedy/paris_musette_sneaky.wav` | comedy | 20.0 s | ElevenLabs SFX endpoint: sneaky French accordion musette waltz, pizzicato | sly comedy, a scam going well; loops | sold_eiffel_tower_twice |
| `triumph/paris_brass_button.wav` | triumph | 4.0 s | ElevenLabs SFX endpoint: big-band brass hit, low dun-dun ending | closing sting | sold_eiffel_tower_twice |
| `drama/emperor_brass_choir.wav` | drama | 20.0 s | ElevenLabs SFX endpoint: evil-emperor low brass, choir pads, big drums; hard start | a villain arrives, a conquest | doom_lands_in_phulera |
| `comedy/village_harmonium_tabla.wav` | comedy | 20.0 s | ElevenLabs SFX endpoint: cheeky Indian village comedy, harmonium, tabla, bansuri, sitar; loops | Indian stories, village comedy | doom_lands_in_phulera |
| `tension/dhol_showdown.wav` | tension | 16.0 s | ElevenLabs SFX endpoint: dhol-driven comic showdown | a mock-heroic entrance, an argument | doom_lands_in_phulera |
| `tension/rise_to_loop.wav` | tension | 10.0 s | ElevenLabs SFX endpoint: rising tension (peak near 6.5 s) | a loop join, a build | doom_lands_in_phulera |
| `tension/sitar_detective_tension.wav` | tension | 20.0 s | ElevenLabs sound-generation: tense comic Indian detective theme, plucked sitar riff, tabla, staccato strings; original, loops | an investigation, police arriving, an interrogation (low-pass for quiet) | dune_x_cid |
| `triumph/tabla_brass_fanfare.wav` | triumph | 14.0 s | ElevenLabs sound-generation: comic Indian action fanfare, brass, dhol and tabla; loops | a mock-heroic break-in or victory | dune_x_cid |
| `intrigue/z_mom_night_intrigue_pluck.wav` | intrigue | 20.0 s | ElevenLabs sound-generation: quiet curious night intrigue, soft plucked strings, low warm pad, faint pulse, loopable | a quiet night opening, someone sneaking, a mystery before the joke | indian_mom_6am |
| `drama/z_mom_gym_epic_anthem.wav` | drama | 20.0 s | ElevenLabs sound-generation: over-the-top epic motivational gym anthem, hard start, pounding drums, heavy brass, electric guitar riff | a mock-heroic flex, a training montage, a hype that is about to fail | indian_mom_6am |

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
| `heist_cloth` | 0.8 s | ElevenLabs: a cloth rustle (replaces the synth) | billionaire_ran_his_own_heist |
| `heist_hammer` | 0.9 s | synth: a hammer blow on wood | billionaire_ran_his_own_heist |
| `heist_phone_ring` | 0.45 s | synth: one phone ring burst (repeat it) | billionaire_ran_his_own_heist |
| `heist_pop` | 0.11 s | synth: a tiny pop, a key tap | billionaire_ran_his_own_heist |
| `heist_walla_swell` | 2.1 s | synth: a crowd murmur swelling | billionaire_ran_his_own_heist |
| `stamp_thunk` | 0.5 s | synth: a rubber stamp thumped on a letter (`scripts/v4/eiffel_audio.py`) | sold_eiffel_tower_twice |
| `paper_slap` | 0.8 s | ElevenLabs: a newspaper or letter laid flat on a table (replaces the synth) | sold_eiffel_tower_twice |
| `paper_rustle` | 1.8 s | ElevenLabs: a newspaper or letters crinkling (replaces the synth) | sold_eiffel_tower_twice |
| `envelope_slip` | 1.0 s | ElevenLabs: an envelope slid into a hand (replaces the synth) | sold_eiffel_tower_twice |
| `key_lock` | 1.0 s | synth: a key, tumblers and a bolt sliding home (bolt lands at 0.6 s) | sold_eiffel_tower_twice |
| `chandelier_tinkle` | 2.0 s | synth: crystal drops tinkling in a gust | sold_eiffel_tower_twice |
| `suitcase_latch` | 0.8 s | ElevenLabs: a lid dropped shut, two catches clicking (replaces the synth) | sold_eiffel_tower_twice |
| `bill_unroll` | 1.4 s | synth: a long paper roll flapping open, the end landing on stone | sold_eiffel_tower_twice |
| `rotary_dial` | 2.2 s | synth: a candlestick phone lifted, three digits dialled | sold_eiffel_tower_twice |
| `door_burst` | 1.8 s | synth: double doors kicked in, splinters, bounce off the walls | sold_eiffel_tower_twice |
| `ship_horn` | 3.2 s | synth: a deep two-note liner horn | sold_eiffel_tower_twice |
| `cigar_puff` | 1.2 s | ElevenLabs: a draw on a cigar, the ember crackling (replaces the synth) | sold_eiffel_tower_twice |
| `coin_palm` | 0.7 s | synth: a coin pinging into a palm | sold_eiffel_tower_twice |
| `limo_pull_away` | 4.0 s | synth: an old car idling up and driving off, panning left | sold_eiffel_tower_twice |
| `cafe_murmur` | 10.0 s | synth: café chatter, cutlery and cups (one-shot, covers a 9 s setup) | sold_eiffel_tower_twice |
| `amb_tower_base_day` | 14.0 s | synth: Paris boulevard: breeze, far traffic, sparrows, a horn (loop; auto-plays under `tower_base`) | sold_eiffel_tower_twice |
| `amb_hotel_salon_day` | 12.0 s | synth: a grand room: room tone, clock tick, muffled corridor (loop; auto-plays under `hotel_salon`) | sold_eiffel_tower_twice |
| `amb_macro_tabletop_day` | 10.0 s | synth: a heavy curtained room, clock tick, far street (loop; auto-plays under `macro_tabletop`) | sold_eiffel_tower_twice |
| `amb_fbi_office_day` | 10.0 s | synth: office: lamp buzz, clock, a typewriter in the next room (loop; auto-plays under `fbi_office`) | sold_eiffel_tower_twice |
| `amb_harbour_ny_night` | 14.0 s | synth: night dock: water lap, idling liner, rope creak, bell buoy (loop; auto-plays under `harbour_ny`) | sold_eiffel_tower_twice |
| `car_vintage_drive_off` | 6.0 s | ElevenLabs: 1920s car starts, revs and drives off over cobbles with an awooga horn | sold_eiffel_tower_twice |
| `car_vintage_putter` | 5.0 s | ElevenLabs: 1920s car engine puttering (loop under a car ride) | sold_eiffel_tower_twice |
| `ship_horn_steam` | 6.0 s | ElevenLabs: deep steamship horn with a harbour echo | sold_eiffel_tower_twice |
| `amb_harbour_night_real` | 10.0 s | ElevenLabs: night harbour: water lap on a hull, engine rumble, ropes, gull (loop) | sold_eiffel_tower_twice |
| `amb_paris_street_day_real` | 10.0 s | ElevenLabs: 1920s Paris street by day: cart, pigeons, chatter (loop) | sold_eiffel_tower_twice |
| `amb_hotel_room_clock_real` | 10.0 s | ElevenLabs: quiet grand room, ticking clock (loop; very quiet, mix about -24 dB) | sold_eiffel_tower_twice |
| `cash_register_kaching` | 3.5 s | ElevenLabs: paper receipt unrolling then a brass cash register ka-ching | sold_eiffel_tower_twice |
| `rubber_stamp` | 0.8 s | ElevenLabs: wooden rubber stamp thunk on paper (quiet file, normalise) | sold_eiffel_tower_twice |
| `key_turn_heavy_lock` | 1.8 s | ElevenLabs: skeleton key turning in a heavy lock | sold_eiffel_tower_twice |
| `door_kick_splinter` | 1.5 s | ElevenLabs: door kicked in, splintering crash | sold_eiffel_tower_twice |
| `police_whistle` | 1.5 s | ElevenLabs: one long police whistle blast | sold_eiffel_tower_twice |
| `phone_candlestick_dial` | 3.0 s | ElevenLabs: 1920s candlestick phone dialled | sold_eiffel_tower_twice |
| `iron_tower_groan` | 2.5 s | ElevenLabs: huge iron tower creak and groan | sold_eiffel_tower_twice |
| `men_ooh_murmur` | 2.0 s | ElevenLabs: group of men low impressed 'ooh' | sold_eiffel_tower_twice |
| `banknotes_counted` | 3.0 s | ElevenLabs: banknotes counted out by hand | sold_eiffel_tower_twice |
| `brass_sting_ominous` | 2.5 s | ElevenLabs: low ominous brass stab | sold_eiffel_tower_twice |
| `amb_cafe_night_real` | 10.0 s | ElevenLabs: Paris cafe at night, glasses, chatter (loop) | sold_eiffel_tower_twice |
| `amb_quiet_room_clock_real` | 8.0 s | ElevenLabs: quiet curtained room, slow clock, far street (loop; very quiet) | sold_eiffel_tower_twice |
| `amb_police_office_typewriter_real` | 8.0 s | ElevenLabs: police office, typewriter clacks, clock (loop) | sold_eiffel_tower_twice |
| `hmph_female` | 1.0 s | ElevenLabs: a woman's dismissive 'hmph' | sold_eiffel_tower_twice |
| `coin_saucer` | 1.0 s | ElevenLabs: a coin dropped on a café saucer | sold_eiffel_tower_twice |
| `rust_flakes_cobble` | 1.5 s | ElevenLabs: rust flakes rattling down onto cobbles | sold_eiffel_tower_twice |
| `banknotes_palm_slap` | 1.2 s | ElevenLabs: crisp banknotes slapped into a palm | sold_eiffel_tower_twice |
| `bolt_tap_stone` | 0.8 s | ElevenLabs: a single iron bolt tapped and dropped on stone (quiet file, normalise) | sold_eiffel_tower_twice |
| `wallet_open` | 0.9 s | ElevenLabs: a leather wallet opened | sold_eiffel_tower_twice |
| `footsteps_run` | 2.0 s | ElevenLabs: quick running footsteps on wood | sold_eiffel_tower_twice |
| `dune_phonk_140_intro` (music/comedy) | 20.0 s | ElevenLabs SFX endpoint: drift phonk 140 BPM, distorted 808, cowbell lead (clips; low-pass it for a muffled intro) | dune_worm_bluetooth |
| `dune_phonk_140_drop` (music/drama) | 20.0 s | ElevenLabs SFX endpoint: heavy drift phonk drop 140 BPM, 808 slides, cowbell, claps; loops | dune_worm_bluetooth |
| `dune_tension_drone` (music/tension) | 16.0 s | ElevenLabs SFX endpoint: dark desert tension drone bed (quiet file) | dune_worm_bluetooth |
| `braam_open` | 4.0 s | ElevenLabs: huge cinematic low brass braam hit with decaying tail | dune_worm_bluetooth |
| `braam_swell` | 3.5 s | ElevenLabs: low brass swell into a short braam | dune_worm_bluetooth |
| `braam_low_tail` | 12.0 s | ElevenLabs: very low sustained braam/sub drone tail (loop; flows into braam_open) | dune_worm_bluetooth |
| `sand_hiss` | 3.5 s | ElevenLabs: sand hissing off giant scales | dune_worm_bluetooth |
| `worm_growl` | 2.5 s | ElevenLabs: deep guttural giant-creature growl | dune_worm_bluetooth |
| `worm_roar` | 4.5 s | ElevenLabs: gigantic monster roar | dune_worm_bluetooth |
| `sand_explosion` | 3.0 s | ElevenLabs: sand explosion burst and fall | dune_worm_bluetooth |
| `riser` | 4.0 s | ElevenLabs: cinematic tension riser | dune_worm_bluetooth |
| `rumble_rising` | 5.0 s | ElevenLabs: ground rumble rising in intensity | dune_worm_bluetooth |
| `rumble_deep` | 10.0 s | ElevenLabs: steady deep earth rumble (loop) | dune_worm_bluetooth |
| `heartbeat_loop` | 4.0 s | ElevenLabs: slow heavy heartbeat pairs (loop) | dune_worm_bluetooth |
| `chime_connect` | 1.5 s | ElevenLabs: generic two-note rising device-connected chime | dune_worm_bluetooth |
| `vhs_rewind` | 1.2 s | ElevenLabs: VHS tape rewind squeal | dune_worm_bluetooth |
| `wind_desert` | 6.0 s | ElevenLabs: desert wind bed (loop; quiet file) | dune_worm_bluetooth |
| `metal_scrape` | 3.0 s | ElevenLabs: heavy metal dragged over sand and gravel (loop) | dune_worm_bluetooth |
| `metal_thud_sand` | 1.5 s | ElevenLabs: heavy metal slammed into sand | dune_worm_bluetooth |
| `switch_click` | 0.8 s | ElevenLabs: chunky plastic switch click | dune_worm_bluetooth |
| `panel_clacks` | 1.2 s | ElevenLabs: two metal panels snapping open | dune_worm_bluetooth |
| `hand_slap` | 0.6 s | ElevenLabs: hand slap on hard plastic (quiet file, normalise) | dune_worm_bluetooth |
| `volume_beep` | 0.5 s | ElevenLabs: digital volume-up beep | dune_worm_bluetooth |
| `vine_boom` | 2.0 s | ElevenLabs: vine-boom style low bass hit | dune_worm_bluetooth |
| `tape_stop` | 1.5 s | ElevenLabs: tape-stop pitch drop | dune_worm_bluetooth |
| `chain_jingle` | 1.2 s | ElevenLabs: heavy gold chain jingle | dune_worm_bluetooth |
| `shutter` | 0.6 s | ElevenLabs: phone camera shutter | dune_worm_bluetooth |
| `whoosh_a` | 1.0 s | ElevenLabs: punchy fast whoosh | dune_worm_bluetooth |
| `whoosh_b` | 1.0 s | ElevenLabs: gritty sand-air whoosh | dune_worm_bluetooth |
| `sub_drop` | 1.6 s | Mixkit 2303 (Mixkit free licence: no Content ID): deep electronic bass drop | doom_lands_in_phulera |
| `thunder_a` | 2.2 s | Mixkit 1300 (Mixkit free licence: no Content ID): close thunder crack with rumble | doom_lands_in_phulera |
| `thunder_b` | 2.0 s | Mixkit 1279 (Mixkit free licence: no Content ID): fast dry thunder impact | doom_lands_in_phulera |
| `record_scratch` | 1.2 s | Freesound 683321 (CC0): DJ record scratch | doom_lands_in_phulera |
| `rooster_far` | 2.0 s | Mixkit 1761 (Mixkit free licence: no Content ID): a cock crow (low it for distance) | doom_lands_in_phulera |
| `tea_slurp` | 1.1 s | Mixkit 3207 (Mixkit free licence: no Content ID): a soft cheeky slurp | doom_lands_in_phulera |
| `ground_slam` | 2.2 s | Mixkit 1703 (Mixkit free licence: no Content ID): explosion with falling rock debris (hero landing) | doom_lands_in_phulera |
| `gauntlet_zap_a` | 0.6 s | Mixkit 2595 (Mixkit free licence: no Content ID): short electric zap | doom_lands_in_phulera |
| `gauntlet_zap_b` | 0.6 s | Mixkit 2597 (Mixkit free licence: no Content ID): short static zap | doom_lands_in_phulera |
| `book_slam` | 1.1 s | Freesound 836521 (CC0): a heavy book dropped on a table | doom_lands_in_phulera |
| `buzzer_wrong` | 0.7 s | Mixkit 950 (Mixkit free licence: no Content ID): game-show wrong-answer buzz | doom_lands_in_phulera |
| `chair_scrape` | 0.9 s | Freesound 161225 (CC0): plastic chair dragged on stone | doom_lands_in_phulera |
| `sandal_steps` | 3.0 s | Mixkit 540 (Mixkit free licence: no Content ID): footsteps on dry ground (loop it) | doom_lands_in_phulera |
| `bansuri_riff` | 2.0 s | Mixkit 2312 (Mixkit free licence: no Content ID): short bright Indian flute phrase | doom_lands_in_phulera |
| `cartoon_boop` | 0.8 s | Mixkit 2894 (Mixkit free licence: no Content ID): cartoon boing hit | doom_lands_in_phulera |
| `dhol_stomp` | 0.9 s | Freesound 536872 (CC0): one dholak bass hit | doom_lands_in_phulera |
| `pen_scribble` | 3.3 s | Freesound 347150 (CC0): pen writing on paper (quiet) | doom_lands_in_phulera |
| `men_arguing` | 5.0 s | Mixkit 458 (Mixkit free licence: no Content ID): angry male crowd, no clear words | doom_lands_in_phulera |
| `charge_whine` | 0.9 s | Mixkit 1679 (Mixkit free licence: no Content ID): sci-fi weapon charging up | doom_lands_in_phulera |
| `blast_zap` | 1.0 s | Mixkit 1681 (Mixkit free licence: no Content ID): laser weapon shot | doom_lands_in_phulera |
| `balloon_deflate` | 1.2 s | Mixkit 3052 (Mixkit free licence: no Content ID): balloon deflating raspberry | doom_lands_in_phulera |
| `portal_open` | 2.0 s | Mixkit 2345 (Mixkit free licence: no Content ID): magic whoosh, a portal opening | doom_lands_in_phulera |
| `yoink` | 0.7 s | Mixkit 2888 (Mixkit free licence: no Content ID): cartoon slide, a snatch | doom_lands_in_phulera |
| `portal_shut` | 0.7 s | Mixkit 2608 (Mixkit free licence: no Content ID): short vacuum suck, a portal closing | doom_lands_in_phulera |
| `chai_ahh` | 2.3 s | Mixkit 2832 (Mixkit free licence: no Content ID): slurp then a satisfied "ahh" | doom_lands_in_phulera |
| `portal_hum` | - | ElevenLabs: swirling portal hum (loop) | doom_lands_in_phulera |
| `glasses_off` | - | ElevenLabs: glasses taken off, a tiny click | doom_lands_in_phulera |
| `amb_village_loop` | 18.1 s | ElevenLabs: Indian village afternoon: sparrows, goat bell, light wind (seamless loop; mix about -26 dB) | doom_lands_in_phulera |
| `amb_interro_hum` | 8.0 s | ElevenLabs sound-generation: interrogation room tone, bare-lamp hum (loop) | dune_x_cid |
| `boxes` | 2.5 s | ElevenLabs sound-generation: light cardboard boxes tumbling onto a metal table | dune_x_cid |
| `bulb_buzz` | 1.0 s | ElevenLabs sound-generation: cheap bulb or LED buzz flickering | dune_x_cid |
| `car_door_1` | 0.7 s | earshot `car_door/slam` (recording 1): a car door slammed | dune_x_cid |
| `car_door_2` | 0.7 s | earshot `car_door/slam` (recording 2): a car door slammed | dune_x_cid |
| `car_door_3` | 0.7 s | earshot `car_door/slam` (recording 3): a car door slammed | dune_x_cid |
| `car_engine` | 3.6 s | earshot `car_engine/start`: a car engine starting | dune_x_cid |
| `choir_swell` | 4.0 s | ElevenLabs sound-generation: low male choir drone swelling to a peak at the end | dune_x_cid |
| `dhan_sting` | 2.0 s | ElevenLabs sound-generation: two heavy low stabs, "dun dun", a detective crime sting (original) | dune_x_cid |
| `gush` | 1.5 s | ElevenLabs sound-generation: a huge wet liquid spray | dune_x_cid |
| `knuckles_1` | 1.8 s | earshot `knuckles/crack` (recording 1): knuckles cracking | dune_x_cid |
| `knuckles_2` | 0.6 s | earshot `knuckles/crack` (recording 2): one short knuckle crack | dune_x_cid |
| `lick_smack` | 1.0 s | ElevenLabs sound-generation: a finger lick and lip smack, tasting | dune_x_cid |
| `car_rev_sand` | 3.0 s | ElevenLabs sound-generation: a car engine revving with a rising whine, over sand | dune_x_cid |
| `sand_land` | 1.1 s | earshot `land/heavy`: a heavy body landing | dune_x_cid |
| `slap` | 0.2 s | earshot `hit/slap`: a hard hand slap on skin (stack with `hand_slap` + `sub_boom` for a comic big slap) | dune_x_cid |
| `sniffle_a` | 0.8 s | ElevenLabs sound-generation: one small sad sniffle | dune_x_cid |
| `sniffle_b` | 0.8 s | ElevenLabs sound-generation: a longer wet sniffle | dune_x_cid |
| `steel_door` | 2.1 s | earshot, built from `door/shut` + `metal/drop`: a heavy steel door slam | dune_x_cid |
| `step_heavy_1` | 0.3 s | earshot `step/gravel`: one heavy footstep (vary 1-4) | dune_x_cid |
| `step_heavy_2` | 0.3 s | earshot `step/gravel`: one heavy footstep | dune_x_cid |
| `step_heavy_3` | 0.3 s | earshot `step/gravel`: one heavy footstep | dune_x_cid |
| `step_heavy_4` | 0.3 s | earshot `step/gravel`: one heavy footstep | dune_x_cid |
| `steps_heavy` | 1.6 s | earshot `step/gravel`: a run of heavy footsteps | dune_x_cid |
| `sub_boom` | 0.55 s | earshot `cut_hit/air`: a short deep sub hit with a kick | dune_x_cid |
| `tyre_skid` | 2.1 s | earshot `tyres/screech`: car tyres skidding | dune_x_cid |
| `whistle_fall` | 2.0 s | ElevenLabs sound-generation: a falling whistle, something dropping from the sky | dune_x_cid |
| `cooker_rattle` | 1.5 s | ElevenLabs sound-generation: an Indian steel pressure cooker, the weight valve rattling with a puff of steam | indian_mom_6am |
| `cooker_whistle` | 2.5 s | ElevenLabs sound-generation: a loud shrill pressure cooker whistle | indian_mom_6am |
| `gas_hiss` | 8.0 s | ElevenLabs sound-generation: a quiet gas stove flame hissing, loopable kitchen bed | indian_mom_6am |
| `gulp` | 0.8 s | ElevenLabs sound-generation: one small nervous comic swallow | indian_mom_6am |
| `shoe_grab` | 0.8 s | ElevenLabs sound-generation: two sports shoes grabbed off a wooden rack, a short sole squeak | indian_mom_6am |
| `dumbbell_clink_1` | 0.5 s | earshot `dumbbell/grab`: a dumbbell clink (vary 1-3) | indian_mom_6am |
| `dumbbell_clink_2` | 0.5 s | earshot `dumbbell/grab`: a dumbbell clink | indian_mom_6am |
| `dumbbell_clink_3` | 0.5 s | earshot `dumbbell/grab`: a dumbbell clink | indian_mom_6am |
| `dumbbell_thud_1` | 1.0 s | earshot `dumbbell/place`: a dumbbell set down on a wooden floor | indian_mom_6am |
| `calendar_rustle` | 0.5 s | earshot `paper/page`: a wall calendar page rustle | indian_mom_6am |
| `door_slam_open` | 0.5 s | earshot `slam/door`: a door slammed open against the wall | indian_mom_6am |
| `gasp_a` | 0.7 s | earshot `gasp/breath`: a sharp gasp | indian_mom_6am |
| `gasp_b` | 0.85 s | earshot `gasp/breath`: a second, longer gasp | indian_mom_6am |
| `laundry_settle` | 0.8 s | earshot `cloth/rustle`: cloth settling onto a surface | indian_mom_6am |
| `yawn` | 3.0 s | earshot `yawn/person`: a long yawn (cut to about 1.9 s in the mix) | indian_mom_6am |
| `dupatta_rustle` | 0.65 s | earshot `swipe/cloth`: a scarf or dupatta rustle | indian_mom_6am |
| `run_steps` | 3.2 s | earshot `step/tile`: ten running steps on a tile floor | indian_mom_6am |
| `main_door` | 0.85 s | earshot `door/slam`: a front door banging open | indian_mom_6am |
| `rooster` | 1.7 s | earshot `rooster/crow`: a rooster crow (low-pass it for far off) | indian_mom_6am |
| `floor_creak_1` | 0.6 s | earshot `step/floorboard`: a soft floorboard creak (low-pass for a hallway) | indian_mom_6am |
| `snore_deep_1` | 5.0 s | earshot `snore/person`: a man's slow deep snore, peak at 1.2 s (use `off` 0.7 and cut to 1.7 s to drop it into a pause; vary 1-2) | indian_mom_6am_v2 |
| `snore_deep_2` | 5.1 s | earshot `snore/person`: a second deep snore | indian_mom_6am_v2 |
| `snore_light_1` | 3.6 s | earshot `snore/person`: a shorter, lighter snore, peak at 0.9 s (a second sleeper; vary 1-2) | indian_mom_6am_v2 |
| `snore_light_2` | 3.6 s | earshot `snore/person`: a second light snore | indian_mom_6am_v2 |
| `bed_creak` | 0.7 s | earshot `bed/creak`: a bed creaks as someone sits up | indian_mom_6am_v2 |
| `amb_indian_street` | 19.7 s | earshot recipe `amb_street`: a far Indian street, low-passed city traffic with a motorcycle passing; a loopable bed | voldemort_in_mirzapur |
| `magic_apparate` | 2.3 s | earshot recipe `apparate`: a sharp crack and a heavy puff of air (thunder crack + big explosion + gust + heavy land) | voldemort_in_mirzapur |
| `magic_beam` | 2.3 s | earshot recipe `beam`: a huge electric spell blast (big explosion + pitched-down zap + laser beam + thunder crack) | voldemort_in_mirzapur |
| `energy_crackle` | 5.7 s | earshot recipe `crackle`: electricity crackling under a beam (laser beam + vinyl crackle, high-passed); an ambience bed | voldemort_in_mirzapur |
| `spell_fizzle` | 0.7 s | earshot recipe `fizzle`: a tiny pathetic fizzle puff (falling air + air shine) | voldemort_in_mirzapur |
| `smoke_whirl` | 3.8 s | earshot recipe `smoke_whirl`: a low dark airy whirl of wind (gale + mountain wind, low-passed) | voldemort_in_mirzapur |
| `wand_swish` | 0.3 s | earshot `whoosh/fast`: a fast crisp whoosh of a stick cutting the air | voldemort_in_mirzapur |
| `cloth_sweep` | 0.4 s | earshot `whoosh/cloth`: a flag of cloth flapping once, a robe sweep | voldemort_in_mirzapur |
| `wind_gust_big` | 1.9 s | earshot recipe `gust`: a wind gust (big whoosh gust + open wind tail) | voldemort_in_mirzapur |
| `pigeons_takeoff` | 1.2 s | earshot recipe `pigeons`: pigeons flutter, four wing flaps layered | voldemort_in_mirzapur |
| `owl_flap` | 0.9 s | earshot recipe `owl_flap`: an owl flaps in (one wing flap, pitched down) | voldemort_in_mirzapur |
| `owl_hoot` | 1.1 s | earshot `owl/hoot`: an owl hooting once | voldemort_in_mirzapur |
| `parchment_unfold` | 0.5 s | earshot `paper/page`: a page turned, a papery swish and flap | voldemort_in_mirzapur |
| `paper_snap` | 0.4 s | earshot `paper/card`: a playing-card flick and flat slap, a paper caught in the air | voldemort_in_mirzapur |
| `step_stone_1` | 0.5 s | earshot `step/stone`: a footstep on stone (vary 1-4) | voldemort_in_mirzapur |
| `step_stone_2` | 0.5 s | earshot `step/stone`: second stone footstep | voldemort_in_mirzapur |
| `step_stone_3` | 0.5 s | earshot `step/stone`: third stone footstep | voldemort_in_mirzapur |
| `step_stone_4` | 0.5 s | earshot `step/stone`: fourth stone footstep | voldemort_in_mirzapur |
| `water_drop_1` | 0.3 s | earshot `water/drop`: a water drop falling (vary 1-4) | voldemort_in_mirzapur |
| `water_drop_2` | 0.3 s | earshot `water/drop`: second drop | voldemort_in_mirzapur |
| `water_drop_3` | 0.3 s | earshot `water/drop`: third drop | voldemort_in_mirzapur |
| `water_drop_4` | 0.3 s | earshot `water/drop`: fourth drop | voldemort_in_mirzapur |
| `shiver_jingle` | 0.5 s | earshot recipe `shiver`: a quick nervous rattle (key jingle, pitched up) | voldemort_in_mirzapur |
| `cloth_pat` | 0.2 s | earshot recipe `hat_pat`: a soft pat on an old felt hat (soft thump + soft land) | voldemort_in_mirzapur |
| `cup_set_down` | 0.3 s | earshot `cup/set`: a ceramic cup set down | voldemort_in_mirzapur |
| `glint_ting` | 0.5 s | earshot recipe `ting`: a tiny bright ting (desk bell, +12 semitones) | voldemort_in_mirzapur |
| `metal_tap` | 0.2 s | earshot recipe `metal_tap`: a steel barrel taps wood (metal hit + soft tap) | voldemort_in_mirzapur |
| `pistol_cock_standin` | 0.3 s | earshot recipe `cock`: a STAND-IN for a pistol hammer cock, made of two soft clicks, not a real hammer | voldemort_in_mirzapur |
| `carpet_thump` | 1.5 s | earshot recipe `carpet_thump`: a heavy rolled carpet thumps down (floor drop + soft thump + gust) | voldemort_in_mirzapur |
| `carpet_unroll` | 1.4 s | earshot recipe `carpet_unroll`: a heavy cloth carpet unrolls (cloth flag + paper rip, low-passed) | voldemort_in_mirzapur |
| `carpet_rise` | 5.0 s | earshot recipe `carpet_rise`: a soft airy whoosh as the carpet rises (gust + air swell) | voldemort_in_mirzapur |
| `dumbbell_grab` | 0.6 s | earshot `dumbbell/grab`: a heavy dumbbell picked up | voldemort_in_mirzapur |
| `swing_throw` | 0.5 s | earshot `swing/heavy`: a low heavy whoosh of a club swung through the air | voldemort_in_mirzapur |
| `spin_whoop` | 2.7 s | earshot recipe `spin_whoop`: a heavy object tumbling through the air (five heavy swings in a row) | voldemort_in_mirzapur |
| `clang_bell_comic` | 3.6 s | earshot recipe `clang`: a big bright comic metal clang with a ringing tail (metal hit + bell -7 st + gong + dumbbell place) | voldemort_in_mirzapur |
| `body_thud` | 1.7 s | earshot recipe `body_thud`: a man drops onto stone with a puff of dust | voldemort_in_mirzapur |
| `metal_roll_stone` | 1.6 s | earshot recipe `roll_stone`: a dumbbell lands and rolls on stone | voldemort_in_mirzapur |
