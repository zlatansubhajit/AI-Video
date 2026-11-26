#!/usr/bin/env python3
"""
Build the final mix for "No Treasure Buried Here" (no_treasure_sign).

- Reads the edge-tts voice track + measured timeline/words.
- Synthesizes a deterministic comedic acoustic/bass score (no Math.random).
- Layers scene-scoped, frame-locked SFX (digs, coins, crickets, trombone, etc.).
- Ducks the score under the voice with a smoothed envelope.
- Masters to -15 LUFS / -1.2 dBTP and writes public/audio/no_treasure_sign_mix.mp3.

Everything is seeded; re-running produces the same audio.
"""

import json
import os
import re
import subprocess
import sys
import tempfile

import numpy as np
from scipy.signal import fftconvolve, lfilter

SR = 48000
FPS = 30
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
AUDIO_DIR = os.path.join(ROOT, "public", "audio")
VOICE = os.path.join(AUDIO_DIR, "no_treasure_sign_voice.mp3")
TIMELINE = os.path.join(AUDIO_DIR, "no_treasure_sign_timeline.json")
OUT = os.path.join(AUDIO_DIR, "no_treasure_sign_mix.mp3")

TARGET_LUFS = -15.0
TARGET_TP = -1.2
SCORE_GAIN = 0.927   # = 0.09 / rms(score) of the approved draft
SFX_GAIN = 2.174     # = 0.075 / rms(sfx) of the approved draft (with beds)


# ---------------------------------------------------------------------------
# Small DSP helpers
# ---------------------------------------------------------------------------
def lowpass(x, cutoff):
    alpha = 1.0 - np.exp(-2.0 * np.pi * cutoff / SR)
    return lfilter([alpha], [1.0, -(1.0 - alpha)], x)


def highpass(x, cutoff):
    return x - lowpass(x, cutoff)


def env_ad(t, attack, decay):
    a = np.clip(t / max(attack, 1e-5), 0.0, 1.0)
    return a * np.exp(-np.maximum(t - attack, 0.0) * decay)


def add(buf, t, sig, gain=1.0):
    """Mix `sig` into `buf` starting at time t (seconds), clipping to the end."""
    if sig is None or len(sig) == 0:
        return
    start = int(round(t * SR))
    if start >= len(buf):
        return
    if start < 0:
        sig = sig[-start:]
        start = 0
    n = min(len(sig), len(buf) - start)
    if n <= 0:
        return
    buf[start : start + n] += sig[:n] * gain


def tvec(dur):
    return np.arange(int(round(dur * SR)), dtype=np.float64) / SR


# ---------------------------------------------------------------------------
# Voice
# ---------------------------------------------------------------------------
def load_voice():
    cmd = [
        "ffmpeg", "-v", "error", "-i", VOICE,
        "-ac", "1", "-ar", str(SR), "-f", "f32le", "-",
    ]
    raw = subprocess.check_output(cmd)
    return np.frombuffer(raw, dtype=np.float32).astype(np.float64)


def voice_envelope(voice, win_s=0.09, release_s=0.22):
    """Smoothed 0..1 envelope used to duck the score under speech."""
    rect = np.abs(voice)
    win = max(1, int(win_s * SR))
    kernel = np.ones(win) / win
    env = fftconvolve(rect, kernel, mode="same")
    # Release smoothing (attack is naturally fast because of the max below).
    rel = 1.0 - np.exp(-1.0 / (release_s * SR))
    out = np.empty_like(env)
    prev = 0.0
    for i in range(0, len(env), 1):
        v = env[i]
        prev = max(v, prev + (v - prev) * rel) if v > prev else v
        out[i] = prev
    peak = float(np.percentile(out, 99.0)) or 1.0
    return np.clip(out / peak, 0.0, 1.0)


# ---------------------------------------------------------------------------
# Instruments
# ---------------------------------------------------------------------------
def pluck(freq, dur, rng, brightness=1.0):
    t = tvec(dur)
    det = 1.0 + (rng.random() - 0.5) * 0.004
    f = freq * det
    sig = (
        0.62 * np.sin(2 * np.pi * f * t)
        + 0.24 * brightness * np.sin(2 * np.pi * 2.002 * f * t)
        + 0.11 * brightness * np.sin(2 * np.pi * 3.01 * f * t)
        + 0.05 * brightness * np.sin(2 * np.pi * 4.97 * f * t)
    )
    body = env_ad(t, 0.004, 7.5)
    pick = rng.standard_normal(len(t)) * np.exp(-t * 220.0) * 0.18
    return (sig * body + pick).astype(np.float64)


