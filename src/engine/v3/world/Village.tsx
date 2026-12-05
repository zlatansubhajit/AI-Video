// Village street (KayKit Medieval Hexagon, CC0): a cobbled street along x at z = 0, a row of houses behind it
// (z = -9, tavern, smithy, church...) and a second row across it (z = +11) for reverse shots, the well in the street,
// barrels, crates, sacks and a cart by the doors, fences and trees between the houses, hills and clouds beyond.
// The kit is miniature: props x4.3, buildings x6.5 bring them to metres.
import * as THREE from "three";
import { Mats, Piece, rng } from "./materials";
import { put } from "./models";
import { buildGround } from "./Ground";
import { buildHills } from "./Hills";
import { buildClouds } from "./Clouds";

const K = "kaykit_medieval_";
const P = 4.3, B = 6.5;

/** street anchors for staging (WORLD.md) */
export const VILLAGE = {
  well: [3.5, 0, -2.6] as const,
  tavernDoor: [-7, 0, -5.2] as const,
  smithyDoor: [7, 0, -5.2] as const,
  churchDoor: [21, 0, -5.2] as const,
};

/** back row (faces +z, the street) then front row (faces -z): [model, x] */
const BACK: [string, number][] = [["building_home_a_red", -21], ["building_home_b_red", -14], ["building_tavern_red", -7], ["building_home_a_red", 0], ["building_blacksmith_red", 7], ["building_home_b_red", 14], ["building_church_red", 21]];
const FRONT: [string, number][] = [["building_home_b_red", -18], ["building_market_red", -8], ["building_home_a_red", 2], ["building_windmill_red", 12], ["building_home_b_red", 22]];

const PROPS = ["barrel", "crate_a_big", "crate_b_small", "sack", "wheelbarrow", "bucket_water", "crate_long_a", "pallet", "resource_lumber"];
const TREES = ["tree_single_a", "tree_single_b", "trees_a_medium", "trees_b_medium"];

export const VILLAGE_MODELS = [...new Set([...BACK, ...FRONT].map(([m]) => m)), "building_well_red", "tent", ...PROPS, ...TREES].map((m) => K + m);

export const buildVillage = (mats: Mats): Piece => {
  const root = new THREE.Group();
  const M = mats.models, r = rng(23);
  for (const [m, x] of BACK) put(root, M, K + m, x, -9, 0, B);
  for (const [m, x] of FRONT) put(root, M, K + m, x, 11, 180, B);
  put(root, M, K + "building_well_red", VILLAGE.well[0], VILLAGE.well[2], 20, B * 0.55);
  put(root, M, K + "tent", -11.5, -3.4, 0, P * 2.2); // market stall
  // clutter by the back-row doors, never in the middle of the street (actors walk there)
  for (const [, x] of BACK) {
    for (let i = 0; i < 3; i++) {
      const side = r() < 0.5 ? -1 : 1;
      put(root, M, K + PROPS[Math.floor(r() * PROPS.length)], x + side * (2.2 + r() * 1.2), -4.6 - r() * 1.4, r() * 360, P);
    }
  }
  // trees in the gaps between houses (the kit fences pivot on a hex edge, so they are left out)
  for (let i = 0; i + 1 < BACK.length; i++) {
    const gx = (BACK[i][1] + BACK[i + 1][1]) / 2;
    put(root, M, K + TREES[i % 2], gx, -12.5 - r() * 2, r() * 360, B * 0.9);
  }
  for (let i = 0; i < 14; i++) put(root, M, K + TREES[2 + (i % 2)], -40 + i * 6 + r() * 3, -26 - r() * 10, r() * 360, B * (0.55 + r() * 0.25));
  const ground = buildGround(mats, {
    base: "tex_cobblestone",
    lawns: [
      { x: 0, z: -16, rx: 48, rz: 9 },
      { x: 0, z: 19, rx: 48, rz: 6 },
    ],
    tufts: 0,
  });
  const hills = buildHills(mats), clouds = buildClouds();
  root.add(ground.root, hills.root, clouds.root);
  return {
    root,
    update: (ctx) => {
      ground.update?.(ctx);
      hills.update?.(ctx);
      clouds.update?.(ctx);
    },
  };
};
