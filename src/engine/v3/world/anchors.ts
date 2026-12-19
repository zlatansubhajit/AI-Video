// Named spots of the locations, usable as positions in shot files: [x, y, z] metres. Plain data (no three.js),
// so the episode resolver can run without building a world.
export const PORCH_AT = { x: 7.5, z: -6.5 };
export const DECK_Y = 0.42;
/** farm with state.neighbor: the next-door cottage's porch origin (same layout as PORCH_AT), mailbox by our steps */
export const NEIGHBOR = { x: 17.5, z: -6.5, mailbox: [8.95, 0, -2.75] as [number, number, number] };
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

/** bank lobby: teller counter along z at x = counterX (customers at x < counterX), windows at these z */
export const BANK = { counterX: 0.4, counterY: 0.95, windows: [0, -2.6, -5.2], door: [-3.45, 0, 0.9] as [number, number, number] };
/** FBI office: desk centre z and top height, cork board centre [x, y], window centre x */
export const FBI = { deskZ: -0.6, deskY: 0.78, board: [-1.25, 1.75] as [number, number], windowX: 1.15 };
/** mailroom: pigeonhole wall face, city labels left to right, sorting table centre (top y), AIR MAIL sack */
export const MAIL = {
  wallZ: -3, cellW: 0.3, cellH: 0.26, colsPerCity: 4, rows: 9, y0: 0.6,
  cities: ["BOSTON", "NEW YORK", "CHICAGO", "DALLAS", "LOS ANGELES", "SAN FRANCISCO"],
  table: [0, 0.9, -0.9] as [number, number, number],
  airSack: [2.6, 0, -1.1] as [number, number, number],
};
/** centre of a city's pigeonhole group at the wall face, `row` counted from the bottom */
export const mailSlot = (city: string, row = 4): [number, number, number] => {
  const i = MAIL.cities.indexOf(city);
  if (i < 0) throw new Error(`mailSlot: unknown city "${city}"`);
  const x = -(MAIL.cities.length * MAIL.colsPerCity * MAIL.cellW) / 2 + (i + 0.5) * MAIL.colsPerCity * MAIL.cellW;
  return [x, MAIL.y0 + (row + 0.5) * MAIL.cellH, MAIL.wallZ];
};
/** cockpit: captain's seat (seated actor stands here at floor level, facing 1) */
export const COCKPIT = { seat: [-0.35, 0, 0.1] as [number, number, number], tray: [0.05, 0.72, 0.5] as [number, number, number] };
/** plane cabin: aisle along z at x = 0, seat pairs centred at x = +-seatX, row z positions */
export const CABIN = { seatX: 1.05, seatY: 0.48, pitch: 1.5, rows: [0.6, -0.9, -2.4, -3.9, -5.4, -6.9] };

/** cliff top: picnic cloth centre, seats (sitter stands here, boulder just behind), plinths, outcrop, tree; cliff edge z */
export const CLIFF = {
  edgeZ: -6,
  cloth: [0, 0, 0.3] as [number, number, number],
  seatLeft: [-0.55, 0, 0.3] as [number, number, number],
  seatRight: [0.6, 0, 0.3] as [number, number, number],
  princessRock: [-1.5, 0, -1.3] as [number, number, number],
  plinths: [[1.3, 0, -1.6], [1.8, 0, -1.6], [2.3, 0, -1.6]] as [number, number, number][],
  plinthY: 0.9,
  outcrop: [-2.6, 0, -4.5] as [number, number, number],
  tree: [3.4, 0, -4.9] as [number, number, number],
};

/** city: wall line z, gate x half-width, well; the plain commander spot; the alley lamp and bill spot */
export const CITY = {
  wallZ: -6,
  well: [-3, 0, 4] as [number, number, number],
  wallSeat: [4.4, 6, -5.6] as [number, number, number],
  kneel: [-1.2, 0, 1.5] as [number, number, number],
  sweep: [0, 0, -3.2] as [number, number, number],
  commander: [3.5, 0, -42] as [number, number, number],
};

/** dark alley: half lane width, the street lamp (arm end 0.3 m toward -x) and the spot of light on the ground */
export const ALLEY = { halfWidth: 1.5, lamp: [0.6, 3.2, -1] as [number, number, number], bill: [0, 0, 0] as [number, number, number] };

/** casino (casino_booth, casino_doors): desk top y, leather chair, monitor wall face x, centre screen, staff door, front glass doors (z), push-bar side of the right leaf */
export const BOOTH = { deskY: 0.78, chair: [0.35, 0, 0.45] as [number, number, number], wallX: -1.7, screen: [-1.69, 1.6, 0.9] as [number, number, number], glassZ: -1.6 };
export const CASINO = { staffDoor: [-4.4, 0, -13] as [number, number, number], doorZ: -13, door: [0.66, 0, -13] as [number, number, number], aisle: -11 };
/** vault set: gold floor logo (vault only), the CCTV corner camera, round door z; the replica's film camera on a tripod */
export const VAULT = { logo: [0, 0, -1.5] as [number, number, number], cctv: [2.4, 2.8, -5.6] as [number, number, number], doorZ: -6, front: 3 };
export const REPLICA = { camera: [1.4, 0, 6.2] as [number, number, number], table: [-4.8, 0, 4.6] as [number, number, number] };
/** getaway van interior: benches at x +-0.65, rear windows at z -2.2 */
export const VAN = { benchX: 0.45, rearZ: -2.2 };

