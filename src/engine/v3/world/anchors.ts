// Named spots of the locations, usable as positions in shot files: [x, y, z] metres. Plain data (no three.js),
// so the episode resolver can run without building a world.
export const PORCH_AT = { x: 7.5, z: -6.5 };
export const DECK_Y = 0.42;
/** rocking chair position in porch coordinates */
export const CHAIR = { x: -0.65, z: 1.35 };
export const GAZEBO = { x: 0, z: -2, floor: 0.5, radius: 2.2 };
export const TABLE_Y = 0.75;

export const ANCHORS: Record<string, [number, number, number]> = {
  sign: [0, 0, 0],
  porch_chair: [PORCH_AT.x + CHAIR.x, DECK_Y, PORCH_AT.z + CHAIR.z],
  porch_deck: [PORCH_AT.x, DECK_Y, PORCH_AT.z + 1.4],
  porch_steps: [PORCH_AT.x + 0.55, 0, PORCH_AT.z + 3.6],
  windmill: [13, 0, -15],
  gazebo: [GAZEBO.x, GAZEBO.floor, GAZEBO.z],
  table: [0, TABLE_Y, 0],
};
