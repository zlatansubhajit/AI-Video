// A photoreal video plate in the letterbox layout (image y 360-1560 of 1080x1920), warm grade, grain, punch, flash,
// top-bar text; plus the black bars of a 3D shot's letterbox. Pure functions of the frame.
import React, { useEffect, useState } from "react";
import { AbsoluteFill, cancelRender, continueRender, delayRender, OffthreadVideo, Sequence, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { FPS } from "../episode/fps";
import type { ShotFx } from "../episode/fx";

export const BAR_TOP = 360, BAR_BOTTOM = 360;

const lengths = new Map<string, number>();
/** plate length in frames, read once from the file's metadata (the render waits for it) */
const usePlateFrames = (src: string) => {
  const [n, setN] = useState<number | undefined>(lengths.get(src));
  const [handle] = useState(() => (lengths.has(src) ? null : delayRender(`plate ${src}`)));
  useEffect(() => {
    if (n !== undefined) { if (handle !== null) continueRender(handle); return; }
    const v = document.createElement("video");
    v.preload = "metadata";
    v.onloadedmetadata = () => { const f = Math.round(v.duration * FPS); lengths.set(src, f); setN(f); };
    v.onerror = () => cancelRender(new Error(`plate ${src} did not load`));
    v.src = staticFile(`${src}.mp4`);
  }, [src, n, handle]);
  return n;
};

const grainUrl = (seed: number) => {
  const svg = `<svg xmlns='http://www.w3.org/2000/svg' width='270' height='300'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='2' seed='${seed}'/><feColorMatrix values='0 0 0 0 0.5  0 0 0 0 0.5  0 0 0 0 0.5  1 0 0 0 0'/></filter><rect width='100%' height='100%' filter='url(#n)'/></svg>`;
  return `url("data:image/svg+xml;utf8,${encodeURIComponent(svg)}")`;
};

const easeOutCubic = (u: number) => 1 - Math.pow(1 - Math.min(1, Math.max(0, u)), 3);
const popBack = (u: number) => { const x = Math.min(1, Math.max(0, u)) - 1; return 1 + 2.70158 * x * x * x + 1.70158 * x * x; };

/** loudly crying face drawn in SVG: the render image has no emoji font. Tears pulse with the frame. */
const CryFace: React.FC<{ frame: number }> = ({ frame }) => {
  const t = 0.85 + 0.15 * Math.sin(frame * 0.9);
  return (
    <svg viewBox="0 0 100 100" style={{ width: "1.3em", height: "1.3em", verticalAlign: "-0.3em", marginLeft: "0.3em" }}>
      <defs><radialGradient id="cryg" cx="0.4" cy="0.35" r="0.7"><stop offset="0" stopColor="#ffe36b" /><stop offset="1" stopColor="#f5a623" /></radialGradient></defs>
      <circle cx="50" cy="50" r="46" fill="url(#cryg)" />
      <path d="M22 30 L38 25 M78 30 L62 25" stroke="#6b3a10" strokeWidth="4" strokeLinecap="round" />
      <path d="M24 42 Q32 36 40 42 M60 42 Q68 36 76 42" stroke="#6b3a10" strokeWidth="5" fill="none" strokeLinecap="round" />
      <path d={`M24 44 Q20 ${70 * t} 18 ${96 * t} L32 ${96 * t} Q34 ${70 * t} 36 44 Z M64 44 Q66 ${70 * t} 68 ${96 * t} L82 ${96 * t} Q80 ${70 * t} 76 44 Z`} fill="#4fb7ff" opacity="0.92" />
      <ellipse cx="50" cy="68" rx="15" ry="13" fill="#5a1d10" />
      <ellipse cx="50" cy="76" rx="9" ry="5" fill="#e8546b" />
    </svg>
  );
};

/** the bar-top headline of a plate or a letterboxed 3D shot: pops in at `at`; a 😭 in the text draws CryFace */
export const BarText: React.FC<{ text: string; at: number; frame: number }> = ({ text, at, frame }) => {
  const { width } = useVideoConfig();
  const k = width / 1080;
  if (frame < at) return null;
  const parts = text.split("😭");
  return (
    <div style={{ position: "absolute", left: 0, right: 0, top: 0, height: BAR_TOP * k, display: "flex", alignItems: "center", justifyContent: "center" }}>
      <span style={{ fontFamily: "Fredoka, sans-serif", fontWeight: 700, fontSize: 42 * k, color: "#fff", letterSpacing: 1 * k, whiteSpace: "pre", textAlign: "center", lineHeight: 1.15, textTransform: "uppercase", textShadow: `0 ${3 * k}px ${10 * k}px rgba(40,10,40,0.85)`, transform: `scale(${popBack((frame - at) / 6)})` }}>
        {parts.map((p, i) => <React.Fragment key={i}>{i ? <CryFace frame={frame} /> : null}{p.trimEnd()}</React.Fragment>)}
      </span>
    </div>
  );
};

const PlateInner: React.FC<{ plate: NonNullable<ShotFx["plate"]>; length: number; start: number }> = ({ plate, length, start }) => {
  const f = useCurrentFrame(); // shot-local (inside the Sequence)
  const { width } = useVideoConfig();
  const k = width / 1080;
  const total = usePlateFrames(plate.src);
  if (total === undefined) return null;
  const rate = Math.min(1, Math.max(1, total - plate.from) / length); // slow down so the plate covers the shot
  const u = length > 1 ? f / (length - 1) : 0;
  const push = plate.scale[0] + (plate.scale[1] - plate.scale[0]) * u;
  const punch = plate.punchAt === undefined ? 1 : 1 + (plate.punchScale - 1) * easeOutCubic((start + f - plate.punchAt) / 4) * (start + f >= plate.punchAt ? 1 : 0);
  const g = start + f;
  return (
    <AbsoluteFill>
      <div style={{ position: "absolute", left: 0, right: 0, top: BAR_TOP * k, height: (1920 - BAR_TOP - BAR_BOTTOM) * k, overflow: "hidden", background: "#000" }}>
        <div style={{ position: "absolute", inset: 0, transform: `scale(${push * punch})` }}>
          <OffthreadVideo src={staticFile(`${plate.src}.mp4`)} muted startFrom={plate.from} playbackRate={rate} style={{ width: "100%", height: "100%", objectFit: "cover", filter: "saturate(0.94)" }} />
        </div>
        <div style={{ position: "absolute", inset: 0, background: "rgba(255,170,100,0.05)" }} />
        <div style={{ position: "absolute", inset: 0, opacity: 0.04 * 4, mixBlendMode: "overlay", backgroundImage: grainUrl(g % 11), backgroundSize: `${270 * k}px ${300 * k}px` }} />
      </div>
      {plate.topText ? <BarText text={plate.topText.text} at={plate.topText.at} frame={g} /> : null}
      {plate.flash === g ? <AbsoluteFill style={{ background: "#fff" }} /> : null}
    </AbsoluteFill>
  );
};

export const Plate: React.FC<{ plate: NonNullable<ShotFx["plate"]>; start: number; end: number }> = ({ plate, start, end }) => (
  <Sequence from={start} durationInFrames={end - start} layout="none">
    <PlateInner plate={plate} length={end - start} start={start} />
  </Sequence>
);

/** black bars of a 3D shot; `cover` 0..1 slides them in from the frame edges */
export const Bars: React.FC<{ cover: number }> = ({ cover }) => {
  const { width } = useVideoConfig();
  const k = width / 1080;
  if (cover <= 0) return null;
  return (
    <>
      <div style={{ position: "absolute", left: 0, right: 0, top: 0, height: BAR_TOP * k * cover, background: "#000" }} />
      <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: BAR_BOTTOM * k * cover, background: "#000" }} />
    </>
  );
};
