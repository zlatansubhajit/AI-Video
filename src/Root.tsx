import React from "react";
import { Composition } from "remotion";
import { V3PoseTest } from "./engine/v3/qa/PoseTest";
import { TALK_FRAMES, V3TalkTest } from "./engine/v3/qa/TalkTest";
import { V3CamTest, V3StyleTest, V3WorldTest } from "./engine/v3/qa/WorldTests";
import { V3CrowdAtlasBake, crowdBakeMetadata } from "./engine/v3/cutout/CrowdAtlasBake";
import { EpisodeV3 } from "./engine/v3/episode/EpisodeV3";
import { LIGHT_DEMO_FRAMES, V4LightDemo, V4LightDemoBefore } from "./engine/v3/qa/LightDemo";
import { V3_EPISODES } from "./engine/v3/episode/registry";

export const Root: React.FC = () => {
  return (
    <>
      {/* v3 QA stills */}
      <Composition id="V3StyleTest" component={V3StyleTest} durationInFrames={1} fps={30} width={1080} height={1920} />
      <Composition id="V3WorldTest" component={V3WorldTest} durationInFrames={27} fps={30} width={1080} height={1920} />
      <Composition id="V3CamTest" component={V3CamTest} durationInFrames={600} fps={30} width={1080} height={1920} />
      <Composition id="V3PoseTest" component={V3PoseTest} durationInFrames={90} fps={30} width={1080} height={1920} />
      <Composition id="V4LightDemo" component={V4LightDemo} durationInFrames={LIGHT_DEMO_FRAMES} fps={30} width={1920} height={1080} />
      <Composition id="V4LightDemoBefore" component={V4LightDemoBefore} durationInFrames={LIGHT_DEMO_FRAMES} fps={30} width={1920} height={1080} />
      <Composition id="V3TalkTest" component={V3TalkTest} durationInFrames={TALK_FRAMES} fps={30} width={1080} height={1920} />
      <Composition id="V3CrowdAtlasBake" component={V3CrowdAtlasBake} durationInFrames={1} fps={30} width={2048} height={3456} calculateMetadata={crowdBakeMetadata} />
      {/* v3 episodes (src/engine/v3/episode/registry.ts): final and draft */}
      {V3_EPISODES.map((def) => (
        <React.Fragment key={def.id}>
          <Composition id={def.id} component={EpisodeV3} durationInFrames={def.timeline.total_frames} fps={30} width={def.format ? 1920 : 1080} height={def.format ? 1080 : 1920} defaultProps={{ def }} />
          <Composition id={`${def.id}Draft`} component={EpisodeV3} durationInFrames={def.timeline.total_frames} fps={30} width={def.format ? 960 : 540} height={def.format ? 540 : 960} defaultProps={{ def }} />
        </React.Fragment>
      ))}
    </>
  );
};