def bass_note(freq, dur):
    t = tvec(dur)
    sig = np.sin(2 * np.pi * freq * t) + 0.35 * np.sin(2 * np.pi * 2 * freq * t)
    sig = np.tanh(sig * 1.4) * env_ad(t, 0.008, 3.2)
    return sig.astype(np.float64)


def woodblock(rng):
    t = tvec(0.09)
    n = highpass(rng.standard_normal(len(t)), 900.0)
    body = np.sin(2 * np.pi * 1180.0 * t) * np.exp(-t * 55.0)
    return (n * np.exp(-t * 90.0) * 0.5 + body * 0.5).astype(np.float64)


def shaker(rng):
    t = tvec(0.045)
    n = lowpass(highpass(rng.standard_normal(len(t)), 2500.0), 7000.0)
    return (n * np.exp(-t * 110.0) * 0.5).astype(np.float64)


def dig_crunch(rng, heavy=1.0):
    t = tvec(0.34)
    n = lowpass(rng.standard_normal(len(t)), 1500.0)
    crunch = n * np.exp(-t * 16.0)
    thump = np.sin(2 * np.pi * (78.0 - 30.0 * t / 0.34) * t) * np.exp(-t * 12.0)
    scat = highpass(rng.standard_normal(len(t)), 2600.0) * np.exp(-t * 40.0) * 0.25
    return ((crunch * 0.8 + thump * 0.9 + scat) * heavy).astype(np.float64)


def coin_clink(rng, pitch=1.0):
    t = tvec(0.42)
    sig = np.zeros_like(t)
    for i, f in enumerate((2280.0, 3090.0, 4210.0)):
        sig += (0.5 / (i + 1)) * np.sin(2 * np.pi * f * pitch * t + rng.random() * 0.4)
    sig *= np.exp(-t * 16.0)
    sig += highpass(rng.standard_normal(len(t)), 5000.0) * np.exp(-t * 120.0) * 0.2
    return sig.astype(np.float64)


def cash_register(rng):
    t = tvec(0.75)
    ding = (
        np.sin(2 * np.pi * 2093.0 * t) + 0.5 * np.sin(2 * np.pi * 3136.0 * t)
    ) * np.exp(-t * 7.0)
    t2 = tvec(0.2)
    clack = lowpass(rng.standard_normal(len(t2)), 900.0) * np.exp(-t2 * 55.0)
    out = ding * 0.55
    add(out, 0.22, clack, 0.9)
    return out.astype(np.float64)


def whoosh(rng, dur=0.7, up=True):
    t = tvec(dur)
    n = rng.standard_normal(len(t))
    sweep = 300.0 + (2400.0 if up else -2400.0) * (t / dur)
    # Cheap time-varying band: crossfade low/high passed copies.
    lo = lowpass(n, 500.0)
    hi = highpass(n, 2500.0)
    mix = (t / dur) if up else (1.0 - t / dur)
    sig = lo * (1.0 - mix) + hi * mix
    return (sig * np.sin(np.pi * np.clip(t / dur, 0, 1)) ** 2).astype(np.float64)


def cricket(rng):
    t = tvec(0.34)
    carrier = np.sin(2 * np.pi * 4300.0 * t)
    chirp = (np.sin(2 * np.pi * 17.0 * t) > 0.2).astype(np.float64)
    return (carrier * chirp * np.exp(-t * 4.0) * 0.35).astype(np.float64)


def creak(rng):
    t = tvec(0.6)
    f = 180.0 + 60.0 * np.sin(2 * np.pi * 3.0 * t)
    sig = np.sin(2 * np.pi * f * t) * (0.5 + 0.5 * np.sin(2 * np.pi * 23.0 * t))
    return (sig * env_ad(t, 0.02, 4.0) * 0.4).astype(np.float64)


