"""Sound effects, ambience and the synthesised music bed of v3 shorts (all original numpy synthesis, reusing
the generators in faceless-video-v2/templates/audio). Each effect returns a mono array at 48 kHz."""
import numpy as np

from voice_lib import SR  # also puts the v2 audio templates on sys.path

import dsp
import instruments as ins
import sfx_gen as gen

TAU = 2 * np.pi


def _t(dur):
    return np.arange(int(dur * SR)) / SR


def _mix(length, parts):
    """parts: [(start_s, array)]"""
    out = np.zeros(int(length * SR))
    for start, x in parts:
        a = int(start * SR)
        b = min(len(out), a + len(x))
        if b > a:
            out[a:b] += x[: b - a]
    return out


def _tone(f0, f1, dur, tau):
    t = _t(dur)
    f = f0 + (f1 - f0) * np.clip(t / dur, 0, 1)
    return np.sin(TAU * np.cumsum(f) / SR) * np.exp(-t / tau) * np.clip(t / 0.003, 0, 1)


def _band(r, dur, lo, hi):
    return dsp.bp(r.standard_normal(int(dur * SR)), lo, hi, 2)


def dig(r):
    t = _t(0.28)
    scrape = _band(r, 0.28, 700, 5000) * np.sin(np.pi * np.clip(t / 0.18, 0, 1)) ** 1.5 * 0.5
    thump = _tone(120, 60, 0.28, 0.05) * 1.1
    grit = _mix(0.28, [(r.uniform(0.02, 0.2), gen.clink(r, r.uniform(900, 2200), 0.05) * 0.12) for _ in range(6)])
    return scrape + thump + grit


def spoon(r):
    return _mix(0.3, [(0.0, gen.clink(r, 3300, 0.2) * 0.8), (0.03, _band(r, 0.08, 2000, 7000) * 0.15)])


def pickaxe(r):
    rock = _band(r, 0.25, 300, 3000) * np.exp(-_t(0.25) / 0.03)
    return _mix(0.5, [(0.0, rock), (0.0, _tone(140, 70, 0.2, 0.05)), (0.0, gen.clink(r, 2100, 0.4) * 0.7)])


def pop(r):
    return _tone(720, 220, 0.11, 0.035)


def whoosh(r):
    return np.asarray(gen.whoosh(0.34, r, peak=0.12, tail=0.07)).reshape(-1)


def cloth(r):
    return np.asarray(gen.whoosh(0.5, r, peak=0.2, f_lo=250, f_hi=1200, tail=0.1)).reshape(-1)


def sting(r):
    parts = [(0.0, ins.pluck(ins.m2f(m), 0.9, r, 1.1, 0.9)) for m in (57, 64, 69, 72)]
    parts += [(0.0, ins.glock(ins.m2f(88), 0.7, r, 1.1)), (0.09, ins.glock(ins.m2f(93), 0.6, r, 1.0))]
    return _mix(1.2, parts)


def shimmer(r):
    return _mix(1.3, [(0.055 * i, ins.glock(ins.m2f(m), 0.45, r, 0.8)) for i, m in enumerate((84, 88, 91, 96, 100, 103))])


def ding(r):
    return _mix(1.4, [(0.0, ins.glock(ins.m2f(91), 0.8, r, 1.4))])


def coin(r):
    return _mix(0.35, [(0.0, gen.clink(r, 4200, 0.25)), (0.06, gen.clink(r, 5300, 0.2) * 0.6)])


def coins(r):
    return _mix(1.6, [(0.033 * i + r.uniform(0, 0.015), gen.clink(r, r.uniform(2800, 6000), 0.16) * r.uniform(0.4, 1.0)) for i in range(40)])


def owl(r):
    def hoot(dur):
        t = _t(dur)
        f = 390 - 40 * t / dur + 5 * np.sin(TAU * 5 * t)
        return (np.sin(TAU * np.cumsum(f) / SR) + 0.12 * np.sin(2 * TAU * np.cumsum(f) / SR)) * np.sin(np.pi * t / dur) ** 1.2
    return _mix(1.4, [(0.0, hoot(0.28)), (0.5, hoot(0.7))])


def walla(r):
    voices = [np.asarray(gen.babble(2.2, r, base, scale)).reshape(-1) for base, scale in ((115, 1.0), (150, 1.05), (210, 1.15), (130, 0.95), (240, 1.2))]
    n = min(len(v) for v in voices)
    x = sum(v[:n] / (np.abs(v[:n]).max() + 1e-9) for v in voices)
    t = np.arange(n) / SR
    return x * np.clip(t / 0.3, 0, 1) * np.clip((n / SR - t) / 0.6, 0, 1)


def hmph(r):
    t = _t(0.32)
    f = 150 - 50 * t / 0.32
    buzz = sum(np.sin(TAU * k * np.cumsum(f) / SR) / k for k in range(1, 9))
    return dsp.lp(buzz, 650, 2) * np.sin(np.pi * np.clip(t / 0.32, 0, 1)) ** 0.6


def creak(r):
    return np.asarray(gen.creak(0.7, r)).reshape(-1)


def snap(r):
    return np.asarray(gen.wood_crack(r)).reshape(-1)


