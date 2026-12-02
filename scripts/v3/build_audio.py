#!/usr/bin/env python3
"""Final soundtrack (plan A10): voice + ducked music bed + word-anchored SFX + sparse ambience.

  python3 scripts/v3/build_audio.py --slug <slug> [--no-music]

Music: a loop from public/audio/music/ (script.json "music": "<file>"), else synthesised. SFX come from each
shot's "sfx" list in script.json; a WAV at public/audio/sfx/<name>.wav replaces the synthesised sound.
Master: -14 LUFS integrated, true peak <= -1 dBTP, gentle 2:1 bus compression. Writes <slug>_mix.mp3.
"""
import argparse
import glob
import os
import re
import subprocess
import tempfile

import numpy as np
from scipy import ndimage, signal

from common import FPS, ROOT, audio_path, die, episode_dir, read_json, rel, resolve_anchor, word_frames
from voice_lib import SR, decode, write_wav16

import dsp  # noqa: E402
import sfx_lib

TARGET = -14.0
CEIL = -1.3
MUSIC_BELOW_VOICE = 7.0   # unducked; ducking adds 6 dB under speech -> about 13 dB speech-to-music
DUCK_DB = 6.0
AMBIENCE_BELOW_VOICE = 26.0  # supplied ambience beds sit this far under the voice


def lufs(x):
    v = dsp.integrated(x)
    return float(v) if np.isfinite(v) else -99.0


def fit(x, n):
    return x[..., :n] if x.shape[-1] >= n else np.pad(x, [(0, 0)] * (x.ndim - 1) + [(0, n - x.shape[-1])])


MUSIC = os.path.join(ROOT, "public", "audio", "music")
CROSSFADE = 0.4  # seconds between mood segments


def looped(x, n):
    """x repeated with 1 s crossfades until it is n samples long"""
    xf = SR
    while x.shape[1] < n and x.shape[1] > 2 * xf:
        ramp = np.linspace(0, 1, xf)
        tail = x[:, -xf:] * (1 - ramp) + x[:, :xf] * ramp
        x = np.concatenate([x[:, :-xf], tail, x[:, xf:]], axis=1)
    return fit(x, n)


def mood_track(mood):
    files = sorted(glob.glob(os.path.join(MUSIC, mood, "*.wav")) + glob.glob(os.path.join(MUSIC, mood, "*.mp3")))
    if files:
        print(f"music {mood}: {rel(files[0])}")
        return decode(files[0], 2)
    print(f"WARNING: no tracks in {rel(os.path.join(MUSIC, mood))}; using the synthesised loop for {mood}")
    return None


def arc_bed(arc, n, onsets):
    """one segment per mood cue, joined by short crossfades; a 'cut' cue mutes the bed for its length"""
    frames = sorted((resolve_anchor(c["at"], onsets), c) for c in arc)
    moods = [(f, c["mood"]) for f, c in frames if "mood" in c]
    if not moods:
        die("the music arc has no mood cue")
    bed, xf = np.zeros((2, n)), int(CROSSFADE * SR)
    synth = fit(sfx_lib.music(n / SR), n)
    tracks = {}
    for i, (f, mood) in enumerate(moods):
        a = 0 if i == 0 else min(n, int(f / FPS * SR))
        b = n if i + 1 == len(moods) else min(n, int(moods[i + 1][0] / FPS * SR))
        if mood not in tracks:
            tracks[mood] = mood_track(mood)
        src = looped(tracks[mood], n) if tracks[mood] is not None else synth
        end = min(n, b + xf)  # the tail overlaps the next segment's fade-in
        seg = src[:, : end - a].copy()
        if i:
            seg[:, :xf] *= np.linspace(0, 1, min(xf, seg.shape[1]))
        if i + 1 < len(moods):
            seg[:, -min(xf, seg.shape[1]):] *= np.linspace(1, 0, min(xf, seg.shape[1]))
        bed[:, a:end] += seg
    gain = np.ones(n)
    ramp = int(0.01 * SR)
    for f, c in frames:
        if "cut" in c:
            a = min(n, int(f / FPS * SR))
            b = min(n, a + int(c["dur"] * SR))
            gain[a:b] = 0
            gain[max(0, a - ramp):a] = np.minimum(gain[max(0, a - ramp):a], np.linspace(1, 0, a - max(0, a - ramp)))
            gain[b:b + ramp] = np.minimum(gain[b:b + ramp], np.linspace(0, 1, len(gain[b:b + ramp])))
    return bed * gain


def music_bed(script, n, onsets):
    music = script.get("music")
    if isinstance(music, list):
        return arc_bed(music, n, onsets)
    name = music
    files = [os.path.join(MUSIC, name)] if name else sorted(glob.glob(os.path.join(MUSIC, "*.wav")) + glob.glob(os.path.join(MUSIC, "*.mp3")))
    if files:
        if not os.path.exists(files[0]):
            die(f"music file {rel(files[0])} does not exist")
        print(f"music: {rel(files[0])}")
        return looped(decode(files[0], 2), n)
    print("music: synthesised loop")
    return sfx_lib.music(n / SR)


