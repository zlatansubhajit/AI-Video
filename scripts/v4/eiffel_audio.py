#!/usr/bin/env python3
"""Original synthesised foley and ambience beds for sold_eiffel_tower_twice (numpy + scipy, no samples).

  python3 scripts/v4/eiffel_audio.py        # writes public/audio/sfx/*.wav (git-ignored; the catalog is AUDIO_LIBRARY.md)

SCRIPT.md names them in its `SFX:` lines; the `amb_<location>_<day|night>.wav` beds loop under each setup of that
location (build_audio.py). Replace any file by a better recording with the same name.
"""
import os
import sys

import numpy as np

sys.path.insert(0, os.path.join(os.path.dirname(__file__), "..", "v3"))
import dsp  # noqa: E402
from voice_lib import SR, write_wav16  # noqa: E402

OUT = os.path.join(os.path.dirname(__file__), "..", "..", "public", "audio", "sfx")
TAU = 2 * np.pi
R = np.random.default_rng(1889)


def t_(d):
    return np.arange(int(d * SR)) / SR


def noise(d):
    return R.standard_normal(int(d * SR))


def stereo(x, p=0.0):
    th = (p + 1) * np.pi / 4
    x = np.asarray(x, float).reshape(-1)
    return np.stack([x * np.cos(th), x * np.sin(th)])


def put(buf, x, t, g=1.0, p=0.0):
    s = stereo(x, p) if np.ndim(x) == 1 else x
    a = int(t * SR)
    b = min(buf.shape[1], a + s.shape[1])
    if b > a and a >= 0:
        buf[:, a:b] += g * s[:, : b - a]


def blank(d):
    return np.zeros((2, int(d * SR)))


def attack(t, a=0.002):
    return np.clip(t / a, 0, 1)


def tone(fr, d, tau, harm=(1.0,)):
    t = t_(d)
    return sum(h * np.sin(TAU * fr * (k + 1) * t) for k, h in enumerate(harm)) * np.exp(-t / tau) * attack(t)


def ring(freqs, d, tau, amps=None):
    """inharmonic modes: glass, metal, a latch"""
    t = t_(d)
    amps = amps or [1.0] * len(freqs)
    return sum(a * np.sin(TAU * f * t) * np.exp(-t / (tau * (1.0 - 0.5 * i / len(freqs)))) for i, (f, a) in enumerate(zip(freqs, amps))) * attack(t, 0.0008)


def click(d=0.02, lo=1500, hi=9000, tau=0.004):
    return dsp.bp(noise(d), lo, hi) * np.exp(-t_(d) / tau)


# ----------------------------------------------------------------------------------------------- one-shots
def stamp_thunk():
    d = 0.5
    out = blank(d)
    put(out, tone(95, d, 0.07, (1.0, 0.4)) * 0.9 + dsp.lp(noise(d), 700) * np.exp(-t_(d) / 0.05) * 0.6, 0.0)
    put(out, dsp.hp(noise(0.12), 2500) * np.exp(-t_(0.12) / 0.02), 0.0, 0.35)  # paper slap under the rubber
    put(out, ring([410, 880], 0.3, 0.05), 0.0, 0.12)  # handle knock
    return out


def paper_slap():
    d = 0.4
    out = blank(d)
    put(out, dsp.bp(noise(d), 600, 5000) * np.exp(-t_(d) / 0.035), 0.0, 0.8)
    put(out, dsp.lp(noise(0.3), 300) * np.exp(-t_(0.3) / 0.05), 0.0, 0.5)
    return out


def paper_rustle():
    d = 0.9
    out = blank(d)
    for k in range(34):
        tt = float(R.uniform(0, d - 0.05)) ** 1.15
        put(out, dsp.bp(noise(0.04), 2500, 9000) * np.exp(-t_(0.04) / 0.009) * R.uniform(0.2, 0.9), tt, 0.5, float(R.uniform(-0.4, 0.4)))
    put(out, dsp.bp(noise(d), 1500, 6000) * np.sin(np.pi * t_(d) / d) ** 2 * 0.1, 0.0)
    return out


