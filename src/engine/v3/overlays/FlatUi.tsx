// Overlays of the 16:9 flat look: speech text, black card, circle arrows, bar chart (FlatUiDef in episode/types.ts).
// Pure functions of the frame, laid out in 1920x1080 px and scaled by width / 1920.
import React from "react";
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from "remotion";
import type { FlatFxUi, FxUi } from "../episode/fx";

const W = 1920, H = 1080, INK = "#141414";
const clamp01 = (x: number) => Math.min(1, Math.max(0, x));
const out3 = (x: number) => 1 - Math.pow(1 - clamp01(x), 3);
const popBack = (u: number) => { const x = clamp01(u) - 1; return 1 + 2.70158 * x * x * x + 1.70158 * x * x; };
const font = (size: number): React.CSSProperties => ({ fontFamily: "Fredoka, sans-serif", fontWeight: 600, fontSize: size, lineHeight: 1.18, whiteSpace: "pre" });
const outline = (px: number): React.CSSProperties => ({ color: "#fff", WebkitTextStroke: `${px}px ${INK}`, paintOrder: "stroke fill" });
let probe: CanvasRenderingContext2D | null = null;
/** width in px of the longest line; needs the font loaded (EpisodeV3 mounts this layer after the assets) */
const widthOf = (text: string, size: number) => {
  probe ??= document.createElement("canvas").getContext("2d")!;
  probe.font = `600 ${size}px Fredoka`;
  return Math.max(...text.split("\n").map((l) => probe!.measureText(l).width));
};
type Of<K extends FlatFxUi["kind"]> = { u: Extract<FlatFxUi, { kind: K }>; n: number };

/** the whole text keeps its place from the first frame; the part not typed yet is transparent */
const Typed: React.FC<{ text: string; shown: number }> = ({ text, shown }) => (
  <>{text.slice(0, shown)}<span style={{ visibility: "hidden" }}>{text.slice(shown)}</span></>
);

const Speech: React.FC<Of<"speech">> = ({ u, n }) => {
  const size = u.size ?? 58, w = widthOf(u.text, size), h = u.text.split("\n").length * size * 1.18;
  const x = u.x * W, y = u.y * H, mx = u.mouth[0] * W, my = u.mouth[1] * H;
  const typed = <Typed text={u.text} shown={2 * (n + 1)} />;
  if (!u.bubble) {
    // a short tick between the text box and the mouth, on the line that joins them
    const nx = Math.min(x + w / 2 + 14, Math.max(x - w / 2 - 14, mx)), ny = Math.min(y + h / 2 + 8, Math.max(y - h / 2 - 8, my));
    const d = Math.hypot(mx - nx, my - ny) || 1, ux = (mx - nx) / d, uy = (my - ny) / d;
    const tick = `M ${nx + ux * 14} ${ny + uy * 14} L ${nx + ux * 58} ${ny + uy * 58}`;
    return (
      <>
        <svg width={W} height={H} style={{ position: "absolute" }}>
          <path d={tick} stroke={INK} strokeWidth="17" strokeLinecap="round" />
          <path d={tick} stroke="#fff" strokeWidth="8" strokeLinecap="round" />
        </svg>
        <div style={{ position: "absolute", left: x, top: y, transform: "translate(-50%, -50%)", ...font(size), ...outline(size * 0.2) }}>{typed}</div>
      </>
    );
  }
  const bw = w + 90, bh = h + 56, l = x - bw / 2, t = y - bh / 2, r = 26;
  // the tail leaves the bottom edge nearest the mouth and stops short of it
  const tx = Math.min(l + bw - 70, Math.max(l + 70, mx)), b = t + bh, ex = tx + (mx - tx) * 0.4, ey = b + (my - b) * 0.4;
  return (
    <div style={{ position: "absolute", width: W, height: H, transform: `scale(${popBack((n + 1) / 5)})`, transformOrigin: `${ex}px ${ey}px` }}>
      <svg width={W} height={H} style={{ position: "absolute" }}>
        <path d={`M ${l + r} ${t} H ${l + bw - r} q ${r} 0 ${r} ${r} V ${b - r} q 0 ${r} ${-r} ${r} H ${tx + 26} L ${ex} ${ey} L ${tx - 26} ${b} H ${l + r} q ${-r} 0 ${-r} ${-r} V ${t + r} q 0 ${-r} ${r} ${-r} Z`} fill="#fff" stroke={INK} strokeWidth="8" strokeLinejoin="round" />
      </svg>
      <div style={{ position: "absolute", left: x, top: y, transform: "translate(-50%, -50%)", textAlign: "center", color: INK, ...font(size) }}>{typed}</div>
    </div>
  );
};

const Card: React.FC<Of<"card">> = ({ u, n }) => {
  const words = u.text.split(/(?<=\s)/), shown = words.slice(0, 1 + Math.floor(n / (u.pace ?? 8))).join("").length;
  return (
    <AbsoluteFill style={{ background: "#000", alignItems: "center", justifyContent: "center" }}>
      <div style={{ ...font(92), color: "#fff", textAlign: "center" }}><Typed text={u.text} shown={shown} /></div>
    </AbsoluteFill>
  );
};