def duck(words, n):
    """gain curve: -6 dB while words are spoken (attack 20 ms, release 250 ms)"""
    ctrl = 1000
    m = int(n / SR * ctrl) + 2
    on = np.zeros(m)
    for w in words:
        on[max(0, int((w["start_s"] - 0.03) * ctrl)): int((w["end_s"] + 0.12) * ctrl)] = 1.0
    ka, kr = 1 - np.exp(-1 / (0.020 * ctrl)), 1 - np.exp(-1 / (0.250 * ctrl))
    env, e = np.zeros(m), 0.0
    for i in range(m):
        e += (on[i] - e) * (ka if on[i] > e else kr)
        env[i] = e
    return 10 ** (-DUCK_DB * np.interp(np.arange(n) / SR, np.arange(m) / ctrl, env) / 20)


def sound(name, seed, cache):
    user = os.path.join(ROOT, "public", "audio", "sfx", f"{name}.wav")
    if os.path.exists(user):
        return decode(user), sfx_lib.SFX.get(name, (None, -10))[1]
    if name not in sfx_lib.SFX:
        die(f"unknown sfx {name!r}; known: {', '.join(sorted(sfx_lib.SFX))} (or add public/audio/sfx/{name}.wav)")
    gen, level = sfx_lib.SFX[name]
    key = (name, seed % 3)  # three variations of every sound
    if key not in cache:
        cache[key] = np.asarray(gen(np.random.default_rng(1000 + seed % 3 + len(name))), float)
    return cache[key], level


def effects(script, timeline, onsets, n, voice_lufs):
    out = np.zeros((2, n))
    cache, cues = {}, []
    span = {s["id"]: s for s in timeline["shots"]}
    owner = {}
    for s in timeline["shots"]:  # merged shots hand their cues to the shot that absorbed them
        for w in range(s["firstWord"], s["lastWord"] + 1):
            owner[w] = s["id"]
    for shot in script["shots"]:
        t = span.get(shot["id"]) or span[owner[shot["words"][0]]]
        for cue in shot.get("sfx", []):
            first = resolve_anchor(cue["at"], onsets, t["start"], t["end"])
            for k in range(int(cue.get("count", 1))):
                frame = first + k * int(cue.get("period", 0))
                cues.append((frame, cue["name"], float(cue.get("gain", 0)), shot["id"]))
    for i, (frame, name, gain, sid) in enumerate(sorted(cues)):
        x, level = sound(name, i, cache)
        peak = dsp.momentary_max(np.pad(x, (0, max(0, int(0.4 * SR) - len(x)))))
        if not np.isfinite(peak):
            continue
        dsp.place(out, x, frame / FPS, 10 ** ((voice_lufs + level + gain - peak) / 20))
    return out, len(cues)


def ambience(script, timeline, n, voice_lufs):
    """sparse events only: crickets at night, a few birds by day, nothing indoors"""
    r = np.random.default_rng(77)
    out = np.zeros((2, n))
    cache = {}
    by_id = {s["id"]: s for s in script["shots"]}
    next_t = {"birds": 0.4, "crickets": 0.0}
    beds = {}  # supplied amb_<location>_<day|night>.wav loops replace the sparse events for their shots
    for t in timeline["shots"]:
        shot = by_id.get(t["id"], {})
        name = f"amb_{shot.get('location')}_{'night' if shot.get('light') == 'night' else 'day'}"
        if os.path.exists(os.path.join(ROOT, "public", "audio", "sfx", f"{name}.wav")):
            env = beds.setdefault(name, np.zeros(n))
            env[int(t["start"] / FPS * SR): int(t["end"] / FPS * SR)] = 1.0
            continue
        if shot.get("location") == "macro_tabletop":
            continue
        name = "crickets" if shot.get("light") == "night" else "birds"
        a, b = t["start"] / FPS, t["end"] / FPS
        at = max(a, next_t[name])
        while at < b:
            x, level = sound(name, int(at * 3), cache)
            peak = dsp.momentary_max(x)
            if np.isfinite(peak):
                dsp.place(out, dsp.pan(x, r.uniform(-0.6, 0.6)), at, 10 ** ((voice_lufs + level - peak) / 20))
            at += r.uniform(1.1, 1.8) if name == "crickets" else r.uniform(3.5, 7.0)
        next_t[name] = at
    for name, env in beds.items():
        loop = looped(decode(os.path.join(ROOT, "public", "audio", "sfx", f"{name}.wav"), 2), n)
        loop = loop * 10 ** ((voice_lufs - AMBIENCE_BELOW_VOICE - lufs(loop)) / 20)
        out += loop * ndimage.uniform_filter1d(env, int(0.25 * SR))[None, :]
        print(f"ambience bed: {name}")
    return out


