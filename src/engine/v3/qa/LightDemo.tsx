// Light demo (16:9, 5 s, silent): the channel mascot and two drawn characters, all drawn in code, in the town
// square. DAY (frames 0-74): the sun sweeps from screen left to screen right (ShotDef.keyTo), so every face and
// torso turns its lit side with it and the cast shadows swing. NIGHT (75-149): moonlight, a street lamp on a post,
// a pink sign light that stutters on, and the mascot walking through with a lantern: each character shades toward
// each light and lamps throw their shadows. `relight` on: V4LightDemo; off (the engine before): V4LightDemoBefore.
import React from "react";
import { EpisodeV3 } from "../episode/EpisodeV3";
import type { EpisodeV3Def, ShotDef } from "../episode/types";

export const LIGHT_DEMO_FRAMES = 150;

const cam = (x: number) => ({ pos: [x, 1.55, 8.0] as [number, number, number], target: [0, 1.3, 2.0] as [number, number, number], fov: 34,
  moves: [{ type: "HOLD_PUSH" as const, rate: 0.0012 }] });

const shots: ShotDef[] = [
  {
    id: "DAY",
    location: "town_square",
    light: "day",
    key: { az: -75, el: 32 },
    keyTo: { az: 75, el: 32 },
    camera: cam(0.2),
    cast: [
      { id: "mascot", at: [-3.4, 0, 2.9], facing: 1, expr: "determined", action: "walk", to: [-0.3, 0, 2.9], until: "58",
        keys: [{ at: "60", expr: "smug", facing: 0 }] },
      { id: "friend", at: [1.0, 0, 1.3], facing: -1, expr: "neutral", keys: [{ at: "30", expr: "small_surprise" }] },
      { id: "woman", at: [2.4, 0, 2.1], facing: -1, expr: "curious", keys: [{ at: "40", action: "wave", expr: "happy_closed" }] },
    ],
  },
  {
    id: "NIGHT",
    location: "town_square",
    light: "night",
    camera: cam(-0.2),
    objects: [
      { type: "lamp", at: [-2.7, 2.5, 0.7], post: true, color: "#ffc27a", intensity: 22, distance: 10 },
      { type: "lamp", at: [2.7, 1.7, 0.6], color: "#ff4fa8", intensity: 14, distance: 7, on: "+24", bulb: 0.07 },
    ],
    cast: [
      { id: "mascot", at: [3.4, 0, 2.9], facing: -1, expr: "curious", action: "walk", to: [0.7, 0, 2.9], until: "+62", lantern: true,
        keys: [{ at: "+64", expr: "smug", facing: 0 }] },
      { id: "woman", at: [-0.6, 0, 1.5], facing: 1, expr: "neutral", keys: [{ at: "+26", expr: "small_surprise" }] },
      { id: "friend", at: [-2.0, 0, 2.1], facing: 1, expr: "scared", keys: [{ at: "+50", expr: "happy_closed" }] },
    ],
  },
];

const def = (relight: boolean): EpisodeV3Def => ({
  slug: "light_demo",
  id: relight ? "V4LightDemo" : "V4LightDemoBefore",
  timeline: {
    total_frames: LIGHT_DEMO_FRAMES,
    shots: [
      { id: "DAY", start: 0, end: 75, firstWord: 0, lastWord: -1 },
      { id: "NIGHT", start: 75, end: LIGHT_DEMO_FRAMES, firstWord: 0, lastWord: -1 },
    ],
  },
  words: [],
  env: [],
  cast: {
    mascot: { card: "mascot", limbs: { width: 1.5, color: "#f4f3ef" }, torsoNoMirror: true },
    woman: { card: "demo_woman" },
    friend: { card: "demo_friend" },
  },
  shots,
  audio: null,
  captions: false,
  relight,
});

const AFTER = def(true), BEFORE = def(false);
export const V4LightDemo: React.FC = () => <EpisodeV3 def={AFTER} />;
export const V4LightDemoBefore: React.FC = () => <EpisodeV3 def={BEFORE} />;
