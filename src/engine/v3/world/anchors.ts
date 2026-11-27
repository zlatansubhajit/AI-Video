// Named spots of the locations, usable as positions in shot files: [x, y, z] metres. Plain data (no three.js),
// so the episode resolver can run without building a world.
export const PORCH_AT = { x: 7.5, z: -6.5 };
export const DECK_Y = 0.42;
/** rocking chair position in porch coordinates */
export const CHAIR = { x: -0.65, z: 1.35 };
export const GAZEBO = { x: 0, z: -2, floor: 0.5, radius: 2.2 };
export const TABLE_Y = 0.75;

/** Mars shelter interior (hab_interior), dome centred on the origin */
export const HAB = {
  radius: 5,
  bench: { x: 0.7, z: -3.5, top: 0.9 },
  cot: { x: -1.75, z: -3.55 },
  crate: { x: -1.2, z: -2.55 },
  desk: { x: -3.9, z: -0.8 },
  mirror: { x: -3.0, z: 0.9 },
  beds: [
    { x: 2.1, z0: -1.8, z1: 1.6, w: 0.8, h: 0.45 },
    { x: 3.3, z0: -2.4, z1: 1.6, w: 0.8, h: 0.45 },
  ],
};

/** Mars surface: shelter dome, airlock to +X, rover, crater far right */
export const MARS = {
  dome: { x: 0, z: -6, r: 4 },
  rover: { x: -7, z: -4.2 },
  crater: { x: 40, z: -16, r: 12 },
};

/** Mission control: wall screen at the front (z = -8), console rows on arcs around (0, -8.8) */
export const MC = { screenZ: -8, center: -8.8, rows: [5.4, 8.2] };

export const ANCHORS: Record<string, [number, number, number]> = {
  sign: [0, 0, 0],
  porch_chair: [PORCH_AT.x + CHAIR.x, DECK_Y, PORCH_AT.z + CHAIR.z],
  porch_deck: [PORCH_AT.x, DECK_Y, PORCH_AT.z + 1.4],
  porch_steps: [PORCH_AT.x + 0.55, 0, PORCH_AT.z + 3.6],
  windmill: [13, 0, -15],
  gazebo: [GAZEBO.x, GAZEBO.floor, GAZEBO.z],
  table: [0, TABLE_Y, 0],
  /** hab: standing in front of the workbench, on the bench top, sitting against the far wall, end of the potato bed */
  bench_front: [0.55, 0, -2.75],
  bench_top: [HAB.bench.x, HAB.bench.top, HAB.bench.z + 0.1],
  far_wall: [-3.55, 0, -2.35],
  bed_end: [2.7, 0, -2.95],
  desk_front: [-2.55, 0, -0.55],
  mirror: [HAB.mirror.x, 1.24, HAB.mirror.z + 0.05],
  /** mars surface */
  airlock: [-2.4, 0, -2.2],
  /** mission control */
  mc_front: [-0.45, 0, -4.6],
};