def trombone(freq, dur, rng, slide=0.0):
    t = tvec(dur)
    f = freq * (1.0 + slide * (t / dur))
    vib = 1.0 + 0.006 * np.sin(2 * np.pi * 5.5 * t)
    sig = np.zeros_like(t)
    for k in range(1, 7):
        sig += (1.0 / k) * np.sin(2 * np.pi * f * k * vib * t)
    sig = lowpass(sig, 1600.0)
    amp = env_ad(t, 0.05, 1.6)
    return (np.tanh(sig * 0.8) * amp * 0.45).astype(np.float64)


def bell(freq, dur, rng):
    t = tvec(dur)
    sig = np.zeros_like(t)
    for i, mult in enumerate((1.0, 2.01, 2.99, 4.2)):
        sig += (1.0 / (i + 1)) * np.sin(2 * np.pi * freq * mult * t)
    return (sig * np.exp(-t * 2.2) * 0.35).astype(np.float64)


def puff(rng):
    t = tvec(0.5)
    n = lowpass(rng.standard_normal(len(t)), 1200.0)
    return (n * np.exp(-t * 14.0) * 0.6).astype(np.float64)


def plow_scrape(rng):
    t = tvec(0.8)
    n = lowpass(rng.standard_normal(len(t)), 2200.0)
    grit = n * (0.6 + 0.4 * np.sin(2 * np.pi * 31.0 * t)) * np.exp(-t * 3.0)
    rumble = np.sin(2 * np.pi * 62.0 * t) * np.exp(-t * 3.5) * 0.6
    return (grit * 0.7 + rumble).astype(np.float64)


def murmur(dur, rng, density=7.0, gain=1.0):
    """Crowd walla WITHOUT broadband noise.

    The old crowd_bed() was continuous low-passed white noise, which (together
    with the wind bed) is the constant background hiss heard through the whole
    draft. This builds chatter from short voiced "syllable" grains instead:
    a band-limited glottal buzz (140-260 Hz) through two vowel formants, each
    grain 70-190 ms with a smooth envelope, so between grains it is silent.
    """
    n = int(round(dur * SR))
    out = np.zeros(n)
    count = int(dur * density)
    for _ in range(count):
        g_dur = 0.07 + rng.random() * 0.12
        t = tvec(g_dur)
        f0 = 140.0 + rng.random() * 120.0
        f0 = f0 * (1.0 + (rng.random() - 0.5) * 0.25 * t / g_dur)
        ph = 2 * np.pi * np.cumsum(f0) / SR
        buzz = np.zeros_like(t)
        for k in range(1, 9):
            buzz += np.sin(k * ph) / k
        f1 = 450.0 + rng.random() * 450.0
        f2 = 1100.0 + rng.random() * 900.0
        voiced = lowpass(buzz, f2) - 0.6 * lowpass(buzz, f1 * 0.5)
        envg = np.sin(np.pi * np.clip(t / g_dur, 0, 1)) ** 1.5
        add(out, rng.random() * max(0.0, dur - g_dur), voiced * envg * (0.5 + rng.random() * 0.5))
    fade = np.minimum(1.0, np.minimum(tvec(dur) / 0.5, (dur - tvec(dur)) / 0.5))
    return (out[: len(fade)] * np.clip(fade, 0, 1) * 0.22 * gain).astype(np.float64)


def cheer(rng):
    """Short tonal 'hooray' swell built from rising voiced grains (no hiss)."""
    dur = 1.3
    out = np.zeros(int(round(dur * SR)))
    for _ in range(14):
        g_dur = 0.35 + rng.random() * 0.45
        t = tvec(g_dur)
        f0 = (180.0 + rng.random() * 140.0) * (1.0 + 0.35 * t / g_dur)
        ph = 2 * np.pi * np.cumsum(f0) / SR
        buzz = sum(np.sin(k * ph) / k for k in range(1, 7))
        voiced = lowpass(buzz, 1500.0 + rng.random() * 800.0)
        envg = env_ad(t, 0.06, 3.0)
        add(out, rng.random() * 0.35, voiced * envg)
    return (out * 0.28).astype(np.float64)


