// The generic v3 composition: 3D stage + captions + callouts + the mixed audio track.
import React, { useEffect, useMemo, useState } from "react";
import { AbsoluteFill, Audio, cancelRender, continueRender, delayRender, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import type { Tier } from "../../shot/types";
import { CrowdAtlasData, loadCrowdAtlas } from "../cutout/CrowdAtlas";
import { Captions } from "../overlays/Captions";
import { Callouts } from "../overlays/Callouts";
import { Cctv } from "../overlays/Cctv";
import { Bars, BarText, Plate } from "../overlays/Plate";
import { FlatUi } from "../overlays/FlatUi";
import { NameTags } from "../overlays/NameTags";
import { UiLayer } from "../overlays/Ui";
import { VhsOverlay, VhsWrap } from "../overlays/Vhs";
import { barsAt, clockFrame, makeFx } from "./fx";
import { crowdNeeded, episodeTextures, Stage } from "./Stage";
import { overlayAt, resolveEpisode, shotAtFrame } from "./resolve";
import { useV3Assets } from "./useAssets";
import type { EpisodeV3Def } from "./types";

/** draft renders drop the lens blur and use cheaper shadows */
const tierForSize = (short: number): Tier => (short <= 600 ? "draft" : short <= 900 ? "preview" : "final");

const useCrowdAtlas = (needed: boolean) => {
  const [atlas, setAtlas] = useState<CrowdAtlasData | null | undefined>(needed ? undefined : null);
  const [handle] = useState(() => delayRender("v3 crowd atlas"));
  useEffect(() => {
    if (!needed) return;
    loadCrowdAtlas()
      .then((a) => {
        if (!a) throw new Error("This episode has a crowd: bake the atlas first (python3 scripts/v3/bake_crowd.py).");
        setAtlas(a);
      })
      .catch((e) => cancelRender(e));
  }, [needed]);
  useEffect(() => {
    if (atlas !== undefined) continueRender(handle);
  }, [atlas, handle]);
  return atlas;
};

export const EpisodeV3: React.FC<{ def: EpisodeV3Def }> = ({ def }) => {
  const frame = useCurrentFrame();
  const { width, height } = useVideoConfig();
  const ep = useMemo(() => resolveEpisode(def), [def]);
  const assets = useV3Assets(def.assetSlug ?? def.slug, (set) => episodeTextures(ep, set));
  const atlas = useCrowdAtlas(crowdNeeded(ep));
  const tier = tierForSize(Math.min(width, height));
  const shot = shotAtFrame(ep, frame);
  const veil = overlayAt(ep, frame);
  const fxOf = useMemo(() => makeFx(def), [def]);
  const fx = fxOf(shot);
  const clock = clockFrame(frame, shot, fx);
  const rewinding = !!fx.rewind && frame >= fx.rewind.start;
  const audio = def.audio === undefined ? `${def.slug}_mix.mp3` : def.audio;
  const k = width / 1080;

  return (
    <AbsoluteFill style={{ background: "#000" }}>
      <VhsWrap frame={frame} on={rewinding}>
      {assets && atlas !== undefined && !fx.plate ? (
        <ThreeCanvas
          width={width}
          height={height}
          shadows="percentage"
          gl={{ antialias: false, stencil: false, powerPreference: "high-performance", toneMappingExposure: 1.0 }}
          camera={{ fov: 40, near: 0.1, far: 900 }}
        >
          <Stage ep={ep} assets={assets} atlas={atlas} frame={clock} tier={tier} />
        </ThreeCanvas>
      ) : null}
      {shot.def.vignette ? (
        <AbsoluteFill style={{ background: `radial-gradient(ellipse 75% 60% at 50% 42%, rgba(0,0,0,0) 45%, rgba(12,6,20,${shot.def.vignette * (fx.vignetteFrom ? Math.min(1, Math.max(0, (frame - fx.vignetteFrom.at) / fx.vignetteFrom.fade)) : 1)}) 100%)` }} />
      ) : null}
      {shot.def.cctv ? <Cctv frame={frame} /> : null}
      {fx.freezeAt !== undefined && frame >= fx.freezeAt ? <AbsoluteFill style={{ backdropFilter: `grayscale(${fx.grey})`, background: `rgba(60,40,90,${fx.grey * 0.3})` }} /> : null}
      {fx.plate ? <Plate plate={fx.plate} start={shot.start} end={shot.end} /> : null}
      {fx.letterbox && fx.letterbox.bars !== false && !fx.plate ? <Bars cover={barsAt(fx.letterbox, frame)} /> : null}
      {fx.letterbox?.text && !fx.plate && !(fx.letterbox.bars === false && fx.letterbox.out !== undefined && frame >= fx.letterbox.out) ? <BarText text={fx.letterbox.text.text} at={fx.letterbox.text.at} frame={frame} /> : null}
      {fx.flash === frame ? <AbsoluteFill style={{ background: "#fff" }} /> : null}
      </VhsWrap>
      {rewinding ? <VhsOverlay frame={frame} /> : null}
      {fx.ui.length ? <UiLayer items={fx.ui} /> : null}
      {assets ? <NameTags ep={ep} shot={shot} clock={clock} items={fx.ui} /> : null}
      {assets && def.format ? <FlatUi items={fx.ui} /> : null}
      {veil.alpha > 0 ? <AbsoluteFill style={{ background: veil.color, opacity: veil.alpha }} /> : null}
      {assets && def.captions !== false ? <Captions words={def.words} /> : null}
      {assets ? <Callouts list={shot.callouts} /> : null}
      {assets?.set.placeholder ? (
        <div style={{ position: "absolute", top: 24 * k, left: 0, right: 0, textAlign: "center", color: "#fff", opacity: 0.8, font: `600 ${30 * k}px Fredoka, sans-serif`, textShadow: "0 0 6px #000" }}>PLACEHOLDER ART</div>
      ) : null}
      {audio ? <Audio src={staticFile(`audio/${audio}`)} /> : null}
    </AbsoluteFill>
  );
};
