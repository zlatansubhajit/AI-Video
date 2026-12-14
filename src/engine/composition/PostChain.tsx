// The shared post chain, in the bridge's proven order:
//   Ink -> lens blur pre + main (DOF) -> bloom (emissive only) + Neutral tone
//   -> colour grade. MSAA at the composer.
// Plates skip this whole chain (their look is baked); kit/glb scenes use it.
import React, { useEffect, useMemo } from "react";
import { getInputProps, useCurrentFrame } from "remotion";
import * as THREE from "three";
import { EffectComposer, N8AO } from "@react-three/postprocessing";
import { BlendFunction, BloomEffect, ToneMappingEffect, ToneMappingMode } from "postprocessing";
import { InkPass, noInkFallback } from "../look/ink";
import { GrainEffect, LensBlur } from "../look/lensblur";
import { GradeEffect, GRADES, GRADE_STRENGTH, gradeFor } from "../look/grade";
import { MotionBlurEffect } from "../look/motionblur";
import type { LightName, Tier } from "../shot/types";

// Ensure NeutralToneMapping GLSL chunk is available across all Three.js releases
if (!THREE.ShaderChunk.tonemapping_pars_fragment.includes("NeutralToneMapping")) {
  THREE.ShaderChunk.tonemapping_pars_fragment += `
vec3 NeutralToneMapping(vec3 color) {
  const float StartCompression = 0.76;
  const float Desaturation = 0.15;
  color *= toneMappingExposure;
  float x = min(color.r, min(color.g, color.b));
  float offset = x < 0.08 ? x - 6.25 * x * x : 0.04;
  color -= offset;
  float peak = max(color.r, max(color.g, color.b));
  if (peak < StartCompression) return color;
  float d = 1.0 - StartCompression;
  float newPeak = StartCompression + d * smoothstep(0.0, 1.0, (peak - StartCompression) / d);
  color *= newPeak / peak;
  float g = 1.0 - 1.0 / (Desaturation * (peak - newPeak) + 1.0);
  return mix(color, vec3(newPeak), g);
}
`;
}

/** Bloom for emissive sources only; its mip chain always starts at 540x960 so
 *  the glow keeps the same size relative to the frame at any output width. */
const makeBloom = (levels: number) => {
  const b = new BloomEffect({ blendFunction: BlendFunction.ADD, intensity: 0.5, luminanceThreshold: 1.0, luminanceSmoothing: 0.2, mipmapBlur: true, levels, radius: 0.6 });
  const mip = b.mipmapBlurPass;
  const setSize = mip.setSize.bind(mip);
  mip.setSize = (w: number, h: number) => setSize(Math.round((1920 * w) / Math.max(h, 1)), 1920);
  return b;
};

export type PostToggles = { ink?: boolean; lens?: boolean; pre?: boolean; bloom?: boolean; grade?: boolean; grain?: boolean; ao?: boolean; tone?: boolean };

export const PostChain: React.FC<{
  scene: THREE.Scene;
  camera: THREE.PerspectiveCamera;
  light: LightName;
  /** blur-disc radius at infinity, px at 1080x1920; 0 disables DOF */
  dof: number;
  /** focus distance along the view axis, metres */
  focus: number;
  tier: Tier;
  toggles?: PostToggles;
  /** world root that must not receive ink outlines on its unlit layers */
  world: THREE.Object3D;
  /** blend the grade toward another light's preset (a light fade inside a setup) */
  gradeTo?: { light: LightName; t: number };
  /** 0..1 share of the colour grade (default: the preset's own strength) */
  gradeAmount?: number;
  /** camera motion blur vector in UV units; giving the prop (even zero) adds the pass */
  motionBlur?: THREE.Vector2;
}> = ({ scene, camera, light, dof, focus, tier, toggles, world, gradeAmount, motionBlur, gradeTo }) => {
  const on = useMemo(() => ({ ink: true, lens: true, pre: true, bloom: true, grade: true, grain: false, ao: false, tone: true, ...toggles }), [toggles]);
  const fx = useMemo(() => ({
    ink: new InkPass(scene, camera),
    lens: new LensBlur({ maxCoC: tier === "draft" ? 14 : 24, nearScale: 1.2 }),
    bloom: makeBloom(tier === "draft" ? 4 : 6),
    tone: new ToneMappingEffect({ mode: ToneMappingMode.NEUTRAL }),
    grade: new GradeEffect(GRADES.day, GRADE_STRENGTH.day),
    grain: new GrainEffect({ amount: 0.02 }),
    mblur: new MotionBlurEffect(),
  }), [camera, scene, tier]);
  const frame = useCurrentFrame();
  fx.grain.seed = frame; // a new grain pattern each frame, the same one on every re-render (deterministic)
  const useBlur = motionBlur !== undefined;
  if (motionBlur) fx.mblur.dir = motionBlur;

  useEffect(() => () => {
    const ink = fx.ink as unknown as { dispose?: () => void; disposePass?: () => void };
    if (typeof ink.dispose === "function") ink.dispose();
    else if (typeof ink.disposePass === "function") ink.disposePass();
  }, [fx]);

  noInkFallback(world);
  // QA: `--props='{"inkDebug":1}'` shows the ink mask, 2 = world normal buffer
  const dbg = (getInputProps() as { inkDebug?: number }).inkDebug;
  if (dbg !== undefined) fx.ink.debug = dbg;
  fx.lens.focus = Math.max(0.3, focus);
  fx.lens.cInf = dof;
  gradeFor(fx.grade, light, gradeTo);
  if (gradeAmount !== undefined) fx.grade.amount = gradeAmount;

  const useLens = on.lens && dof >= 0.25;
  // EffectComposer (@react-three/postprocessing) removes and re-creates every pass whenever its
  // `children` change identity; with N8AO that also re-creates the composer's depth textures and
  // frees its full-size buffers. Remotion re-renders this component every frame, so keep the
  // children stable and rebuild only when the pass list itself changes.
  const passes = useMemo(
    () => (
      <>
        {on.ink ? <primitive object={fx.ink} dispose={null} /> : null}
        {on.ao ? <N8AO aoRadius={1.2} intensity={2.2} distanceFalloff={1} halfRes /> : <></>}
        {useLens && on.pre ? <primitive object={fx.lens.pre} dispose={null} /> : null}
        {useLens ? <primitive object={fx.lens.main} dispose={null} /> : null}
        {on.bloom ? <primitive object={fx.bloom} dispose={null} /> : null}
        {on.tone ? <primitive object={fx.tone} dispose={null} /> : null}
        {on.grade ? <primitive object={fx.grade} dispose={null} /> : null}
        {useBlur ? <primitive object={fx.mblur} dispose={null} /> : null}
        {on.grain ? <primitive object={fx.grain} dispose={null} /> : null}
      </>
    ),
    [fx, on.ink, on.ao, on.pre, on.bloom, on.grade, on.grain, on.tone, useLens, useBlur],
  );
  return <EffectComposer multisampling={tier === "draft" ? 2 : 4}>{passes}</EffectComposer>;
};
