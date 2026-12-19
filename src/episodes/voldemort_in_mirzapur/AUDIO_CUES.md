# voldemort_in_mirzapur: audio cues

Mix: public/audio/voldemort_in_mirzapur_mix.mp3 (56.6 s, -14.3 LUFS, true peak -1.3 dBTP). Made by
`scripts/v4/cue_mix.py --plan src/episodes/voldemort_in_mirzapur/cue_plan.json`. Earshot spec: `earshot_spec.json`.
No ElevenLabs call was made (free-plan credits); every file is library or earshot.

## Music (all library, copied into public/audio/cues/voldemort_in_mirzapur/)
| Time | On screen | File |
|---|---|---|
| 0.0-9.5 | the apparition, stare-down | tension/sitar_detective_tension (low) |
| 9.5-11.8 | wand raised | same, from file 9.5 s, quieter |
| 11.83-17.27 | green beam (hard start on the beam) | drama/emperor_brass_choir |
| 17.3-37.4 | spell fizzles; katta, owl, hat | comedy/village_harmonium_tabla |
| 37.5-41.9 | boss enters | tension/dhol_showdown (low) |
| 41.9-45.1 | silence (boss's line) | none |
| 45.1-49.9 | flying carpet | triumph/tabla_brass_fanfare |
| 50.0-53.97 | spin, dumbbell; hard stop on the clang | comedy/village_harmonium_tabla (from 8 s) |
| 54.6-56.6 | soft return, fades out for the loop join | tension/sitar_detective_tension (from 8 s) |

## Sound effects (E = earshot, recipe or design id; L = library)
| Time | On screen | Name: source |
|---|---|---|
| 0-56.6 | courtyard bed (gap 53.9-54.5 for the clang) | amb_village_loop: L; amb_street: E recipe (city/street + motorcycle/pass, low-passed) |
| 0-1.43 | black smoke whirl | smoke_whirl: E recipe (wind/gale + wind/mountain, low-passed) |
| 1.42 | apparates | apparate: E recipe (thunder/crack + explosion/big + whoosh_big/gust + land/heavy) |
| 1.75 | robe sweeps | robe: E whoosh/cloth |
| 6.35, 6.7 | wind gust, pigeons | gust: E recipe (whoosh_big/gust + wind/open); pigeons: E recipe (wings/flap x4) |
| 9.65 | wand whips | wand_swish: E whoosh/fast |
| 10.93 | wand charges | charge_whine: L |
| 11.83 | green beam; pigeons burst; crackle to 17.2 | beam: E recipe (explosion/big + zap/laser -12 + laser/beam + thunder/crack); crackle: E recipe (laser/beam + crackle/vinyl) |
| 17.27 | fizzle | fizzle: E recipe (fall/air + shine/air) |
| 17.9-18.6 | four steps | step_1..4: E step/stone |
| 18.53 | katta cocked | cock: E recipe (click/soft + tap/soft, two clicks), a stand-in |
| 20.2 | barrel taps wand | metal_tap: E recipe (hit/metal + tap/soft) |
| 22.2 | "bhaukaal" | dhol_stomp: L (low-passed) |
| 23.1-23.2 | owl | owl_flap: E recipe (wings/flap); owl_hoot: E owl/hoot |
| 23.8, 24.27 | parchment, caught | parchment: E paper/page; paper_snap: E paper/card |
| 26.17, 27.97 | two stamps | rubber_stamp: L |
| 28.75, 52.0 | whip-pans | whoosh_a: L |
| 31.1 | hat pat | hat_pat: E recipe (thump/soft + land/soft) |
| 33.2-33.95 | hat sweats | drops_1..4: E water/drop; shiver: E recipe (keys/jingle) |
| 36.17 | "MIRZAPUR KI GADDI" | shimmer: L; gust: E |
| 40.1, 40.93 | cup set down, head glint | cup: E cup/set; ting: E recipe (bell/desk +12 st) |
| 46.37-49.9 | carpet thump, unroll, rise, hover | carpet_thump, carpet_unroll, carpet_rise: E recipes; shimmer: L |
| 50.05-53.9 | parchment dropped, smoke vortex, cloth flaps | paper_slap: L; smoke_whirl: E; robe: E |
| 51.7-53.9 | dumbbell lifted, thrown, tumbles | dumbbell_up: E dumbbell/grab; swing_throw: E swing/heavy; spin_whoop: E recipe (swing/heavy x5) |
| 53.97 | CLANG | clang: E recipe (hit/metal + bell/desk -7 st + gong/hit + dumbbell/place) |
| 54.95, 55.0, 55.2 | dumbbell rolls, body thud, smoke whirl to the end | roll_stone, body_thud: E recipes; smoke_whirl: E |

Not made: a "golden" shimmer (library shimmer used), a true pistol hammer cock (stand-in from clicks), a real clay cup.
