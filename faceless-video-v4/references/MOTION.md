# Motion rules (v4.1)

House rules for camera, character and environment motion. Every `#### Beats` table in SCRIPT.md follows them;
QA checks against them. Numbers are at 30 fps and were measured from the reference Shorts (flat cutout
characters in a soft-shaded 3D world), frame by frame.

## The one idea

The picture is never still and never busy. The camera always travels a little; characters stay still until
they act, and every action lands on a word.

## Setups and cuts

- A **setup** is one place and one camera that keeps moving. At most 6 hard cuts per Short (Ricks Clips: 0-6);
  one camera travels between beats (FLY_THROUGH: dive down, rise over an edge, through a window, crane up into a
  new place or time). Inside a setup the camera reframes by gliding (see Camera), about 3 eased moves per 10 s (measured),
  each about 10 frames in and 10 out; it does not cut. Time jumps use a 6-8 frame dissolve.
- **Shot grammar:** the mocker gets a big close-up, leaning into the lens; inserts on the key object hold 3-5 s
  while the change happens; the payoff is a wide, centred shot with the event coming at the lens.
- **Opening establishing sweep:** Where the story allows, open with a continuous multi-beat tracking or crane
  sweep across the first 1-2 setups (connecting the hook's physical action to the full location and hero)
  instead of cutting straight to a static close-up.
- Cut only when the place, the time or the point of view changes, or for a punchline.
- A setup reframes every 3-4 s on average (the reference: 1.8-3.7 glides per 10 s): the voice moves on, the
  camera follows the subject it names. Between glides the drift keeps the frame alive; more glides read as busy.
- **Anti-repetition:** Never repeat the same character at the same shot scale and camera angle (e.g., dead-center
  front-facing MCU) more than twice in a sequence. Alternate angles using over-the-shoulder depth shots,
  profile two-shots, low-angle hero frames and high-angle crowd views.

## Camera

| Move | Frames | Size | Ease |
|---|---|---|---|
| base drift (every setup) | whole setup, from its first frame | `HOLD_PUSH` 0.004 plus `ARC` about 5 degrees per second of setup (`deg` = 5 x seconds, sign alternating between setups); it fades out during each glide and restarts after it. Holds measure 0.13-0.25 px/f on a still set, 0.2-0.5 with acting (reference median 0.36, LOOK_TARGETS "Camera") | linear, soft start |
| glide to a new framing | 18-30 | any; position, target and lens together | in-out (smootherstep) |
| quick reframe on a stressed word | 6-10 | up to 1.6x closer | out (cubic), ends 1 frame before the word |
| whip to a new subject | 5-8 | 20-60 degrees | in-out, with directional blur |
| crane / fly-over link between places | 30-45 | 5-20 m | front-loaded |

- The drift orbits the camera target. On a wide, aim at a point near the cast (on the same view line), not at the back wall,
  or a few degrees of ARC slide the foreground character out of the frame.

**Long holds in a small room** (indian_mom_6am): `HOLD_PUSH` 0.004 halves the camera distance in about 6 s. People near the lens slide
out of a wide and the camera can pass through a wall. Split a hold over 3 s with a glide on a key word, and drop the push to
0.0008-0.002 there. Put the target between the people so the orbit swings them inward, not out. A prop held beside a door
jamb can be hidden: check it with a still on the line that names it.

- Parallax sells depth: put something in the foreground (rock, goblet, grass, shoulder) and arc or slide past it.
- **Clear sightlines (zero wall-clipping):** Every camera path (`GLIDE`, `ARC`, `crane`) must keep an
  unobstructed line of sight to the speaking/subject character on every frame. Never sweep the camera through
  walls, battlements, pillars or props (`qa_stills.mjs` fails occluded or solid-blocked frames).
- **Full-bounds headroom:** Frame close-ups and MCUs using the character's full silhouette **including hats,
  helmets, plumes and hair** (full top below NDC 0.94, bare head top below NDC 0.90), not head center alone.
- Shake only as `shake: [{ at, amp?, frames? }]` on a heavy hit (fall, slam, explosion): damped, at most 8 frames,
  never handheld. Never a dead lock-off. Never a zoom-only move (fov change without travel) longer than 10 frames.
- Fast moves (more than about 4 % of the frame width per frame) get motion blur, **never** mid-phrase across a
  stationary active subject.

## Transitions between setups

| When | Transition | Frames |
|---|---|---|
| same place, new framing | glide (no cut) | 18-30 |
| new place or time | dip to dark, or a cross-dissolve | 6-8 each side |
| flashback, memory, "you see" | dip to dark | 8 each side |
| reveal, impact, punchline, opposite POV | hard cut + light flash or punch-in | 3-4 |
| whip (intentional directional pan only) | whip pan out, whip pan in, blurred | 5-6 each side |

- Prefer motivated glides or crisp hard cuts on SFX impacts over full-frame smear blurs. Never smear a
  character's face or action mid-beat.

## Characters

- **Still by default.** No idle rocking or bobbing. Only a breath (below 0.5 % of height, 3 s period) and
  blinks every 1.5-3 s.
- **A gesture** = anticipation 2-3 frames (small move the opposite way) -> action 4-8 frames (ease-out) ->
  overshoot 1-2 frames -> settle 3-4 frames -> hold. Nothing snaps; nothing loops unless the story loops it.
- **Timing:** the gesture peak lands 1 frame before its stressed word. The face changes 1-2 frames before the
  peak. The eyes lead the head by 2-3 frames when looking somewhere new. The engine does this, do not key it by hand:
  during a `head.turn` the eyes sit where the head will be 3 frames later (`eyeLeadAt`, `cutout/parts.ts`), and in
  the 3 frames before a `facing` flip the eyes glance toward the new side (`glanceAt`, `episode/resolve.ts`;
  masked eyes stay put). Key the turn or the flip on the beat; the eyes arrive first by themselves.
- **Body parts are keyed separately:** body (lean, hop, sit, kneel, flop), head (tilt, nod, turn), eyes (look,
  lids, blink), brows, mouth, front hand, back hand, legs, held prop. A beat moves one or two parts, not all.
- **Listeners react.** A second character reacts 6-10 frames after the main beat (a glance, a brow, a lean).
- **Smug** = half-lidded eyes, one brow raised, closed side smile; it holds, with one slow blink.
- **Eyes act, the mouth talks.** In a spoken line the eyes and brows change one to three times, each on the key word
  of its phrase (about every 1-1.5 s), never mid-word, and hold in between; the engine moves the mouth from the
  letters (CHARACTERS.md "Faces"). A shot over 2 s where something happens chains 2-3 faces (squint -> eyes snap
  wide -> jaw drops), not one held face.
- **Act the verb (locked hand-prop contact).** Every action verb in the narration (slapped, swaps, sips,
  sweeps, opens gate, pulls reins) is done by a character's hand visibly contacting its prop: wind-up ->
  action -> recoil. A prop never moves by itself while its owner is in the story, and never floats near a
  character's body without a hand gripping it. Lock held props to wrist/grip sockets (single- or two-hand)
  with natural outward elbow bend; never leave idle arms curled into pretzel loops across the torso. A prop
  moving alone is only for a hand-less macro insert, and it needs a wider follow-up shot of who did it.
- **Show the before, then the change.** A setup opens in the state the line starts from and the change happens
  on the words, by a hand: he holds the sword, sets it down on "without drawing", picks up the lute; he stands,
  then sits on "sat down"; he is upright, then drops to his knees on "begged". Starting a setup already in the
  end state (playing the lute while the line is still about the sword) skips the beat the viewer needs. Every
  object a line names is on screen, even when the line says it is not used.
- **Full-body physical comedy.** Big verbs (dropping to knees, diving for cover, flopping asleep, staggering
  back) must drive vertical height, legs and torso rotation — never a tiny upright tilt.
- **Sightlines.** Characters look at what they talk to or about (`facing` toward the other character or the
  prop, `look`, `head.turn`). `facing: 0` (into the lens) is only for a deliberate wink or smirk at the viewer.
- **Bend the spine.** Lean 30-45 degrees into work or inspection (`lean`), back on surprise. Expressions add
  their own lean automatically (CHARACTERS.md), so key `lean` only for the action itself.
- **Beat reactions (heads and hats, measured on the reference Short at 7-15 s, 26-28 s, 40-42 s).** The head
  and its hat or hair move as one rigid piece: no hat lag, bounce, lift or squash anywhere. What moves:
  - *Talking:* one head tilt per phrase (about every 1-1.5 s), not per word, alternating sides, 5-10 degrees,
    eased in 4-6 frames and held; the mouth carries the syllables. Narrated (non-speaking) characters stay still
    except one 10-15 degree tilt on their key phrase, back to upright in about 8 frames.
  - *Curiosity or doubt:* a slow 10-15 degree tilt (6-8 frames), held for the phrase.
  - *Surprise:* the face snaps first (eyes wide on the cut or the word), then a double-take wobble: 8 degrees one
    way, 8 the other, over about 10 frames, settling upright.
  - *Big beats (swing, shout, impact):* the whole upper body and head tilt 30-40 degrees in 2 frames (`lean` plus
    `head.tilt`, `style: "snap"`), hold with a slow 3-5 degree drift for the phrase, recover in 3-4 frames with a
    small overshoot. Anger leans the head forward and down.
  - Bending (picking up, kneeling) carries the head along; the tilt rides on top of the bend.
- **Crowds have variety and life.** Follow WORLD.md "Crowds and armies" (at least 10 variants, stagger,
  jitter, phase-offset motion, dust plumes on moving crowds).

## Light and environment

- One light mood per setup, named in the Beats (day, golden, night, interior_warm, golden_drama ...).
  Characters always take the scene tint and grounded contact shadows; a low sun or practical fire gives a
  warm rim against cool shadow fill.
- Avoid flat monochrome haze where sky, terrain, walls and characters merge into one hue. Separate subjects
  with warm-vs-cool contrast and real practical light pools (lanterns, campfires, braziers).
- Follow the episode `## Light arc`: evolve lighting across acts (`golden` -> `golden_drama`, or `night` ->
  `sunrise`) as stakes rise. Time passing is shown by light changing inside a setup, not by a caption.
- The environment moves gently all the time: clouds drift, grass and trees sway with the wind. Wind gusts are
  keyed to beats (a gust when the plot turns), never random.
- Background stays slightly soft (depth of field) in close shots; horizon fog blends terrain into the sky.

## Effects and overlays

- Every key physical action gets a readable 3D world-scale effect at least 10 % of the frame wide: sparks,
  dust plumes, fire/embers, ground crack decals, a flash, a coloured glow, a puff. A small white puff or tiny
  2D sticker is not enough for a plot point.
- Keep 2D comic stickers (sweat drops, small steam wisps, floating notes) strictly as subtle accents, never
  as the primary VFX for a major beat.
- Effects follow the action's direction and fade in 8-15 frames. Coloured effects carry meaning (green =
  poison). Spotlights and beams use soft Fresnel falloff, never hard-edged solid triangles.
- No captions and no callouts: every number is spoken (house rule).

## Sound and delivery

- **Expressive vocal dynamics:** Quoted character dialogue (shouts, panic, sarcasm, whispers) must break from
  the narrator's baseline cadence using distinct voice/style tags and tight comedic pauses (80-150 ms). Never
  ship flat monotone TTS on shouted or panicked lines.
- **Verb-paired foley:** Every `Acting:` verb in the Beats table gets a foreground foley cue in the episode's
  `AUDIO_CUES.md` (the user places the audio files; no synth stand-ins) (gate groan, knees
  hitting stone, broom swish, hoof rumble, metallic snap), plus a whoosh on fast glides/whips and room tone or
  wind under holds.
- **Music arc and silence drops:** Shift music mood stems per `## Music arc` and cut music cleanly (`cut@wN`,
  50 ms fade) 0.3-0.5 s before the main payoff or twist line.
