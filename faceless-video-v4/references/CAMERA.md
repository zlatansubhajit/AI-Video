# Camera

API: `src/engine/v3/camera/moves.ts`. A shot camera is a base pose plus moves.

```ts
camera: {
  pos: [-0.85, 1.35, 3.0], target: [-0.9, 1.2, 0.45], fov: 32,           // roll? optional, degrees
  moves: [
    { type: "SNAP_IN", ending: "w13-2", to: { target: [-0.9, 1.45, 0.45], fov: 26 } },
    { type: "HOLD_PUSH", rate: 0.002 },
  ],
},
dof: 6, focus: 2.6,     // on the shot: blur in px at 1080 wide (final render only); focus distance in metres
```

Each move takes `at` (start anchor, default the shot start) **or** `ending` (finish exactly there), and an
optional `dur` in frames (clamped to the end of the shot). Anchors: `w13`, `w13-2`, `+10`, `end-4`.
ARC and HOLD_PUSH are applied last, on top of every other move. Left at the shot start, they run from the first
frame, fade back to zero while a framing move (GLIDE, SNAP_IN, FLY_THROUGH, ...) plays, and restart when it lands
(`driftFrame`), so every glide arrives exactly where it was framed and the camera never sits still waiting for it.
`deg` is the arc over the whole shot; between glides only its share of that time is reached.

