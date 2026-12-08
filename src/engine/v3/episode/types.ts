// The episode format. An episode folder exports one EpisodeV3Def; shots are matched to the timeline by id.
// All times are anchors: "w13" (onset of narration word 13), "w13-2", "+10" (frames after the shot starts),
// "end-4" (before the shot ends). The same grammar is used by scripts/v3.
import type { ActionName, CharacterDef, PoseParams } from "../cutout/types";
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
  /** face feature overrides on top of expr: a feature id, or "left/right"; null clears */
  eyes?: string | null;
  brows?: string | null;
  mouth?: string | null;
  /** a blink starting at this key */
  blink?: boolean;
  /** the held prop: in which hand, tilted by degrees (+ = tips forward, eased), drawn behind the body */
  propHand?: "front" | "back";
  propTilt?: number;
  propBehind?: boolean;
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
  /** narration word ranges this character speaks aloud (mouth flap) */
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
  | { type: "gold_rock"; at: Place; scale?: number; peelAt?: Anchor }
  | { type: "coin_rain"; at: Place; from?: Anchor; count?: number; height?: number; /** pile radius, metres */ spread?: number }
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
  | { type: "drip"; at: Place; from?: Anchor; every?: number; fall?: number; /** glowing drops of this colour (default: water) */ color?: string; /** stop after this many drops */ count?: number };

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
  /** blur radius at infinity in px at 1080 wide; 0 = everything sharp (default: by shot size, see defaultDof) */
  dof?: number;
  /** focus distance in metres (default: distance to the camera target) */
  focus?: number;
  state?: Pick<WorldState, "fieldTilled" | "harvest" | "holesHidden" | "alarm" | "screens" | "steam" | "rain" | "soil" | "neighbor" | "gateOpen" | "police" | "shelvesEmpty" | "lampDim" | "tallyFrom" | "headlightAt" | "swatVan" | "cashGlowFrom" | "salonTime" | "doorsOpen" | "ship" | "shipDur" | "period" | "roomDay">;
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
  /** wind gusts peaking at these anchors (MOTION.md: keyed to beats, never random) */
  gusts?: Anchor[];
  /** impact shake on heavy hits only (fall, slam, explosion): damped, at most 8 frames, never handheld (CAMERA.md) */
  shake?: { at: Anchor; amp?: number; frames?: number }[];
};

export type Transition = { type: "dip_black" | "dip_white" | "flash" | "whip"; /** frames each side (flash: after the cut) */ frames?: number; dir?: 1 | -1 };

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

export type WordRec = { word: string; start_s: number; end_s: number; idx?: number };

export type TimelineShot = { id: string; start: number; end: number; firstWord: number; lastWord: number };

export type Timeline = { total_frames: number; shots: TimelineShot[] };

export type EpisodeV3Def = {
  slug: string;
  /** composition id (hyphenated slug) */
  id: string;
  signText?: string;
  priceText?: string;
  timeline: Timeline;
  words: WordRec[];
  /** voice loudness per frame, 0..1 (drives mouth flaps) */
  env: number[];
  cast: Record<string, CharacterDef>;
  shots: ShotDef[];
  holes?: HoleDef[];
  /** mix file under public/audio (default "<slug>_mix.mp3"); null = silent */
  audio?: string | null;
  captions?: boolean;
};
