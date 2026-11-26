"""Audio helpers shared by the voice and mix scripts (numpy; ffmpeg for decoding)."""
import os
import subprocess
import sys
import wave

import numpy as np

from common import ROOT, die

SR = 48000

# the v2 template folder holds the loudness meter, instruments and effect generators
sys.path.append(os.path.join(ROOT, "faceless-video-v2", "templates", "audio"))


def decode(path, channels=1):
    """any audio file -> float64 array at 48 kHz, shape (n,) or (channels, n)"""
    cmd = ["ffmpeg", "-v", "error", "-i", path, "-f", "f32le", "-ac", str(channels), "-ar", str(SR), "-"]
    p = subprocess.run(cmd, capture_output=True, check=False)
    if p.returncode:
        die(f"ffmpeg could not read {path}: {p.stderr.decode(errors='replace')[-300:]}")
    x = np.frombuffer(p.stdout, np.float32).astype(np.float64)
    return x if channels == 1 else x.reshape(-1, channels).T


def write_wav16(path, x):
    x = np.atleast_2d(np.asarray(x, float))
    q = np.clip(np.round(x.T * 32767.0), -32768, 32767).astype("<i2")
    os.makedirs(os.path.dirname(path), exist_ok=True)
    with wave.open(path, "wb") as w:
        w.setnchannels(x.shape[0])
        w.setsampwidth(2)
        w.setframerate(SR)
        w.writeframes(q.tobytes())


def resample(x, sr):
    from scipy.signal import resample_poly
    if sr == SR:
        return np.asarray(x, float)
    g = np.gcd(int(sr), SR)
    return resample_poly(np.asarray(x, float), SR // g, int(sr) // g)


def envelope(x, hop=0.01):
    """RMS per hop"""
    n = int(SR * hop)
    m = len(x) // n
    if m == 0:
        return np.zeros(0)
    return np.sqrt((x[: m * n].reshape(m, n) ** 2).mean(axis=1))


def silences(x, min_len, threshold_db=-38.0, hop=0.01):
    """[(start_s, end_s)] stretches quieter than `threshold_db` below the loud level of the file"""
    e = envelope(x, hop)
    if not len(e):
        return []
    ref = np.percentile(e, 95) + 1e-9
    quiet = e < ref * 10 ** (threshold_db / 20)
    out, i = [], 0
    while i < len(quiet):
        if quiet[i]:
            j = i
            while j < len(quiet) and quiet[j]:
                j += 1
            if (j - i) * hop >= min_len:
                out.append((i * hop, j * hop))
            i = j
        else:
            i += 1
    return out


def speech_bounds(x, threshold_db=-38.0, hop=0.005):
    e = envelope(x, hop)
    if not len(e):
        return 0.0, 0.0
    ref = np.percentile(e, 95) + 1e-9
    loud = np.nonzero(e >= ref * 10 ** (threshold_db / 20))[0]
    if not len(loud):
        return 0.0, len(x) / SR
    return loud[0] * hop, (loud[-1] + 1) * hop


def mono_lufs(x):
    """integrated loudness of a mono file (BS.1770, as ffmpeg ebur128 reads it)"""
    import dsp
    v = dsp.integrated(x)
    return float(v - 3.0103) if np.isfinite(v) else -99.0


def atempo(x, factor):
    """time-stretch without pitch change; factor > 1 is faster"""
    if abs(factor - 1) < 1e-3:
        return x
    p = subprocess.run(
        ["ffmpeg", "-v", "error", "-f", "f32le", "-ac", "1", "-ar", str(SR), "-i", "-", "-af", f"atempo={factor:.5f}", "-f", "f32le", "-"],
        input=np.asarray(x, np.float32).tobytes(), capture_output=True, check=False,
    )
    if p.returncode:
        die("ffmpeg atempo failed: " + p.stderr.decode(errors="replace")[-300:])
    return np.frombuffer(p.stdout, np.float32).astype(np.float64)