def envelope_slip():
    d = 0.5
    out = blank(d)
    sw = dsp.bp(noise(d), 1800, 7000) * np.sin(np.pi * t_(d) / d) ** 1.5 * 0.35
    put(out, sw, 0.0)
    for k in range(6):
        put(out, click(0.02, 3000, 9000, 0.005), float(R.uniform(0.05, 0.4)), 0.25)
    return out


def key_lock():
    d = 1.0
    out = blank(d)
    put(out, ring([2300, 3300, 5100], 0.18, 0.03, [1, 0.6, 0.3]), 0.0, 0.5)  # key into the lock
    for k, tt in enumerate((0.22, 0.27, 0.32)):  # tumblers
        put(out, click(0.02, 2000, 8000, 0.004), tt, 0.5)
    put(out, ring([900, 1700, 2600], 0.25, 0.05), 0.5, 0.6)  # bolt slides
    put(out, tone(140, 0.15, 0.04) + dsp.lp(noise(0.15), 600) * np.exp(-t_(0.15) / 0.03), 0.62, 0.7)  # bolt home
    return out


def chandelier_tinkle():
    d = 2.0
    out = blank(d)
    for k in range(26):
        f0 = float(R.choice([2900, 3600, 4200, 4900, 5600, 6300, 7200]))
        put(out, ring([f0, f0 * 1.5, f0 * 2.1], 0.7, 0.18, [1, 0.5, 0.25]), float(R.uniform(0, 1.0)) ** 1.3, float(R.uniform(0.1, 0.4)), float(R.uniform(-0.7, 0.7)))
    return out


def suitcase_latch():
    d = 0.6
    out = blank(d)
    put(out, tone(120, 0.2, 0.05) + dsp.lp(noise(0.2), 500) * np.exp(-t_(0.2) / 0.04), 0.0, 0.8)  # lid down
    put(out, ring([2600, 3900], 0.12, 0.025), 0.1, 0.6)  # catch
    put(out, ring([2100, 3300], 0.12, 0.025), 0.2, 0.5)  # second catch
    return out


def bill_unroll():
    d = 1.4
    out = blank(d)
    for k in range(40):  # a long paper roll flaps open, faster then slower
        tt = (k / 40) ** 0.8 * (d - 0.2)
        put(out, dsp.bp(noise(0.05), 1800, 8000) * np.exp(-t_(0.05) / 0.012) * R.uniform(0.3, 1.0), tt, 0.5, float(R.uniform(-0.3, 0.3)))
    put(out, dsp.bp(noise(d), 900, 4500) * np.sin(np.pi * t_(d) / d) ** 1.2 * 0.18, 0.0)
    put(out, dsp.lp(noise(0.3), 400) * np.exp(-t_(0.3) / 0.06), d - 0.3, 0.3)  # the end hits the cobbles
    return out


def rotary_dial():
    d = 2.2
    out = blank(d)
    put(out, ring([1400, 2100], 0.12, 0.02), 0.0, 0.5)  # receiver lifted
    put(out, dsp.bp(noise(0.1), 500, 3000) * np.exp(-t_(0.1) / 0.03), 0.02, 0.4)
    tt = 0.5
    for digit in (3, 6, 2):  # the wheel winds out then clicks back
        wind = dsp.bp(noise(0.5), 800, 2200) * 0.12 * np.sin(np.pi * t_(0.5) / 0.5)
        put(out, wind, tt, 0.4)
        for k in range(digit + 2):
            put(out, click(0.015, 1800, 6000, 0.003), tt + 0.5 + k * 0.1, 0.45)
        tt += 0.5 + 0.1 * (digit + 2) + 0.12
        if tt > d - 0.5:
            break
    return out