const CircleArrows: React.FC<Of<"circle_arrows">> = ({ u, n }) => {
  const rx = (u.w * W) / 2, ry = (u.h * H) / 2, cx = u.x * W, cy = u.y * H, frames = u.frames ?? 15;
  const at = (deg: number): [number, number] => [cx + rx * Math.cos((deg * Math.PI) / 180), cy + ry * Math.sin((deg * Math.PI) / 180)];
  // angles run clockwise on screen: 180 = left, 270 = top, 360 = right
  const arrow = (from: number, to: number, start: number, color: string, label?: string) => {
    const k = out3((n + 1 - start) / frames);
    if (n < start) return null;
    const end = from + (to - from) * k, pts: string[] = [];
    for (let i = 0; i <= 40; i++) pts.push(at(from + ((end - from) * i) / 40).join(","));
    const [x1, y1] = at(end), [x0, y0] = at(end - 2), a = Math.atan2(y1 - y0, x1 - x0);
    const line = `M ${pts.join(" L ")}`, head = `M 62,0 L -14,-46 L -14,46 Z`, place = `translate(${x1} ${y1}) rotate(${(a * 180) / Math.PI})`;
    const [lx, ly] = at((from + to) / 2);
    return (
      <g key={from} strokeLinejoin="round">
        <path d={line} stroke={INK} strokeWidth="46" fill="none" strokeLinecap="round" />
        <path d={head} transform={place} fill={color} stroke={INK} strokeWidth="18" />
        <path d={line} stroke={color} strokeWidth="28" fill="none" strokeLinecap="round" />
        <path d={head} transform={place} fill={color} />
        {label ? (
          <g transform={`translate(${lx} ${ly}) scale(${popBack((n - start - frames / 2) / 6)})`} visibility={n > start + frames / 2 ? "visible" : "hidden"}>
            <rect x={-widthOf(label, 64) / 2 - 34} y="-48" width={widthOf(label, 64) + 68} height="96" rx="20" fill="#fff" stroke={INK} strokeWidth="8" />
            <text textAnchor="middle" y="22" style={{ ...font(64), fill: INK }}>{label}</text>
          </g>
        ) : null}
      </g>
    );
  };
  const [a, b] = u.colors ?? ["#3cb55a", "#3cb55a"];
  return (
    <svg width={W} height={H} style={{ position: "absolute" }}>
      {arrow(198, 334, 0, a, u.labels?.[0])}
      {arrow(18, 154, frames, b, u.labels?.[1])}
    </svg>
  );
};

const BarChart: React.FC<Of<"bar_chart">> = ({ u, n }) => {
  const max = Math.max(...u.bars.map((b) => b.value)), base = 900, tall = 560, slot = Math.min(460, 1500 / u.bars.length), bw = slot * 0.56;
  return (
    <AbsoluteFill style={{ background: u.bg ?? "#f7e7c4" }}>
      <AbsoluteFill style={{ transform: `scale(${1 + 0.0005 * n})` }}>
      <div style={{ position: "absolute", top: 70, width: W, textAlign: "center", color: INK, ...font(76) }}>{u.title}</div>
      <svg width={W} height={H} style={{ position: "absolute" }}>
        {u.bars.map((b, i) => {
          const k = out3((u.at + n - b.from) / 14), h = (b.value / max) * tall * k, x = W / 2 + (i - (u.bars.length - 1) / 2) * slot;
          return (
            <g key={i}>
              {k > 0 ? <rect x={x - bw / 2} y={base - h} width={bw} height={h} fill={b.color ?? "#3cc4b0"} /> : null}
              {k > 0 ? <rect x={x - bw / 2} y={base - h} width={bw * 0.22} height={h} fill="rgba(20,20,50,.2)" /> : null}
              {k > 0 ? <rect x={x - bw / 2} y={base - h} width={bw} height={h} fill="none" stroke={INK} strokeWidth="9" strokeLinejoin="round" /> : null}
              {k > 0 ? <text x={x} y={base - h - 28} textAnchor="middle" style={{ ...font(68), fill: INK }}>{b.text}</text> : null}
              <text x={x} y={base + 78} textAnchor="middle" style={{ ...font(58), fill: INK }}>{b.label}</text>
            </g>
          );
        })}
        <path d={`M ${W / 2 - (u.bars.length * slot) / 2 - 30} ${base} H ${W / 2 + (u.bars.length * slot) / 2 + 30}`} stroke={INK} strokeWidth="10" strokeLinecap="round" />
      </svg>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

export const FlatUi: React.FC<{ items: FxUi[] }> = ({ items }) => {
  const f = useCurrentFrame();
  const { width } = useVideoConfig();
  return (
    <AbsoluteFill style={{ width: W, height: H, transform: `scale(${width / W})`, transformOrigin: "0 0" }}>
      {items.filter((u) => f >= u.at && f < u.until).map((u, i) => {
        const n = f - u.at;
        switch (u.kind) {
          case "speech": return <Speech key={i} u={u} n={n} />;
          case "card": return <Card key={i} u={u} n={n} />;
          case "circle_arrows": return <CircleArrows key={i} u={u} n={n} />;
          case "bar_chart": return <BarChart key={i} u={u} n={n} />;
          default: return null;
        }
      })}
    </AbsoluteFill>
  );
};
