// Assembles a whole location. Farm layout (metres, default camera looks toward -Z):
//   sign (0,0,0) · cottage (7.5,0,-9.5) with porch to z=-4 · front fence z=-0.3 · windmill (13,0,-15)
//   barn (-13,0,-22) · back fence z=-8 · trees z=-30..-45 · hills 90..190 m · dig field x -18..18, z -2..25
import * as THREE from "three";
import { Mats, Piece, WorldCtx, box, shadowed } from "./materials";
import { buildGround, Lawn } from "./Ground";
import { buildHoles } from "./DigHoles";
import { Hole, scatter, Zone } from "./holes";
import { buildCottage } from "./Cottage";
import { buildPorch } from "./Porch";
import { buildPicketFence, buildRailFence } from "./Fences";
import { buildSunflowers, rowSpots } from "./Sunflowers";
import { buildCorn } from "./Corn";
import { buildPumpkins } from "./Pumpkins";
import { buildTrees } from "./Trees";
import { buildHills } from "./Hills";
import { buildClouds } from "./Clouds";
import { buildBackdrop } from "./Backdrop";
import { buildWindmill } from "./Windmill";
import { buildBarn } from "./Barn";
import { buildSign } from "./Sign";
import { buildTownSquare } from "./TownSquare";
import { buildTabletop } from "./Tabletop";
import { DECK_Y, NEIGHBOR, PORCH_AT } from "./anchors";
import { buildHab } from "./Hab";
import { buildMarsSurface } from "./MarsSurface";
import { buildMissionControl } from "./MissionControl";
import { buildBankLobby } from "./BankLobby";
import { buildFbiOffice } from "./FbiOffice";
import { buildMomHouse } from "./MomHouse";
import { buildTowerBase } from "./TowerBase";
import { buildHotelSalon } from "./HotelSalon";
import { buildHarbourNY } from "./HarbourNY";
import { buildMailroom } from "./Mailroom";
import { buildCockpit, buildPlaneCabin } from "./PlaneCabin";
import { buildCliffTop } from "./CliffTop";
import { buildCityWall } from "./CityWall";
import { buildVillage, VILLAGE_MODELS } from "./Village";
import { SET_MODELS } from "./models";
import { buildDarkAlley } from "./DarkAlley";
import { buildCasino, CASINO_CARDS } from "./Casino";
import { buildVault } from "./Vault";
import { buildGetawayVan } from "./GetawayVan";
import { buildDesert } from "./Desert";
import { buildPhulera } from "./Phulera";
import { buildHaveli } from "./Haveli";
import { buildFlatStage } from "./FlatStage";
import { buildInterrogationRoom } from "./InterrogationRoom";

export type LocationId = "casino_booth" | "casino_doors" | "vault" | "vault_replica" | "getaway_van" | "farm" | "porch" | "macro_ground" | "town_square" | "macro_tabletop" | "mars_surface" | "hab_interior" | "mission_control" | "bank_lobby" | "bank_lobby_b" | "fbi_office" | "mailroom" | "plane_cabin" | "cockpit" | "cliff_top" | "city_wall" | "city_plain" | "dark_alley" | "village_street" | "tower_base" | "hotel_salon" | "harbour_ny" | "desert" | "phulera" | "interrogation_room" | "bedroom" | "kitchen" | "hallway" | "haveli_courtyard";

/** `flat_<name>` is a drawn 2D place (FlatStage.ts) */
type SetId = `flat_${string}` | "casino" | "vault" | "vault_replica" | "getaway_van" | "farm" | "town_square" | "macro_tabletop" | "mars_surface" | "hab_interior" | "mission_control" | "bank_lobby" | "bank_lobby_b" | "fbi_office" | "mailroom" | "plane_cabin" | "cockpit" | "cliff_top" | "city" | "dark_alley" | "village_street" | "tower_base" | "hotel_salon" | "harbour_ny" | "desert" | "phulera" | "interrogation_room" | "mom_house" | "haveli_courtyard";
const OWN_SETS: SetId[] = ["town_square", "macro_tabletop", "mars_surface", "hab_interior", "mission_control", "bank_lobby", "bank_lobby_b", "fbi_office", "mailroom", "plane_cabin", "cockpit", "cliff_top", "city", "dark_alley", "village_street", "casino", "vault", "vault_replica", "getaway_van", "tower_base", "hotel_salon", "harbour_ny", "desert", "phulera", "interrogation_room", "mom_house", "haveli_courtyard"];
SET_MODELS.village_street = VILLAGE_MODELS;

/** library cards a set draws itself (preloaded with the episode textures) */
export const SET_CARDS: Record<string, string[]> = { casino: CASINO_CARDS };

export type LocationOpts = {
  signText?: string;
  priceText?: string;
  holes?: () => Hole[];
};