def door_burst():
    d = 1.8
    out = blank(d)
    boom = tone(55, d, 0.25, (1.0, 0.5)) + dsp.lp(noise(d), 350) * np.exp(-t_(d) / 0.18) * 1.2
    put(out, boom, 0.0, 0.9)
    put(out, dsp.hp(noise(0.5), 1200) * np.exp(-t_(0.5) / 0.07), 0.0, 0.8)  # the crack
    for k in range(18):  # splinters
        put(out, ring([float(R.uniform(900, 3500))], 0.15, 0.03), float(R.uniform(0.02, 0.5)), float(R.uniform(0.1, 0.35)), float(R.uniform(-0.6, 0.6)))
    put(out, tone(70, 0.4, 0.1) + dsp.lp(noise(0.4), 400) * np.exp(-t_(0.4) / 0.08), 0.42, 0.5)  # leaves bounce off the walls
    put(out, dsp.hp(noise(0.9), 3500) * np.exp(-t_(0.9) / 0.3), 0.1, 0.12)  # dust and plaster
    return out


def ship_horn():
    d = 3.2
    t = t_(d)
    env = np.clip(t / 0.18, 0, 1) * np.clip((d - t) / 0.9, 0, 1) ** 1.5
    saw = lambda f: 2 * ((f * t) % 1.0) - 1  # noqa: E731
    x = dsp.lp(saw(58) + saw(58.7) + 0.6 * saw(87.5) + 0.4 * saw(117), 900) * 0.4
    x += dsp.bp(noise(d), 200, 700) * 0.08
    return stereo(x * env)


def cigar_puff():
    d = 0.9
    out = blank(d)
    put(out, dsp.bp(noise(0.6), 1500, 6500) * np.sin(np.pi * t_(0.6) / 0.6) ** 2 * 0.25, 0.0)  # the draw
    for k in range(26):
        put(out, click(0.012, 3000, 9500, 0.003), float(R.uniform(0.05, 0.6)), float(R.uniform(0.2, 0.7)))  # embers crackle
    return out


def coin_palm():
    d = 0.7
    out = blank(d)
    put(out, ring([2500, 3750, 5200], 0.5, 0.12, [1, 0.5, 0.3]), 0.0, 0.5)
    put(out, ring([2500, 3750], 0.3, 0.08), 0.14, 0.3)
    return out


def limo_pull_away():
    d = 4.0
    t = t_(d)
    rpm = 24 + 34 * np.clip(t / 2.2, 0, 1) ** 0.8
    ph = np.cumsum(rpm) / SR
    eng = (np.sin(TAU * ph) + 0.6 * np.sin(TAU * 2 * ph) + 0.35 * np.sin(TAU * 3 * ph) + 0.2 * np.sin(TAU * 5 * ph)) * 0.5
    eng = dsp.lp(eng, 700)
    tyre = dsp.bp(noise(d), 300, 1800) * 0.18 * np.clip(t / 0.8, 0, 1)
    dist = np.clip((d - t) / (d - 1.0), 0, 1) ** 1.6  # fades into the distance
    x = (eng + tyre) * dist * np.clip(t / 0.15, 0, 1)
    return pan_move(x, 0.5, -0.8)


def pan_move(x, a, b):
    p = np.linspace(a, b, len(x))
    th = (p + 1) * np.pi / 4
    return np.stack([x * np.cos(th), x * np.sin(th)])


def cafe_murmur():
    d = 10.0
    out = blank(d)
    base = dsp.bp(noise(d), 200, 2600) * 0.18
    base *= 0.75 + 0.25 * np.sin(TAU * 0.35 * t_(d))
    put(out, base, 0.0, 1.0, -0.3)
    put(out, dsp.bp(noise(d), 250, 2200) * 0.12, 0.0, 1.0, 0.5)
    for k in range(5):  # a laugh-like swell
        tt = float(R.uniform(0.5, d - 1.5))
        sw = dsp.bp(noise(0.9), 400, 1800) * np.sin(np.pi * t_(0.9) / 0.9) ** 2 * 0.2
        put(out, sw, tt, 1.0, float(R.uniform(-0.8, 0.8)))
    for k in range(14):  # cutlery and cups
        f0 = float(R.choice([3100, 3900, 4600, 5400]))
        put(out, ring([f0, f0 * 1.6], 0.2, 0.05), float(R.uniform(0.2, d - 0.5)), float(R.uniform(0.08, 0.22)), float(R.uniform(-0.8, 0.8)))
    return dsp.fades(out, 0.4, 0.6) if out.ndim == 1 else out