/** tower base: near pier's front corner, far pier corner, bolt plate, rust, axis z, café kiosk and tables [x,z] */
export const TOWER = { pier: [-2.4, 0, -1.2] as [number, number, number], pierR: [38.4, 0, -1.2] as [number, number, number], bolt: [-2.3, 1.3, -1.0] as [number, number, number], rust: [-3, 6, -3] as [number, number, number], axisZ: -22, kiosk: [7.5, 0, -0.5] as [number, number, number], cafeA: [5.6, 3.0] as [number, number], cafeB: [7.0, 1.6] as [number, number], cafeChairs: [[5.0, 3.0, 1], [6.2, 3.0, -1], [6.75, 1.15, 1]] as [number, number, number][] };
/** hotel salon: room x -4.5..4.5, z -5..3; long table x 0.6, z -3.6..0.6; doors x 3.0 on the back wall */
export const SALON = { x0: -4.5, x1: 4.5, z0: -5, z1: 3, h: 4.2, deskX: -2.2, deskZ: -3.35, deskSeatZ: -4.45, seatL: -0.45, seatR: 1.65, winL: -2.6, winR: 0.6, doorX: 3.0, tableX: 0.6, tableZ0: -3.6, tableZ1: 0.6, tableY: 0.76 };
/** harbour: dock edge z, ship hull side z, lower deck rail */
export const HARBOUR = { dockZ: -3.5, hullZ: -4.2, railY: 4.2, railAt: [0.4, 4.2, -4.6] as [number, number, number] };

/** phulera panchayat yard (doom_lands_in_phulera): road z 0.5..4.5, yard z -5.5..0.5, office front wall z -5.5 (x -5..5),
 *  table and three red plastic chairs (seated actors stand at the chair points at floor level), tank stand, neem, pump, streetlight */
export const PHULERA = {
  roadMark: [0, 0, 1.4] as [number, number, number],
  table: [0, 0.75, -1.4] as [number, number, number],
  tableSize: [0.95, 0.6] as [number, number],
  chairSachiv: [0, 0, -2.0] as [number, number, number],
  chairPradhan: [-0.8, 0, -1.3] as [number, number, number],
  chairVikas: [0.8, 0, -1.5] as [number, number, number],
  seatY: 0.47,
  officeZ: -5.5,
  tank: [4.5, 0, -9] as [number, number, number],
  tankTop: [4.5, 11, -9] as [number, number, number],
  neem: [-4.8, 0, -2.5] as [number, number, number],
  pump: [-2.8, 0, -0.6] as [number, number, number],
  streetlight: [2.0, 0, 0.9] as [number, number, number],
  peepal: [4.5, 0, 10] as [number, number, number],
  houses: [[-7, 0, 13], [8, 0, 16]] as [number, number, number][],
};

/** haveli courtyard (voldemort_in_mirzapur): courtyard z -2.4..6, veranda floor y 0.3 (z -2.4..-5.3) behind three cusped arches at
 *  z -2.6, gallery floor y 3.6; the armchair (a seated actor stands at `chair`), the tea table top, two piles of rolled
 *  carpets, the gym corner, the tulsi planter; `hover` is where the flying carpet floats */
export const HAVELI = {
  apparate: [-0.3, 0, 1.0] as [number, number, number],
  floorY: 0.3,
  arcadeZ: -2.6,
  galleryY: 3.6,
  chair: [0, 0.3, -3.9] as [number, number, number],
  tableTop: [0.7, 0.86, -3.62] as [number, number, number],
  pillar: [-1.2, 0, -2.1] as [number, number, number],
  planter: [2.05, 0, -1.8] as [number, number, number],
  tulsi: [1.32, 0, -1.1] as [number, number, number],
  gym: [3.3, 0, 1.4] as [number, number, number],
  rack: [4.25, 0, 0.35] as [number, number, number],
  carpetsL: [-1.4, 0.3, -4.5] as [number, number, number],
  carpetsR: [1.5, 0.3, -4.5] as [number, number, number],
  hover: [0.45, 2.35, -1.7] as [number, number, number],
  gateZ: 6.1,
};

/** mom_house (indian_mom_6am): bedroom x -2..2, z -3..1.5 (open toward +Z for the camera), ceiling 2.8; hallway z -3..-4.4
 *  along x -4..4; kitchen x -0.6..2.6, z -4.4..-7. Bedroom door and kitchen door both at x 0.9 (0.95 x 2.1 m), so the
 *  stove sits on the bedroom door's line of sight. Bed x 0.6..2.0, z -1.0..1.0 (top 0.46). */