# ---------------------------------------------------------------------------
# Score
# ---------------------------------------------------------------------------
NOTE = {
    "D2": 73.42, "E2": 82.41, "F#2": 92.50, "G2": 98.00, "A2": 110.00,
    "B2": 123.47, "C#3": 138.59, "D3": 146.83, "E3": 164.81, "F#3": 185.00,
    "G3": 196.00, "A3": 220.00, "B3": 246.94, "C#4": 277.18, "D4": 293.66,
    "E4": 329.63, "F#4": 369.99, "G4": 392.00, "A4": 440.00, "B4": 493.88,
    "C#5": 554.37, "D5": 587.33, "E5": 659.25, "F#5": 739.99, "G5": 783.99,
    "A5": 880.00, "B5": 987.77, "D6": 1174.66, "E6": 1318.51, "F#6": 1479.98,
    "G6": 1567.98, "A6": 1760.0,
}

# D major: I - V - vi - IV, one bar each.
CHORDS = [
    {"root": "D2", "arp": ["D4", "F#4", "A4", "F#4", "D4", "A4", "F#4", "A4"], "triad": ["D4", "F#4", "A4"]},
    {"root": "A2", "arp": ["A3", "C#4", "E4", "C#4", "A3", "E4", "C#4", "E4"], "triad": ["A3", "C#4", "E4"]},
    {"root": "B2", "arp": ["B3", "D4", "F#4", "D4", "B3", "F#4", "D4", "F#4"], "triad": ["B3", "D4", "F#4"]},
    {"root": "G2", "arp": ["G3", "B3", "D4", "B3", "G3", "D4", "B3", "D4"], "triad": ["G3", "B3", "D4"]},
]

# Sections: (start_s, end_s, label)
SECTIONS = [
    (0.0, 6.4, "intro"),
    (6.4, 16.2, "curious"),
    (16.2, 24.0, "banker"),
    (24.0, 30.0, "night"),
    (30.0, 41.0, "frenzy"),
    (41.0, 51.2, "deflate"),
    (51.2, 59.9, "reveal"),
    (59.9, 70.5, "resolve"),
]

SECTION_GAIN = {
    "intro": 0.55,
    "curious": 0.85,
    "banker": 1.0,
    "night": 0.45,
    "frenzy": 1.15,
    "deflate": 0.6,
    "reveal": 1.0,
    "resolve": 1.05,
}


def section_at(t):
    for a, b, name in SECTIONS:
        if a <= t < b:
            return name
    return "resolve"


def build_score(total_s, rng):
    buf = np.zeros(int(total_s * SR))
    beat = 60.0 / 112.0
    bar = beat * 4
    n_bars = int(np.ceil(total_s / bar))

    for bar_i in range(n_bars):
        t0 = bar_i * bar
        chord = CHORDS[bar_i % 4]
        sec = section_at(t0 + 0.01)
        g = SECTION_GAIN[sec]

        # Sparse intro: only a pluck on beat 1 every other bar.
        if sec == "intro":
            if bar_i % 2 == 0:
                add(buf, t0, pluck(NOTE[chord["arp"][0]], 1.5, rng), 0.34 * g)
            if bar_i % 2 == 1:
                add(buf, t0, pluck(NOTE[chord["triad"][2]] * 2, 1.2, rng), 0.18 * g)
            continue

        # Arpeggio bed (8th notes).
        arp_gain = 0.20 if sec in ("night", "deflate") else 0.28
        if sec == "frenzy":
            arp_gain = 0.24
        for i, name in enumerate(chord["arp"]):
            nt = t0 + i * (beat / 2)
            if nt >= total_s:
                break
            # Night/deflate leave holes in the pattern.
            if sec in ("night", "deflate") and i % 2 == 1:
                continue
            add(buf, nt, pluck(NOTE[name], 0.9, rng), arp_gain * g)

        # Bass: beats 1 and 3 (walking feel in banker section).
        bass_times = [0.0, 2.0]
        if sec in ("curious", "frenzy", "resolve"):
            bass_times = [0.0, 1.5, 2.0, 3.5]
        for bt in bass_times:
            nt = t0 + bt * beat
            if nt >= total_s:
                continue
            note = NOTE[chord["root"]] * (2.0 if sec == "resolve" and bt == 2.0 else 1.0)
            add(buf, nt, bass_note(note, 0.55), 0.24 * g)

        # Percussion.
        if sec in ("curious", "frenzy", "resolve", "banker"):
            for b in (1, 3):
                add(buf, t0 + b * beat, woodblock(rng), 0.11 * g)
            # Shakers were 8ths/16ths of high-passed white noise through most of
            # the piece: a steady "tss" that read as hiss. Now only on the
            # off-beats of the two busiest sections, quieter.
            if sec in ("frenzy", "resolve"):
                for b in (0.5, 1.5, 2.5, 3.5):
                    add(buf, t0 + b * beat, shaker(rng), 0.03 * g)

    # Banker motif: pompous descending trombone stabs.
    for base in (16.6, 21.2, 52.0, 56.2):
        for i, name in enumerate(("B3", "A3", "G#3" if "G#3" in NOTE else "G3", "F#3")):
            add(buf, base + i * 0.34, trombone(NOTE[name], 0.42, rng, -0.04), 0.16)

    # Deflation wah-wah after the paint reveal.
    for i, name in enumerate(("A3", "G3", "F#3", "D3")):
        add(buf, 47.0 + i * 0.62, trombone(NOTE[name], 0.7, rng, -0.12), 0.2)

    # Warm resolve chord swell.
    for i, name in enumerate(("D4", "F#4", "A4", "D5")):
        add(buf, 66.4 + i * 0.07, pluck(NOTE[name], 2.4, rng), 0.18)
    add(buf, 66.4, bass_note(NOTE["D2"], 2.6), 0.22)

    return buf


