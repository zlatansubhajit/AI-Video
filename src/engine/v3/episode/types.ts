// The episode format. An episode folder exports one EpisodeV3Def; shots are matched to the timeline by id.
// All times are anchors: "w13" (onset of narration word 13), "w13-2", "+10" (frames after the shot starts),
// "end-4" (before the shot ends). The same grammar is used by scripts/v3.
import type { ActionName, CharacterDef, PoseParams, View } from "../cutout/types";
import type { ExprName } from "../cutout/face";
import type { CrowdActionName } from "../cutout/CrowdAtlas";
import type { LightName3 } from "../world/lights";
import type { WorldState } from "../world/materials";
import type { VfxKind } from "../world/Vfx";
import type { CameraBase, ResolvedMove, V3 } from "../camera/moves";
import type { HandTarget, PartStyle } from "../cutout/parts";

export type Anchor = string;

/** [x, y, z] metres, a named spot (WorldKit ANCHORS) or "hole:<id>" (stand beside that hole, tool towards it) */
export type Place = V3 | string;

export type ActorChange = {
  action?: ActionName;
  expr?: ExprName;
  /** -1 faces screen left, 1 screen right, 0 the camera */
  facing?: -1 | 0 | 1;
  /** the drawn side of a composed card that has `views`: profile (toward `facing`) or back of the head; default front */
  view?: View;
  /** eyes: -1 screen left .. 1 screen right */
  look?: number;
  prop?: string | null;
  /** false takes the head mask off */
  mask?: boolean;
  /** true: the hat comes off (hand lifts it, then it rests in the lap over 12 frames); false: back on the head */
  hatOff?: boolean;
  params?: Omit<PoseParams, "pumps" | "hopAt"> & { pumps?: Anchor[]; hopAt?: Anchor };
  /** move to this place (walk or sneak match the stride; the action turns to idle on arrival) */
  to?: Place;
  /** frame at which the move arrives (default: natural walking speed) */
  until?: Anchor;
  /** tool on the shoulder while walking */
  carry?: boolean;
  visible?: boolean;
  // ---- layered part keys (references/MOTION.md). Each ARRIVES at the key's anchor after `ease` frames.
  /** body lean on top of the action, degrees, + = forward */
  lean?: number;
  /** head: tilt degrees (+ = back toward the facing side), nod -1..1 (+ = down), turn -1..1 (face slides toward screen right) */
  head?: { tilt?: number; nod?: number; turn?: number };
  /** hand nearer the camera to a named gesture or [x, y] HD from the hip (x forward); null = back to the action's arm */
  handF?: HandTarget | null;
  /** far hand, same targets */
  handB?: HandTarget | null;
  /** face feature overrides on top of expr: a feature id, or "left/right"; null clears; a later key that sets expr alone clears them */
  eyes?: string | null;
  brows?: string | null;
  /** a resting mouth override on top of expr; while the character speaks, the lip sync draws instead (and a key setting expr clears it) */
  mouth?: string | null;
  /** blue eye glow 0..1 (halos over both eyes); key 0/1 with ease 0 and style snap for a flicker */
  glow?: number;
  /** front-leg kick 0..1: the thigh snaps up to hip height (key 1 with ease 4, then 0 with ease 6) */
  kick?: number;
  /** front hand drawn in ink with fingers: 0 hides it (stick end); 1 = open palm to the viewer, about 1.5 = fingers curled edge-on, 2 = back of the hand, 3 = palm again (key 1 -> 2 -> 1 for a wrist twist); 4 = pointing index finger */
  palm?: number;
  /** a blink starting at this key */
  blink?: boolean;
  /** the held prop: in which hand, tilted by degrees (+ = tips forward, eased), drawn behind the body */
  propHand?: "front" | "back";
  propTilt?: number;
  propBehind?: boolean;
  /** swaps the worn hat's art for another hat part of the same size from here on (a hat with a face: "munna_hat_yell__hat"); null = the card's own */
  hat?: string | null;
  /** swaps the extras drawn on the head from here on (e.g. the glasses come off); preloaded like the cast's own */
  extras?: string[];
  /** frames an `action` change takes to blend (default 4); a seated <-> standing change eases the hip height over them too */
  blend?: number;
  /** frames the part moves take to arrive (default: hands 8, head and lean 6) */
  ease?: number;
  /** gesture = anticipation + overshoot (default for hands), smooth = in-out (default for head and lean), snap */
  style?: PartStyle;
};