def crackle(r):
    return _mix(1.0, [(r.uniform(0, 0.8), _band(r, 0.02, 1500, 8000) * np.exp(-_t(0.02) / 0.004) * r.uniform(0.3, 1.0)) for _ in range(60)])


def thud(r):
    return _tone(110, 48, 0.4, 0.09)


def birds(r):
    return np.asarray(gen.bird_chirps(2.5, r, density=1.2)).reshape(-1)


def crickets(r):
    x = np.asarray(gen.crickets(0.9, r, voices=2)).reshape(-1)
    t = np.arange(len(x)) / SR
    return x * np.clip(t / 0.1, 0, 1) * np.clip((len(x) / SR - t) / 0.2, 0, 1)


def swell(r):
    chord = np.asarray(ins.pad([ins.m2f(m) for m in (60, 64, 67, 72)], 1.2, 0.9, r, att=0.9, rel=0.9, warm=1800))
    return chord.mean(axis=0)


def cheer(r):
    voices = [np.asarray(gen.hurrah(r, base, scale)).reshape(-1) for base, scale in ((130, 1.0), (180, 1.1), (250, 1.2))]
    n = max(len(v) for v in voices)
    return sum(np.pad(v, (0, n - len(v))) for v in voices)


def gasp(r):
    t = _t(0.35)
    return dsp.peq(_band(r, 0.35, 500, 4000), 1400, 9, 2.0) * (t / 0.35) ** 2 * np.clip((0.35 - t) / 0.04, 0, 1)


def hammer(r):
    return np.asarray(gen.hammer_hit(r)).reshape(-1)


def clink(r):
    return np.asarray(gen.clink(r, 2600, 0.25)).reshape(-1)


# name -> (generator, level of its loudest 400 ms relative to the voice, LU)
SFX = {
    "hammer": (hammer, -7), "dig": (dig, -10), "spoon": (spoon, -13), "pickaxe": (pickaxe, -8), "clink": (clink, -11),
    "pop": (pop, -11), "whoosh": (whoosh, -12), "cloth": (cloth, -13), "sting": (sting, -6), "shimmer": (shimmer, -10),
    "ding": (ding, -9), "coin": (coin, -11), "coins": (coins, -8), "owl": (owl, -13), "walla": (walla, -12),
    "hmph": (hmph, -8), "creak": (creak, -14), "snap": (snap, -6), "crackle": (crackle, -12), "thud": (thud, -10),
    "birds": (birds, -22), "crickets": (crickets, -24), "swell": (swell, -9), "cheer": (cheer, -10), "gasp": (gasp, -11),
}


# ---------------------------------------------------------------- music bed
BPM = 116
CHORDS = [(48, (60, 64, 67)), (43, (59, 62, 67)), (45, (60, 64, 69)), (41, (60, 65, 69))]  # C G Am F
SCALE = [72, 74, 76, 79, 81, 84, 86]


def marimba(f, r, vel=0.6):
    t = _t(0.55)
    y = np.sin(TAU * f * t) * np.exp(-t / 0.16) + 0.25 * np.sin(TAU * f * 3.93 * t) * np.exp(-t / 0.03)
    return y * np.clip(t / 0.002, 0, 1) * vel


def woodblock(r, f=880.0):
    t = _t(0.08)
    return (np.sin(TAU * f * t) + 0.5 * np.sin(TAU * f * 2.4 * t)) * np.exp(-t / 0.014)


def music(duration, seed=11):
    """light pluck + marimba + bass + woodblock loop, (2, n)"""
    r = np.random.default_rng(seed)
    beat = 60 / BPM
    n = int(duration * SR)
    out = np.zeros((2, n))

    def put(x, t, pan=0.0, gain=1.0):
        a = int(t * SR)
        b = min(n, a + len(x))
        if b > a:
            th = (pan + 1) * np.pi / 4
            out[0, a:b] += gain * np.cos(th) * x[: b - a]
            out[1, a:b] += gain * np.sin(th) * x[: b - a]

    # a fixed 4-bar melody, so that the loop feels composed
    melody = [[(0, 2), (1, 3), (1.5, 2), (2.5, 4)], [(0, 1), (1, 3), (2, 2), (3, 1), (3.5, 2)],
              [(0, 4), (0.5, 3), (1.5, 2), (2.5, 3)], [(0, 0), (1, 2), (2, 3), (2.5, 5), (3, 3)]]
    bar = 0
    t = 0.0
    while t < duration:
        root, chord = CHORDS[bar % 4]
        for b in range(4):
            tb = t + b * beat
            if b in (0, 2):
                put(ins.pluck(ins.m2f(root + (0 if b == 0 else 7)), 0.9, r, 0.6, 0.25), tb, 0.0, 0.9)
                put(_tone(90, 45, 0.14, 0.04), tb, 0.0, 0.25)
            else:
                put(woodblock(r, 880 if b == 1 else 740), tb, 0.35, 0.12)
            for k, m in enumerate(chord):  # off-beat strum
                put(ins.pluck(ins.m2f(m), 0.5, r, 0.35, 0.6), tb + beat / 2 + 0.006 * k, -0.4, 0.55)
        for pos, deg in melody[bar % 4]:
            put(marimba(ins.m2f(SCALE[deg]), r), t + pos * beat, 0.3, 0.55 if (bar // 4) % 2 == 0 else 0.35)
        t += 4 * beat
        bar += 1
    return out
