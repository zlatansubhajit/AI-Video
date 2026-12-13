// QA composition V3TalkTest: a talking close-up through the real episode renderer (lip sync from the letters, mood from
// the expression, blinks hiding the expression changes). Words and voice loudness come from talkFixture.json
// (the two real lines, re-timed to start 0.5 s into each setup). Silent: no audio.
//   frames 0-122 two_cups "Plato? Aristotle? Socrates? Morons!" (words 0-3); 123-269 doom "Dekh raha hai Binod? ..." (words 4-19)
import React from "react";
import { EpisodeV3 } from "../episode/EpisodeV3";
import type { EpisodeV3Def, ShotDef } from "../episode/types";
import fixture from "./talkFixture.json";

const [A, B] = fixture.setups;
/** x of the close-ups: off the sign that stands at the farm origin */
const X = 2.6;
const shots: ShotDef[] = [
  {
    id: "TALK_1",
    location: "farm",
    light: "day",
    camera: { pos: [X, 1.6, 2.8], target: [X, 1.6, 0], fov: 36 },
    cast: [
      {
        id: "speaker", at: [X, 0, 0], facing: 1, expr: "smug", speaks: [[0, 3]],
        keys: [{ at: "w2", expr: "skeptical" }, { at: "w3", expr: "angry_yell" }],
      },
    ],
  },
  {
    id: "TALK_2",
    location: "farm",
    light: "day",
    camera: { pos: [X - 0.3, 1.6, 2.8], target: [X - 0.3, 1.6, 0], fov: 44 },
    cast: [
      {
        id: "speaker2", at: [X, 0, 0], facing: -1, expr: "scheming", speaks: [[4, 19]],
        keys: [{ at: "w8", expr: "determined" }, { at: "w13", expr: "shock" }, { at: "w17", expr: "yell_happy" }],
      },
      { id: "listener", at: [X - 0.65, 0, -0.4], facing: 1, expr: "neutral", keys: [{ at: "w13", expr: "small_surprise" }] },
    ],
  },
];

const DEF: EpisodeV3Def = {
  slug: "v3_talk_test",
  id: "v3_talk_test",
  timeline: {
    total_frames: B[1],
    shots: [
      { id: "TALK_1", start: A[0], end: A[1], firstWord: 0, lastWord: 3 },
      { id: "TALK_2", start: B[0], end: B[1], firstWord: 4, lastWord: 19 },
    ],
  },
  words: fixture.words,
  env: fixture.env,
  cast: { speaker: { card: "neighbor_redcap" }, speaker2: { card: "boater_gent" }, listener: { card: "bonnet_woman" } },
  shots,
  audio: null,
  captions: false,
};

export const TALK_FRAMES = B[1];
export const V3TalkTest: React.FC = () => <EpisodeV3 def={DEF} />;
