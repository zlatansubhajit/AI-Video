// QA still: every action of the rig, one per cell, at a chosen point of its cycle (frame = local time).
//   npx remotion still ./build/site V3PoseTest out.png --frame=7
import React, { useMemo } from "react";
import * as THREE from "three";
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import { useV3Assets, V3Assets } from "../episode/useAssets";
import { CutoutRig, characterTextures, featureTextures } from "../cutout/Cutout2D";
import { poseFor } from "../cutout/poses";
import { faceAt, ExprName } from "../cutout/face";
import { applyCardLight, LIGHTS3 } from "../world/lights";
import type { ActionName, CharacterDef } from "../cutout/types";

type Cell = { action: ActionName; card: string; prop?: string; expr: ExprName; mask?: string; facing?: -1 | 0 | 1 };

const CELLS: Cell[] = [
  { action: "idle", card: "farmer", expr: "smug", facing: 0 },
  { action: "walk", card: "lady_red", expr: "neutral" },
  { action: "sneak", card: "banker", expr: "scared", prop: "prop_lantern" },
  { action: "dig", card: "neighbor_redcap", expr: "determined", prop: "prop_shovel" },
  { action: "swing_pick", card: "bowler_man", expr: "effort", prop: "prop_pickaxe" },
  { action: "spoon_dig", card: "grandma", expr: "grin_teeth", prop: "prop_spoon" },
  { action: "hammer", card: "farmer", expr: "determined", prop: "prop_hammer" },
  { action: "shrug", card: "boater_gent", expr: "skeptical" },
  { action: "megaphone_yell", card: "banker", expr: "angry_yell", prop: "prop_megaphone" },
  { action: "lantern_hold", card: "kerchief_woman", expr: "small_surprise", prop: "prop_lantern" },
  { action: "tremble", card: "oldman_bald", expr: "shock" },
  { action: "sit_rock", card: "farmer", expr: "happy_closed" },
  { action: "count_coins", card: "farmer", expr: "calm_closed", prop: "prop_coin" },
  { action: "plow_push", card: "farmer", expr: "tired" },
  { action: "unmask", card: "farmer", expr: "scheming", prop: "prop_paintbrush_yellow", mask: "sack_mask_head" },
  { action: "point", card: "farmer", expr: "wink" },
  { action: "wave", card: "kid_ginger", expr: "yell_happy" },
  { action: "cheer", card: "hooded", expr: "neutral" },
  { action: "peek", card: "neighbor_greencap", expr: "small_surprise" },
  { action: "crouch", card: "banker", expr: "sad_cry" },
  { action: "hands_back", card: "girl_pigtails", expr: "dizzy", facing: -1 },
  { action: "carry", card: "blacksmith", expr: "grin_teeth", prop: "prop_rake", facing: -1 },
  { action: "idle", card: "bonnet_woman", expr: "neutral" },
  { action: "idle", card: "flatcap_man", expr: "smug", facing: -1 },
];
const COLS = 4;
const CW = 2.5, CH = 2.6;

const Scene: React.FC<{ assets: V3Assets }> = ({ assets }) => {
  const frame = useCurrentFrame();
  const { height } = useVideoConfig();
  const { camera, scene } = useThree();
  const defs = useMemo<CharacterDef[]>(() => CELLS.map((c) => ({ card: c.card, mask: c.mask })), []);
  const rigs = useMemo(() => defs.map((d) => new CutoutRig(d, assets.set, assets.bank)), [defs, assets]);
  const rows = Math.ceil(CELLS.length / COLS);

  const cam = camera as THREE.PerspectiveCamera;
  cam.fov = 20;
  const worldH = rows * CH + 0.3;
  const dist = worldH / 2 / Math.tan((cam.fov * Math.PI) / 360);
  cam.position.set(0, worldH / 2 - 0.1, dist);
  cam.lookAt(0, worldH / 2 - 0.1, 0);
  cam.near = 1;
  cam.far = 200;
  cam.layers.enable(3);
  cam.updateProjectionMatrix();
  scene.background = new THREE.Color("#9fb6c8");
  applyCardLight(LIGHTS3.day);

  CELLS.forEach((c, i) => {
    const x = ((i % COLS) - (COLS - 1) / 2) * CW;
    const y = (rows - 1 - Math.floor(i / COLS)) * CH + 0.12;
    const rig = rigs[i];
    const seed = i + 1;
    const pose = poseFor(c.action, frame, seed, rig.geom, c.action === "megaphone_yell" ? { pumps: [4] } : {}, frame * 0.06);
    rig.update({
      position: new THREE.Vector3(x - 0.15, y, 0),
      facing: c.facing ?? 1,
      camera: { position: new THREE.Vector3(x - 0.15, y, 100) } as THREE.Camera,
      pose,
      face: faceAt([{ frame: 0, expr: c.expr }], frame, seed),
      masked: !!c.mask,
      prop: c.prop,
      look: 0,
      blob: 0.35,
      renderHeight: height,
    });
  });

  return (
    <>
      <directionalLight position={[-4, 6, 5]} intensity={2} />
      <hemisphereLight args={["#ffffff", "#888888", 1]} />
      {rigs.map((r, i) => (
        <primitive key={i} object={r.root} dispose={null} />
      ))}
    </>
  );
};

export const V3PoseTest: React.FC = () => {
  const { width, height } = useVideoConfig();
  const assets = useV3Assets(undefined, (set) => [
    ...CELLS.flatMap((c) => characterTextures({ card: c.card, mask: c.mask }, set)),
    ...CELLS.flatMap((c) => (c.prop ? [c.prop] : [])),
    ...featureTextures(set),
  ]);
  if (!assets) return null;
  return (
    <AbsoluteFill style={{ background: "#9fb6c8" }}>
      <ThreeCanvas width={width} height={height} flat gl={{ antialias: true }} camera={{ fov: 20 }}>
        <Scene assets={assets} />
      </ThreeCanvas>
    </AbsoluteFill>
  );
};
