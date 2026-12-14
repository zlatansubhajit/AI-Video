"""Measures a music track or a music stem: level, brightness, bass and hits per 10 s, then every moment the music changes.

  python3 crayon-explainer/scripts/measure_music.py music.wav [captions.srt] [start second of the file in the video]
"""
import re
import sys

import numpy as np

sys.path.insert(0, "scripts/v3")
from voice_lib import SR, decode  # noqa: E402

LAG = 5  # seconds compared before and after a moment


def captions(path):
    out, last = [], ""
    for block in re.split(r"\n\s*\n", open(path, encoding="utf8").read()):
        m = re.search(r"(\d+):(\d+):(\d+)[,.]\d+ --> ", block)
        for line in (block.split("\n") if m else []):
            line = line.strip()
            if line and "-->" not in line and not line.isdigit() and line != last:
                out.append((int(m[1]) * 3600 + int(m[2]) * 60 + int(m[3]), line))
                last = line
    return out


def db(x):
    return 10 * np.log10((x ** 2).mean() + 1e-12)


def bands(x):
    """mean level in dB of 24 bands for every second"""
    n = 4096
    win, edges, f = np.hanning(n), np.geomspace(50, 12000, 25), np.fft.rfftfreq(n, 1 / SR)
    rows = []
    for s in range(0, len(x) - SR + 1, SR):
        spec = np.abs(np.stack([np.fft.rfft(x[i:i + n] * win) for i in range(s, s + SR - n, n // 2)])).mean(0)
        rows.append([20 * np.log10(spec[(f >= a) & (f < b)].mean() + 1e-6) for a, b in zip(edges[:-1], edges[1:])])
    return np.array(rows)


def main():
    path, srt, start = sys.argv[1], sys.argv[2] if len(sys.argv) > 2 else None, int(sys.argv[3]) if len(sys.argv) > 3 else 0
    x = decode(path)
    n, hop = 8192, 4096
    win, f = np.hanning(n), np.fft.rfftfreq(n, 1 / SR)
    for t in range(0, len(x) // SR - 9, 10):
        part = x[t * SR:(t + 10) * SR]
        if db(part) < -60:
            print(f"{start + t:4d}s  silent")
            continue
        s = np.abs(np.stack([np.fft.rfft(part[i:i + n] * win) for i in range(0, len(part) - n, hop)]))
        flux = np.maximum(0, np.diff(np.log1p(100 * s), axis=0)).sum(1)
        hits = (flux > flux.mean() + flux.std()).sum() / 10
        print(f"{start + t:4d}s {db(part):6.1f} dB  bright {(s * f).sum() / s.sum():5.0f} Hz  bass {(s[:, f < 160] ** 2).sum() / (s ** 2).sum() * 100:3.0f} %  hits/s {hits:.1f}")
    b = bands(x)
    level, shape = b.mean(1), b - b.mean(1, keepdims=True)
    new = np.zeros(len(b))
    for i in range(LAG, len(b) - LAG):
        new[i] = np.sqrt(((shape[i - LAG:i].mean(0) - shape[i:i + LAG].mean(0)) ** 2).mean()) + 0.35 * abs(level[i - LAG:i].mean() - level[i:i + LAG].mean())
    peaks = [i for i in range(LAG, len(b) - LAG) if new[i] == new[max(0, i - 7):i + 8].max() and new[i] > 4.2]
    loud = [db(x[i * SR:(i + 3) * SR]) for i in range(len(x) // SR - 2)]
    lines = captions(srt) if srt else []
    for i in peaks:
        said = " ".join(text for t, text in lines if start + i - 3 <= t <= start + i + 5)[:150]
        print(f"change at {start + i}s, {level[i:i + LAG].mean() - level[i - LAG:i].mean():+.0f} dB  {said}")
    print(f"{len(peaks)} changes in {len(b)} s" + (f", one every {len(b) / len(peaks):.0f} s" if peaks else "") + f"; level swings {np.percentile(loud, 95) - np.percentile(loud, 5):.0f} dB")


if __name__ == "__main__":
    main()
