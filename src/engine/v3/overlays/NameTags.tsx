// Name tags ("TALENT"): white caption text with a small arrow, pinned to a spot in the world, so it follows its character
// through every camera move. Kept inside the frame; pops in over 6 frames, fades over the last 4.
import React from "react";
import * as THREE from "three";
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from "remotion";
import { placeCamera } from "../camera/moves";
import { cameraAt } from "../episode/Stage";
import type { FxUi } from "../episode/fx";
import type { ResolvedEpisode, ResolvedShot } from "../episode/resolve";
import { textStyle } from "./Captions";

const SIZE = 66, SPACING = 1.5, MARGIN = 36, TOP = 130; // px at 1080 wide; TOP keeps clear of the Shorts top bar
const probe = new THREE.PerspectiveCamera();
let pen: CanvasRenderingContext2D | null = null;
/** needs the font loaded: EpisodeV3 mounts this layer after the assets */
const widthOf = (text: string) => {
  pen ??= document.createElement("canvas").getContext("2d")!;
  pen.font = `600 ${SIZE}px Fredoka, sans-serif`;
  return pen.measureText(text).width + SPACING * text.length + 14;
};

/** `clock` = the frame the 3D stage shows (a freeze or rewind holds the tags with it) */
export const NameTags: React.FC<{ ep: ResolvedEpisode; shot: ResolvedShot; clock: number; items: FxUi[] }> = ({ ep, shot, clock, items }) => {
  const f = useCurrentFrame();
  const { width, height, fps } = useVideoConfig();
  const live = items.flatMap((u) => (u.kind === "name_tag" && f >= u.at && f < u.until ? [u] : []));
  if (!live.length) return null;
  const k = width / 1080;
  probe.aspect = width / height;
  placeCamera(probe, cameraAt(ep, shot, clock - shot.start, width / height, fps));
  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      <div style={{ position: "absolute", left: 0, top: 0, width: 1080, height: height / k, transform: `scale(${k})`, transformOrigin: "0 0" }}>
        {live.map((u) => {
          const p = new THREE.Vector3(...u.pos).project(probe);
          if (p.z > 1) return null; // behind the camera
          const half = widthOf(u.text) / 2, x = (p.x * 0.5 + 0.5) * 1080, y = Math.max(TOP, (0.5 - p.y * 0.5) * (height / k));
          const cx = Math.min(1080 - MARGIN - half, Math.max(MARGIN + half, x));
          const tip = Math.min(half - 24, Math.max(24 - half, x - cx)); // the arrow stays under the text
          const t = Math.min(1, (f - u.at + 1) / 6) - 1, pop = 1 + 2.7 * t * t * t + 1.7 * t * t;
          return (
            <div key={u.text} style={{ position: "absolute", left: cx, top: y, transform: `translate(-50%, -100%) scale(${pop})`, transformOrigin: `calc(50% + ${tip}px) 100%`, opacity: Math.min(1, (u.until - f) / 4) }}>
              <div style={{ ...textStyle(SIZE, 9, 600), letterSpacing: SPACING, paddingBottom: 22 }}>{u.text}</div>
              <svg width={36} height={24} viewBox="0 0 36 24" style={{ position: "absolute", bottom: 0, left: `calc(50% + ${tip - 18}px)` }}>
                <path d="M5 4 H31 L18 20 Z" fill="#fff" stroke="#000" strokeWidth={5} strokeLinejoin="round" paintOrder="stroke" />
              </svg>
            </div>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};