export const HOUSE = {
  door: { x: 0.9, z: -3, w: 0.95, h: 2.1 }, hallZ: -4.4, kitchenZ: -7, ceil: 2.8, bedY: 0.46,
  clock: [0.9, 2.45, -2.93] as [number, number, number], calendar: [-0.4, 1.6, -2.93] as [number, number, number],
  stove: [0.9, 0.86, -6.65] as [number, number, number], balcony: [2.2, 0.25, -11] as [number, number, number],
  rackX: -0.3, counterY: 0.86,
};

export const ANCHORS: Record<string, [number, number, number]> = {
  sign: [0, 0, 0],
  porch_chair: [PORCH_AT.x + CHAIR.x, DECK_Y, PORCH_AT.z + CHAIR.z],
  porch_deck: [PORCH_AT.x, DECK_Y, PORCH_AT.z + 1.4],
  porch_steps: [PORCH_AT.x + 0.55, 0, PORCH_AT.z + 3.6],
  /** next-door porch (state.neighbor): deck, its doormat at the top of the steps, its steps */
  neighbor_deck: [NEIGHBOR.x, DECK_Y, NEIGHBOR.z + 1.4],
  neighbor_mat: [NEIGHBOR.x + 0.55, DECK_Y, NEIGHBOR.z + 2.2],
  neighbor_steps: [NEIGHBOR.x + 0.55, 0, NEIGHBOR.z + 3.6],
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
  /** bank lobby: customer at the first teller window, the teller behind it */
  bank_window: [BANK.counterX - 0.45, 0, BANK.windows[0]],
  bank_teller: [BANK.counterX + 0.6, 0, BANK.windows[0]],
  /** fbi office: standing behind the desk */
  fbi_desk: [0.15, 0, FBI.deskZ - 0.75],
  /** mailroom: behind the sorting table, in front of the pigeonholes */
  mail_table: [0.3, 0, MAIL.table[2] - 0.75],
  mail_wall: [-0.9, 0, MAIL.wallZ + 0.55],
  /** plane cabin: aisle, and the window seat of row 1 (left side) */
  cabin_aisle: [0, 0, -3],
  cabin_seat: [-CABIN.seatX - 0.34, 0, CABIN.rows[0]],
  /** cliff top */
  cloth: CLIFF.cloth,
  seat_left: CLIFF.seatLeft,
  seat_right: CLIFF.seatRight,
  princess_rock: CLIFF.princessRock,
  outcrop: CLIFF.outcrop,
  /** city wall and plain; dark alley */
  wall_seat: CITY.wallSeat,
  kneel_spot: CITY.kneel,
  sweep_spot: CITY.sweep,
  commander_spot: CITY.commander,
  bill_spot: ALLEY.bill,
  /** tower base */
  tower_bolt: TOWER.bolt,
  tower_rust: TOWER.rust,
  limo_spot: [1.4, 0, -3.4],
  limo_exit: [-14, 0, -6],
  cafe_table_a: [TOWER.cafeA[0], 0, TOWER.cafeA[1]],
  cafe_table_b: [TOWER.cafeB[0], 0, TOWER.cafeB[1]],
  /** hotel salon */
  salon_desk: [SALON.deskX, 0, SALON.deskSeatZ], // behind the desk: the seated card (drawn 0.45 m toward the lens) stays behind its back edge
  salon_doors: [SALON.doorX, 0, -4.4],
  salon_head: [0.6, 0, -4.1],
  salon_seat_1: [SALON.seatL, 0, -2.8],
  salon_seat_2: [SALON.seatL, 0, -1.5],
  salon_seat_3: [SALON.seatL, 0, -0.2],
  salon_seat_4: [SALON.seatR, 0, -2.8],
  salon_seat_5: [SALON.seatR, 0, -1.5],
  salon_seat_6: [SALON.seatR, 0, -0.2],
  salon_phone: [3.8, 0, -2.6],
  /** harbour */
  ship_rail: HARBOUR.railAt,
  dock_lamp: [2.6, 0, 0.6],
  fish_crate: [-0.4, 0, 2.0],
  /** desert: where the thumper stands */
  thumper_spot: [-0.9, 0, 0],
  /** phulera */
  road_mark: PHULERA.roadMark,
  phulera_table: PHULERA.table,
  chair_sachiv: PHULERA.chairSachiv,
  chair_pradhan: PHULERA.chairPradhan,
  chair_vikas: PHULERA.chairVikas,
  streetlight: PHULERA.streetlight,
  tank_top: PHULERA.tankTop,
  /** haveli courtyard */
  apparate_spot: HAVELI.apparate,
  kaleen_chair: HAVELI.chair,
  munna_pillar: HAVELI.pillar,
  tulsi_spot: HAVELI.tulsi,
  haveli_gym: HAVELI.gym,
  /** mom_house */
  mirror_spot: [-1.0, 0, -0.45],
  bench_seat: [0.75, 0, 1.15],
  treadmill_side: [-0.55, 0, -1.9],
  doorway: [0.62, 0, -3.12],
  shoe_rack: [HOUSE.rackX, 0, -3.35],
  stove: HOUSE.stove,
  balcony: HOUSE.balcony,
};
