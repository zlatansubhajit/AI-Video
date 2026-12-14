// Rewind look: wraps the picture in an RGB-split filter with vertical jitter; the overlay adds scanlines and a tracking band.
import React from "react";
import { AbsoluteFill, useVideoConfig } from "remotion";

const hash = (n: number) => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };

/** u = 0..1 progress through the rewind (0 = not rewinding) */
export const VhsWrap: React.FC<{ frame: number; on: boolean; children: React.ReactNode }> = ({ frame, on, children }) => {
  const { width } = useVideoConfig();
  const k = width / 1080;
  if (!on) return <>{children}</>;
  const dx = (6 + hash(frame) * 8) * k, jy = (hash(frame * 7) - 0.5) * 10 * k;
  return (
    <AbsoluteFill style={{ transform: `translateY(${jy}px)`, filter: "url(#vhs-split)" }}>
      <svg width="0" height="0" style={{ position: "absolute" }}>
        <filter id="vhs-split" x="-5%" y="-5%" width="110%" height="110%" colorInterpolationFilters="sRGB">
          <feColorMatrix in="SourceGraphic" type="matrix" values="1 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 1 0" result="r" />
          <feColorMatrix in="SourceGraphic" type="matrix" values="0 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 1 0" result="gb" />
          <feOffset in="r" dx={dx} dy="0" result="ro" />
          <feOffset in="gb" dx={-dx} dy="0" result="gbo" />
          <feBlend in="ro" in2="gbo" mode="screen" />
        </filter>
      </svg>
      {children}
    </AbsoluteFill>
  );
};

export const VhsOverlay: React.FC<{ frame: number }> = ({ frame }) => {
  const { width } = useVideoConfig();
  const k = width / 1080;
  const band = ((frame * 137) % 2100) * k;
  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      <AbsoluteFill style={{ backgroundImage: `repeating-linear-gradient(0deg, rgba(0,0,0,0.3) 0px, rgba(0,0,0,0.3) ${2 * k}px, rgba(0,0,0,0) ${2 * k}px, rgba(0,0,0,0) ${5 * k}px)` }} />
      <div style={{ position: "absolute", left: 0, right: 0, top: band, height: 90 * k, background: "linear-gradient(180deg, rgba(255,255,255,0), rgba(255,255,255,0.28), rgba(255,255,255,0))", transform: `translateX(${(hash(frame) - 0.5) * 40 * k}px)` }} />
      <div style={{ position: "absolute", left: 0, right: 0, top: band + 90 * k, height: 8 * k, background: "rgba(255,255,255,0.35)" }} />
    </AbsoluteFill>
  );
};
