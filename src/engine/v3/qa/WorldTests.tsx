// QA compositions that run through the real episode renderer.
//   V3StyleTest (Gate A): three characters by the sign.        --frame=0
//   V3WorldTest (Gate B): 0 farm wide, 1 porch, 2 town square, 3 night farm, 4 dug-field aerial, 5 village street,
//     6 bank lobby under a chandelier, 7 Mars hab under the 30 cd key, 8 FBI office by the desk lamp (interior card light), 9 army on the plain in golden light (lit crowds),
//     10 low sun in frame (sun rays), 11 FBI office toward the window (moonlight shaft).
//     21-26 phulera (A hook, B yard, C low hero, D reverse, E wide, F = E golden_drama).
//     18 desert golden wide (thumper open, worm spin), 19 desert thumper closed, 20 desert ripples + dune hump + sweeping shadow.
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
  cast: { farmer: { card: "farmer" }, baker: { card: "baker" }, banker: { card: "banker" }, neighbor: { card: "neighbor_redcap" }, sachiv: { card: "sachiv" }, pradhan: { card: "pradhan" }, vikas: { card: "vikas" } },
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
    {
      id: "VILLAGE",
      location: "village_street",
      light: "golden",
      camera: { pos: [-2, 1.7, 7], target: [0, 2.2, -6], fov: 44 },
      cast: [{ id: "farmer", at: [-0.6, 0, -1.5], facing: 1, expr: "smug" }],
    },
    {
      id: "BANK",
      location: "bank_lobby",
      light: "interior_warm",
      camera: { pos: [-1.0, 1.5, 2.6], target: [-1.1, 1.35, -1.5], fov: 40 },
      cast: [{ id: "banker", at: [-1.2, 0, -1.2], facing: 1, expr: "smug" }],
    },
    {
      id: "HAB",
      location: "hab_interior",
      light: "interior_warm",
      camera: { pos: [0.3, 1.45, 2.6], target: [0.3, 1.35, -1], fov: 40 },
      cast: [{ id: "farmer", at: [0.3, 0, -0.6], facing: -1, expr: "smug" }],
    },
    {
      id: "FBI",
      location: "fbi_office",
      light: "interior_warm",
      camera: { pos: [0, 1.5, 2.2], target: [0, 1.3, -1.2], fov: 40 },
      cast: [{ id: "baker", at: [0.35, 0, -1.3], facing: -1, expr: "determined" }],
    },
    {
      id: "ARMY",
      location: "city_plain",
      light: "golden",
      camera: { pos: [-1.5, 3, 8.5], target: [0, 1.2, -4], fov: 46 },
      army: { area: { x: [-6, 6], z: [-14, 2] }, banners: 4, card: ["soldier", "soldier_b", "soldier_c", "soldier_d", "soldier_e", "soldier_f", "soldier_g", "soldier_h", "soldier_i", "soldier_j"] },
      cast: [],
    },
    {
      id: "SUN",
      location: "farm",
      light: "golden",
      state: { holesHidden: true },
      key: { az: -12, el: 10 },
      camera: { pos: [1.5, 1.6, 14], target: [3.0, 3.2, -8], fov: 46 },
      cast: [{ id: "farmer", at: [2.2, 0, 10.2], facing: 1, expr: "determined" }],
    },
    {
      id: "BEAM",
      location: "fbi_office",
      light: "interior_warm",
      camera: { pos: [-1.3, 1.6, 2.6], target: [0.8, 1.0, -1.8], fov: 46 },
      cast: [{ id: "baker", at: [-0.2, 0, -1.3], facing: 1, expr: "determined" }],
    },
    {
      id: "CASINO",
      location: "casino_booth",
      light: "interior_warm",
      camera: { pos: [2.0, 1.5, 3.3], target: [-0.4, 1.3, -1], fov: 44 },
      cast: [{ id: "banker", at: [0.35, 0, 0.45], facing: -1, expr: "smug", action: "sit_rock" }],
    },
    {
      id: "CASINO_DOORS",
      location: "casino_doors",
      light: "interior_warm",
      state: { police: true, gateOpen: 0.7 },
      camera: { pos: [0.4, 1.6, -5.5], target: [0.4, 1.4, -13], fov: 44 },
      cast: [{ id: "banker", at: [1.5, 0, -12.4], facing: -1, expr: "happy_closed" }],
    },
    {
      id: "VAULT",
      location: "vault",
      light: "interior_warm",
      camera: { pos: [0, 1.6, 2.6], target: [0, 1.0, -5], fov: 46 },
      cast: [{ id: "banker", at: [0.1, 0, -2.5], facing: 1, expr: "shock" }],
    },
    {
      id: "REPLICA",
      location: "vault_replica",
      light: "interior_warm",
      camera: { pos: [1.4, 1.9, 8.4], target: [0, 1.2, -3], fov: 46 },
      cast: [{ id: "banker", at: [-0.8, 0, -1.2], facing: 1, expr: "neutral" }],
    },
    {
      id: "VAN",
      location: "getaway_van",
      light: "night",
      vignette: 0.7,
      camera: { pos: [0, 1.25, 1.6], target: [0, 1.0, -1.4], fov: 56 },
      cast: [{ id: "banker", at: [-0.45, 0, -0.6], facing: 1, expr: "smug" }],
    },
    {
      id: "STREET",
      location: "casino_doors",
      light: "interior_warm",
      state: { police: true, swatVan: [0, 100] },
      camera: { pos: [0, 1.7, -27], target: [0, 1.8, -12], fov: 40 },
      cast: [{ id: "banker", at: [0.3, 0, -14.5], facing: 1, expr: "neutral" }],
    },
    // 18-20: desert. 18 golden wide, thumper open and beating, worm spinning; 19 thumper closed; 20 ripples, hump, sweeping shadow
    {
      id: "DESERT",
      location: "desert",
      light: "golden",
      camera: { pos: [0, 2.2, 9], target: [0, 1, -1], fov: 40 },
      cast: [{ id: "farmer", at: [1.3, 0, 0.8], facing: -1, expr: "shock" }],
      objects: [
        { type: "thumper", at: "thumper_spot", openAt: "+0", beatFrom: "+0", pressAt: "+0" },
        { type: "worm_spin", at: [1.5, 0, -4], from: "+0" },
      ],
    },
    {
      id: "DESERT_CLOSED",
      location: "desert",
      light: "golden_drama",
      camera: { pos: [0, 2.2, 9], target: [0, 1, -1], fov: 40 },
      cast: [{ id: "farmer", at: [1.3, 0, 0.8], facing: -1, expr: "neutral" }],
      objects: [{ type: "thumper", at: "thumper_spot" }],
    },
    {
      id: "DESERT_FX",
      location: "desert",
      light: "golden",
      state: { ripples: "+0", bulge: { from: "+0", to: 0.8, dur: 1 }, shadow: { from: "+0", dur: 30 } },
      camera: { pos: [0, 2.2, 9], target: [0, 1, -1], fov: 40 },
      cast: [{ id: "farmer", at: [1.3, 0, 0.8], facing: -1, expr: "shock" }],
      objects: [{ type: "thumper", at: "thumper_spot", openAt: "+0", beatFrom: "+0" }],
    },
    // 21-26: phulera panchayat yard (golden): A hook at the tank, B yard with the three seated, C low hero, D reverse from the veranda, E payoff wide, F = E in golden_drama
    {
      id: "PH_A",
      location: "phulera",
      light: "golden",
      camera: { pos: [1.5,1.2,7], target: [4.5,11.5,-9], fov: 44 },
      cast: [],
    },
    {
      id: "PH_B",
      location: "phulera",
      light: "golden",
      camera: { pos: [0.5,1.4,2.4], target: [-0.1,0.9,-1.8], fov: 36 },
      cast: [
        { id: "sachiv", at: "chair_sachiv", facing: 1, expr: "neutral", action: "sit_rock" },
        { id: "pradhan", at: "chair_pradhan", facing: 1, expr: "smug", action: "sit_rock" },
        { id: "vikas", at: "chair_vikas", facing: -1, expr: "neutral", action: "sit_rock" },
      ],
    },
    {
      id: "PH_C",
      location: "phulera",
      light: "golden",
      camera: { pos: [0.9,0.55,5.6], target: [0,1.2,1.4], fov: 36 },
      cast: [
        { id: "sachiv", at: "chair_sachiv", facing: 1, expr: "neutral", action: "sit_rock" },
        { id: "pradhan", at: "chair_pradhan", facing: 1, expr: "smug", action: "sit_rock" },
        { id: "vikas", at: "chair_vikas", facing: -1, expr: "neutral", action: "sit_rock" },
      ],
    },
    {
      id: "PH_D",
      location: "phulera",
      light: "golden",
      camera: { pos: [-0.35,1.75,-4.7], target: [0.15,0.95,0], fov: 42 },
      cast: [],
    },
    {
      id: "PH_E",
      location: "phulera",
      light: "golden",
      camera: { pos: [0,1.3,7.8], target: [0,1.25,2.4], fov: 38 },
      cast: [
        { id: "sachiv", at: "chair_sachiv", facing: 1, expr: "neutral", action: "sit_rock" },
        { id: "pradhan", at: "chair_pradhan", facing: 1, expr: "smug", action: "sit_rock" },
        { id: "vikas", at: "chair_vikas", facing: -1, expr: "neutral", action: "sit_rock" },
      ],
    },
    {
      id: "PH_F",
      location: "phulera",
      light: "golden_drama",
      camera: { pos: [0,1.3,7.8], target: [0,1.25,2.4], fov: 38 },
      cast: [
        { id: "sachiv", at: "chair_sachiv", facing: 1, expr: "neutral", action: "sit_rock" },
        { id: "pradhan", at: "chair_pradhan", facing: 1, expr: "smug", action: "sit_rock" },
        { id: "vikas", at: "chair_vikas", facing: -1, expr: "neutral", action: "sit_rock" },
      ],
    },
  ],
  { holes: dug, slug: "doom_lands_in_phulera" }, // phulera frames 21-26 load that episode's backdrop
);

