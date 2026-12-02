# Motion rules (v4)

House rules for camera, character and environment motion. Every `#### Beats` table in SCRIPT.md follows them;
QA checks against them. Numbers are at 30 fps and were measured from the reference Short (a spear-and-shield
explainer in the same flat-character, soft-3D-world style), frame by frame.

## The one idea

The picture is never still and never busy. The camera always travels a little; characters stay still until
they act, and every action lands on a word.

## Setups and cuts

- A **setup** is one place and one camera that keeps moving. Mean setup length 2.5-4 s (the reference: about
  14 setups in 45 s). Inside a setup the camera reframes by gliding (see Camera); it does not cut.
- Cut only when the place, the time or the point of view changes, or for a punchline.
- A setup reframes every 1-1.5 s on average: the voice moves on, the camera follows the subject it names.

## Camera

| Move | Frames | Size | Ease |
|---|---|---|---|
| base drift (every setup) | whole setup | push 0.2-0.3 % per frame plus an arc of 6-10 degrees around the subject (camspeed.py about 0.07-0.2 px/f on holds: quieter than the older handheld reference in CAMERA.md) | linear, soft start |
| glide to a new framing | 18-30 | any; position, target and lens together | in-out (smootherstep) |
| quick reframe on a stressed word | 6-10 | up to 1.6x closer | out (cubic), ends 1 frame before the word |
| whip to a new subject | 5-8 | 20-60 degrees | in-out, with motion blur |
| crane / fly-over link between places | 30-45 | 5-20 m | front-loaded |

- Parallax sells depth: put something in the foreground (rock, goblet, grass) and arc or slide past it.
- Shake only as `shake: [{ at, amp?, frames? }]` on a heavy hit (fall, slam, explosion): damped, at most 8 frames,
  never handheld. Never a dead lock-off. Never a zoom-only move (fov change without travel) longer than 10 frames.
- Fast moves (more than about 4 % of the frame width per frame) get motion blur.

## Transitions between setups

| When | Transition | Frames |
|---|---|---|
| same place, new framing | glide (no cut) | 18-30 |
| new place or time | dip to dark, or a cross-dissolve | 6-8 each side |
| flashback, memory, "you see" | dip to dark | 8 each side |
| reveal, impact, punchline | hard cut + light flash or punch-in | 3-4 |
| whip | whip pan out, whip pan in, blurred | 5-6 each side |

## Characters

- **Still by default.** No idle rocking or bobbing. Only a breath (below 0.5 % of height, 3 s period) and
  blinks every 1.5-3 s.
- **A gesture** = anticipation 2-3 frames (small move the opposite way) -> action 4-8 frames (ease-out) ->
  overshoot 1-2 frames -> settle 3-4 frames -> hold. Nothing snaps; nothing loops unless the story loops it.
- **Timing:** the gesture peak lands 1 frame before its stressed word. The face changes 1-2 frames before the
  peak. The eyes lead the head by 2-3 frames when looking somewhere new.
- **Body parts are keyed separately:** body (lean, hop, sit), head (tilt, nod, turn), eyes (look, lids,
  blink), brows, mouth, front hand, back hand, legs, held prop. A beat moves one or two parts, not all.
- **Listeners react.** A second character reacts 6-10 frames after the main beat (a glance, a brow, a lean).
- **Smug** = half-lidded eyes, one brow raised, closed side smile; it holds, with one slow blink.
- **Expressions change on every phrase** (about every 1-1.5 s for the speaker), never mid-word. A shot over 2 s
  where something happens chains 2-3 faces (squint -> eyes snap wide -> jaw drops), not one held face.
- **Act the verb.** Every action verb in the narration (slapped, swaps, sips, glued, typed) is done by a
  character's hand on screen: wind-up -> action -> recoil. A prop never moves by itself while its owner is in
  the story: put the hand on it (`handF` on the prop, `lean` to reach) and frame the hand. A prop moving alone
  is only for a hand-less macro insert, and it needs a wider follow-up shot of who did it.
- **Sightlines.** Characters look at what they talk to or about (`facing` toward the other character or the
  prop, `look`, `head.turn`). `facing: 0` (into the lens) is only for a deliberate wink or smirk at the viewer.
- **Bend the spine.** Lean 30-45 degrees into work or inspection (`lean`), back on surprise. Expressions add
  their own lean automatically (CHARACTERS.md), so key `lean` only for the action itself.

## Light and environment

- One light mood per setup, named in the Beats (day, golden, night, interior warm ...). Characters always take
  the scene tint; a low sun gives a warm rim.
- Time passing is shown by light changing inside a setup (golden -> dusk -> night), not by a caption.
- The environment moves gently all the time: clouds drift, grass and trees sway with the wind. Wind gusts are
  keyed to beats (a gust when the plot turns), never random.
- Background stays slightly soft (depth of field) in close shots; haze grows with distance.

## Effects

- Every key physical action gets a readable effect at least 10 % of the frame wide: sparks, a flash, a
  coloured glow, a puff. A small white puff is not enough for a plot point.
- Effects follow the action's direction and fade in 8-15 frames. Coloured effects carry meaning (green =
  poison).

## Sound

- A hit on every cut and every effect; a whoosh on every whip or fast glide; room tone or wind under holds.
