#!/usr/bin/env python3
"""Original synthesised music beds, ambience and SFX for billionaire_ran_his_own_heist, plus the cue plan.

  python3 scripts/v4/heist_audio.py            # writes public/audio/cues/<slug>/*.wav and cue_plan.json
  python3 scripts/v4/cue_mix.py --slug <slug> --cues public/audio/cues/<slug> --plan public/audio/cues/<slug>/cue_plan.json

Everything is numpy synthesis (a casino-noir jazz bed, a drone, a pulse build, a brass stab, room tones, a phone
ring, a blast...). Replace any file by a better one with the same name; the plan places them by word time.
"""
import json
import os
import sys

import numpy as np

sys.path.insert(0, os.path.join(os.path.dirname(__file__), "..", "v3"))
import dsp  # noqa: E402
import sfx_lib  # noqa: E402
from common import audio_path, read_json  # noqa: E402
from voice_lib import SR, write_wav16  # noqa: E402

SLUG = "billionaire_ran_his_own_heist"
OUT = os.path.join(os.path.dirname(__file__), "..", "..", "public", "audio", "cues", SLUG)
TAU = 2 * np.pi
R = np.random.default_rng(7)


def t_(d):
    return np.arange(int(d * SR)) / SR


def f(m):
    return 440.0 * 2 ** ((m - 69) / 12)


def mono(x):
    return np.asarray(x, float).reshape(-1)


def stereo(x, p=0.0):
    x = mono(x)
    th = (p + 1) * np.pi / 4
    return np.stack([x * np.cos(th), x * np.sin(th)])


def put(buf, x, t, g=1.0, p=0.0):
    s = stereo(x, p) if np.ndim(x) == 1 else x
    a = int(t * SR)
    b = min(buf.shape[1], a + s.shape[1])
    if b > a:
        buf[:, a:b] += g * s[:, : b - a]


def noise(d):
    return R.standard_normal(int(d * SR))


def bass(m, d=0.5):
    t = t_(d)
    return (np.sin(TAU * f(m) * t) + 0.35 * np.sin(TAU * 2 * f(m) * t)) * np.exp(-t / 0.22) * np.clip(t / 0.004, 0, 1)


def ep(m, d=1.0):
    """electric-piano bell: a tine over a soft body"""
    t = t_(d)
    fr = f(m)
    mod = 1.6 * np.exp(-t / 0.25) * np.sin(TAU * fr * 4 * t)
    return (np.sin(TAU * fr * t + mod) * np.exp(-t / 0.5) + 0.2 * np.sin(TAU * fr * 2 * t) * np.exp(-t / 0.2)) * np.clip(t / 0.003, 0, 1)


def brush(d=0.18, amp=1.0):
    t = t_(d)
    return dsp.hp(noise(d), 3500) * np.exp(-t / 0.05) * amp * 0.25


def saw(fr, d):
    t = t_(d)
    return 2 * ((fr * t) % 1.0) - 1


# bars of Dm7 G7 Cmaj7 A7 | Dm7 G7 Cmaj7 Cmaj7: bass root, walk notes, e-piano voicing
BARS = [(38, [38, 41, 45, 44], (60, 64, 67, 72)), (43, [43, 47, 50, 49], (59, 62, 65, 69)), (36, [36, 40, 43, 42], (59, 64, 67, 71)),
        (45, [45, 49, 52, 51], (55, 61, 64, 67)), (38, [38, 41, 45, 44], (60, 64, 67, 72)), (43, [43, 47, 50, 49], (59, 62, 65, 69)),
        (36, [36, 40, 43, 47], (59, 64, 67, 71)), (36, [36, 40, 43, 40], (59, 64, 67, 71))]


