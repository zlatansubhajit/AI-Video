// Big callouts ("GOLD!", "$2", "5 DAYS"): appear with their word and hold to the end of the shot.
import React from "react";
import { useCurrentFrame, useVideoConfig } from "remotion";
import { Centered, textStyle } from "./Captions";

export const Callouts: React.FC<{ list: { text: string; from: number; to: number }[] }> = ({ list }) => {
  const frame = useCurrentFrame();
  const { width } = useVideoConfig();
  const live = list.filter((c) => frame >= c.from && frame < c.to);
  const cur = live[live.length - 1];
  if (!cur) return null;
  const k = width / 1080;
  return (
    <Centered at={0.24}>
      <span style={textStyle(120 * k, 9 * k, 700)}>{cur.text}</span>
    </Centered>
  );
};