export type ActorKey = ActorChange & { at: Anchor };

export type ActorDef = ActorChange & {
  /** cast id */
  id: string;
  /** starting place */
  at: Place;
  /** later changes, each at an anchor */
  keys?: ActorKey[];
  /** narration word ranges (idx) this character speaks aloud: while they run, lip sync from the letters owns the mouth (in the mood of `expr`) and the expression's own mouth is not drawn; the mouth rests shut around them until the next key that sets expr or mouth */
  speaks?: [number, number][];
  /** carries a lantern: warm light at the hand, character lit by it */
  lantern?: boolean;
  /** brightened by lantern light without carrying it */
  lit?: boolean;
  /** a deliberate foreground edge (an over-the-shoulder shoulder, a passing plume): QA skips its framing checks
   *  (edge, crop, chest); head-hidden and the camera checks still apply */
  fg?: boolean;
  /** false: no particles from this actor's actions */
  fx?: boolean;
  /** seed offset for idle motion and blinks */
  seed?: number;
};

type DistributiveOmit<T, K extends keyof never> = T extends unknown ? Omit<T, K> : never;
export type CameraMove = DistributiveOmit<ResolvedMove, "from"> & {
  /** start anchor (default "+0") */
  at?: Anchor;
  /** or: finish exactly at this anchor */
  ending?: Anchor;
};

