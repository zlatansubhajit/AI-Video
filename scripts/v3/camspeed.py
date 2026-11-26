#!/usr/bin/env python3
"""Camera motion check of a rendered video (plan A7).

Phase correlation (refined by a gradient fit for sub-pixel motion) between consecutive 64x114 grey
thumbnails, per quadrant, so a push-in, whose global shift is zero, is still measured. Per shot it reports the
typical speed in thumbnail px/frame, fast moves ("snaps") with the frame of their
peak, and direction reversals.

  python3 scripts/v3/camspeed.py out/video.mp4 [--slug no_treasure_sign]
"""
import argparse
import subprocess

import numpy as np
from scipy.ndimage import gaussian_filter

from common import audio_path, die, read_json

W, H = 64, 114
# the reference holds measure 0.2-1.0 px/f (camera plus background); HOLD_PUSH alone gives 0.05-0.2
FROZEN, HOLD_RANGE = 0.02, (0.2, 1.0)
SNAP = 3.0


def frames(path):
    cmd = ["ffmpeg", "-v", "error", "-i", path, "-vf", f"scale={W}:{H}:flags=area,format=gray", "-f", "rawvideo", "-"]
    raw = subprocess.run(cmd, capture_output=True, check=False)
    if raw.returncode:
        die("ffmpeg failed: " + raw.stderr.decode(errors="replace")[-400:])
    n = len(raw.stdout) // (W * H)
    return np.frombuffer(raw.stdout[: n * W * H], np.uint8).reshape(n, H, W).astype(np.float32)


def shift(a, b):
    """(dx, dy) that moves a onto b, with sub-pixel peak fitting."""
    win = np.outer(np.hanning(a.shape[0]), np.hanning(a.shape[1]))
    fa = np.fft.rfft2((a - a.mean()) * win)
    fb = np.fft.rfft2((b - b.mean()) * win)
    cross = fb * np.conj(fa)
    cross /= np.abs(cross) + 1e-6
    # soften the highest frequencies so that noise does not dominate the peak
    fy = np.fft.fftfreq(a.shape[0])[:, None]
    fx = np.fft.rfftfreq(a.shape[1])[None, :]
    corr = np.fft.irfft2(cross * np.exp(-(fx ** 2 + fy ** 2) * 12), s=a.shape)
    iy, ix = np.unravel_index(np.argmax(corr), corr.shape)

    def refine(i, n, line):
        l, c, r = line[(i - 1) % n], line[i], line[(i + 1) % n]
        d = l - 2 * c + r
        off = 0.0 if abs(d) < 1e-9 else 0.5 * (l - r) / d
        v = i + off
        return v - n if v > n / 2 else v

    return np.array([refine(ix, a.shape[1], corr[iy, :]), refine(iy, a.shape[0], corr[:, ix])])


def refine_small(a, b, d):
    """gradient (Lucas-Kanade) solution for sub-pixel motion, where the correlation peak is biased"""
    if np.abs(d).max() > 1.2:
        return d
    a, b = gaussian_filter(a, 1.0), gaussian_filter(b, 1.0)  # smooth, so that differences match gradients
    gy, gx = np.gradient((a + b) / 2)
    dt = b - a
    inner = (slice(2, -2), slice(2, -2))
    m = np.stack([gx[inner].ravel(), gy[inner].ravel(), np.ones(gx[inner].size)], axis=1)
    sol = np.linalg.lstsq(m, -dt[inner].ravel(), rcond=None)[0][:2]
    return sol if np.linalg.norm(sol - d) < 1.0 else d


def motion(a, b):
    return refine_small(a, b, shift(a, b))


def quads(f):
    h, w = f.shape[0] // 2, f.shape[1] // 2
    return [f[:h, :w], f[:h, w:], f[h:, :w], f[h:, w:]]


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("video")
    ap.add_argument("--slug", help="take shot boundaries from public/audio/<slug>_timeline.json")
    args = ap.parse_args()

    fr = frames(args.video)
    if len(fr) < 2:
        die("the video has fewer than two frames")
    vec = np.array([[motion(qa, qb) for qa, qb in zip(quads(fr[i]), quads(fr[i + 1]))] for i in range(len(fr) - 1)])
    speed = np.median(np.linalg.norm(vec, axis=2), axis=1)

    if args.slug:
        tl = read_json(audio_path(args.slug, "timeline.json"))
        shots = [(s["id"], s["start"], min(s["end"], len(fr))) for s in tl["shots"]]
    else:
        diff = np.abs(np.diff(fr, axis=0)).mean(axis=(1, 2))
        cuts = [0] + [i + 1 for i, d in enumerate(diff) if d > 22 and d > 3 * np.median(diff)] + [len(fr)]
        shots = [(f"#{k + 1}", a, b) for k, (a, b) in enumerate(zip(cuts, cuts[1:])) if b > a]

    print(f"{'shot':>6} {'frames':>11} {'hold px/f':>9}  snaps (start+peak)      reversals")
    bad = 0
    for sid, a, b in shots:
        s = speed[a: b - 1]
        if len(s) == 0:
            continue
        holds = s[s < SNAP]
        hold = float(np.median(holds)) if len(holds) else 0.0
        snaps = []
        i = 0
        while i < len(s):
            if s[i] >= SNAP:
                j = i
                while j < len(s) and s[j] >= SNAP:
                    j += 1
                snaps.append(f"{a + i}+{int(np.argmax(s[i:j]))}")
                i = j
            else:
                i += 1
        flips = 0
        for k in range(a, b - 2):
            u, v = vec[k], vec[k + 1]
            moving = (np.linalg.norm(u, axis=1) > 0.35) & (np.linalg.norm(v, axis=1) > 0.35)
            if np.sum(moving & ((u * v).sum(axis=1) < 0)) >= 3:
                flips += 1
        note = ("  (frozen: add HOLD_PUSH)" if hold < FROZEN else "  (below 0.2: push only)" if hold < HOLD_RANGE[0]
                else "  (fast)" if hold > HOLD_RANGE[1] else "")
        bad += flips > 0
        print(f"{sid:>6} {a:>5}-{b:<5} {hold:9.2f}  {', '.join(snaps) or '-':<22}  {flips}{note}")
    print(f"\nshots with direction reversals: {bad} (expected 0; handheld and moving actors can cause some)")


if __name__ == "__main__":
    main()