# ---------------------------------------------------------------------------
# SFX events
# ---------------------------------------------------------------------------
def build_sfx(total_s, timeline, rng):
    buf = np.zeros(int(total_s * SR))
    shots = {s["id"]: s for s in timeline["shots"]}

    def frame(t):
        return t / FPS

    # (The old "wind bed across the whole piece" - continuous low-passed white
    # noise for ~35 s - was the constant background hiss. Removed: crickets,
    # birds and scene SFX carry the ambience now, and silence between them is
    # really silent.)

    # Signpost planted + wooden creak.
    add(buf, 0.55, dig_crunch(rng, 0.7), 0.35)
    add(buf, 0.62, woodblock(rng), 0.18)
    add(buf, 1.4, creak(rng), 0.22)

    # Shot 2: crickets / emptiness.
    for i in range(7):
        add(buf, 6.1 + i * 0.38 + rng.random() * 0.12, cricket(rng), 0.16)

    # Shot 3: baker's first hole.
    add(buf, frame(334), dig_crunch(rng, 1.0), 0.62)
    add(buf, frame(340), whoosh(rng, 0.4, up=False), 0.14)

    # Shot 4: three neighbours dig.
    for f, g in ((447, 0.5), (452, 0.44), (458, 0.5)):
        add(buf, frame(f), dig_crunch(rng, 0.9), g)

    # Shot 5: banker scoffs -> pompous trombone + crowd murmur.
    add(buf, 15.6, murmur(3.6, rng, gain=0.6), 0.22)
    add(buf, frame(540), trombone(NOTE["A3"], 0.55, rng, -0.05), 0.24)
    add(buf, frame(540) + 0.18, trombone(NOTE["F#3"], 0.5, rng, -0.08), 0.18)

    # Shot 6: night check -> crickets, careful footsteps, lantern clink.
    add(buf, 19.6, murmur(0.8, rng, gain=0.25), 0.12)
    for i in range(5):
        add(buf, 19.9 + i * 0.62, dig_crunch(rng, 0.28), 0.16)
    add(buf, frame(680), coin_clink(rng, 0.6), 0.18)
    for i in range(8):
        add(buf, 20.2 + i * 0.55, cricket(rng), 0.12)

    # Shot 7: "Gold!" shout in the dark -> echoey whoop + shimmer.
    add(buf, frame(760), trombone(NOTE["D4"], 0.32, rng, 0.10), 0.26)
    add(buf, frame(766), bell(NOTE["D6"], 1.6, rng), 0.20)
    add(buf, frame(772), whoosh(rng, 0.6, up=True), 0.18)
    add(buf, 25.2, murmur(1.6, rng, gain=0.4), 0.14)

    # Shot 8: gleaming stone -> sparkle arpeggio.
    for i, name in enumerate(("D6", "F#6", "A6", "D6")):
        add(buf, frame(814) + i * 0.09, bell(NOTE[name], 1.3, rng), 0.16)
    add(buf, frame(814), coin_clink(rng, 1.35), 0.14)

    # Shot 9: whole town digs -> crowd bed + many crunches.
    add(buf, 29.6, murmur(6.6, rng, gain=1.0), 0.30)
    for i in range(26):
        t = 29.7 + i * 0.255 + rng.random() * 0.05
        add(buf, t, dig_crunch(rng, 0.55 + rng.random() * 0.4), 0.24)

    # Shot 10: porch shovel rental -> cash register, coins, chair creak.
    add(buf, 36.4, creak(rng), 0.26)
    add(buf, frame(1176), cash_register(rng), 0.42)
    for i in range(9):
        add(buf, frame(1176) + 0.1 + i * 0.11, coin_clink(rng, 0.85 + rng.random() * 0.3), 0.2)
    add(buf, 39.0, murmur(1.2, rng, gain=0.4), 0.12)

    # Shot 11: five days of digging -> exhausted sighs, sparse crunches.
    add(buf, 40.6, murmur(5.4, rng, gain=0.8), 0.22)
    for i in range(14):
        add(buf, 40.8 + i * 0.38 + rng.random() * 0.07, dig_crunch(rng, 0.32), 0.18)
    add(buf, frame(1245), dig_crunch(rng, 0.8), 0.3)

    # Shot 12: painted yellow -> sticky peel + deflating trombone.
    add(buf, frame(1485), whoosh(rng, 0.5, up=False), 0.22)
    add(buf, frame(1485) + 0.05, dig_crunch(rng, 0.5), 0.22)
    add(buf, 49.0, trombone(NOTE["G3"], 1.0, rng, -0.18), 0.18)

    # Shot 13: voice was the farmer -> smoke poof + dramatic sting.
    add(buf, frame(1620), puff(rng), 0.5)
    add(buf, frame(1620), trombone(NOTE["D3"], 0.7, rng, -0.1), 0.26)
    add(buf, frame(1620) + 0.1, bell(NOTE["A6"], 1.4, rng), 0.12)

    # Shot 14: hard earth flashback -> plow scrape, hard crack.
    add(buf, 55.1, plow_scrape(rng), 0.34)
    add(buf, frame(1759), dig_crunch(rng, 1.1), 0.52)
    add(buf, 57.4, plow_scrape(rng), 0.24)

    # Shot 15: town plowed and paid -> coin cascade + cheer.
    for i in range(16):
        add(buf, frame(1851) + i * 0.055, coin_clink(rng, 0.9 + rng.random() * 0.5), 0.2)
    add(buf, frame(1851) + 0.2, cash_register(rng), 0.3)
    add(buf, 62.0, cheer(rng), 0.26)

    # Shot 16: autumn harvest -> warm birds + rustle.
    for i in range(5):
        add(buf, 63.0 + i * 0.45 + rng.random() * 0.1, cricket(rng), 0.08)
    add(buf, 63.2, murmur(1.6, rng, gain=0.4), 0.1)

    # Shot 17: the sign never lied -> final button + chime.
    add(buf, frame(2067), woodblock(rng), 0.2)
    add(buf, frame(2067) + 0.05, bell(NOTE["D6"], 2.2, rng), 0.18)
    add(buf, frame(2067) + 0.12, coin_clink(rng, 1.1), 0.14)

    return buf


