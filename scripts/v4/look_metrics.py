#!/usr/bin/env python3
"""Look and camera numbers of a video or a folder of stills, for the side-by-side against the reference
(faceless-video-v4/references/LOOK_TARGETS.md).

  python3 scripts/v4/look_metrics.py out/two_cups_both_poisoned_final.mp4 [--camera] [--json out.json]
  python3 scripts/v4/look_metrics.py faceless-video-v4/references/private/ricks/<id>/   (stills: *.png / *.jpg)

Grade numbers (1 frame per second, caption band masked): CIE L* p2/p50/p98, the share of vivid pixels
(C* >= 40), hue (degrees) and C* of the dark (L* < 30) and bright (L* > 75) bands, and the blue/purple share
(hue 230-320 with C* >= 15). --camera adds camspeed.py's motion: share of moving frames, moves per 10 s, cuts.
"""
import argparse
import glob
import json
import os
import subprocess
import sys

import numpy as np
from PIL import Image

sys.path.insert(0, os.path.join(os.path.dirname(__file__), "..", "v3"))
import camspeed  # noqa: E402

W, H = 270, 480
# caption band of both channels (fraction of height): masked so white words do not lift p98
BAND = (0.6, 0.8)


def video_frames(path, fps=1.0):
    cmd = ["ffmpeg", "-v", "error", "-i", path, "-vf", f"fps={fps},scale={W}:{H}:flags=area", "-pix_fmt", "rgb24", "-f", "rawvideo", "-"]
    raw = subprocess.run(cmd, capture_output=True, check=True).stdout
    n = len(raw) // (W * H * 3)
    return np.frombuffer(raw[: n * W * H * 3], np.uint8).reshape(n, H, W, 3)


def still_frames(folder):
    files = sorted(glob.glob(os.path.join(folder, "**", "*.png"), recursive=True) + glob.glob(os.path.join(folder, "**", "*.jpg"), recursive=True))
    return np.stack([np.asarray(Image.open(f).convert("RGB").resize((W, H), Image.BOX)) for f in files]) if files else np.zeros((0, H, W, 3), np.uint8)


def lab(rgb):
    """sRGB uint8 -> CIE Lab (D65)"""
    c = rgb.astype(np.float64) / 255
    c = np.where(c <= 0.04045, c / 12.92, ((c + 0.055) / 1.055) ** 2.4)
    xyz = c @ np.array([[0.4124, 0.2126, 0.0193], [0.3576, 0.7152, 0.1192], [0.1805, 0.0722, 0.9505]])
    xyz /= np.array([0.95047, 1.0, 1.08883])
    f = np.where(xyz > 0.008856, np.cbrt(xyz), 7.787 * xyz + 16 / 116)
    return np.stack([116 * f[..., 1] - 16, 500 * (f[..., 0] - f[..., 1]), 200 * (f[..., 1] - f[..., 2])], axis=-1)


def band_hue(lab_px):
    if len(lab_px) < 50:
        return None
    a, b = lab_px[:, 1].mean(), lab_px[:, 2].mean()
    return {"hue": round(float(np.degrees(np.arctan2(b, a)) % 360)), "chroma": round(float(np.hypot(a, b)), 1)}


def grade(frames):
    keep = np.ones(H, bool)
    keep[int(BAND[0] * H): int(BAND[1] * H)] = False
    px = lab(frames[:, keep]).reshape(-1, 3)
    L, C = px[:, 0], np.hypot(px[:, 1], px[:, 2])
    hue = np.degrees(np.arctan2(px[:, 2], px[:, 1])) % 360
    p2, p50, p98 = np.percentile(L, [2, 50, 98])
    return {
        "frames": len(frames),
        "L_p2": round(float(p2), 1), "L_p50": round(float(p50), 1), "L_p98": round(float(p98), 1),
        "vivid": round(float(np.mean(C >= 40)), 3),
        "dark": band_hue(px[L < 30]), "bright": band_hue(px[L > 75]),
        "blue_purple": round(float(np.mean((hue >= 230) & (hue <= 320) & (C >= 15))), 3),
    }


def camera(path):
    fr = camspeed.frames(path)
    vec = np.array([[camspeed.motion(qa, qb) for qa, qb in zip(camspeed.quads(fr[i]), camspeed.quads(fr[i + 1]))] for i in range(len(fr) - 1)])
    speed = np.median(np.linalg.norm(vec, axis=2), axis=1)
    diff = np.abs(np.diff(fr, axis=0)).mean(axis=(1, 2))
    # a cut is an isolated spike: much bigger than both neighbours (fast moves and dips change over several frames)
    pad = np.concatenate([[0], diff, [0]])
    cuts = {i for i, d in enumerate(diff) if d > 22 and d > 3 * np.median(diff) and d > 2.5 * max(pad[i], pad[i + 2])}
    s = np.array([v for i, v in enumerate(speed) if i not in cuts])
    moving = s > camspeed.HOLD_RANGE[0]
    # a "move" = a run of at least 6 frames clearly faster than the hold around it
    fast = s > max(0.6, 2.5 * float(np.median(s)))
    moves, run = 0, 0
    for f in fast:
        run = run + 1 if f else 0
        moves += run == 6
    sec = len(fr) / 30
    return {"moving_share": round(float(moving.mean()), 3), "moves_per_10s": round(moves / sec * 10, 1), "cuts": len(cuts), "seconds": round(sec, 1)}


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("src", help="a video file or a folder of stills")
    ap.add_argument("--camera", action="store_true", help="also measure camera motion (video only, slow)")
    ap.add_argument("--json", help="write the numbers here too")
    a = ap.parse_args()
    is_video = os.path.isfile(a.src)
    frames = video_frames(a.src) if is_video else still_frames(a.src)
    if not len(frames):
        sys.exit(f"no frames in {a.src}")
    out = {"src": a.src, "grade": grade(frames)}
    if a.camera and is_video:
        out["camera"] = camera(a.src)
    print(json.dumps(out, indent=1))
    if a.json:
        with open(a.json, "w") as f:
            json.dump(out, f, indent=1)


if __name__ == "__main__":
    main()