# ----------------------------------------------------------------------------------------------- ambience beds (loops)
def loop_ready(x, fade=0.5):
    """crossfade the tail into the head so the loop has no seam"""
    n = int(fade * SR)
    y = x[:, :-n].copy()
    ramp = np.linspace(0, 1, n)
    y[:, :n] = y[:, :n] * ramp + x[:, -n:] * (1 - ramp)
    return y


def wind(d, lo=80, hi=1100, depth=0.6, rate=0.18):
    t = t_(d)
    slow = 0.5 + 0.5 * depth * np.sin(TAU * rate * t + float(R.uniform(0, 6)))
    return dsp.bp(noise(d), lo, hi) * slow


def amb_tower_base():
    d = 14.0
    out = blank(d + 0.5)
    put(out, wind(d + 0.5, 80, 900) * 0.5, 0, 1.0, -0.4)
    put(out, wind(d + 0.5, 90, 1000, rate=0.13) * 0.5, 0, 1.0, 0.4)
    put(out, dsp.lp(noise(d + 0.5), 150) * 0.5, 0, 1.0)  # distant boulevard traffic
    for k in range(7):  # sparrows
        base = float(R.uniform(0.3, d - 1))
        p = float(R.uniform(-0.9, 0.9))
        f0 = float(R.uniform(3600, 5200))
        for j in range(int(R.integers(2, 5))):
            tt = t_(0.07)
            chirp = np.sin(TAU * np.cumsum(f0 + 600 * np.sin(TAU * 18 * tt)) / SR) * np.sin(np.pi * tt / 0.07) ** 1.5
            put(out, chirp, base + 0.11 * j, 0.05, p)
    for k in range(3):  # far car horns
        base = float(R.uniform(1, d - 2))
        put(out, dsp.lp(tone(float(R.choice([410, 460])), 0.5, 0.35, (1.0, 0.4)) * np.sin(np.pi * t_(0.5) / 0.5), 1500), base, 0.03, float(R.uniform(-0.8, 0.8)))
    return loop_ready(out)


def clock_ticks(out, d, period=1.0, g=0.12, p=0.4):
    for k in range(int(d / period)):
        put(out, ring([1700, 2900], 0.04, 0.007), 0.3 + k * period, g * (1.0 if k % 2 == 0 else 0.7), p)


def amb_hotel_salon():
    d = 12.0
    out = blank(d + 0.5)
    t = t_(d + 0.5)
    put(out, dsp.lp(noise(d + 0.5), 260) * 0.35 + 0.05 * np.sin(TAU * 92 * t), 0, 1.0)  # room tone
    put(out, dsp.bp(noise(d + 0.5), 300, 1400) * 0.05 * (0.6 + 0.4 * np.sin(TAU * 0.2 * t)), 0, 1.0, -0.5)  # a muffled corridor
    clock_ticks(out, d, 1.0, 0.1, 0.6)
    for k in range(3):  # a distant carriage rolling by outside
        put(out, dsp.lp(noise(1.6), 500) * np.sin(np.pi * t_(1.6) / 1.6) ** 2 * 0.08, float(R.uniform(0.5, d - 2)), 1.0, float(R.uniform(-0.8, 0.8)))
    return loop_ready(out)