// V3CamTest: camera motion against the reference (LOOK_TARGETS "Camera"); measure the render with
// look_metrics.py --camera. Four 5 s setups with the base drift; the last two add one GLIDE each.
const CAM_LEN = 150;
const camTest = (arc: number, push: number): EpisodeV3Def => {
  const drift = [{ type: "ARC" as const, deg: arc }, { type: "HOLD_PUSH" as const, rate: push }];
  const shots: ShotDef[] = [
    { ...WORLD.shots[2], id: "CAM_SQUARE", camera: { ...WORLD.shots[2].camera, moves: drift } },
    { ...WORLD.shots[5], id: "CAM_VILLAGE", camera: { ...WORLD.shots[5].camera, moves: drift } },
    { ...WORLD.shots[0], id: "CAM_FARM", camera: { ...WORLD.shots[0].camera, moves: [{ type: "GLIDE", at: "+60", to: { pos: [0.4, 2.2, 10], target: [1.15, 1.3, 0.3], fov: 40 } }, ...drift] } },
    { ...WORLD.shots[6], id: "CAM_BANK", camera: { ...WORLD.shots[6].camera, moves: [{ type: "GLIDE", at: "+70", to: { pos: [-0.2, 1.45, 1.6], target: [-1.2, 1.3, -1.2], fov: 38 } }, ...drift] } },
  ];
  return {
    ...WORLD,
    slug: "v3_cam_test",
    id: "v3_cam_test",
    shots,
    timeline: { total_frames: shots.length * CAM_LEN, shots: shots.map((s, i) => ({ id: s.id, start: i * CAM_LEN, end: (i + 1) * CAM_LEN, firstWord: 0, lastWord: 0 })) },
  };
};
export const V3CamTest: React.FC<{ arc?: number; push?: number }> = ({ arc = 8, push = 0.0025 }) => <EpisodeV3 def={camTest(arc, push)} />;

export const V3StyleTest: React.FC = () => <EpisodeV3 def={STYLE} />;
export const V3WorldTest: React.FC = () => <EpisodeV3 def={WORLD} />;