export type ObjectDef =
  /** a green swirling portal (opaque dark-green disc inside a glowing ring, so an actor behind its plane is hidden): radius 0 at `openAt`,
   *  grows in 8 f, snaps shut over 4 f from `closeAt`. `pitch` tips the face down (deg), `yaw` turns it about Y (default faces +Z).
   *  `glowFrom` without `openAt`: only a pinpoint glow ramping 0 -> 1 from there to the end of the shot (an `openAt: "+0"` portal at radius 0 looks the same) */
  | { type: "portal"; at: Place; r: number; openAt?: Anchor; closeAt?: Anchor; glowFrom?: Anchor; pitch?: number; yaw?: number; color?: string }
  /** a growing glow ball on an actor's hand from `chargeFrom`; from `from` to `until` a soft additive beam from the hand along `dir`
   *  (world vector), swinging to `toDir` over `turnFrames` from `turnAt`; fades over the last 3 f */
  | { type: "beam"; actor: string; /** "tip" = the working end of the held prop (a wand) */ hand?: "front" | "back" | "tip"; chargeFrom?: Anchor; from: Anchor; until: Anchor; dir: V3; toDir?: V3; turnAt?: Anchor; turnFrames?: number; color?: string; length?: number; r?: number;
      /** runs from the hand to this point instead of along `dir` */ aim?: Place;
      /** from here the beam thins to a thread over 8 f (a spell that fizzles) */ fizzleAt?: Anchor;
      /** a light of the beam's colour on the hand that floods the set while the beam lives: intensity (about 60) */ lamp?: number }
  /** a twisting column of black smoke (a wizard apparating): climbs from `from` (or is already there with `full`), and either bursts outward
   *  at `burstAt` or collapses by `until` (default "end") */
  | { type: "apparate"; at: Place; from?: Anchor; until?: Anchor; burstAt?: Anchor; full?: boolean; height?: number; r?: number }
  /** a rolled carpet at `at` that rolls itself open at `openAt`, rises at `riseAt` and hovers at `to`, rippling */
  | { type: "flying_carpet"; at: Place; to: Place; openAt: Anchor; riseAt: Anchor; length?: number }
  | { type: "gold_rock"; at: Place; scale?: number; peelAt?: Anchor }
  | { type: "coin_rain"; at: Place; from?: Anchor; count?: number; height?: number; /** pile radius, metres */ spread?: number; /** plain red masala boxes instead of coins */ boxes?: boolean; /** launch point (offset from `at`, metres): each item flies out of it on an arc onto the pile, e.g. a mouth */ mouth?: [number, number, number]; /** frames between items (default 1) */ every?: number }
  | { type: "plow"; at: Place; facing?: -1 | 1; /** follows this actor */ with?: string; breakAt?: Anchor; bounce?: boolean }
  /** a library prop standing or lying in the world; `length` in metres; `turn` degrees */
  | {
      type: "prop"; id: string; at: Place; length?: number; turn?: number; flat?: boolean;
      /** mirror the card (a horse facing left) */
      flip?: boolean;
      /** sway on the global frame and lean with each gust (banner poles) */
      sway?: boolean;
      /** constant speed along the path (a mount carrying a walking rider), not eased */
      linear?: boolean;
      /** slide from `at` through `via` to `to` between `from` (default "+0") and `until` (default "end"), eased */
      to?: Place; via?: Place[]; from?: Anchor; until?: Anchor;
      /** moving prop: hidden until it starts */
      hideBefore?: boolean;
      /** moving prop: takes turns with a second drawing of the same size every `every` frames (a two-step walk) */
      swap?: { id: string; every: number };
      /** moving prop: whole turns it spins (tumbles) over the move, + = clockwise */
      spin?: number;
      /** red dashes left along the travelled path */
      trail?: boolean;
      /** hidden from this anchor on (picked up, eaten) */
      gone?: Anchor;
    }
  /** painted text (or a plain patch with text ""): pops in at `from`; with `wipe`, a cover that wipes off
   *  left to right between `from` and `until` instead. `size` = letter height in metres */
  | { type: "mark"; text: string; at: Place; size?: number; color?: string; bg?: string; flat?: boolean; turn?: number; width?: number; from?: Anchor; until?: Anchor; wipe?: boolean }
  /** a 3D desk globe on a brass stand, spinning; `radius` metres */
  | { type: "globe"; at: Place; radius?: number }
  /** a small time bomb on the floor: dark until `from`, then its red LED blinks every 15 frames; `lit: false` keeps it dead */
  | { type: "bomb"; at: Place; from?: Anchor; scale?: number }
  /** a lantern resting on the ground */
  | { type: "lantern"; at: Place }
  /** a small flame standing on `at`: appears at `from` with a burst, flares at `bloom`, goes out at `out` */
  | { type: "flame"; at: Place; from?: Anchor; bloom?: Anchor; out?: Anchor; scale?: number; color?: "orange" | "blue" }
  /** drops falling `fall` metres from `at`, one every `every` frames from `from` */
  | { type: "drip"; at: Place; from?: Anchor; every?: number; fall?: number; /** glowing drops of this colour (default: water) */ color?: string; /** stop after this many drops */ count?: number }
  /** desert: the home-made Bluetooth thumper. `openAt` swings the panels open (6 f, 8 % overshoot), `pressAt` sinks the red switch,
   *  speakers and rings pulse at 140 BPM from `beatFrom`, `dim` = speakers dim from there; `to` slides it from `at` between `from` (default "+0") and `until` (default "end") */
  | { type: "thumper"; at: Place; openAt?: Anchor; pressAt?: Anchor; beatFrom?: Anchor; dim?: Anchor; to?: Place; from?: Anchor; until?: Anchor }
  /** desert: the worm cut-out spinning on its head (billboard, ghost trail, sand tornado). `from` starts the spin (default "+0"),
   *  `freezeAt` stops it turned 90 degrees in-plane with a sparkle, `spinAgainAt` restarts it; `height` metres (default 7) */
  | { type: "worm_spin"; at: Place; from?: Anchor; freezeAt?: Anchor; spinAgainAt?: Anchor; height?: number;
      /** from `pretzelAt` to `pretzelUntil` the upright worm_pretzel art replaces the spin (pop-in, bob, chain sparkle) */ pretzelAt?: Anchor; pretzelUntil?: Anchor }
  /** desert: the worm_rise cut-out (camera-facing). Standing risen unless `riseAt`: then it climbs out of the sand in `riseFrames` (12) with a dust
   *  burst; `shake` = budget wobble amplitude after the rise (default 0.35, 1.0 while rising); `dropAt` drops the red cap + gold chain on its head
   *  (`dropFrames`, 5), `capAt` swaps to the capped art; `height` metres (default 9) */
  | { type: "worm_rise"; at: Place; height?: number; riseAt?: Anchor; riseFrames?: number; shake?: number; capAt?: Anchor; dropAt?: Anchor; dropFrames?: number; /** start height of the drop in worm heights (default 1.2) */ dropFrom?: number;
      /** a slap: tilts 15 deg away in 4 f, overshoots, dizzy wobble 30 f; slapDir +1 tips toward screen right */ slapAt?: Anchor; slapDir?: number }
  // ---- dune_x_cid pieces (world/CidObjects.ts); every *At / from / until is an anchor
  /** glowing orange-rust spice mound with a practical light; `dipAt` leaves a divot, `pulseAt` flares the glow */
  | { type: "spice_heap"; at: Place; width?: number; dipAt?: Anchor; pulseAt?: Anchor }
  /** white boxy MPV driving from `at` through `via` to `to` (ground height from the dunes) between `from` and `until`; `hopAt` a 6 f hop, `skidAt` the stop swing */
  | { type: "qualis"; at: Place; via?: Place[]; to: Place; from: Anchor; until: Anchor; hopAt?: Anchor; skidAt?: Anchor }
  /** rusty spice harvester hurled from `at` to `to` (`launchAt` -> `landAt`), two bounces and a floor crack; `scale` (default 1 = 3.2 m long) */
  | { type: "harvester"; at: Place; to: Place; launchAt: Anchor; landAt: Anchor; scale?: number; /** frames to grow from 15 % to full size after launch (squeezing out of a mouth) */ grow?: number; /** arc height, metres (default max(1.2, distance x 0.35)) */ peak?: number }
  /** riveted steel door in a concrete frame (front toward +Z, `turn` degrees about Y); `open` at the start, `openAt`/`slamAt` swing, `kickAt` bursts it inward */
  | { type: "bunker"; at: Place; turn?: number; open?: boolean; openAt?: Anchor; slamAt?: Anchor; kickAt?: Anchor }
  /** the kicked door riding a sand geyser: from `at` up to `via[0]` (apex at `apexAt`) and away to `to` by `until` */
  | { type: "door_fly"; at: Place; via: [Place]; to: Place; launchAt: Anchor; apexAt: Anchor; until: Anchor }
  /** the sad worm cut-out (prop_worm_chair_sad) slumped on a metal chair; `sniffAt` 4 f shudders, `hurlAt` 14 f heaves */
  /** a practical light (world/Lamp.ts): bulb, halo and a point light that shades relit cards and, with shadow, casts
   *  their shadows; on a post (street lamp), travelling to / via between from and until, swinging (radians), or
   *  switching on at `on`. intensity in three units (a street lamp ~12, a lantern ~6), distance in metres */
  | { type: "lamp"; at: Place; to?: Place; via?: Place[]; from?: Anchor; until?: Anchor; on?: Anchor; color?: string; intensity?: number; distance?: number; shadow?: boolean; swing?: number; bulb?: number; post?: boolean }
  | { type: "worm_chair"; at: Place; height?: number; sniffAt?: Anchor[]; hurlAt?: Anchor[]; /** mouth-open art (prop_worm_chair_spit) and a forward lunge from spitFrom to spitUntil */ spitFrom?: Anchor; spitUntil?: Anchor; /** slumped, tongue-out art (prop_worm_chair_empty) from here on */ emptyFrom?: Anchor };