/** locations that share one 3D set */
export const setOf = (id: string): SetId => (id.startsWith("flat_") ? (id as SetId) : id === "city_wall" || id === "city_plain" ? "city" : id === "casino_booth" || id === "casino_doors" ? "casino" : id === "bedroom" || id === "kitchen" || id === "hallway" ? "mom_house" : OWN_SETS.includes(id as SetId) ? (id as SetId) : "farm");

const FARM_LAWNS: Lawn[] = [
  { x: 7.6, z: -8.2, rx: 7, rz: 5.6 },
  { x: 8, z: -1.0, rx: 5.6, rz: 1.6 },
  { x: -7, z: -9.2, rx: 10, rz: 2.4 },
  { x: -13, z: -21, rx: 8, rz: 6 },
  { x: 13, z: -15, rx: 4, rz: 4 },
  { x: -18, z: 6, rx: 4, rz: 10 },
  { x: 19, z: 8, rx: 4, rz: 12 },
];

const TUFT_KEEP_OUT: Zone[] = [
  { x: 0, z: 0, r: 1.6 },
  { x: 7.5, z: -6, r: 5.5 },
  { x: 7.5, z: -10, r: 6 },
];

const all = (pieces: Piece[]): Piece => {
  const root = new THREE.Group();
  for (const p of pieces) root.add(p.root);
  return { root, update: (ctx) => pieces.forEach((p) => p.update?.(ctx)) };
};

const at = (piece: Piece, x: number, y: number, z: number, ry = 0): Piece => {
  piece.root.position.set(x, y, z);
  piece.root.rotation.y = ry;
  return piece;
};

const when = (piece: Piece, test: (ctx: WorldCtx) => boolean): Piece => ({
  root: piece.root,
  update: (ctx) => {
    piece.root.visible = test(ctx);
    if (piece.root.visible) piece.update?.(ctx);
  },
});

const buildFarm = (mats: Mats, opts: LocationOpts): Piece => {
  const holes = opts.holes ?? (() => []);
  const harvestOnly = (p: Piece) => when(p, (c) => !!c.state.harvest);
  const corn = (x0: number, x1: number, z0: number, z1: number) => {
    const spots: [number, number][] = [];
    for (let x = x0; x <= x1; x += 1.0) for (let z = z0; z <= z1; z += 0.5) if (Math.hypot(x, z) > 2.6) spots.push([x, z]);
    return spots;
  };
  const sunflowersLow = all([
    buildSunflowers(mats, [...rowSpots(4, -1.2, 6.4, -1.2), ...rowSpots(7.9, -1.2, 11, -1.2)], 3),
    buildSunflowers(mats, rowSpots(-10, -8.5, -4, -8.5), 5),
  ]);
  const tall = all([buildSunflowers(mats, [...rowSpots(-10, -7.4, -3.5, -7.4, 0.5), ...rowSpots(-14, -3, -14, 9, 0.6)], 8)]);
  tall.root.scale.y = 1.35;
  return all([
    buildGround(mats, { lawns: FARM_LAWNS, holes, tufts: 420, keepOut: TUFT_KEEP_OUT }),
    buildHoles(mats, holes),
    buildSign(mats, opts.signText ?? "NO TREASURE\nBURIED HERE"),
    at(buildCottage(mats), 7.5, 0, -9.5),
    at(buildPorch(mats, opts.priceText), PORCH_AT.x, 0, PORCH_AT.z),
    buildRailFence(mats, [
      [[3.4, -0.3], [6.5, -0.3]],
      [[7.6, -0.3], [12, -0.3], [12, -6]],
      [[-16, -8], [2, -8]],
    ]),
    sunflowersLow,
    at(buildWindmill(mats), 13, 0, -15),
    at(buildBarn(mats), -13, 0, -22, 0.18),
    buildPumpkins(mats, [[-3.6, 0, -7.5, 0.28], [-3.1, 0, -7.2, 0.18], [11.4, 0, -4.6, 0.32], [-10.6, 0, -19, 0.35]]),
    buildTrees(mats, [
      [-26, -32, 8], [-19, -38, 7], [-9, -34, 6.5], [-2, -42, 8], [6, -36, 6], [15, -40, 9], [24, -33, 7], [33, -24, 8],
      [-33, -20, 9], [-30, -4, 7], [29, -6, 6.5], [-28, 14, 6], [30, 16, 8], [18.5, -21, 5.5], [-21, -13, 5],
    ]),
    buildHills(mats),
    buildClouds(),
    buildBackdrop(mats, "farm_backdrop", 230, 34), // land tops out about 7 deg up, behind the hills
    harvestOnly(buildCorn(mats, [...corn(-12, -3, -2, 12), ...corn(3, 5, 1, 12)])),
    harvestOnly(buildPumpkins(mats, scatter({ x: [-2.6, 2.6], z: [-6, 12] }, 26, 0.9, [{ x: 0, z: 0, r: 1.8 }], 29).map(([x, z], i) => [x, 0, z, 0.16 + (i % 4) * 0.06] as [number, number, number, number]))),
    harvestOnly(tall),
    when(buildNeighbor(mats), (c) => !!c.state.neighbor),
  ]);
};

