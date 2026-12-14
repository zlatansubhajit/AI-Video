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
  const n = f - u.at;
  const slam = u.slam ? 1 + 0.6 * Math.pow(1 - clamp01(n / 4), 2) : 1;
  const jx = u.slam || u.color ? 0 : (hash(f * 3) - 0.5) * 14, jy = u.slam || u.color ? 0 : (hash(f * 5 + 1) - 0.5) * 8;
  const st: React.CSSProperties = { fontFamily: FONT, fontWeight: 700, fontSize: 84, whiteSpace: "nowrap", textTransform: "uppercase", letterSpacing: 2 };
  const lines = u.text.split("\n");
  if (u.color) {
    // rubber stamp: coloured text in a thick rounded border on no background, a thin white outline, uneven (seeded) ink
    return (
      <div style={{ position: "absolute", left: 0, right: 0, top: (u.y ?? 0.2) * 1920, display: "flex", justifyContent: "center", transform: `translateY(-50%) rotate(${u.tilt ?? 0}deg) scale(${slam})`, opacity: n < 1 ? 0.6 : 1 }}>
        <svg width="0" height="0" style={{ position: "absolute" }}>
          <filter id="stampInk" x="-5%" y="-5%" width="110%" height="110%">
            <feTurbulence type="fractalNoise" baseFrequency="0.035 0.05" numOctaves="3" seed="11" result="wob" />
            <feDisplacementMap in="SourceGraphic" in2="wob" scale="7" result="rough" />
            <feTurbulence type="fractalNoise" baseFrequency="0.55" numOctaves="2" seed="4" result="grain" />
            <feColorMatrix in="grain" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  3.2 0 0 0 -0.75" result="mask" />
            <feComposite in="rough" in2="mask" operator="in" />
          </filter>
        </svg>
        <div style={{ filter: "url(#stampInk)" }}>
          <div style={{ border: `16px solid ${u.color}`, borderRadius: 34, padding: "22px 44px", boxShadow: "0 0 0 4px #fff, inset 0 0 0 4px #fff", textAlign: "center" }}>
            {lines.map((l, i) => (
              <div key={i} style={{ ...st, fontSize: 104, lineHeight: 1.08, color: u.color, WebkitTextStroke: "9px #fff", paintOrder: "stroke fill" }}>{l}</div>
            ))}
          </div>
        </div>
      </div>
    );
  }
  return (
    <div style={{ position: "absolute", left: 0, right: 0, top: (u.y ?? 0.2) * 1920, display: "flex", justifyContent: "center", transform: `translate(${jx}px, ${jy}px) rotate(${u.tilt ?? 0}deg) scale(${slam})` }}>
      <span style={{ ...st, color: "#fff", WebkitTextStroke: "12px #111", paintOrder: "stroke fill", textShadow: "-5px 0 #ff2a9a, 5px 0 #2af0ff", textAlign: "center" }}>{lines.map((l, i) => <div key={i}>{l}</div>)}</span>
    </div>
  );
};

/** the crying face emoji as SVG (the render images carry no emoji font) */
const Cry: React.FC<{ size: number }> = ({ size }) => (
  <svg width={size} height={size} viewBox="0 0 64 64" style={{ verticalAlign: "-0.14em", margin: "0 0.08em" }}>
    <circle cx="32" cy="32" r="29" fill="#ffd43b" stroke="#a86b00" strokeWidth="3" />
    <path d="M14 22 Q20 17 27 21" stroke="#5a3a00" strokeWidth="3.5" fill="none" strokeLinecap="round" />
    <path d="M50 22 Q44 17 37 21" stroke="#5a3a00" strokeWidth="3.5" fill="none" strokeLinecap="round" />
    <path d="M15 29 Q21 24 27 29" stroke="#5a3a00" strokeWidth="4" fill="none" strokeLinecap="round" />
    <path d="M49 29 Q43 24 37 29" stroke="#5a3a00" strokeWidth="4" fill="none" strokeLinecap="round" />
    <path d="M13 31 Q8 44 14 52 Q21 48 19 36 Z" fill="#59c2ff" stroke="#1d7fc2" strokeWidth="2" />
    <path d="M51 31 Q56 44 50 52 Q43 48 45 36 Z" fill="#59c2ff" stroke="#1d7fc2" strokeWidth="2" />
    <path d="M20 48 Q32 36 44 48 Q32 42 20 48 Z" fill="#5a3a00" stroke="#5a3a00" strokeWidth="3" strokeLinejoin="round" />
  </svg>
);