def noir():
    bpm = 104
    beat = 60 / bpm
    n = int(8 * 4 * beat * SR)
    out = np.zeros((2, n))
    for bar, (root, walk, chord) in enumerate(BARS):
        t0 = bar * 4 * beat
        for b in range(4):
            tb = t0 + b * beat
            put(out, bass(walk[b], 0.55), tb, 0.55, -0.1)
            if b in (1, 3):
                put(out, brush(0.2, 1.4), tb, 0.5, 0.3)
            put(out, brush(0.1, 0.6), tb + beat * 0.66, 0.4, 0.3)  # swung off-beat tick
        for pos in (1.5, 3.5):  # charleston comping
            for k, m in enumerate(chord):
                put(out, ep(m, 0.9), t0 + pos * beat + 0.012 * k, 0.16, -0.3 + 0.2 * k / 3)
        if bar % 2 == 1:  # a little vibraphone-ish answer
            put(out, ep(chord[-1] + 12, 1.2), t0 + 3.0 * beat, 0.10, 0.5)
    return dsp.fades(out, 0.01, 0.1) if out.ndim == 1 else out


def tension():
    d = 8.0
    t = t_(d)
    fr = f(33)
    dr = (saw(fr, d) + saw(fr * 1.006, d)) * 0.5
    dr = dsp.lp(dr, 260) * 0.9 + 0.4 * np.sin(TAU * f(21) * t)
    hi = np.sin(TAU * f(81) * t) * 0.03 + np.sin(TAU * f(87) * t) * 0.025
    hi *= 0.5 + 0.5 * np.sin(TAU * 5.5 * t)  # tremolo strings
    out = stereo(dr * 0.35 + hi)
    for k in range(int(d / 0.8)):
        put(out, np.sin(TAU * 52 * t_(0.25)) * np.exp(-t_(0.25) / 0.07), k * 0.8, 0.45)
        put(out, np.sin(TAU * 52 * t_(0.25)) * np.exp(-t_(0.25) / 0.07), k * 0.8 + 0.22, 0.3)
    return out


def drama():
    d = 11.0
    n = int(d * SR)
    out = np.zeros((2, n))
    step = 60 / 104 / 2
    for k in range(int(d / step)):
        m = (38, 38, 41, 38, 38, 43, 41, 38)[k % 8]
        x = dsp.lp(saw(f(m), 0.2), 700) * np.exp(-t_(0.2) / 0.09)
        put(out, x, k * step, 0.5)
    for k in range(int(d / (step * 4))):  # snare-ish backbeat, rolling faster toward the end
        put(out, dsp.hp(noise(0.16), 1500) * np.exp(-t_(0.16) / 0.04), k * step * 4 + step * 2, 0.35, 0.2)
    roll = d - np.cumsum(0.5 * 0.82 ** np.arange(18))  # hits bunch up toward the end
    for tt in roll:
        put(out, dsp.hp(noise(0.1), 2000) * np.exp(-t_(0.1) / 0.03), float(tt), 0.18, -0.2)
    rise = dsp.bp(noise(d), 400, 4000) * np.linspace(0, 1, n) ** 2 * 0.25
    out += stereo(rise)
    return out


def triumph():
    d = 3.0
    out = np.zeros((2, int(d * SR)))
    t = t_(d)
    chord = sum(dsp.lp(saw(f(m), d), 2600) for m in (50, 57, 62, 66, 69, 74)) / 6
    env = np.clip(t / 0.02, 0, 1) * np.exp(-t / 0.9)
    put(out, chord * env, 0, 0.8)
    put(out, dsp.hp(noise(d), 5000) * np.exp(-t / 0.7), 0, 0.2, 0.2)
    return out


def room(f0, d, lo, extra=0.0):
    t = t_(d)
    x = dsp.lp(noise(d), lo) * 0.5 + 0.25 * np.sin(TAU * f0 * t) + 0.12 * np.sin(TAU * f0 * 2 * t) + extra * np.sin(TAU * f0 * 3 * t)
    return stereo(x * (1 + 0.04 * np.sin(TAU * 0.3 * t)))


