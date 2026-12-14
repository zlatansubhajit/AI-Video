// Security-camera look over the 3D picture (a diegetic frame, not a caption): a cool desaturated grade, rolling scan
// lines, noise specks, a blinking REC dot, the camera tag and a running clock. Pure function of the global frame.
import React from "react";
import { AbsoluteFill, useVideoConfig } from "remotion";

const hash = (n: number) => {
  const s = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return s - Math.floor(s);
};

export const Cctv: React.FC<{ frame: number; cam?: string }> = ({ frame, cam = "CAM 04" }) => {
  const { width } = useVideoConfig();
  const k = width / 1080;
  const secs = Math.floor(frame / 30) + 3600 * 3 + 12 * 60 + 7;
  const clock = `${String(Math.floor(secs / 3600) % 24).padStart(2, "0")}:${String(Math.floor(secs / 60) % 60).padStart(2, "0")}:${String(secs % 60).padStart(2, "0")}`;
  const font = `700 ${34 * k}px "Courier New", monospace`;
  const specks = Array.from({ length: 36 }, (_, i) => (
    <div key={i} style={{ position: "absolute", left: `${hash(frame * 13 + i * 3) * 100}%`, top: `${hash(frame * 7 + i * 5) * 100}%`, width: 3 * k, height: 2 * k, background: `rgba(220,230,225,${0.05 + hash(frame * 91 + i) * 0.14})` }} />
  ));
  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      <AbsoluteFill style={{ backdropFilter: "grayscale(0.85) contrast(1.18) brightness(0.92)" }} />
      <AbsoluteFill style={{ background: "rgba(40,90,84,0.28)", mixBlendMode: "multiply" }} />
      <AbsoluteFill style={{ backgroundImage: `repeating-linear-gradient(0deg, rgba(0,0,0,0.26) 0px, rgba(0,0,0,0.26) ${2 * k}px, rgba(0,0,0,0) ${2 * k}px, rgba(0,0,0,0) ${4 * k}px)`, backgroundPositionY: (frame * 1.5 * k) % (4 * k) }} />
      <div style={{ position: "absolute", left: 0, right: 0, height: 70 * k, top: (((frame * 3.2) % 2200) - 200) * k, background: "linear-gradient(180deg, rgba(200,230,230,0), rgba(200,230,230,0.07), rgba(200,230,230,0))" }} />
      {specks}
      <AbsoluteFill style={{ background: "radial-gradient(ellipse 80% 70% at 50% 50%, rgba(0,0,0,0) 55%, rgba(0,0,0,0.55) 100%)" }} />
      <div style={{ position: "absolute", left: 44 * k, top: 52 * k, font, color: "#dbe8e2", textShadow: "0 0 6px #000" }}>{cam}</div>
      <div style={{ position: "absolute", right: 44 * k, top: 52 * k, font, color: "#dbe8e2", textShadow: "0 0 6px #000", display: "flex", alignItems: "center", gap: 14 * k }}>
        <span style={{ display: "inline-block", width: 26 * k, height: 26 * k, borderRadius: "50%", background: Math.floor(frame / 15) % 2 === 0 ? "#ff2a22" : "#4a0f0c" }} />
        REC
      </div>
      <div style={{ position: "absolute", left: 44 * k, bottom: 60 * k, font, color: "#dbe8e2", textShadow: "0 0 6px #000" }}>{clock}</div>
    </AbsoluteFill>
  );
};
