// One entry per shot of SCRIPT.md, matched to the timeline by id. All times are anchors:
// "w13" (onset of narration word 13), "w13-2", "+10" (frames after the shot starts), "end-4".
// Format: src/engine/v3/episode/types.ts. Camera moves: references/CAMERA.md of the faceless-video-v3 skill;
// actions and expressions: references/CHARACTERS.md; places and sets: references/WORLD.md.
import type { HoleDef, ShotDef } from "../../engine/v3/episode/types";

/** dug holes: grow from digStart; a character digs one with at: "hole:<id>" */
export const HOLES: HoleDef[] = [];

export const SHOTS: ShotDef[] = [
__SHOTS__
];
