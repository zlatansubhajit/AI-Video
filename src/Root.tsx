import React from "react";
import { Composition } from "remotion";
import { BridgeShort, BRIDGE_FRAMES } from "./videos/bridge/Bridge";
import { DancingBridgeShort, DANCING_BRIDGE_FRAMES } from "./episodes/bridge/Bridge";
import { DancingBridgeFast, FAST_TOTAL_FRAMES } from "./episodes/bridge/BridgeFast";
import { EPISODES, PLATES } from "./episodes";
import { EpisodeVideo } from "./engine/composition/Episode";
import { PlateCapture, PlateDepth } from "./engine/plate/capture";
import { PLATE_HEIGHT, PLATE_WIDTH } from "./engine/plate/types";
import { preloadFarmValleyAssets } from "./engine/stages/FarmValleyStage";
import {
  NoTreasureSign,
  NO_TREASURE_SIGN_FRAMES,
} from "./episodes/no_treasure_sign";
import { V3PoseTest } from "./engine/v3/qa/PoseTest";
import { V3StyleTest, V3WorldTest } from "./engine/v3/qa/WorldTests";
import { V3CrowdAtlasBake, crowdBakeMetadata } from "./engine/v3/cutout/CrowdAtlasBake";
import { EpisodeV3 } from "./engine/v3/episode/EpisodeV3";
import { V3_EPISODES } from "./engine/v3/episode/registry";

// Warm the farm .glb cache before Remotion starts rendering frames.
preloadFarmValleyAssets();

// A v3 episode replaces the older composition of the same id.
const v3Has = (id: string) => V3_EPISODES.some((d) => d.id === id);

export const Root: React.FC = () => {
  return (
    <>
      {/* v3 QA stills */}
      <Composition id="V3StyleTest" component={V3StyleTest} durationInFrames={1} fps={30} width={1080} height={1920} />
      <Composition id="V3WorldTest" component={V3WorldTest} durationInFrames={5} fps={30} width={1080} height={1920} />
      <Composition id="V3PoseTest" component={V3PoseTest} durationInFrames={90} fps={30} width={1080} height={1920} />
      <Composition id="V3CrowdAtlasBake" component={V3CrowdAtlasBake} durationInFrames={1} fps={30} width={2048} height={3456} calculateMetadata={crowdBakeMetadata} />
      {/* v3 episodes (src/engine/v3/episode/registry.ts): final and draft */}
      {V3_EPISODES.map((def) => (
        <React.Fragment key={def.id}>
          <Composition id={def.id} component={EpisodeV3} durationInFrames={def.timeline.total_frames} fps={30} width={1080} height={1920} defaultProps={{ def }} />
          <Composition id={`${def.id}Draft`} component={EpisodeV3} durationInFrames={def.timeline.total_frames} fps={30} width={540} height={960} defaultProps={{ def }} />
        </React.Fragment>
      ))}
      {/* "No Treasure Buried Here" (faceless-video-v2) — 17 beats, 70.2s */}
      {v3Has("no-treasure-sign") ? null : (
        <>
          <Composition
            id="no-treasure-sign"
            component={NoTreasureSign}
            durationInFrames={NO_TREASURE_SIGN_FRAMES}
            fps={30}
            width={1080}
            height={1920}
          />
          <Composition
            id="no-treasure-signDraft"
            component={NoTreasureSign}
            durationInFrames={NO_TREASURE_SIGN_FRAMES}
            fps={30}
            width={540}
            height={960}
          />
        </>
      )}
      {/* 15-second fast edition: 450 frames (~2-5 min render) */}
      <Composition
        id="DancingBridgeFast"
        component={DancingBridgeFast}
        durationInFrames={FAST_TOTAL_FRAMES}
        fps={30}
        width={1080}
        height={1920}
      />
      {/* Full 67-second story edition: 2025 frames */}
      <Composition
        id="DancingBridgeShort"
        component={DancingBridgeShort}
        durationInFrames={DANCING_BRIDGE_FRAMES}
        fps={30}
        width={1080}
        height={1920}
      />
      {/* Real draft tiers: the composition size drives the WebGL buffer. */}
      <Composition
        id="DancingBridgeDraft"
        component={DancingBridgeShort}
        durationInFrames={DANCING_BRIDGE_FRAMES}
        fps={30}
        width={540}
        height={960}
      />
      <Composition
        id="DancingBridgeFastDraft"
        component={DancingBridgeFast}
        durationInFrames={FAST_TOTAL_FRAMES}
        fps={30}
        width={540}
        height={960}
      />
      <Composition
        id="BridgeShort"
        component={BridgeShort}
        durationInFrames={BRIDGE_FRAMES}
        fps={30}
        width={1080}
        height={1920}
      />
      {/* Manifest episodes: add a folder under src/episodes and it appears here. */}
      {EPISODES.map((ep) => (
        <React.Fragment key={ep.id}>
          <Composition
            id={ep.id}
            component={EpisodeVideo}
            durationInFrames={ep.frames}
            fps={ep.fps ?? 30}
            width={ep.width ?? 1080}
            height={ep.height ?? 1920}
            defaultProps={{ episode: ep }}
          />
          <Composition
            id={`${ep.id}Draft`}
            component={EpisodeVideo}
            durationInFrames={ep.frames}
            fps={ep.fps ?? 30}
            width={540}
            height={960}
            defaultProps={{ episode: ep }}
          />
        </React.Fragment>
      ))}
      {/* Plate captures: colour through the normal renderer, depth through an
          override material. scripts/plates.mjs writes both into public/plates. */}
      {PLATES.map((p) => (
        <React.Fragment key={p.id}>
          <Composition
            id={`plate-${p.id}-color`}
            component={PlateCapture}
            durationInFrames={1}
            fps={30}
            width={PLATE_WIDTH}
            height={PLATE_HEIGHT}
            defaultProps={{ spec: p.spec }}
          />
          <Composition
            id={`plate-${p.id}-depth`}
            component={PlateDepth}
            durationInFrames={1}
            fps={30}
            width={PLATE_WIDTH}
            height={PLATE_HEIGHT}
            defaultProps={{ spec: p.spec }}
          />
        </React.Fragment>
      ))}
    </>
  );
};
