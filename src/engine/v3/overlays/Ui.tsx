// UI overlays of a shot (phone card, volume bar, REC, wireless icon, VHS stamp). Pure functions of the frame;
// layout in 1080x1920 px, scaled by width/1080. Beat = 140 BPM = 12.857 frames.
import React from "react";
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from "remotion";
import type { FxUi } from "../episode/fx";

const BEAT = (30 * 60) / 140;
const FONT = "Fredoka, sans-serif";
const PINK = "#ff3fa4", CYAN = "#3fe8ff";
const clamp01 = (x: number) => Math.min(1, Math.max(0, x));
const popBack = (u: number) => { const x = clamp01(u) - 1; return 1 + 2.70158 * x * x * x + 1.70158 * x * x; };
const hash = (n: number) => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
const mix = (a: number[], b: number[], t: number) => `rgb(${a.map((x, i) => Math.round(x + (b[i] - x) * t)).join(",")})`;

const glass: React.CSSProperties = { background: "rgba(255,255,255,0.25)", backdropFilter: "blur(14px)", border: "3px solid rgba(255,255,255,0.55)", borderRadius: 44, boxShadow: "0 10px 40px rgba(0,0,0,0.25)" };

const Wave: React.FC<{ f: number; w: number; h: number }> = ({ f, w, h }) => {
  const n = 28, pulse = Math.exp(-3 * (((f % BEAT) + BEAT) % BEAT / BEAT));
  return (
    <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", width: w, height: h }}>
      {Array.from({ length: n }, (_, i) => {
        const hh = h * (0.16 + 0.84 * Math.abs(Math.sin(i * 0.9 + f * 0.35 + hash(i) * 3)) * (0.45 + 0.55 * pulse));
        return <div key={i} style={{ width: w / n - 8, height: hh, borderRadius: 8, background: mix([255, 63, 164], [63, 232, 255], i / (n - 1)) }} />;
      })}
    </div>
  );
};

const Phone: React.FC<{ u: Extract<FxUi, { kind: "phone_ui" }>; f: number }> = ({ u, f }) => (
  <div style={{ position: "absolute", left: 100, width: 880, top: u.y * 1920, height: 270, padding: "34px 40px", boxSizing: "border-box", transform: `scale(${popBack((f - u.at) / 8)})`, ...glass }}>
    <div style={{ fontFamily: FONT, fontWeight: 600, fontSize: 34, color: "#fff", whiteSpace: "nowrap", textShadow: "0 2px 6px rgba(0,0,0,0.4)", marginBottom: 26 }}>{"♪ " + u.title}</div>
    <Wave f={f - u.at} w={800} h={120} />
  </div>
);

const Volume: React.FC<{ u: Extract<FxUi, { kind: "volume_bar" }>; f: number }> = ({ u, f }) => {
  const live = u.steps.filter((s) => s.at <= f);
  if (!live.length) return null;
  const cur = live[live.length - 1], prev = live[live.length - 2]?.pct ?? 0;
  const n = f - cur.at;
  const pct = prev + (cur.pct - prev) * (1 - Math.pow(1 - clamp01(n / 4), 3));
  const over = pct > 100;
  const shake = n >= 0 && n < 8 ? 12 * (cur.pct / 100) * (1 - n / 8) * (n % 2 ? -1 : 1) : 0;
  const len = (p: number) => (p <= 100 ? p / 100 * 500 : 500 + (p - 100) / 200 * 300);
  const popK = popBack((f - u.steps[0].at) / 8);
  return (
    <div style={{ position: "absolute", left: 100, width: 880, top: u.y * 1920, height: 190, transform: `translate(${shake}px, ${shake * 0.5}px) scale(${popK})`, ...glass }}>
      <svg width="70" height="70" viewBox="0 0 24 24" style={{ position: "absolute", left: 46, top: 60 }}>
        <path d="M3 9v6h4l5 4V5L7 9H3z" fill="#fff" />
        <path d="M15 8.5a5 5 0 0 1 0 7M17.5 6a8.5 8.5 0 0 1 0 12" stroke="#fff" strokeWidth="1.8" fill="none" strokeLinecap="round" />
      </svg>
      <div style={{ position: "absolute", left: 150, top: 78, width: 500, height: 34, borderRadius: 17, background: "rgba(0,0,0,0.35)" }} />
      <div style={{ position: "absolute", left: 150, top: over ? 70 : 78, width: len(pct), height: over ? 50 : 34, borderRadius: 25, background: over ? `linear-gradient(90deg, #fff 0, #fff ${500 / len(pct) * 100 * 0.2}%, ${PINK} ${500 / len(pct) * 100}%, #ff2a22)` : "#fff", boxShadow: over ? "0 0 36px rgba(255,42,60,0.9)" : "none" }} />
      <div style={{ position: "absolute", right: 36, top: 36, fontFamily: FONT, fontWeight: 700, fontSize: 96, lineHeight: 1, color: over ? "#ff3a5a" : "#fff", WebkitTextStroke: "6px #000", paintOrder: "stroke fill" }}>{Math.round(pct)}%</div>
    </div>
  );
};

