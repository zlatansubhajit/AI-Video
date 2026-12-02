// Shared types of the v3 cutout rig. All pose coordinates are in head diameters (HD), x = "forward"
// (the side the character faces), y = up. Limb angles: 0 = hanging down, positive = swings forward / up.

/** metres per head diameter for an adult (1.80 m = 3.65 HD) */
export const HD = 0.493;

export type Build = "adult" | "stout" | "kid";

export type CharacterDef = {
  /** asset id of the bust card, e.g. "farmer" */
  card: string;
  /** overrides the build recorded on the card */
  build?: Build;
  /** extras drawn on top (defaults to the card's own list), e.g. ["mst_farmer_red"] */
  extras?: string[];
  /** head mask worn until a shot removes it, e.g. "sack_mask_head" */
  mask?: string;
  /** the mask is see-through (a glass helmet): the face is drawn under it */
  maskShowsFace?: boolean;
  /** extra uniform scale on top of the build */
  scale?: number;
  /** eye (and brow) spacing multiplier, e.g. to keep the eyes in the holes of a wide mask */
  eyeSpread?: number;
};

export type ActionName =
  | "idle" | "walk" | "sneak" | "dig" | "swing_pick" | "spoon_dig" | "hammer" | "shrug" | "megaphone_yell"
  | "lantern_hold" | "tremble" | "sit_rock" | "ride" | "count_coins" | "plow_push" | "unmask" | "point" | "wave"
  | "cheer" | "peek" | "crouch" | "hands_back" | "carry" | "sip" | "hold" | "topple" | "play_lute" | "sip_tea";

export type PoseParams = {
  /** point: arm angle in degrees (90 = level) */
  angle?: number;
  /** megaphone_yell: local frames on which the free arm pumps */
  pumps?: number[];
  /** sit_rock / count_coins: false keeps the character standing */
  seated?: boolean;
  /** count_coins / hold: hand height above the hip in HD (default about 0.45; raise it to work on a table) */
  handY?: number;
  /** hide the drawn ink arms (and the held prop): for cards whose torso art already shows hands */
  noArms?: boolean;
  /** lean added on top of the action, degrees, positive = forward */
  lean?: number;
  /** tremble on top of any action */
  tremble?: boolean;
  /** topple: already lying down (for shots after the fall) */
  down?: boolean;
  /** upward hop in HD for 4 frames starting at this local frame */
  hopAt?: number;
  /** play_lute: the strumming hand rests on the strings and the lute sinks across the lap (the music stops) */
  muted?: boolean;
  /** sip_tea: a prop left resting across the lap (the lute he just played) */
  lap?: string;
};

export type PropHold = {
  /** which hand carries the grip */
  hand: "front" | "back";
  /** world angle of the prop axis in the rig plane, radians counter-clockwise from "forward" */
  angle: number;
  behind?: boolean;
  /** grip resting at this point (HD from the hip) instead of in the hand: an instrument on the lap */
  at?: [number, number];
};

export type Pose = {
  rootDx: number;
  rootDy: number;
  /** radians, positive = leaning forward */
  lean: number;
  /** breathing / hop offset of the upper body, HD */
  bob: number;
  arm: { back: [number, number]; front: [number, number] };
  leg: { back: [number, number]; front: [number, number] };
  prop: PropHold | null;
  headTilt: number;
  /** whole-rig rocking angle (rocking chair) */
  rock: number;
  /** hip height in HD when seated, otherwise null (lowest foot stays on the ground) */
  seatHip: number | null;
  /** 0..1 progress of lifting the mask off */
  maskLift: number;
  /** ink arms hidden */
  noArms?: boolean;
  /** the far leg is hidden (it hangs down the far side of a mount) */
  noBackLeg?: boolean;
  /** the far arm crosses in front of the body and the held prop (plucking a lute) */
  backArmFront?: boolean;
  /** a second prop resting on the body, not in a hand: id, grip point (HD from the hip), axis angle */
  lap?: { id: string; at: [number, number]; angle: number };
  /** squash and stretch of the upper body about the hip, area kept: + = taller and thinner, - = wider */
  squash?: number;
  /** face features offset on the head, head radii (a head turn / nod in 2D) */
  faceDx?: number;
  faceDy?: number;
};

/** Per-character proportions derived from the bust card, in HD. Origin = hip point. */
export type RigGeom = {
  shoulderX: number;
  shoulderY: number;
  headY: number;
  headR: number;
  /** length of each leg segment */
  legSeg: number;
  /** length of each arm segment */
  armSeg: number;
};

export type AssetRec = {
  file: string;
  w: number;
  h: number;
  kind: "bust" | "extra" | "prop" | "feature" | "texture";
  url: string;
  // bust
  build?: Build;
  headwear?: string;
  head?: { cx: number; cy: number; r: number };
  shoulders?: { y: number; left: number; right: number };
  hipY?: number;
  face?: { eyesY: number; browsY: number; mouthY: number; featureScale: number } | null;
  extras?: string[];
  // extra
  slot?: "moustache" | "glasses" | "beard" | "mask" | "hand";
  widthFrac?: number;
  /** image point placed on the slot position (default: the centre); for masks with eye holes, their midpoint */
  anchor?: { x: number; y: number };
  /** centres of the two see-through eye holes (glasses slot), image px left to right: the eyes are spaced to them */
  holes?: [number, number][];
  // prop
  axis?: "diagonal" | "upright_top" | "center";
  grip?: { x: number; y: number };
  axisDeg?: number;
  lengthPx?: number;
  lengthHD?: number;
  noMirror?: boolean;
  // feature
  sheet?: "eyes" | "brows" | "mouths" | "emotes";
  cx?: number;
  cy?: number;
  // texture
  tile?: boolean;
};

export type AssetSet = {
  assets: Record<string, AssetRec>;
  refSize: Record<string, number>;
  /** true when the real library is missing and stand-in art is used */
  placeholder: boolean;
};