/** next-door cottage and porch, a doormat on that porch, a red mailbox by our own porch steps */
const buildNeighbor = (mats: Mats): Piece => {
  const extra = new THREE.Group();
  box(extra, mats.flat("#7a4a2a"), 0.8, 0.025, 0.5, NEIGHBOR.x + 0.55, DECK_Y + 0.012, NEIGHBOR.z + 2.2);
  const [mx, , mz] = NEIGHBOR.mailbox;
  box(extra, mats.textured("tex_wood_planks", "#6a4a32"), 0.09, 1.05, 0.09, mx, 0.525, mz);
  const red = mats.flat("#c8282a", { roughness: 0.5 });
  box(extra, red, 0.3, 0.26, 0.5, mx, 1.18, mz);
  const lid = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.15, 0.5, 16, 1, false, 0, Math.PI), red);
  lid.rotation.x = Math.PI / 2;
  lid.rotation.y = Math.PI / 2;
  lid.position.set(mx, 1.31, mz);
  extra.add(lid);
  box(extra, mats.flat("#1a1a1a"), 0.2, 0.03, 0.02, mx, 1.22, mz + 0.26);
  box(extra, mats.flat("#e8c040"), 0.03, 0.2, 0.06, mx + 0.17, 1.3, mz - 0.1);
  return all([
    at(buildCottage(mats), NEIGHBOR.x, 0, NEIGHBOR.z - 3),
    at(buildPorch(mats, "FRESH\nEGGS"), NEIGHBOR.x, 0, NEIGHBOR.z),
    { root: shadowed(extra) },
  ]);
};

const buildSquare = (mats: Mats): Piece =>
  all([
    buildGround(mats, {
      base: "tex_cobblestone",
      lawns: [
        { x: -9.5, z: -1.5, rx: 5.5, rz: 5.5 },
        { x: 9.5, z: -1.5, rx: 5.5, rz: 5.5 },
        { x: 0, z: -6.6, rx: 12, rz: 2.4 },
        { x: -12, z: 12, rx: 7, rz: 8 },
        { x: 12, z: 12, rx: 7, rz: 8 },
      ],
      tufts: 0,
    }),
    buildTownSquare(mats),
    buildTrees(mats, [[-20, -22, 8], [-10, -27, 7], [4, -30, 9], [16, -24, 7.5], [25, -16, 8], [-26, -8, 7]]),
    buildHills(mats),
    buildClouds(),
    buildBackdrop(mats, "town_square_backdrop", 230, 44),
  ]);

/** the set plus a painted `<location>_backdrop` of any location id that maps to it, unless the set placed its own */
export const buildLocation = (mats: Mats, id: string, opts: LocationOpts = {}): Piece => {
  const p = buildSet(mats, id, opts);
  if (p.root.getObjectByName("backdrop")) return p;
  const set = setOf(id);
  const bd = [...mats.bank.keys()].find((k) => k.endsWith("_backdrop") && setOf(k.slice(0, -9)) === set);
  return bd ? all([p, buildBackdrop(mats, bd)]) : p;
};

const buildSet = (mats: Mats, id: string, opts: LocationOpts): Piece => {
  const set = setOf(id);
  if (set.startsWith("flat_")) return buildFlatStage(mats, set);
  if (set === "town_square") return buildSquare(mats);
  if (set === "macro_tabletop") return buildTabletop(mats);
  if (set === "mars_surface") return buildMarsSurface(mats);
  if (set === "hab_interior") return buildHab(mats);
  if (set === "mission_control") return buildMissionControl(mats);
  if (set === "bank_lobby") return buildBankLobby(mats);
  if (set === "bank_lobby_b") return buildBankLobby(mats, true);
  if (set === "fbi_office") return buildFbiOffice(mats);
  if (set === "mailroom") return buildMailroom(mats);
  if (set === "plane_cabin") return buildPlaneCabin(mats);
  if (set === "cockpit") return buildCockpit(mats);
  if (set === "cliff_top") return buildCliffTop(mats);
  if (set === "city") return buildCityWall(mats);
  if (set === "dark_alley") return buildDarkAlley(mats);
  if (set === "village_street") return buildVillage(mats);
  if (set === "tower_base") return buildTowerBase(mats);
  if (set === "hotel_salon") return buildHotelSalon(mats);
  if (set === "harbour_ny") return buildHarbourNY(mats);
  if (set === "casino") return buildCasino(mats);
  if (set === "vault") return buildVault(mats);
  if (set === "vault_replica") return buildVault(mats, true);
  if (set === "getaway_van") return buildGetawayVan(mats);
  if (set === "desert") return buildDesert(mats);
  if (set === "phulera") return buildPhulera(mats);
  if (set === "haveli_courtyard") return buildHaveli(mats);
  if (set === "interrogation_room") return buildInterrogationRoom(mats);
  if (set === "mom_house") return buildMomHouse(mats);
  return buildFarm(mats, opts);
};