# ---------------------------------------------------------------------------
# Master / encode
# ---------------------------------------------------------------------------
def measure(path):
    proc = subprocess.run(
        [
            "ffmpeg", "-hide_banner", "-nostats", "-i", path,
            "-af", f"loudnorm=I={TARGET_LUFS}:TP={TARGET_TP}:LRA=11:print_format=json",
            "-f", "null", "-",
        ],
        capture_output=True,
        text=True,
    )
    text = proc.stderr
    m = re.search(r"\{[^{}]*\"input_i\"[^{}]*\}", text, re.S)
    if not m:
        raise RuntimeError("Could not parse loudnorm output:\n" + text[-2000:])
    data = json.loads(m.group(0))
    return float(data["input_i"]), float(data["input_tp"]), data


def main():
    with open(TIMELINE, "r", encoding="utf-8") as f:
        timeline = json.load(f)

    total_s = timeline["total_frames"] / FPS + 0.35
    print(f"[audio] total {total_s:.3f}s @ {SR} Hz")

    voice = load_voice()
    print(f"[audio] voice {len(voice)/SR:.3f}s")

    rng = np.random.default_rng(20261125)
    score = build_score(total_s, rng)
    rng = np.random.default_rng(777001)
    sfx = build_sfx(total_s, timeline, rng)

    # Pad/trim to the same length.
    n = int(total_s * SR)

    def fit(arr):
        if len(arr) < n:
            return np.pad(arr, (0, n - len(arr)))
        return arr[:n]

    voice = fit(voice)
    score = fit(score)
    sfx = fit(sfx)

    # Normalize stems to sane pre-mix levels.
    def rms(x):
        return float(np.sqrt(np.mean(x * x)) + 1e-12)

    # Fixed stem gains (the old per-stem RMS normalisation was dominated by
    # the noise beds; with them gone it would have pumped every SFX up).
    # These are the exact factors the approved draft ended up with, so SFX
    # and music hit at the same level as before - only the hiss is gone.
    score *= SCORE_GAIN
    sfx *= SFX_GAIN

    duck = voice_envelope(voice)
    score *= 1.0 - 0.72 * duck   # ~ -11 dB under speech (was -8.4 dB)

    wet = score + sfx
    # Bus clean-up: remove sub-rumble and the fizzy top end of the synth noise.
    wet = highpass(wet, 35.0)
    wet = lowpass(lowpass(wet, 14000.0), 14000.0)

    mix = voice * 0.92 + wet

    # Gentle bus limiting before loudnorm.
    peak = float(np.max(np.abs(mix))) or 1.0
    if peak > 0.98:
        mix *= 0.98 / peak

    pre = os.path.join(tempfile.gettempdir(), "no_treasure_sign_premaster.wav")
    from scipy.io import wavfile

    wavfile.write(pre, SR, (mix * 32767.0).astype(np.int16))
    print(f"[audio] premaster {pre}")

    # Two-pass loudnorm -> mastered WAV.
    i0, tp0, m0 = measure(pre)
    print(f"[audio] premaster measured I={i0:.2f} LUFS TP={tp0:.2f} dBTP")

    mastered = os.path.join(tempfile.gettempdir(), "no_treasure_sign_mastered.wav")
    af = (
        f"loudnorm=I={TARGET_LUFS}:TP={TARGET_TP}:LRA=11:"
        f"measured_I={m0['input_i']}:measured_TP={m0['input_tp']}:"
        f"measured_LRA={m0['input_lra']}:measured_thresh={m0['input_thresh']}:"
        f"offset={m0['target_offset']}:linear=true"
    )
    subprocess.run(
        [
            "ffmpeg", "-y", "-v", "error", "-i", pre,
            "-af", af, "-ar", str(SR), "-ac", "2", "-c:a", "pcm_s16le", mastered,
        ],
        check=True,
    )

    # Encode MP3, then verify the *decoded* file and trim gain if needed.
    gain_db = 0.0
    for attempt in range(4):
        af_mp3 = f"volume={gain_db:.3f}dB" if abs(gain_db) > 1e-4 else "anull"
        subprocess.run(
            [
                "ffmpeg", "-y", "-v", "error", "-i", mastered,
                "-af", af_mp3, "-c:a", "libmp3lame", "-b:a", "320k", OUT,
            ],
            check=True,
        )
        i1, tp1, _ = measure(OUT)
        print(
            f"[audio] mp3 attempt {attempt+1}: I={i1:.2f} LUFS TP={tp1:.2f} dBTP "
            f"(gain {gain_db:+.2f} dB)"
        )
        if abs(i1 - TARGET_LUFS) <= 0.25 and tp1 <= TARGET_TP + 0.05:
            break
        gain_db += (TARGET_LUFS - i1)
        if tp1 > TARGET_TP:
            gain_db -= (tp1 - TARGET_TP) + 0.05

    i2, tp2, _ = measure(OUT)
    print(f"[audio] FINAL {OUT}")
    print(f"[audio] FINAL measured I={i2:.2f} LUFS TP={tp2:.2f} dBTP")
    if abs(i2 - TARGET_LUFS) > 0.35 or tp2 > TARGET_TP + 0.1:
        print("[audio] WARNING: outside mastering tolerance", file=sys.stderr)


if __name__ == "__main__":
    main()
