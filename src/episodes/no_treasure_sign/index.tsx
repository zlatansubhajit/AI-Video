// "No Treasure Buried Here" — a 17-beat, 70.2s faceless-video-v2 short.
// Frame boundaries come from public/audio/no_treasure_sign_timeline.json
// (edge-tts @ +10%, 30 fps, 24-frame tail hold).
import React from "react";
import * as THREE from "three";
import {
  AbsoluteFill,
  Audio,
  getInputProps,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import {
  FarmValleyStage,
  FARM_ANCHORS,
  type FarmWorldState,
} from "../../engine/stages/FarmValleyStage";
import {
  Character3D,
  type CharacterAction,
  type CharacterExpr,
  type HatPreset,
  type OutfitPreset,
  type PropPreset,
} from "../../engine/cast3d/Character3D";
import { InstancedCrowd, type AvoidZone } from "../../engine/cast3d/InstancedCrowd";
import {
  CoinStack,
  DirtBurst,
  PaintFlakes,
  SmokePoof,
} from "../../engine/vfx/DeterministicVFX";
import {
  ComicCallouts,
  WordCaptions,
  type ComicCallout,
} from "../../engine/overlays/WordCaptions";
import {
  evaluateShotCamera,
  type ShotCameraConfig,
} from "../../engine/camera/fastCamera";
import { PropInsertRock, type RockInsertMode } from "./PropInsertRock";
import { PostChain, type PostToggles } from "../../engine/composition/PostChain";
import type { LightName, Tier } from "../../engine/shot/types";

export const NO_TREASURE_SIGN_FRAMES = 2107;

type CastDef = {
  id: string;
  outfit?: OutfitPreset;
  hat?: HatPreset;
  prop?: PropPreset;
  at: [number, number, number];
  facing?: number;
  action?: CharacterAction;
  expression?: CharacterExpr;
  exprTimeline?: { frame: number; expr: CharacterExpr }[];
  look?: number;
  shiver?: number;
  monocle?: boolean;
  seed?: number;
};

type VfxDef =
  | { type: "dirt_burst"; at: [number, number, number]; startFrame: number; seed?: number }
  | { type: "smoke_poof"; at: [number, number, number]; startFrame: number; seed?: number }
  | { type: "paint_flakes"; at: [number, number, number]; startFrame: number; seed?: number; color?: string }
  | { type: "coin_stack"; at: [number, number, number]; startFrame: number; count?: number };

type CrowdDef = {
  count: number;
  seed: number;
  bounds: [number, number, number, number];
  action?: "dig" | "cheer" | "idle" | "exhausted";
  avoidZones?: AvoidZone[];
};

type ShotDef = {
  id: string;
  stage: "farm" | "rock";
  /** Absolute episode frames, [start, end). */
  frames: [number, number];
  state: FarmWorldState;
  camera: ShotCameraConfig;
  /**
   * Dolly-out factor applied around the camera target after evaluation.
   * Characters are ~1.9 world units tall, so 1.5-2.6 frames them properly.
   */
  dolly?: number;
  cast?: CastDef[];
  crowd?: CrowdDef;
  vfx?: VfxDef[];
  rockMode?: RockInsertMode;
  /** lens-blur strength override (px at 1080x1920 for things at infinity); 0 = off */
  dof?: number;
};

const SIGN_TEXT = "NO TREASURE\nBURIED HERE";

const SHOTS: ShotDef[] = [
  {
    id: "sign_posted",
    stage: "farm",
    frames: [0, 180],
    state: {
      holesCount: 0,
      cropHeight: 0,
      timeOfDay: "day",
      signText: SIGN_TEXT,
      soilCrackIntensity: 0.75,
      seed: 1337,
    },
    camera: {
      move: "crane_reveal",
      fromPos: [0.15, 1.55, 5.4],
      toPos: [0.4, 4.4, 8.6],
      fromTarget: [0, 0.95, 1.0],
      toTarget: [0, 0.55, -1.6],
      fov: 44,
      kick: 0.32,
      kickAt: 133,
    },
    dolly: 1.7,
    cast: [
      {
        id: "farmer",
        outfit: "overalls",
        hat: "straw_hat",
        at: [0.95, 0, 2.15],
        facing: -8,
        action: "idle",
        exprTimeline: [
          { frame: 0, expr: "neutral" },
          { frame: 120, expr: "smirk" },
        ],
        seed: 7,
      },
    ],
  },
  {
    id: "nobody_cared",
    stage: "farm",
    frames: [180, 252],
    state: {
      holesCount: 0,
      cropHeight: 0,
      timeOfDay: "day",
      signText: SIGN_TEXT,
      soilCrackIntensity: 0.7,
      seed: 1337,
    },
    camera: {
      move: "push",
      fromPos: [0.85, 1.3, 4.6],
      toPos: [0.85, 1.25, 3.7],
      fromTarget: [0.9, 1.05, 2.1],
      toTarget: [0.9, 1.02, 2.1],
      fov: 40,
    },
    dolly: 1.4,
    cast: [
      {
        id: "farmer",
        outfit: "overalls",
        hat: "straw_hat",
        at: [0.9, 0, 2.1],
        facing: -4,
        action: "idle",
        exprTimeline: [
          { frame: 180, expr: "neutral" },
          { frame: 210, expr: "pained" },
        ],
        look: 0.1,
        seed: 7,
      },
    ],
  },
  {
    id: "baker_first_hole",
    stage: "farm",
    frames: [252, 361],
    state: {
      holesCount: 1,
      cropHeight: 0,
      timeOfDay: "day",
      signText: SIGN_TEXT,
      soilCrackIntensity: 0.65,
      seed: 1337,
    },
    camera: {
      move: "snap_zoom",
      fromPos: [0.45, 1.35, 4.3],
      toPos: [0.45, 1.15, 3.5],
      fromTarget: [0.35, 0.98, 1.95],
      toTarget: [0.35, 0.92, 1.95],
      fov: 42,
      zoomMultiplier: 1.28,
      kick: 0.24,
      kickAt: 334,
    },
    dolly: 3.2,
    cast: [
      {
        id: "baker",
        outfit: "baker",
        hat: "toque",
        prop: "shovel",
        at: [0.35, 0, 1.95],
        facing: -6,
        action: "dig",
        exprTimeline: [
          { frame: 252, expr: "neutral" },
          { frame: 320, expr: "determined" },
        ],
        seed: 11,
      },
      {
        id: "farmer",
        outfit: "overalls",
        hat: "straw_hat",
        at: [1.35, 0, 2.35],
        facing: -18,
        action: "idle",
        exprTimeline: [{ frame: 252, expr: "smirk" }],
        seed: 7,
      },
    ],
    vfx: [
      { type: "dirt_burst", at: [0.35, 0.06, 1.72], startFrame: 336, seed: 3 },
    ],
  },
  {
    id: "neighbors_three_holes",
    stage: "farm",
    frames: [361, 475],
    state: {
      holesCount: 5,
      cropHeight: 0,
      timeOfDay: "golden",
      signText: SIGN_TEXT,
      soilCrackIntensity: 0.55,
      seed: 1337,
    },
    camera: {
      move: "whip_pan",
      fromPos: [-1.3, 1.35, 4.4],
      toPos: [1.3, 1.35, 4.4],
      fromTarget: [-1.15, 0.9, 2.0],
      toTarget: [1.15, 0.9, 2.0],
      fov: 42,
      transitionFrames: 8,
      kick: 0.22,
      kickAt: 447,
    },
    dolly: 2.6,
    cast: [
      {
        id: "villager_a",
        outfit: "villager_green",
        hat: "cap",
        prop: "shovel",
        at: [-1.15, 0, 2.05],
        facing: 0,
        action: "dig",
        exprTimeline: [{ frame: 361, expr: "determined" }],
        seed: 21,
      },
      {
        id: "villager_b",
        outfit: "villager_blue",
        hat: "bonnet",
        prop: "shovel",
        at: [0.0, 0, 1.9],
        facing: 5,
        action: "dig",
        exprTimeline: [{ frame: 361, expr: "neutral" }],
        seed: 22,
      },
      {
        id: "villager_c",
        outfit: "villager_red",
        hat: "straw_hat",
        prop: "shovel",
        at: [1.2, 0, 2.15],
        facing: -5,
        action: "dig",
        exprTimeline: [{ frame: 361, expr: "determined" }],
        seed: 23,
      },
    ],
    vfx: [
      { type: "dirt_burst", at: [-1.15, 0.06, 1.82], startFrame: 447, seed: 4 },
      { type: "dirt_burst", at: [0.0, 0.06, 1.67], startFrame: 452, seed: 5 },
      { type: "dirt_burst", at: [1.2, 0.06, 1.92], startFrame: 458, seed: 6 },
    ],
  },
  {
    id: "banker_scoffs",
    stage: "farm",
    frames: [475, 591],
    state: {
      holesCount: 5,
      cropHeight: 0,
      timeOfDay: "golden",
      signText: SIGN_TEXT,
      soilCrackIntensity: 0.5,
      seed: 1337,
    },
    camera: {
      move: "push",
      fromPos: [0.3, 1.4, 4.5],
      toPos: [0.55, 1.3, 3.7],
      fromTarget: [0.7, 1.1, 2.35],
      toTarget: [0.7, 1.05, 2.35],
      fov: 40,
      kick: 0.36,
      kickAt: 540,
    },
    dolly: 2.3,
    cast: [
      {
        id: "banker",
        outfit: "banker",
        hat: "top_hat",
        monocle: true,
        at: [0.9, 0, 2.3],
        facing: -28,
        action: "point",
        exprTimeline: [
          { frame: 475, expr: "neutral" },
          { frame: 520, expr: "smirk" },
        ],
        look: -0.5,
        seed: 12,
      },
      {
        id: "farmer",
        outfit: "overalls",
        hat: "straw_hat",
        at: [-0.8, 0, 2.6],
        facing: 12,
        action: "idle",
        exprTimeline: [{ frame: 475, expr: "pained" }],
        look: 0.4,
        seed: 7,
      },
    ],
  },
  {
    id: "banker_night_check",
    stage: "farm",
    frames: [591, 707],
    state: {
      holesCount: 6,
      cropHeight: 0,
      timeOfDay: "night",
      lanternOn: true,
      signText: SIGN_TEXT,
      soilCrackIntensity: 0.45,
      seed: 1337,
    },
    camera: {
      move: "push",
      fromPos: [-0.85, 1.3, 4.5],
      toPos: [-0.6, 1.2, 3.7],
      fromTarget: [-0.4, 1.0, 2.05],
      toTarget: [-0.4, 0.92, 2.05],
      fov: 40,
      kick: 0.2,
      kickAt: 680,
    },
    dolly: 2.0,
    cast: [
      {
        id: "banker",
        outfit: "banker",
        hat: "top_hat",
        monocle: true,
        prop: "lantern",
        at: [-0.4, 0, 2.05],
        facing: 8,
        action: "sneak",
        exprTimeline: [{ frame: 591, expr: "scheming" }],
        look: 0.2,
        shiver: 0.08,
        seed: 12,
      },
    ],
  },
  {
    id: "someone_yells_gold",
    stage: "farm",
    frames: [707, 795],
    state: {
      holesCount: 6,
      cropHeight: 0,
      timeOfDay: "night",
      lanternOn: true,
      signText: SIGN_TEXT,
      soilCrackIntensity: 0.45,
      seed: 1337,
    },
    camera: {
      move: "whip_pan",
      fromPos: [-1.2, 1.35, 4.3],
      toPos: [0.8, 1.35, 4.3],
      fromTarget: [-0.6, 1.0, 2.05],
      toTarget: [0.2, 0.95, 1.25],
      fov: 42,
      transitionFrames: 8,
      kick: 0.42,
      kickAt: 767,
    },
    dolly: 2.2,
    cast: [
      {
        id: "banker",
        outfit: "banker",
        hat: "top_hat",
        monocle: true,
        prop: "lantern",
        at: [-0.6, 0, 2.05],
        facing: 8,
        action: "idle",
        exprTimeline: [
          { frame: 707, expr: "neutral" },
          { frame: 760, expr: "shock" },
        ],
        look: 0.6,
        seed: 12,
      },
    ],
  },
  {
    id: "gleaming_stone",
    stage: "rock",
    rockMode: "gleam",
    frames: [795, 887],
    state: { timeOfDay: "golden" },
    camera: {
      move: "push",
      fromPos: [0.55, 0.72, 1.55],
      toPos: [0.34, 0.58, 1.05],
      fromTarget: [0, 0.5, 0.05],
      toTarget: [0, 0.44, 0.05],
      fov: 38,
      kick: 0.3,
      kickAt: 814,
    },
    dolly: 1.4,
  },
  {
    id: "whole_town_digs",
    stage: "farm",
    frames: [887, 1090],
    state: {
      holesCount: 42,
      cropHeight: 0,
      timeOfDay: "day",
      signText: SIGN_TEXT,
      soilCrackIntensity: 0.2,
      seed: 1337,
    },
    camera: {
      move: "crane_reveal",
      fromPos: [0, 3.2, 7.6],
      toPos: [0.5, 6.4, 11.4],
      fromTarget: [0, 0.9, 0.4],
      toTarget: [0, 0.5, -1.2],
      fov: 44,
      kick: 0.3,
      kickAt: 955,
    },
    dolly: 1.6,
    crowd: {
      count: 34,
      seed: 9101,
      bounds: [-6.6, 6.6, -5.6, 3.8],
      action: "dig",
      avoidZones: [{ x: 0.05, z: 1.2, radius: 1.1 }],
    },
    cast: [
      {
        id: "baker",
        outfit: "baker",
        hat: "toque",
        prop: "spoon",
        at: [-1.7, 0, 3.0],
        facing: 2,
        action: "dig",
        exprTimeline: [{ frame: 887, expr: "determined" }],
        seed: 11,
      },
      {
        id: "villager_a",
        outfit: "villager_green",
        hat: "cap",
        prop: "pickaxe",
        at: [0.35, 0, 3.4],
        facing: -3,
        action: "dig",
        exprTimeline: [{ frame: 887, expr: "determined" }],
        seed: 31,
      },
      {
        id: "villager_b",
        outfit: "villager_red",
        hat: "straw_hat",
        prop: "shovel",
        at: [1.9, 0, 3.1],
        facing: -6,
        action: "dig",
        exprTimeline: [{ frame: 887, expr: "neutral" }],
        seed: 32,
      },
      {
        id: "farmer",
        outfit: "overalls",
        hat: "straw_hat",
        prop: "coin_bag",
        at: [2.9, 0, 3.7],
        facing: -12,
        action: "idle",
        exprTimeline: [
          { frame: 887, expr: "smirk" },
          { frame: 1040, expr: "laugh" },
        ],
        look: -0.3,
        seed: 7,
      },
    ],
    vfx: [
      { type: "dirt_burst", at: [-1.7, 0.06, 2.75], startFrame: 955, seed: 7 },
      { type: "dirt_burst", at: [0.35, 0.06, 3.15], startFrame: 990, seed: 8 },
      { type: "dirt_burst", at: [1.9, 0.06, 2.85], startFrame: 1030, seed: 9 },
    ],
  },
  {
    id: "porch_shovel_rental",
    stage: "farm",
    frames: [1090, 1220],
    state: {
      holesCount: 48,
      cropHeight: 0,
      timeOfDay: "day",
      signText: SIGN_TEXT,
      soilCrackIntensity: 0.15,
      seed: 1337,
    },
    camera: {
      move: "truck",
      fromPos: [-5.2, 1.55, -5.3],
      toPos: [-3.5, 1.5, -5.3],
      fromTarget: [FARM_ANCHORS.porchTarget[0], 1.05, FARM_ANCHORS.porchTarget[2]],
      toTarget: [FARM_ANCHORS.porchTarget[0], 1.05, FARM_ANCHORS.porchTarget[2]],
      fov: 38,
      kick: 0.28,
      kickAt: 1176,
    },
    dolly: 1.8,
    crowd: {
      count: 6,
      seed: 5150,
      bounds: [-7.4, -5.6, -7.2, -6.0],
      action: "idle",
      avoidZones: [{ x: FARM_ANCHORS.porchSeat[0], z: FARM_ANCHORS.porchSeat[2], radius: 1.2 }],
    },
    cast: [
      {
        id: "farmer",
        outfit: "overalls",
        hat: "straw_hat",
        prop: "coin_bag",
        at: FARM_ANCHORS.porchSeat,
        facing: 0,
        action: "sit",
        exprTimeline: [
          { frame: 1090, expr: "smirk" },
          { frame: 1170, expr: "laugh" },
        ],
        seed: 7,
      },
    ],
    vfx: [
      { type: "coin_stack", at: [-3.9, 0.34, -8.05], startFrame: 1176, count: 10 },
    ],
  },
  {
    id: "five_days_digging",
    stage: "farm",
    frames: [1220, 1389],
    state: {
      holesCount: 60,
      cropHeight: 0,
      timeOfDay: "overcast",
      signText: SIGN_TEXT,
      soilCrackIntensity: 0.05,
      seed: 1337,
    },
    camera: {
      move: "truck",
      fromPos: [-2.8, 3.4, 7.2],
      toPos: [2.8, 3.4, 7.2],
      fromTarget: [0, 0.75, 0.5],
      toTarget: [0, 0.75, 0.5],
      fov: 42,
      kick: 0.28,
      kickAt: 1245,
    },
    dolly: 1.7,
    crowd: {
      count: 38,
      seed: 1122,
      bounds: [-7.0, 7.0, -5.8, 4.0],
      action: "exhausted",
      avoidZones: [{ x: 0.05, z: 1.2, radius: 1.2 }],
    },
    cast: [
      {
        id: "farmer",
        outfit: "overalls",
        hat: "straw_hat",
        prop: "coin_bag",
        at: [3.1, 0, 3.7],
        facing: -12,
        action: "idle",
        exprTimeline: [
          { frame: 1220, expr: "smirk" },
          { frame: 1300, expr: "laugh" },
        ],
        look: -0.4,
        seed: 7,
      },
    ],
    vfx: [
      { type: "dirt_burst", at: [-3.2, 0.06, 2.0], startFrame: 1300, seed: 10 },
      { type: "dirt_burst", at: [2.6, 0.06, 1.0], startFrame: 1340, seed: 11 },
    ],
  },
  {
    id: "painted_yellow",
    stage: "rock",
    rockMode: "peel",
    frames: [1389, 1524],
    state: { timeOfDay: "overcast" },
    camera: {
      move: "push",
      fromPos: [0.62, 0.56, 1.35],
      toPos: [0.38, 0.44, 0.98],
      fromTarget: [0, 0.42, 0.05],
      toTarget: [0, 0.38, 0.05],
      fov: 34,
      kick: 0.32,
      kickAt: 1485,
    },
    dolly: 1.5,
    vfx: [
      {
        type: "paint_flakes",
        at: [0, 0.26, 0.08],
        startFrame: 1485,
        seed: 9,
        color: "#ffd23f",
      },
    ],
  },
  {
    id: "voice_was_farmer",
    stage: "farm",
    frames: [1524, 1649],
    state: {
      holesCount: 60,
      cropHeight: 0,
      timeOfDay: "night",
      lanternOn: true,
      signText: SIGN_TEXT,
      soilCrackIntensity: 0.05,
      seed: 1337,
    },
    camera: {
      move: "snap_zoom",
      fromPos: [0.7, 1.35, 4.3],
      toPos: [0.7, 1.2, 3.5],
      fromTarget: [0.6, 1.22, 2.05],
      toTarget: [0.6, 1.16, 2.05],
      fov: 42,
      zoomMultiplier: 1.3,
      kick: 0.38,
      kickAt: 1620,
    },
    dolly: 3.1,
    cast: [
      {
        id: "farmer",
        outfit: "overalls",
        hat: "straw_hat",
        prop: "lantern",
        at: [0.6, 0, 2.1],
        facing: 0,
        action: "point",
        exprTimeline: [
          { frame: 1524, expr: "scheming" },
          { frame: 1560, expr: "grin" },
          { frame: 1610, expr: "laugh" },
        ],
        look: 0.2,
        seed: 7,
      },
      {
        id: "banker",
        outfit: "banker",
        hat: "top_hat",
        monocle: true,
        at: [-1.05, 0, 2.5],
        facing: 18,
        action: "idle",
        exprTimeline: [
          { frame: 1524, expr: "neutral" },
          { frame: 1565, expr: "shock" },
          { frame: 1620, expr: "fear" },
        ],
        look: 0.5,
        seed: 12,
      },
    ],
    vfx: [
      { type: "smoke_poof", at: [0.6, 0.25, 2.1], startFrame: 1620, seed: 4 },
    ],
  },
  {
    id: "hard_earth_flashback",
    stage: "farm",
    frames: [1649, 1787],
    state: {
      holesCount: 0,
      cropHeight: 0,
      timeOfDay: "golden",
      signText: SIGN_TEXT,
      soilCrackIntensity: 1.0,
      seed: 1337,
    },
    camera: {
      move: "snap_zoom",
      fromPos: [0.55, 1.5, 4.7],
      toPos: [0.55, 1.25, 3.8],
      fromTarget: [0.5, 0.98, 1.95],
      toTarget: [0.5, 0.92, 1.95],
      fov: 42,
      zoomMultiplier: 1.32,
      kick: 0.34,
      kickAt: 1759,
    },
    dolly: 2.9,
    cast: [
      {
        id: "farmer",
        outfit: "overalls",
        hat: "straw_hat",
        prop: "plow",
        at: [0.5, 0, 2.0],
        facing: -10,
        action: "brace_plow",
        exprTimeline: [
          { frame: 1649, expr: "pained" },
          { frame: 1740, expr: "determined" },
        ],
        shiver: 0.15,
        seed: 7,
      },
    ],
    vfx: [
      { type: "dirt_burst", at: [0.5, 0.06, 1.72], startFrame: 1759, seed: 6 },
    ],
  },
  {
    id: "town_plowed_paid",
    stage: "farm",
    frames: [1787, 1881],
    state: {
      holesCount: 60,
      cropHeight: 0.18,
      timeOfDay: "day",
      signText: SIGN_TEXT,
      soilCrackIntensity: 0.05,
      seed: 1337,
    },
    camera: {
      move: "crane_reveal",
      fromPos: [0, 3.4, 7.8],
      toPos: [0.5, 6.6, 11.6],
      fromTarget: [0, 0.9, 0.4],
      toTarget: [0, 0.5, -1.2],
      fov: 44,
      kick: 0.3,
      kickAt: 1851,
    },
    dolly: 1.6,
    crowd: {
      count: 30,
      seed: 1515,
      bounds: [-6.6, 6.6, -5.5, 3.5],
      action: "dig",
      avoidZones: [{ x: 0.05, z: 1.2, radius: 1.1 }],
    },
    cast: [
      {
        id: "farmer",
        outfit: "overalls",
        hat: "straw_hat",
        prop: "coin_bag",
        at: [2.0, 0, 3.4],
        facing: -10,
        action: "cheer",
        exprTimeline: [
          { frame: 1787, expr: "grin" },
          { frame: 1850, expr: "laugh" },
        ],
        seed: 7,
      },
    ],
    vfx: [
      { type: "coin_stack", at: [1.4, 0.02, 3.55], startFrame: 1851, count: 14 },
      { type: "dirt_burst", at: [0, 0.06, 1.8], startFrame: 1830, seed: 12 },
    ],
  },
  {
    id: "autumn_harvest",
    stage: "farm",
    frames: [1881, 1985],
    state: {
      holesCount: 0,
      cropHeight: 1.0,
      timeOfDay: "golden",
      signText: SIGN_TEXT,
      soilCrackIntensity: 0,
      seed: 1337,
    },
    camera: {
      move: "crane_reveal",
      fromPos: [0.5, 2.0, 5.6],
      toPos: [0.5, 4.6, 8.6],
      fromTarget: [0.5, 0.9, 0.8],
      toTarget: [0.5, 0.7, -0.4],
      fov: 44,
      kick: 0.3,
      kickAt: 1941,
    },
    dolly: 1.4,
    crowd: {
      count: 12,
      seed: 1616,
      bounds: [-6.5, 6.5, -5.0, 3.0],
      action: "cheer",
      avoidZones: [{ x: 0.05, z: 1.2, radius: 1.0 }],
    },
    cast: [
      {
        id: "farmer",
        outfit: "overalls",
        hat: "straw_hat",
        at: [1.2, 0, 3.2],
        facing: -8,
        action: "cheer",
        exprTimeline: [{ frame: 1881, expr: "laugh" }],
        seed: 7,
      },
    ],
  },
  {
    id: "sign_never_lied",
    stage: "farm",
    frames: [1985, 2107],
    state: {
      holesCount: 0,
      cropHeight: 1.0,
      timeOfDay: "golden",
      signText: SIGN_TEXT,
      soilCrackIntensity: 0,
      seed: 1337,
    },
    camera: {
      move: "push",
      fromPos: [0.55, 1.35, 4.4],
      toPos: [0.55, 1.25, 3.6],
      fromTarget: [0.45, 1.15, 2.2],
      toTarget: [0.45, 1.12, 2.2],
      fov: 42,
      kick: 0.26,
      kickAt: 2067,
    },
    dolly: 2.6,
    cast: [
      {
        id: "farmer",
        outfit: "overalls",
        hat: "straw_hat",
        at: [1.1, 0, 2.6],
        facing: 0,
        action: "idle",
        exprTimeline: [
          { frame: 1985, expr: "smirk" },
          { frame: 2067, expr: "wink" },
        ],
        look: 0.15,
        seed: 7,
      },
    ],
  },
];

const CALLOUTS: ComicCallout[] = [
  { text: "GOLD!", startFrame: 767, durationFrames: 44, color: "#ffd53d", position: [0.5, 0.27] },
  { text: "$2", startFrame: 1176, durationFrames: 44, color: "#58e66c", position: [0.28, 0.32] },
  { text: "5 DAYS", startFrame: 1236, durationFrames: 56, color: "#ff5a5f", position: [0.72, 0.3] },
  { text: "$$$", startFrame: 1851, durationFrames: 40, color: "#ffd53d", position: [0.7, 0.3] },
];

const HIGHLIGHTS = [
  "richest",
  "fool",
  "gold",
  "gleaming",
  "two",
  "painted",
  "farmer",
  "break",
  "paid",
  "lied",
];

const CameraRig: React.FC<{ shot: ShotDef }> = ({ shot }) => {
  const frame = useCurrentFrame();
  const { camera } = useThree();
  const pose = evaluateShotCamera(
    shot.camera,
    frame,
    shot.frames[0],
    shot.frames[1]
  );
  const cam = camera as THREE.PerspectiveCamera;
  const dolly = shot.dolly ?? 1;
  const position =
    dolly === 1
      ? pose.position
      : pose.target
          .clone()
          .add(pose.position.clone().sub(pose.target).multiplyScalar(dolly));
  cam.position.copy(position);
  cam.up.set(0, 1, 0);
  cam.lookAt(pose.target);
  cam.fov = pose.fov;
  cam.near = 0.08;
  cam.far = 260;
  cam.updateProjectionMatrix();
  cam.updateMatrixWorld();
  return null;
};

const ShotVfx: React.FC<{ vfx: VfxDef }> = ({ vfx }) => {
  switch (vfx.type) {
    case "dirt_burst":
      return <DirtBurst position={vfx.at} startFrame={vfx.startFrame} seed={vfx.seed} />;
    case "smoke_poof":
      return <SmokePoof position={vfx.at} startFrame={vfx.startFrame} seed={vfx.seed} />;
    case "paint_flakes":
      return (
        <PaintFlakes
          position={vfx.at}
          startFrame={vfx.startFrame}
          seed={vfx.seed}
          color={vfx.color}
        />
      );
    case "coin_stack":
      return <CoinStack position={vfx.at} startFrame={vfx.startFrame} count={vfx.count} />;
  }
};

/** Focus distance for the lens blur: the first cast member's head, else the camera target. */
const focusFor = (shot: ShotDef, cam: THREE.PerspectiveCamera): number => {
  const dir = new THREE.Vector3();
  cam.getWorldDirection(dir);
  const c = shot.cast?.[0];
  const p = c ? new THREE.Vector3(c.at[0], c.at[1] + 1.35, c.at[2]) : null;
  if (!p) return 0;
  return Math.max(0.3, p.sub(cam.position).dot(dir));
};

/**
 * Shared look chain (the same one every v1 episode uses): screen-space ink
 * lines on ALL geometry (constant pixel width, characters and world alike),
 * emissive-only bloom, PBR-Neutral tone map and the per-light colour grade.
 * Without it the canvas fell back to three's ACES tone map with no ink at all,
 * which is what made the first draft look flat, murky and outline-less.
 */
const Post: React.FC<{ shot: ShotDef; tier: Tier }> = ({ shot, tier }) => {
  const { scene, camera } = useThree();
  const cam = camera as THREE.PerspectiveCamera;
  const light = (shot.state.timeOfDay ?? "day") as LightName;
  const focus = focusFor(shot, cam);
  // soft background like the reference: only when a hero is framed
  const dof = shot.dof ?? (focus > 0 && !shot.crowd ? 8 : 0);
  // Render-time toggles, e.g. --props='{"post":{"lens":false}}' skips the
  // (CPU-expensive) lens blur on SwANGLE; ink/tone/grade stay on.
  const toggles = (getInputProps() as { post?: PostToggles }).post;
  return (
    <PostChain
      toggles={toggles}
      scene={scene}
      camera={cam}
      light={light}
      dof={dof}
      focus={focus || 8}
      tier={tier}
      world={scene}
    />
  );
};

const FarmShot: React.FC<{ shot: ShotDef; draft: boolean }> = ({ shot, draft }) => (
  <FarmValleyStage state={shot.state} draft={draft}>
    <CameraRig shot={shot} />

    {shot.cast?.map((c) => (
      <Character3D
        key={c.id}
        id={c.id}
        position={c.at}
        outfit={c.outfit}
        hat={c.hat}
        prop={c.prop}
        facing={c.facing}
        action={c.action}
        expression={c.expression}
        exprTimeline={c.exprTimeline}
        look={c.look}
        shiver={c.shiver}
        monocle={c.monocle}
        seed={c.seed}
      />
    ))}

    {shot.crowd ? (
      <InstancedCrowd
        count={shot.crowd.count}
        seed={shot.crowd.seed}
        bounds={shot.crowd.bounds}
        action={shot.crowd.action}
        avoidZones={shot.crowd.avoidZones}
      />
    ) : null}

    {shot.vfx?.map((v, i) => <ShotVfx key={i} vfx={v} />)}
  </FarmValleyStage>
);

const RockShot: React.FC<{ shot: ShotDef; draft: boolean }> = ({ shot, draft }) => (
  <>
    <PropInsertRock
      mode={shot.rockMode ?? "gleam"}
      startFrame={shot.frames[0]}
      endFrame={shot.frames[1]}
      draft={draft}
    />
    <CameraRig shot={shot} />
    {shot.vfx?.map((v, i) => <ShotVfx key={i} vfx={v} />)}
  </>
);

export const NoTreasureSign: React.FC = () => {
  const frame = useCurrentFrame();
  const { width, height } = useVideoConfig();
  const draft = width <= 600;
  const tier: Tier = width <= 600 ? "draft" : width <= 900 ? "preview" : "final";
  const shot =
    SHOTS.find((s) => frame >= s.frames[0] && frame < s.frames[1]) ??
    SHOTS[SHOTS.length - 1];

  return (
    <AbsoluteFill style={{ background: "#cfe3f2" }}>
      <ThreeCanvas
        width={width}
        height={height}
        shadows
        gl={{
          antialias: false,
          stencil: false,
          powerPreference: "high-performance",
          toneMappingExposure: 1.0,
        }}
        camera={{ fov: 42, near: 0.08, far: 260 }}
      >
        {shot.stage === "farm" ? (
          <FarmShot shot={shot} draft={draft} />
        ) : (
          <RockShot shot={shot} draft={draft} />
        )}
        <Post shot={shot} tier={tier} />
      </ThreeCanvas>

      {/* Vignette now comes from the PostChain grade; keep only a faint
          caption-safe lower gradient so the picture is not muddied. */}
      <AbsoluteFill
        style={{
          pointerEvents: "none",
          background:
            "linear-gradient(to top, rgba(10,8,16,0.16) 0%, rgba(10,8,16,0) 22%)",
        }}
      />

      <Audio src={staticFile("audio/no_treasure_sign_mix.mp3")} />
      <WordCaptions
        wordsUrl="audio/no_treasure_sign_words.json"
        maxWordsPerChunk={2}
        highlightWords={HIGHLIGHTS}
        pauseThresholdFrames={10}
        bottomPercent={21}
      />
      <ComicCallouts callouts={CALLOUTS} />
    </AbsoluteFill>
  );
};