const Rec: React.FC<{ u: Extract<FxUi, { kind: "rec_ui" }>; f: number }> = ({ u, f }) => {
  const s = 7 + Math.floor((f - u.at) / 30);
  const t = `00:${String(s).padStart(2, "0")}`;
  return (
    <div style={{ position: "absolute", left: u.x * 1080, top: u.y * 1920, width: u.w * 1080, height: u.h * 1920, border: "4px solid rgba(255,255,255,0.8)", borderRadius: 36, boxSizing: "border-box" }}>
      <div style={{ position: "absolute", left: 24, top: 20, display: "flex", alignItems: "center", gap: 14, fontFamily: FONT, fontWeight: 700, fontSize: 38, color: "#fff", textShadow: "0 0 6px #000" }}>
        <span style={{ width: 28, height: 28, borderRadius: "50%", background: Math.floor((f - u.at) / 15) % 2 === 0 ? "#ff2a22" : "#4a0f0c" }} />
        REC
      </div>
      <div style={{ position: "absolute", right: 24, top: 20, fontFamily: FONT, fontWeight: 700, fontSize: 38, color: "#fff", textShadow: "0 0 6px #000" }}>{t}</div>
    </div>
  );
};

const Wireless: React.FC<{ u: Extract<FxUi, { kind: "wireless_icon" }>; f: number }> = ({ u, f }) => {
  const n = f - u.at;
  const pulse = n > 8 ? 1 + 0.06 * Math.sin(((n - 8) / BEAT) * 2 * Math.PI) : 1;
  const arc = (r: number) => `M ${50 - r * 0.7} ${66 - r * 0.7} A ${r} ${r} 0 0 1 ${50 + r * 0.7} ${66 - r * 0.7}`;
  return (
    <svg width={u.size} height={u.size} viewBox="0 0 100 100" style={{ position: "absolute", left: u.x * 1080 - u.size / 2, top: u.y * 1920 - u.size / 2, transform: `scale(${popBack(n / 8) * pulse})`, filter: "drop-shadow(0 0 12px rgba(58,160,255,0.9))" }}>
      <circle cx="50" cy="66" r="7" fill="#3aa0ff" />
      {[16, 28, 40].map((r, i) => (
        <path key={r} d={arc(r)} stroke="#3aa0ff" strokeWidth="7" fill="none" strokeLinecap="round" opacity={n > 8 ? 0.45 + 0.55 * Math.max(0, Math.cos(((n - 8) / BEAT - i * 0.22) * 2 * Math.PI)) : 1} />
      ))}
    </svg>
  );
};

const Stamp: React.FC<{ u: Extract<FxUi, { kind: "stamp" }>; f: number }> = ({ u, f }) => {
  const jx = (hash(f * 3) - 0.5) * 14, jy = (hash(f * 5 + 1) - 0.5) * 8;
  const st: React.CSSProperties = { fontFamily: FONT, fontWeight: 700, fontSize: 84, whiteSpace: "nowrap", textTransform: "uppercase", letterSpacing: 2 };
  return (
    <div style={{ position: "absolute", left: 0, right: 0, top: 0.2 * 1920, display: "flex", justifyContent: "center", transform: `translate(${jx}px, ${jy}px)` }}>
      <span style={{ ...st, color: "#fff", WebkitTextStroke: "12px #111", paintOrder: "stroke fill", textShadow: "-5px 0 #ff2a9a, 5px 0 #2af0ff" }}>{u.text}</span>
    </div>
  );
};

export const UiLayer: React.FC<{ items: FxUi[] }> = ({ items }) => {
  const f = useCurrentFrame();
  const { width, height } = useVideoConfig();
  const k = width / 1080;
  const live = items.filter((u) => f >= u.at && f < u.until);
  if (!live.length) return null;
  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      <div style={{ position: "absolute", left: 0, top: 0, width: 1080, height: 1920, transform: `scale(${k})`, transformOrigin: "0 0" }}>
        {live.map((u, i) => {
          switch (u.kind) {
            case "phone_ui": return <Phone key={i} u={u} f={f} />;
            case "volume_bar": return <Volume key={i} u={u} f={f} />;
            case "rec_ui": return <Rec key={i} u={u} f={f} />;
            case "wireless_icon": return <Wireless key={i} u={u} f={f} />;
            case "stamp": return <Stamp key={i} u={u} f={f} />;
          }
        })}
      </div>
    </AbsoluteFill>
  );
};