/** desert world state with anchors (resolved to global frames in resolve.ts): ripples = anchor, bulge {from, to 0..1, dur, start?}, shadow {from, dur, x?} */
export type DesertStateDef = { ripples?: Anchor; bulge?: { from: Anchor; to: number; dur?: number; start?: number }; shadow?: { from: Anchor; dur?: number; x?: [number, number] } };

/** mom_house events: anchors resolved to global frames in resolve.ts */
export type HouseStateDef = Partial<Record<(typeof HOUSE_EVENTS)[number], Anchor>>;
export const HOUSE_EVENTS = ["clockAt", "feetAt", "rattleAt", "slamAt", "jiggleAt", "whistleAt", "calendarAt", "dreamUntil"] as const;

export type VfxDef = {
  kind: VfxKind;
  at: Anchor;
  pos: Place;
  /** repeat every N frames until the shot ends (or `count` times) */
  every?: number;
  count?: number;
  scale?: number;
  dir?: [number, number];
  /** tint of dust, steam, sparkle and spark */
  color?: string;
  /** dust_plume: width of the front line in metres (default 10); dust_plume, embers: frames it keeps going (default 90) */
  span?: number;
  until?: number;
};

export type CrowdDef = {
  /** number of far diggers (ignored with `holes`) */
  count?: number;
  area?: { x: [number, number]; z: [number, number] };
  /** one digger beside every hole whose id starts with this */
  holes?: string;
  actions?: CrowdActionName[];
  /** atlas outfit ids to draw from (e.g. ["soldier"]); default: all */
  outfits?: string[];
  /** ranks: columns across `area.x`, rows through `area.z` (then `count` fills them) */
  ranks?: { cols: number };
  /** march: metres per SECOND along [x, z] from the shot start; at `turnAt` they flee along `fleeVel` (m/s) */
  march?: { vel: [number, number]; turnAt?: Anchor; fleeVel?: [number, number] };
  seed?: number;
};