def casino_floor():
    d = 12.0
    out = np.zeros((2, int(d * SR)))
    w = mono(sfx_lib.walla(R))
    for k, tt in enumerate(np.arange(0, d - 2, 1.6)):
        put(out, dsp.lp(w, 2500), float(tt), 0.2, [-0.6, 0.0, 0.6][k % 3])
    for _ in range(14):  # slot machine bleeps and jingles
        base = float(R.uniform(0, d - 1))
        p = float(R.uniform(-0.8, 0.8))
        for j, m in enumerate(R.choice([84, 88, 91, 93, 96], 4)):
            put(out, np.sin(TAU * f(m) * t_(0.1)) * np.exp(-t_(0.1) / 0.05), base + 0.06 * j, 0.05, p)
    return out


def phone_ring():
    d = 0.45
    t = t_(d)
    x = np.zeros_like(t)
    for a in (0.0, 0.2):
        m = (t >= a) & (t < a + 0.15)
        x[m] = (np.sin(TAU * 1250 * t[m]) + np.sin(TAU * 1480 * t[m])) * 0.4 * np.sin(np.pi * (t[m] - a) / 0.15) ** 0.5
    return stereo(x)


def cash_riffle():
    d = 0.7
    out = np.zeros((2, int(d * SR)))
    for k in range(18):
        put(out, dsp.bp(noise(0.03), 2500, 7000) * np.exp(-t_(0.03) / 0.008), 0.03 * k + float(R.uniform(0, 0.01)), 0.5, float(R.uniform(-0.3, 0.3)))
    return out


def beep():
    t = t_(0.12)
    return stereo(np.sin(TAU * 1760 * t) * np.clip(t / 0.003, 0, 1) * np.clip((0.12 - t) / 0.01, 0, 1) * 0.6)


def clapper():
    t = t_(0.3)
    x = dsp.hp(noise(0.3), 1800) * np.exp(-t / 0.012) + 0.6 * np.sin(TAU * 700 * t) * np.exp(-t / 0.03)
    return stereo(x * 0.8)


def blast():
    d = 2.2
    t = t_(d)
    boom = np.sin(TAU * np.cumsum(70 * np.exp(-t / 0.6) + 24) / SR) * np.exp(-t / 0.7)
    crack = dsp.lp(noise(d), 4000) * np.exp(-t / 0.18)
    rumble = dsp.lp(noise(d), 180) * np.exp(-t / 0.9) * 2
    return stereo(boom + 0.5 * crack + rumble)


def siren():
    d = 5.0
    t = t_(d)
    ph = np.cumsum(750 + 220 * np.sin(TAU * 0.45 * t)) / SR
    x = dsp.lp(np.sin(TAU * ph) + 0.4 * np.sin(TAU * 2 * ph), 1800) * 0.35
    return stereo(x)


def car_pass():
    d = 2.2
    t = t_(d)
    x = dsp.lp(noise(d), 900) * np.sin(np.pi * t / d) ** 2
    return stereo(x * 1.4, 0.0)


def builtin(name):
    return stereo(sfx_lib.SFX[name][0](R))