def compress(x):
    """2:1 bus compression, about 3 dB on the loudest moments"""
    power = (x ** 2).mean(axis=0)
    level = 10 * np.log10(ndimage.uniform_filter1d(power, int(0.03 * SR)) + 1e-12)
    loud = level[level > -60]
    if not len(loud):
        return x
    threshold = np.percentile(loud, 99) - 6
    reduction = np.maximum(0, level - threshold) * 0.5
    reduction = ndimage.uniform_filter1d(ndimage.maximum_filter1d(reduction, int(0.08 * SR)), int(0.08 * SR))
    return x * 10 ** (-reduction / 20)


def limit(x, ceil_db):
    c = 10 ** (ceil_db / 20)
    n = x.shape[1]
    up = np.abs(signal.resample_poly(x, 4, 1, axis=-1)).max(axis=0)
    peak = np.pad(up, (0, max(0, 4 * n - len(up))))[: 4 * n].reshape(n, 4).max(axis=1)
    gain = np.minimum(1.0, c / np.maximum(peak, 1e-12))
    look = int(0.004 * SR)
    gain = ndimage.minimum_filter1d(gain, 4 * look + 1)
    gain = ndimage.uniform_filter1d(gain, 2 * look + 1)
    return x * gain


def master(mix, ceil_db):
    g = TARGET - lufs(mix)
    for _ in range(6):
        y = limit(mix * 10 ** (g / 20), ceil_db)
        err = TARGET - lufs(y)
        if abs(err) < 0.1:
            break
        g += err
    return y


def measure(path):
    r = subprocess.run(["ffmpeg", "-hide_banner", "-nostats", "-i", path, "-af", "ebur128=peak=true", "-f", "null", "-"],
                       capture_output=True, text=True, check=False)
    text = r.stderr[r.stderr.rfind("Summary:"):]
    i = re.search(r"I:\s+(-?[\d.]+) LUFS", text)
    p = re.search(r"Peak:\s+(-?[\d.]+) dBFS", text)
    return (float(i.group(1)) if i else None), (float(p.group(1)) if p else None)


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("--slug", required=True)
    ap.add_argument("--no-music", action="store_true")
    args = ap.parse_args()

    script = read_json(f"{episode_dir(args.slug)}/script.json")
    timeline = read_json(audio_path(args.slug, "timeline.json"))
    words = read_json(audio_path(args.slug, "words.json"))
    voice_path = audio_path(args.slug, "voice.wav")
    if not os.path.exists(voice_path):
        die(f"missing {rel(voice_path)}")
    n = int(round(timeline["total_frames"] / FPS * SR))
    voice = dsp.st(fit(decode(voice_path), n))
    v = lufs(voice)

    parts = {"voice": voice}
    if not args.no_music:
        bed = music_bed(script, n, word_frames(words))
        bed = bed * 10 ** ((v - MUSIC_BELOW_VOICE - lufs(bed)) / 20)
        bed = bed * duck(words, n)[None, :]
        fade = int(0.5 * SR)
        bed[:, -fade:] *= np.linspace(1, 0, fade)
        parts["music"] = bed
    parts["sfx"], count = effects(script, timeline, word_frames(words), n, v)
    parts["ambience"] = ambience(script, timeline, n, v)
    mix = compress(sum(parts.values()))

    out = audio_path(args.slug, "mix.mp3")
    ceil = CEIL
    with tempfile.TemporaryDirectory() as tmp:
        wav = os.path.join(tmp, "mix.wav")
        for _ in range(3):
            write_wav16(wav, master(mix, ceil))
            p = subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", wav, "-c:a", "libmp3lame", "-b:a", "192k", out], capture_output=True, text=True, check=False)
            if p.returncode:
                die("mp3 encode failed: " + p.stderr[-300:])
            i, peak = measure(out)
            if peak is None or peak <= -1.0:
                break
            ceil -= peak + 1.0 + 0.1

    speech = np.zeros(n, bool)
    for w in words:
        speech[int(w["start_s"] * SR): int(w["end_s"] * SR)] = True
    note = ""
    if "music" in parts and speech.any():
        ratio = 10 * np.log10((voice[:, speech] ** 2).mean() / ((parts["music"][:, speech] ** 2).mean() + 1e-12))
        note = f", speech-to-music {ratio:.1f} dB"
    print(f"wrote {rel(out)}: {n / SR:.1f} s, {i} LUFS, true peak {peak} dBTP, {count} sfx cues{note}")
    if i is None or abs(i - TARGET) > 1 or (peak is not None and peak > -1.0):
        print("WARNING: the master is outside -14 LUFS / -1 dBTP; check the sources")


if __name__ == "__main__":
    main()