/** a packed army (cutout/Army.ts): soldier cards in a tight grid filling `area`, legs on the front row (the
 *  largest z) only. Marching rows bob in a wave while the block advances `march` m/s toward +z; at `turnAt` it
 *  flees toward -z at `flee` m/s */
export type ArmyDef = {
  area: { x: [number, number]; z: [number, number] };
  /** metres between columns and rows (default [0.85, 1.2]) */
  spacing?: [number, number];
  march?: number;
  turnAt?: Anchor;
  flee?: number;
  /** bust card, or several for a mixed army (default "soldier") */
  card?: string | string[];
  /** banner poles (prop_banner) carried in the block */
  banners?: number;
};

export type CalloutDef = { text: string; at: Anchor };

export type ShotDef = {
  id: string;
  location: "farm" | "porch" | "macro_ground" | "town_square" | "macro_tabletop" | string;
  light: LightName3;
  camera: CameraBase & { moves?: CameraMove[] };
  /** key light for this setup, measured from the base camera's view axis and frozen for the setup (an orbit does
   *  not swing it): az 0 = sun straight ahead (backlight), 90 = from screen right, 180 = behind the camera,
   *  negative = screen left; el = degrees above the horizon. Default: the light preset's own key. */
  key?: { az: number; el: number };
  /** the key light turns from `key` to here over the setup, eased (a time-lapse sun) */
  keyTo?: { az: number; el: number };
  /** blur radius at infinity in px at 1080 wide; 0 = everything sharp (default: by shot size, see defaultDof) */
  dof?: number;
  /** focus distance in metres (default: distance to the camera target) */
  focus?: number;
  state?: Pick<WorldState, "fieldTilled" | "harvest" | "holesHidden" | "alarm" | "screens" | "steam" | "rain" | "soil" | "neighbor" | "gateOpen" | "police" | "shelvesEmpty" | "lampDim" | "tallyFrom" | "headlightAt" | "swatVan" | "cashGlowFrom" | "salonTime" | "doorsOpen" | "ship" | "shipDur" | "period" | "roomDay" | "doorOpen" | "dawn"> & DesertStateDef & HouseStateDef;
  /** switch the light and/or world state part-way through the shot (alarm goes off, rain starts) */
  then?: { at: Anchor; light?: LightName3; state?: ShotDef["state"];
    /** frames the light and numeric state (gateOpen) take to change, starting at `at` (default 0 = a cut: alarm, lamp) */
    fade?: number };
  cast?: ActorDef[];
  crowd?: CrowdDef[];
  army?: ArmyDef;
  vfx?: VfxDef[];
  objects?: ObjectDef[];
  callouts?: CalloutDef[];
  /** transition into the next shot (MOTION.md): dip through dark or white, a light flash on the cut, or a
   *  blurred whip pan out of this shot and into the next (`dir` 1 = toward screen right). Default: hard cut */
  out?: Transition;
  /** security-camera look over this setup (scan lines, REC dot, clock, cool grade): a feed shot */
  cctv?: boolean;
  /** darkened frame edges, 0..1 (a dramatic close-up) */
  vignette?: number;
  /** the vignette fades in from this anchor over `fade` frames (default 12) instead of covering the whole shot */
  vignetteFrom?: { at: Anchor; fade?: number };
  /** wind gusts peaking at these anchors (MOTION.md: keyed to beats, never random) */
  gusts?: Anchor[];
  /** impact shake on heavy hits only (fall, slam, explosion): damped, at most 8 frames, never handheld (CAMERA.md) */
  shake?: { at: Anchor; amp?: number; frames?: number }[];
  /** a photoreal video plate in a letterbox (image y 180-1380 of 1080x1920); the 3D stage is not drawn.
   *  `src` is relative to public/ without extension; `from` = frames into the plate; `scale` = push start -> end */
  plate?: { src: string; from?: number; scale?: [number, number]; punch?: { at: Anchor; scale: number }; flash?: Anchor; topText?: { text: string; at: Anchor } };
  /** black bars (360 px top and bottom) slide in at `in` and out at `out` over `frames` (default 8) */
  letterbox?: { in?: Anchor; out?: Anchor; frames?: number; /** false: no black bars, only the text (over the picture) */ bars?: boolean; /** top-bar text that pops in at `at` (like the plate topText) */ text?: { text: string; at: Anchor } };
  /** one white frame at this anchor */
  flash?: Anchor;
  /** from `at` to the shot end every clock is pinned to that frame, with a grey-out of `grey` (default 0.1) */
  freeze?: { at: Anchor; grey?: number };
  /** UI overlays (phone card, volume bar, REC, wireless icon, stamp) */
  ui?: UiDef[];
};