const slideE = (x: number) => 1 - Math.pow(1 - clamp01(x), 3);

const Banner: React.FC<{ u: Extract<FxUi, { kind: "banner" }>; f: number }> = ({ u, f }) => {
  const inK = slideE((f - u.at) / 6), outK = slideE((u.until - 6 - f) / 6);
  const k = Math.min(inK, outK);
  const parts = u.text.split("😭");
  return (
    <div style={{ position: "absolute", left: 40, right: 40, top: 0.07 * 1920, transform: `translateY(${-(1 - k) * 420}px)`, padding: "22px 30px", boxSizing: "border-box", borderRadius: 28, background: "rgba(24,12,40,0.9)", border: "4px solid #fff", boxShadow: "0 8px 28px rgba(0,0,0,0.4)", textAlign: "center", fontFamily: FONT, fontWeight: 700, fontSize: 50, lineHeight: 1.18, color: "#fff", maxHeight: 2 * 50 * 1.18 + 44, overflow: "hidden" }}>
      {parts.map((p, i) => <React.Fragment key={i}>{p}{i < parts.length - 1 ? <Cry size={54} /> : null}</React.Fragment>)}
    </div>
  );
};

const Cross: React.FC<{ s: number }> = ({ s }) => (
  <svg width={s} height={s} viewBox="0 0 40 40" style={{ flex: "none" }}>
    <path d="M7 7 L33 33 M33 7 L7 33" stroke="#fff" strokeWidth="13" strokeLinecap="round" />
    <path d="M7 7 L33 33 M33 7 L7 33" stroke="#e0201c" strokeWidth="8" strokeLinecap="round" />
  </svg>
);

const Checklist: React.FC<{ u: Extract<FxUi, { kind: "checklist" }>; f: number }> = ({ u, f }) => {
  const left = u.x * 1080, fade = clamp01((u.until - f) / 8), pop = popBack((f - u.at) / 4);
  return (
    <div style={{ position: "absolute", left, top: u.y * 1920, width: Math.min(500, 1080 - left - 28), boxSizing: "border-box", padding: "22px 26px", borderRadius: 26, background: "#fff", border: "5px solid #1b1b1f", boxShadow: "0 10px 30px rgba(0,0,0,0.35)", opacity: fade, transform: `scale(${pop})`, transformOrigin: "0 0" }}>
      {u.rows.filter((r) => f >= r.at).map((r, i) => {
        const k = popBack((f - r.at) / 4);
        return (
          <div key={i} style={{ display: "flex", alignItems: "center", gap: 16, height: 66, opacity: clamp01((f - r.at + 1) / 3), transform: `scale(${k})`, transformOrigin: "0 50%" }}>
            <Cross s={44} />
            <span style={{ fontFamily: FONT, fontWeight: 700, fontSize: 42, color: "#1b1b1f", whiteSpace: "nowrap" }}>{r.text}</span>
          </div>
        );
      })}
    </div>
  );
};

const Subtitle: React.FC<{ u: Extract<FxUi, { kind: "subtitle" }>; f: number }> = ({ u, f }) => {
  const a = Math.min(clamp01((f - u.at) / 6), clamp01((u.until - f) / 6));
  const size = u.text.length > 56 ? 52 : 60;
  return (
    <div style={{ position: "absolute", left: 70, right: 70, top: u.y * 1920, opacity: a, textAlign: "center", fontFamily: FONT, fontWeight: 700, fontSize: size, lineHeight: 1.16, color: "#fff", WebkitTextStroke: "11px #14101c", paintOrder: "stroke fill", textShadow: "0 4px 12px rgba(0,0,0,0.5)", maxHeight: size * 1.16 * 3 + 4, overflow: "hidden" }}>
      {u.text}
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
            case "banner": return <Banner key={i} u={u} f={f} />;
            case "checklist": return <Checklist key={i} u={u} f={f} />;
            case "subtitle": return <Subtitle key={i} u={u} f={f} />;
          }
        })}
      </div>
    </AbsoluteFill>
  );
};