**v4:** the cut grammar is MOTION.md first. A shot is a *setup* (one place, at most 7 per Short) whose camera never
stops: every setup carries the base drift `ARC` about 5 degrees per second of setup + `HOLD_PUSH` 0.004, and reframes about every 3.5 s inside the
setup with `GLIDE` instead of cutting. Depth of field defaults by shot size (frame under about 1.4 m tall at the
subject = 5, else 0; `dof` overrides). The key light is per setup (`key: { az, el }` from the base camera's axis). The SNAP_IN / QUICK_PAN grammar below still works for single stressed words.

## Moves

| type | params (default dur) | what it does | use it for |
|---|---|---|---|
| HOLD_PUSH | `rate` 0.0015-0.0035 | creeps toward the target | every hold |
| SNAP_IN | `to {pos,target,fov}` (6) | ease-out jump closer; end 0-2 frames before the word | the stressed word |
| PUNCH_IN_SMALL | `scale` 1.10-1.15 (4) | small fov punch | the last-line wink |
| REVEAL_OUT | `to {pos,target,fov}` (40) | fast start, long settle, pulls back | revealing the place after the hook |
| QUICK_PAN | `toTarget` (5) | yaw to a new subject; start 4-5 frames before its word | "someone yelled..." |
| QUICK_TILT | `toTarget` (4) | pitch to a new subject | discovering someone in a hole |
| TRACK_SLIDE | `offset` (25) | slides past a foreground object, full speed on frame one | arriving at a macro object |
| CRANE_DOWN | `to {pos,target,fov}` (45) | smooth arced descent | "by sunrise..." |
| FLY_THROUGH | `path` 4-5 points, `targets`, `fov` (38) | travels through the set | field to porch |
| HANDHELD_SWAY | `amp` 0.02, `roll` 0.5 | smooth float, never a shake | fear |
| CRANE_UP | `to {pos,target,fov}` (45) | lift from close-up to vista | reveal of the place |
| FOLLOW | `actor` id or a moving prop id, `lag` 0.7 | camera x follows a character or prop | walking, a thrown cup |
| DRIFT | `offset` | linear slide over the move's duration or the shot | gentle lateral motion |
| GLIDE | `to {pos,target,fov}`, `ease` inout/out/in, `arc` m (24) | eased reframe: position, aim and lens travel together; `arc` bows the path sideways for parallax | every reframe inside a setup (18-30 f in-out; 6-10 f `ease: "out"` ending 1 f before a stressed word) |
| ARC | `deg` (rest of the shot) | orbit about the current target, soft start then constant; layered on top | the base drift of every setup (about 5 degrees per second of setup, sign alternating between setups) |

Fast moves get **motion blur** automatically (a directional blur from the aim point's screen travel over a
180-degree shutter). Only moves above about 4 % of the frame per frame blur, so glides stay sharp and whips
smear. Nothing to author.

## Transitions (`out` on the shot before the cut)

```ts
{ id: "S23", ..., out: { type: "dip_black", frames: 8 } }   // into a flashback
```

| type | frames (each side) | use |
|---|---|---|
| `dip_black` | 6-8 | new place or time, into and out of a flashback, "you see..." |
| `dip_white` | 6 | a dream, a flash of memory |
| `flash` | 5 (after the cut) | an impact or a reveal on a hard cut |
| `whip` | 5-6, `dir` 1 / -1 | blurred whip out of this shot and into the next |
| (none) | | hard cut: same place, new point of view, or a punchline |

Inside one place, do not cut at all: GLIDE (or QUICK_PAN for a whip) to the next subject.

## Lenses and heights

| framing | fov (vertical) | camera height | distance guide |
|---|---|---|---|
| close / medium close | 24-30 | 1.1-1.6 m | MCU of a standing adult: fov about 26 at about 2.6 m |
| medium | 32-38 | 1.1-1.6 m | 3-5 m |
| wide | 40-48 | 3-6 m | 8-20 m |
| aerial | 50-55 | 14-25 m | looking down 30-60 degrees |

Keep the place in the picture: in medium beats a character fills about 35-50 % of the frame height, so the set,
props and sky stay around them. Tighter than about 55 % (a head filling the frame) only for the punch-in on a
stressed line or the final wink, and glide back out after it. Between lines, orbit (`GLIDE` with `arc`, or ARC
20-60 degrees) around the characters instead of cutting between front-on close-ups.

A vertical frame is narrow: width at distance d is about `d x 0.34` at fov 34. Put two characters at different
depths, not side by side more than about 1.2 m apart in a medium shot. A longer lens than fov 24 on a head tends
to cut off hats.

## Lessons from two_cups_both_poisoned (v4)

- A GLIDE into a close-up of a *standing* adult aims at about y 1.4-1.5 m (head centre), not 1.3 (that is the
  chest). An MCU is about 2.3 m away at fov 30; at 1.4 m the face fills the frame.
- A QUICK_PAN to a far subject fails when a character stands on the line of sight: raise the camera (y 2.3 looking
  down at the speaker) so the line to the far subject passes over the foreground heads.
- FOLLOW comes before GLIDE in the moves list: the glide then lands exactly on its absolute target.
- Macro cameras must look straight at the object (camera x = object x); off-axis, a mark anchored at its
  bottom-left corner lands beside the object.
- Anchors cannot chain (`w1-3+6` is an error): compute the offset in code (`w${w}${off}`).
- `camspeed.py` on a v4 cut: holds measure 0.13-0.25 px/f on a still set with the base drift, 0.2-0.5 with
  acting (reference median 0.36). Under 0.1 means the drift is missing or too small; a hold above 0.5 is too busy.
  `look_metrics.py --camera` on the final: moving at least 55 %, 2-4 moves per 10 s (LOOK_TARGETS "Camera").

## Measured grammar of the older reference (v3 fast-cut style; MOTION.md supersedes it)

| Move | Duration | Size | Seen at (s) |
|---|---|---|---|
| hold with slow push | whole shot | subject grows 0.15-0.35 % per frame | most shots |
| snap-in | 5-6 frames, no overshoot | medium to close, x1.6-2.0 | 3.95, 12.82, 33.95 |
| small punch-in | 3-4 frames | +10-15 % | 39.82, 46.62 |
| reveal-out | about 40 frames, peak speed about 20 % in | subject shrinks about 4x | 1.68-3.0 |
| quick pan | 4-6 frames | 20-35 degrees | 17.35, 35.35 |
| quick tilt | 4-5 frames | 10-15 degrees | 31.75 |
| track slide | about 25 frames | 1.0-1.5 m past a foreground object | 18.22 |
| crane down | about 45 frames | down 6-8 m, tilt up 20-30 degrees | 20.55 |
| fly-through | about 38 frames | 8-12 m, passing within 1 m of fences and plants | 24.62 |
| handheld sway | whole shot | 2 % of frame width, 0.5 degrees roll | 15.5 |
| impact shake (`shake` on the shot) | at most 8 frames, damped | amp 0.04 m | heavy hits only |
| crane up | about 45 frames | lift and pull back, close-up to vista | |

## Shot log of the reference (use as a menu; write `Imitates: R<n>`)

| # | length (s) | beat and shot | camera |
|---|---|---|---|
| R1 | 1.7 | hero acts in a medium shot, debris flies | static, slight push |
| R1b | 1.6 | same shot pulls back to the whole home and field | reveal-out |
| R2 | 1.9 | hero medium, then close on the key word | snap-in |
| R3 | 1.4 | passers-by cross in front of a fence | static |
| R4 | 1.8 | first digger, the hole appears and grows | slow push |
| R5 | 0.6 | low-angle close-up, clods fly at the lens | static |
| R6 | 1.6 | wide field, someone walks in with a tool | lateral drift |
| R7 | 0.7 | medium digger with a 3D hole, another behind | slow drift |
| R8 | 0.9 | town square, speaker on the gazebo | static |
| R9 | 1.8 | closer on the shouting speaker | snap-in |
| R10 | 1.3 | night, sneaking with a lantern | slow |
| R11 | 1.0 | terrified close-up, trembling | handheld sway |
| R12 | 2.0 | night wide, hooded figure; pan to the reveal | quick pan |
| R13 | 2.1 | macro slide past the sign lettering onto the rock | track slide |
| R14 | 2.2 | sunrise aerial, dozens of diggers | crane down |
| R15-R17 | 0.5-0.9 | three single-word punch shots, one digger each | static |
| R18 | 2.7 | from the field over fence and flowers to the porch | fly-through |
| R19 | 0.7 | medium villager with a tool, price callout | static |
| R20 | 2.9 | aerial of hundreds of diggers, "7 DAYS" callout | very slow push |
| R21 | 1.9 | tired diggers, tilt down to someone in a hole | quick tilt |
| R22 | 2.0 | macro rock, snap-in, the paint flakes off | snap-in |
| R23 | 2.5 | night, hooded figure, pans away and back, mask comes off | quick pans |
| R24 | 3.1 | hero with a wooden plow on hard ground | static, punch-in |
| R25 | 1.9 | crowded field | crane and pan |
| R26 | 1.2 | macro coins piling on a table | static |
| R27 | 2.3 | harvest: corn, pumpkins, home | forward crane over crops |
| R28 | 2.1 | hero by the sign, ends on a wink | punch-in |

## Checking motion

`scripts/v3/camspeed.py <video> --slug <slug>` reports per-shot camera speed (pixels per frame on a 64x114
thumbnail), snap peaks, and direction flips (there must be none). Snaps should peak in their first two frames.
A hold with HOLD_PUSH 0.0015-0.002 on a distant subject often measures below 0.2; that is the push at work, not a
fault. Raise the rate toward 0.0035 if a hold looks dead.