/** overlays of the 16:9 flat look (overlays/FlatUi.tsx). x, y are the centre, as fractions of the frame; colours are CSS */
export type FlatUiDef =
  /** a spoken line typed beside the speaker, 2 letters a frame: outlined white text with a tick toward `mouth`, or a white bubble. "\n" breaks lines */
  | { kind: "speech"; at: Anchor; until?: Anchor; text: string; x: number; y: number; /** the speaker's mouth */ mouth: [number, number]; bubble?: boolean; size?: number }
  /** a black card with a key sentence; a word every `pace` frames (default 8) */
  | { kind: "card"; at: Anchor; until?: Anchor; text: string; pace?: number }
  /** money going round: an arrow over the top left to right, then one back underneath, each drawn over `frames` (default 15) */
  | { kind: "circle_arrows"; at: Anchor; until?: Anchor; x: number; y: number; w: number; h: number; labels?: [string, string]; colors?: [string, string]; frames?: number }
  /** full-frame bar chart from zero; bars grow one after the other, `text` is the printed value */
  | { kind: "bar_chart"; at: Anchor; until?: Anchor; title: string; bars: { label: string; value: number; text: string; color?: string; /** this bar starts growing here (default: 12 frames after the one before) */ from?: Anchor }[]; bg?: string };

