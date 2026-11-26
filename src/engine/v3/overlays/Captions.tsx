// One word at a time, hard swap, from the word's onset to the next word's onset.
import React, { useMemo } from "react";
import { useCurrentFrame, useVideoConfig } from "remotion";
import { FPS } from "../episode/fps";
import type { WordRec } from "../episode/types";

/** a gap longer than this after a word ends hides the caption */
const MAX_HOLD = 20;

export const captionTrack = (words: WordRec[]) =>
  words.map((w, i) => {
    const from = Math.floor(w.start_s * FPS + 0.5);
    const next = i + 1 < words.length ? Math.floor(words[i + 1].start_s * FPS + 0.5) : Infinity;
    const end = Math.round(w.end_s * FPS);
    return { text: w.word, from, to: next - end <= MAX_HOLD ? next : end + 6 };
  });

export const textStyle = (size: number, stroke: number, weight: number): React.CSSProperties => ({
  fontFamily: "Fredoka, sans-serif",
  fontWeight: weight,
  fontSize: size,
  lineHeight: 1.1,
  color: "#fff",
  WebkitTextStroke: `${stroke}px #000`,
  paintOrder: "stroke fill",
  textShadow: `0 ${size * 0.047}px 0 rgba(0,0,0,0.35)`,
  whiteSpace: "nowrap",
});

export const Centered: React.FC<{ at: number; children: React.ReactNode }> = ({ at, children }) => (
  <div style={{ position: "absolute", left: 0, right: 0, top: `${at * 100}%`, transform: "translateY(-50%)", display: "flex", justifyContent: "center", pointerEvents: "none" }}>{children}</div>
);

export const Captions: React.FC<{ words: WordRec[] }> = ({ words }) => {
  const frame = useCurrentFrame();
  const { width } = useVideoConfig();
  const track = useMemo(() => captionTrack(words), [words]);
  const cur = track.find((w) => frame >= w.from && frame < w.to);
  if (!cur) return null;
  const k = width / 1080;
  return (
    <Centered at={0.71}>
      <span style={textStyle(64 * k, 7 * k, 600)}>{cur.text}</span>
    </Centered>
  );
};