def main():
    os.makedirs(OUT, exist_ok=True)
    files = {
        "music_noir_intrigue": noir(), "music_tension_drone": tension(), "music_drama_pulse": drama(), "music_triumph_stab": triumph(),
        "amb_casino_floor": casino_floor(), "amb_vault_hum": room(58, 6, 220), "amb_warehouse_hum": room(100, 6, 500, 0.05),
        "amb_van_idle": room(46, 5, 160, 0.1), "amb_siren_far": siren(),
        "sfx_phone_ring": phone_ring(), "sfx_cash_riffle": cash_riffle(), "sfx_bomb_beep": beep(), "sfx_clapper": clapper(),
        "sfx_blast": blast(), "sfx_car_pass": car_pass(),
        "sfx_cloth": builtin("cloth"), "sfx_pop": builtin("pop"), "sfx_hammer": builtin("hammer"), "sfx_walla_swell": builtin("swell"),
    }
    for name, x in files.items():
        write_wav16(os.path.join(OUT, name + ".wav"), x / max(1.0, np.abs(x).max() * 1.05))
        print("wrote", name)

    words = read_json(audio_path(SLUG, "words.json"))
    W = lambda i: words[i]["start_s"]  # noqa: E731
    fr = lambda i, off=0: W(i) + off / 30  # noqa: E731
    end = read_json(audio_path(SLUG, "timeline.json"))["total_frames"] / 30
    music = [
        ["music_noir_intrigue", 0.0, W(32), 0, {"fin": 0.4}],
        ["music_tension_drone", W(32), W(95), -2, {"fin": 0.5}],
        ["music_drama_pulse", W(95), W(123), 1, {"fin": 0.15}],
        ["music_noir_intrigue", W(123), W(140), -3, {"off": 6.0, "fin": 0.2}],
        ["music_tension_drone", W(140), W(155), -2, {"fin": 0.2}],
        ["music_noir_intrigue", W(155), W(218), -4, {"off": 3.0, "lp": 2200, "fin": 0.5, "fout": 0.05}],
        ["music_triumph_stab", W(219), None, 0, {"fin": 0.02, "fout": 0.6}],
    ]
    sfx = [
        ["amb_casino_floor", 0.0, 40.07, -22, {"fin": 0.5, "fout": 0.3}],
        ["amb_siren_far", fr(89), 40.07, -26, {"fin": 1.0, "fout": 0.6}],
        ["amb_vault_hum", 40.07, 45.93, -24, {"fin": 0.4}],
        ["amb_warehouse_hum", 45.93, 54.3, -24, {"fin": 0.4}],
        ["amb_vault_hum", 54.3, W(218), -24, {"fin": 0.3, "fout": 0.05}],
        ["amb_van_idle", W(219) - 0.1, end, -22, {"fin": 0.3, "fout": 0.5}],
        ["sfx_phone_ring", fr(32), None, -10, {"count": 3, "period": 0.5}],
        ["sfx_cloth", fr(35, -4), None, -16, {}],
        ["whoosh", fr(42), None, -14, {}],
        ["sfx_cash_riffle", fr(47), None, -12, {"count": 3, "period": 0.45}],
        ["snap", fr(62), None, -12, {}],
        ["sfx_bomb_beep", fr(62), None, -18, {"count": 24, "period": 0.5}],
        ["hmph", fr(68), None, -12, {}],
        ["sfx_pop", fr(85), None, -16, {"count": 3, "period": 0.13}],
        ["sfx_walla_swell", fr(89), None, -20, {}],
        ["sfx_blast", fr(97), None, -4, {}],
        ["whoosh", fr(97, -8), None, -14, {}],
        ["sting", fr(107), None, -10, {}],
        ["whoosh", fr(119, -24), None, -14, {}],
        ["thud", fr(127), None, -14, {"count": 3, "period": 0.33}],
        ["creak", fr(137, -4), None, -12, {}],
        ["sfx_cloth", fr(142), None, -18, {}],
        ["sfx_walla_swell", fr(150), None, -20, {}],
        ["sting", fr(153, -2), None, -10, {}],
        ["shimmer", fr(159), None, -16, {}],
        ["sfx_hammer", fr(165), None, -10, {"count": 3, "period": 0.3}],
        ["snap", fr(175), None, -12, {}],
        ["sfx_cloth", fr(184, -4), None, -16, {}],
        ["shimmer", fr(186), None, -14, {}],
        ["whoosh", fr(192, -6), None, -16, {}],
        ["shimmer", fr(206), None, -14, {}],
        ["creak", fr(214), None, -16, {}],
        ["crickets", fr(216), None, -16, {}],
        ["sfx_cloth", fr(229, -2), None, -14, {"count": 3, "period": 0.13}],
        ["sfx_cash_riffle", fr(235), None, -12, {}],
        ["shimmer", fr(235), None, -16, {}],
        ["sfx_car_pass", fr(240), None, -16, {}],
        ["whoosh", fr(244, -30), None, -16, {}],
        ["sfx_clapper", fr(251, -1), None, -6, {}],
    ]
    with open(os.path.join(OUT, "cue_plan.json"), "w") as fh:
        json.dump({"music": music, "sfx": sfx}, fh, indent=1)
    print("wrote cue_plan.json")


if __name__ == "__main__":
    main()