/** x, y, w, h are fractions of the frame */
export type UiDef =
  | FlatUiDef
  | { kind: "phone_ui"; at: Anchor; until?: Anchor; title: string; y?: number }
  | { kind: "volume_bar"; steps: { at: Anchor; pct: number }[]; until?: Anchor; y?: number }
  | { kind: "rec_ui"; at: Anchor; until?: Anchor; x?: number; y?: number; w?: number; h?: number }
  | { kind: "wireless_icon"; at: Anchor; until?: Anchor; x: number; y: number; size?: number }
  /** top strip (inside the Shorts safe area): slides in from the top over 6 f, out over the 6 f before `until`; 😭 is drawn as SVG */
  | { kind: "banner"; at: Anchor; until?: Anchor; text: string }
  /** white card with its top-left at x, y; each row pops in at its anchor with a red cross */
  | { kind: "checklist"; at: Anchor; until?: Anchor; x: number; y: number; rows: { at: Anchor; text: string }[] }
  /** a character's name with an arrow at `pos` (world metres, just above the head); follows the camera, kept inside the frame */
  | { kind: "name_tag"; at: Anchor; until?: Anchor; text: string; pos: V3 }
  /** lower-third line: white bold text with a dark outline, at most 3 lines */
  | { kind: "subtitle"; at: Anchor; until?: Anchor; text: string; y?: number }
  /** `color` makes it a rubber stamp (coloured border and text, uneven ink); `tilt` degrees, `slam` = scale 1.6 -> 1 in 4 f with no jitter, `y` = centre as a frame fraction; "\n" breaks lines */
  | { kind: "stamp"; at: Anchor; text: string; until?: Anchor; color?: string; tilt?: number; slam?: boolean; y?: number };

export type Transition =
  | { type: "dip_black" | "dip_white" | "flash" | "whip"; /** frames each side (flash: after the cut) */ frames?: number; dir?: 1 | -1 }
  /** VHS look over the last `frames` (default 15) while the shot's own frames play backwards at 4x */
  | { type: "rewind"; frames?: number; dir?: never };

export type HoleDef = {
  id: string;
  at: [number, number];
  r: number;
  digStart: Anchor;
  /** end anchor, or use `dur` */
  digEnd?: Anchor;
  dur?: number;
  hideFrom?: Anchor;
};

export type WordRec = {
  word: string;
  start_s: number;
  end_s: number;
  idx?: number;
  /** from align_words.py: the lowercase alphanumeric characters of the word and the start second of each letter */
  letters?: string;
  letter_s?: number[];
};

export type TimelineShot = { id: string; start: number; end: number; firstWord: number; lastWord: number };

export type Timeline = { total_frames: number; shots: TimelineShot[] };

export type EpisodeV3Def = {
  slug: string;
  /** folder of public/assets/v3 with this video's art (default: the slug); chapters of one video share it */
  assetSlug?: string;
  /** composition id (hyphenated slug) */
  id: string;
  signText?: string;
  priceText?: string;
  /** frame shape: vertical 1080x1920 (default), or 1920x1080 */
  format?: "16:9";
  timeline: Timeline;
  words: WordRec[];
  /** voice loudness per frame, 0..1 (lip sync loudness: how far each shape opens) */
  env: number[];
  cast: Record<string, CharacterDef>;
  shots: ShotDef[];
  holes?: HoleDef[];
  /** mix file under public/audio (default "<slug>_mix.mp3"); null = silent */
  audio?: string | null;
  captions?: boolean;
  /** the video loops (frame `total` = frame 0): the ambient clocks (wind, set motion, clouds) ping-pong on min(frame, total - frame) */
  loop?: boolean;
  /** relight every cast member (CharacterDef.relight): the drawn parts take each light from its direction */
  relight?: boolean;
};
