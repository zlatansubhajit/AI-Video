// QA compositions that run through the real episode renderer.
//   V3StyleTest (Gate A): three characters by the sign.        --frame=0
//   V3WorldTest (Gate B): 0 farm wide, 1 porch, 2 town square, 3 night farm, 4 dug-field aerial.
import React from "react";
import { EpisodeV3 } from "../episode/EpisodeV3";
import { scatterHoles } from "../world/holes";
import type { EpisodeV3Def, HoleDef, ShotDef } from "../episode/types";

const base = (slug: string, shots: ShotDef[], extra: Partial<EpisodeV3Def> = {}): EpisodeV3Def => ({
  slug,
  id: slug,
  timeline: { total_frames: shots.length, shots: shots.map((s, i) => ({ id: s.id, start: i, end: i + 1, firstWord: 0, lastWord: 0 })) },
  words: [],
  env: [],
  cast: { farmer: { card: "farmer" }, baker: { card: "baker" }, banker: { card: "banker" }, neighbor: { card: "neighbor_redcap" } },
  shots,
  audio: null,
  captions: false,
  ...extra,
});

const STYLE = base("v3_style_test", [
  {
    id: "STYLE",
    location: "farm",
    light: "day",
    camera: { pos: [0, 1.45, 12.4], target: [0, 1.2, 0], fov: 36 },
    cast: [
      { id: "farmer", at: [-1.2, 0, 0.35], facing: 1, expr: "smug" },
      { id: "baker", at: [-2.15, 0, -1.6], facing: 1, expr: "small_surprise" },
      { id: "banker", at: [1.28, 0, 0.55], facing: -1, expr: "angry_yell", action: "megaphone_yell" },
    ],
  },
]);

const dug: HoleDef[] = scatterHoles("M", 90, { bounds: { x: [-15, 15], z: [-2, 20] }, digStart: [0, 0], duration: 1, seed: 17 }).map((h) => ({
  id: h.id, at: [h.x, h.z], r: h.r, digStart: "0", dur: 1,
}));

const WORLD = base(
  "v3_world_test",
  [
    {
      id: "WIDE",
      location: "farm",
      light: "day",
      state: { holesHidden: true },
      camera: { pos: [1.5, 3.4, 17], target: [4.0, 2.6, -8], fov: 50 },
      cast: [{ id: "farmer", at: [1.15, 0, 0.3], facing: -1, expr: "smug" }],
    },
    {
      id: "PORCH",
      location: "porch",
      light: "day",
      state: { holesHidden: true },
      camera: { pos: [7.35, 1.5, -0.9], target: [7.45, 1.15, -5.4], fov: 50 },
      cast: [{ id: "farmer", at: "porch_chair", facing: 1, expr: "smug", action: "sit_rock" }],
    },
    {
      id: "SQUARE",
      location: "town_square",
      light: "golden",
      camera: { pos: [0, 1.8, 8], target: [0, 1.9, -2], fov: 44 },
      cast: [{ id: "banker", at: "gazebo", facing: -1, expr: "angry_yell", action: "megaphone_yell" }],
    },
    {
      id: "NIGHT",
      location: "farm",
      light: "night",
      state: { holesHidden: true },
      camera: { pos: [0.6, 1.5, 6.4], target: [0.5, 1.35, 0], fov: 40 },
      cast: [{ id: "banker", at: [0.95, 0, 0.7], facing: -1, expr: "scared", action: "sneak", lantern: true }],
    },
    {
      id: "AERIAL",
      location: "farm",
      light: "overcast_bright",
      camera: { pos: [0, 22, 24], target: [0, 0, 6], fov: 52 },
      crowd: [{ holes: "M" }],
      cast: [{ id: "neighbor", at: [1.5, 0, 6], facing: 1, expr: "determined", action: "dig" }],
    },
  ],
  { holes: dug },
);

export const V3StyleTest: React.FC = () => <EpisodeV3 def={STYLE} />;
export const V3WorldTest: React.FC = () => <EpisodeV3 def={WORLD} />;
