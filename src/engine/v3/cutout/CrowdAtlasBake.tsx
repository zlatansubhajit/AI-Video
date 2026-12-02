// Still composition: every library outfit doing every work cycle, orthographic, transparent, day tint.
//   python3 scripts/v3/bake_crowd.py      (renders public/assets/v3/lib/crowd_atlas.png + crowd_atlas.json)
import React, { useMemo } from "react";
import * as THREE from "three";
import { AbsoluteFill, CalculateMetadataFunction, useVideoConfig } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import layout from "./crowdLayout.json";
import { loadAssetSet } from "./manifest";
import { CutoutRig, characterTextures, featureTextures } from "./Cutout2D";
import { poseFor } from "./poses";
import { faceAt, ExprName } from "./face";
import { useV3Assets, V3Assets } from "../episode/useAssets";
import { applyCardLight, LIGHTS3 } from "../world/lights";
import type { ActionName, AssetSet } from "./types";

export const outfitsOf = (set: AssetSet) => Object.keys(set.assets).filter((id) => set.assets[id].kind === "bust").sort();

export const crowdBakeMetadata: CalculateMetadataFunction<Record<string, unknown>> = async () => {
  const set = await loadAssetSet();
  return { width: layout.cols * layout.cellPx[0], height: Math.max(1, outfitsOf(set).length) * layout.cellPx[1] };
};

const FACES: ExprName[] = ["determined", "effort", "neutral", "grin_teeth"];

const Scene: React.FC<{ assets: V3Assets }> = ({ assets }) => {
  const { height } = useVideoConfig();
  const { camera, gl } = useThree();
  const outfits = useMemo(() => outfitsOf(assets.set), [assets]);
  const [cw, ch] = layout.cellWorld;
  const W = layout.cols * cw, H = outfits.length * ch;

  const cam = camera as THREE.OrthographicCamera;
  cam.left = -W / 2;
  cam.right = W / 2;
  cam.top = H / 2;
  cam.bottom = -H / 2;
  cam.near = 0.1;
  cam.far = 100;
  cam.position.set(0, 0, 20);
  cam.lookAt(0, 0, 0);
  cam.layers.enable(3);
  cam.updateProjectionMatrix();
  gl.setClearColor(0x000000, 0);
  applyCardLight(LIGHTS3.day);

  const cells = useMemo(
    () =>
      outfits.flatMap((id, row) =>
        Object.entries(layout.actions).flatMap(([action, a]) =>
          Array.from({ length: a.count }, (_, k) => ({
            row,
            col: a.start + k,
            action: a.pose as ActionName,
            t: Math.floor((k * a.period) / a.count),
            dist: (k / a.count) * 2.6,
            prop: a.prop,
            rig: new CutoutRig({ card: id }, assets.set, assets.bank),
          })),
        ),
      ),
    [outfits, assets],
  );

  for (const c of cells) {
    const x = -W / 2 + (c.col + layout.pivot[0]) * cw;
    const y = H / 2 - (c.row + 1) * ch + layout.pivot[1] * ch;
    const position = new THREE.Vector3(x, y, 0);
    c.rig.update({
      position,
      facing: 1,
      camera: { position: new THREE.Vector3(x, y, 100) } as THREE.Camera,
      pose: poseFor(c.action, c.t, 0, c.rig.geom, {}, c.dist),
      face: faceAt([{ frame: 0, expr: FACES[c.row % FACES.length] }], 0, c.row),
      masked: false,
      prop: c.prop,
      look: 0,
      blob: 0,
      renderHeight: height,
    });
  }

  return (
    <>
      <directionalLight position={[-4, 6, 5]} intensity={2} />
      {cells.map((c, i) => (
        <primitive key={i} object={c.rig.root} dispose={null} />
      ))}
    </>
  );
};

export const V3CrowdAtlasBake: React.FC = () => {
  const { width, height } = useVideoConfig();
  const assets = useV3Assets(undefined, (set) => [
    ...outfitsOf(set).flatMap((id) => characterTextures({ card: id }, set)),
    ...Object.values(layout.actions).flatMap((a) => (a.prop ? [a.prop] : [])),
    ...featureTextures(set),
  ]);
  if (!assets) return null;
  return (
    <AbsoluteFill>
      <ThreeCanvas width={width} height={height} flat orthographic gl={{ antialias: true, alpha: true }} camera={{ position: [0, 0, 20] }}>
        <Scene assets={assets} />
      </ThreeCanvas>
    </AbsoluteFill>
  );
};