def amb_macro_tabletop():
    d = 10.0
    out = blank(d + 0.5)
    t = t_(d + 0.5)
    put(out, dsp.lp(noise(d + 0.5), 200) * 0.3 + 0.04 * np.sin(TAU * 60 * t), 0, 1.0)  # a heavy curtained room
    put(out, wind(d + 0.5, 150, 600, 0.5, 0.1) * 0.08, 0, 1.0, 0.7)  # a street far outside the drapes
    clock_ticks(out, d, 1.0, 0.12, -0.3)
    return loop_ready(out)


def amb_fbi_office():
    d = 10.0
    out = blank(d + 0.5)
    t = t_(d + 0.5)
    put(out, 0.07 * np.sin(TAU * 100 * t) * (0.8 + 0.2 * np.sin(TAU * 0.4 * t)) + dsp.lp(noise(d + 0.5), 240) * 0.28, 0, 1.0)  # lamp buzz and room
    clock_ticks(out, d, 1.0, 0.1, -0.6)
    for k in range(3):  # a typewriter in the next room, a burst of keys and a carriage bell
        base = float(R.uniform(0.5, d - 3))
        for j in range(int(R.integers(8, 16))):
            put(out, click(0.015, 1200, 5000, 0.003), base + j * float(R.uniform(0.08, 0.16)), 0.09, 0.7)
        put(out, ring([2640, 5300], 0.4, 0.1), base + 1.8, 0.03, 0.7)
    return loop_ready(out)


def amb_harbour_ny():
    d = 14.0
    out = blank(d + 0.5)
    t = t_(d + 0.5)
    lap = dsp.bp(noise(d + 0.5), 120, 900) * (0.5 + 0.5 * np.sin(TAU * 0.28 * t)) ** 2
    put(out, lap * 0.45, 0, 1.0, -0.3)
    put(out, dsp.lp(noise(d + 0.5), 130) * 0.4 + 0.05 * np.sin(TAU * 48 * t), 0, 1.0)  # distant engines, the liner idling
    put(out, wind(d + 0.5, 100, 700, 0.6, 0.11) * 0.18, 0, 1.0, 0.4)
    for k in range(4):  # rope and timber creak
        base = float(R.uniform(0.5, d - 2))
        c = dsp.bp(noise(0.9), 250, 900) * np.sin(np.pi * t_(0.9) / 0.9) ** 2 * (0.5 + 0.5 * np.sin(TAU * 11 * t_(0.9)))
        put(out, c, base, 0.1, float(R.uniform(-0.8, 0.8)))
    for k in range(2):  # a bell buoy
        put(out, ring([520, 1040, 1560], 1.8, 0.7), float(R.uniform(1, d - 3)), 0.04, 0.8)
    return loop_ready(out)


FILES = {
    # one-shots
    "stamp_thunk": stamp_thunk, "paper_slap": paper_slap, "paper_rustle": paper_rustle, "envelope_slip": envelope_slip,
    "key_lock": key_lock, "chandelier_tinkle": chandelier_tinkle, "suitcase_latch": suitcase_latch, "bill_unroll": bill_unroll,
    "rotary_dial": rotary_dial, "door_burst": door_burst, "ship_horn": ship_horn, "cigar_puff": cigar_puff, "coin_palm": coin_palm,
    "limo_pull_away": limo_pull_away, "cafe_murmur": cafe_murmur,
    # location beds, looped under every setup there
    "amb_tower_base_day": amb_tower_base, "amb_hotel_salon_day": amb_hotel_salon, "amb_macro_tabletop_day": amb_macro_tabletop,
    "amb_fbi_office_day": amb_fbi_office, "amb_harbour_ny_night": amb_harbour_ny,
}


def main():
    for name, fn in FILES.items():
        x = fn()
        x = np.atleast_2d(x)
        x = x * (0.9 / max(np.abs(x).max(), 1e-9))
        write_wav16(os.path.join(OUT, name + ".wav"), x)
        print(f"wrote {name}.wav {x.shape[1] / SR:.1f} s")


if __name__ == "__main__":
    main()
