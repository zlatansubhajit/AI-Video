#!/usr/bin/env python3
"""Mix the voice with hand-made music/SFX cue files placed at AUDIO_CUES.md times.

  python3 scripts/v4/cue_mix.py --slug stopping_150000_soldiers_with_a_lute --cues public/audio/cues/stopping_150000

A cue shorter than its span is looped (crossfaded) to fill it. Music sits MUSIC_BELOW_VOICE under the voice and is
ducked under speech (build_audio.py rules); SFX levels are relative to the voice's loudness. Writes <slug>_mix.mp3.
"""
import argparse
import os
import sys
import tempfile

import numpy as np

sys.path.insert(0, os.path.join(os.path.dirname(__file__), "..", "v3"))
import build_audio as ba  # noqa: E402
import dsp  # noqa: E402
from common import audio_path, read_json, rel  # noqa: E402
from voice_lib import SR, decode, write_wav16  # noqa: E402

# music: (file, start s, end s, dB vs the music level, options). off = start offset in the file, lp = low-pass Hz,
# rate = playback speed, pitch included (0.8 = slower and lower), swell = [dB, dB] ramp over the cue,
# own_level = the level is measured on the part that plays, not on the whole file (tracks with quiet and loud parts)
MUSIC = [
    ("m1_pipa_calm", 0.0, 17.8, 0, {}),
    ("m2_war_drums", 5.3, 11.1, -13, {"fin": 1.5}),            # soft drum pulse under the pipa
    ("m2_war_drums", 11.1, 17.8, -8, {"off": 5.8, "fin": 0.6}),  # advisors kneel: drums a little louder
    ("m2_war_drums", 17.8, 24.8, 1, {"off": 4.0, "fin": 0.2}),
    ("m1_pipa_calm", 23.7, 24.8, -9, {"off": 6.0, "fin": 0.5}),  # "And he keeps playing."
    ("m3_pipa_curious", 24.8, 37.7, 0, {}),
    ("m3_pipa_curious", 37.7, 45.0, -5, {"off": 2.9, "lp": 1100, "fin": 0.6}),  # night alley version
    ("m4_pipa_dread", 45.0, 47.8, 0, {"lp": 3000, "fout": 0.05}),  # then dead silence to 48.3
    ("m4b_retreat_drums_horn", 48.4, 49.8, 2, {"fin": 0.02, "fout": 0.05}),  # silence 0.4 s before "The music stops"
    ("m5_button", 53.0, None, 0, {"fin": 0.02, "fout": 0.5}),
]

# sfx: (file, start s, end s or None, dB vs voice, options). count/period repeat, pan -1..1, sync = start is the hit
SFX = [
    ("sfx08_whoosh", 0.1, None, -14, {}),                      # S01 fly-in over the wall
    ("sfx01_sword_clink", 1.6, None, -10, {}),
    ("sfx02_wind_dust", 4.8, None, -14, {}),
    ("sfx03_army_march", 5.3, 8.1, -12, {}),
    ("sfx04_commander_shout", 7.1, None, -8, {}),
    ("sfx05_gate_creak", 8.65, 9.45, -9, {}),
    ("sfx06_wind_whoosh_dust", 8.8, None, -13, {}),
    ("sfx07_gate_thud", 9.45, None, -7, {}),                   # leaves slam into their stops; hard cut
    ("sfx09_knee_thud", 11.8, None, -11, {"pan": -0.3}),
    ("sfx09_knee_thud", 12.1, None, -11, {"pan": 0.3}),
    ("sfx10_gasp", 12.9, None, -10, {}),
    ("sfx11_rumble_hooves", 17.9, 20.9, -9, {"fin": 1.2}),
    ("sfx12_rock_rattle", 19.1, None, -12, {}),
    ("sfx13_broom_sweep", 21.1, None, -15, {"count": 5, "period": 0.47, "pan": -0.5}),
    ("sfx13_broom_sweep", 21.26, None, -16, {"count": 5, "period": 0.47, "pan": 0.0}),
    ("sfx13_broom_sweep", 21.41, None, -15, {"count": 4, "period": 0.47, "pan": 0.5}),  # stops on "the street"
    ("sfx11_rumble_hooves", 23.1, 23.7, -16, {"fin": 0.1, "fout": 0.3}),  # the far noise he looks up at
    ("sfx14_airy_whoosh", 24.8, 28.2, -12, {}),
    ("sfx15_idea_ding", 30.0, None, -11, {}),
    ("sfx16_commander_hmm", 32.8, None, -10, {}),
    ("sfx17_crickets", 34.6, 36.0, -14, {}),
    ("sfx18_orchestral_sting", 36.7, None, -7, {}),
    ("sfx21_small_gasp", 36.8, None, -12, {}),
    ("sfx19_alley_ambience", 37.7, 45.0, -20, {"fin": 0.5, "fout": 0.6}),
    ("sfx20_shimmer", 39.1, None, -13, {}),
    ("sfx21_small_gasp", 41.6, None, -11, {}),
    ("sfx22_footsteps", 42.0, 42.9, -13, {}),
    ("sfx23_trap_snap", 44.0, None, -8, {}),
    ("sfx25_heartbeat_drip", 46.9, None, -9, {}),
    ("sfx26_horse_whinny", 48.4, None, -9, {}),
    ("sfx27_stampede", 49.2, 50.4, -9, {"fout": 0.3}),
    ("sfx28_lute_pluck_mute", 50.35, None, -10, {}),
    ("sfx29_wind_room_tone", 50.7, 53.0, -18, {"fin": 0.2}),
    ("sfx30_porcelain_clink", 51.3, None, -12, {}),
    ("sfx31_tea_sip", 52.2, None, -11, {}),
    ("sfx32_army_fade_birds", 53.0, None, -13, {}),
]


def fill(x, n):
    """x (2, m) looped with short crossfades until it is n samples long"""
    xf = min(SR, x.shape[1] // 4)
    ramp = np.linspace(0, 1, xf)
    while x.shape[1] < n:
        x = np.concatenate([x[:, :-xf], x[:, -xf:] * (1 - ramp) + x[:, :xf] * ramp, x[:, xf:]], axis=1)
    return x[:, :n]


def clip(src, start, end, total, opt):
    x = src[:, int(opt.get("off", 0) * SR):]
    if "rate" in opt:
        pos = np.arange(0, x.shape[1] - 1, opt["rate"])
        x = np.stack([np.interp(pos, np.arange(x.shape[1]), ch) for ch in x])
    n = min(total, int(round(end * SR))) - int(round(start * SR)) if end is not None else x.shape[1]
    x = fill(x, n).copy()
    if "lp" in opt:
        x = dsp.lp(x, opt["lp"])
    fi, fo = int(opt.get("fin", 0.3) * SR), int(opt.get("fout", 0.3 if end is not None else 0.02) * SR)
    fi, fo = min(fi, x.shape[1] // 2), min(fo, x.shape[1] // 2)
    x[:, :fi] *= np.linspace(0, 1, fi)
    x[:, x.shape[1] - fo:] *= np.linspace(1, 0, fo)
    return x


def voice_fx_apply(voice, a, b, fx):
    """band-pass, bit-crush, small-room reverb and gain on voice[:, a:b] (s), in place; 0.25 s of reverb tail is kept"""
    i, j = int(a * SR), min(voice.shape[1], int((b + 0.25) * SR))
    x = voice[:, i:j].copy()
    if "bp" in fx:
        x = dsp.bp(x, *fx["bp"])
    if "bits" in fx:
        pk = np.abs(x).max() + 1e-9
        q = 2 ** (fx["bits"] - 1)
        x = np.round(x / pk * q) / q * pk
    if "reverb" in fx:
        x = x + 0.25 * dsp.convolve_st(x, dsp.make_ir(fx["reverb"], 7))
    voice[:, i:j] = x * 10 ** (fx.get("gain_db", 0) / 20)


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("--slug", required=True)
    ap.add_argument("--cues", required=True)
    ap.add_argument("--plan", help="JSON {music, sfx, voice_fx?, mute?} replacing the built-in cue lists. voice_fx: [[start s, end s, "
                    "{bp: [lo, hi], bits, reverb (rt60 s), gain_db}]] processes the narrator in that range; mute: [[start s, end s]] "
                    "silences music and SFX there (5 ms fades)")
    args = ap.parse_args()
    music_cues, sfx_cues = MUSIC, SFX
    voice_fx, mute, report = [], [], []
    if args.plan:
        import json
        plan = json.load(open(args.plan))
        music_cues, sfx_cues = [tuple(c) for c in plan["music"]], [tuple(c) for c in plan["sfx"]]
        voice_fx, mute = plan.get("voice_fx", []), plan.get("mute", [])
        report = plan.get("report", [])

    timeline = read_json(audio_path(args.slug, "timeline.json"))
    words = read_json(audio_path(args.slug, "words.json"))
    n = int(round(timeline["total_frames"] / ba.FPS * SR))
    voice = dsp.st(ba.fit(decode(audio_path(args.slug, "voice.wav")), n))
    v = ba.lufs(voice)
    for a, b, fx in voice_fx:
        voice_fx_apply(voice, a, b, fx)
    files = {}

    def load(name):
        if name not in files:
            own = os.path.join(args.cues, name if name.endswith(".mp3") else name + ".wav")
            files[name] = decode(own if os.path.exists(own) else os.path.join(ba.ROOT, "public", "audio", "sfx", name + ".wav"), 2)
        return files[name]

    music = np.zeros((2, n))
    for name, a, b, db, opt in music_cues:
        x = clip(load(name), a, b, n, opt)
        part = x if opt.get("own_level") else load(name)
        ref = ba.lufs(fill(part, max(part.shape[1], 3 * SR)))  # level of the whole file, not the faded clip
        if "swell" in opt:
            x = x * 10 ** (np.linspace(*opt["swell"], x.shape[1]) / 20)
        dsp.place(music, x, a, 10 ** ((v - ba.MUSIC_BELOW_VOICE + db - ref) / 20))
    music *= ba.duck(words, n)[None, :]

    sfx = np.zeros((2, n))
    for name, a, b, db, opt in sfx_cues:
        x = clip(load(name), a, b, n, opt)
        peak = dsp.momentary_max(np.pad(x, ((0, 0), (0, max(0, int(0.4 * SR) - x.shape[1])))))
        if not np.isfinite(peak):
            continue
        if opt.get("sync"):  # the start is the moment on screen: the loudest point of the sound lands there, not its first sample
            a = max(0.0, a - min(0.5, float(np.abs(x).max(axis=0).argmax()) / SR))
        for k in range(opt.get("count", 1)):
            dsp.place(sfx, dsp.pan(x.mean(axis=0), opt["pan"]) if "pan" in opt else x,
                      a + k * opt.get("period", 0), 10 ** ((v + db - peak) / 20))

    for a, b in mute:  # total silence: the bed and every tail stop here
        g = np.ones(n)
        i, j, f = int(a * SR), int(b * SR), int(0.005 * SR)
        g[i:j] = 0
        g[i - f:i] = np.linspace(1, 0, f)
        g[j:j + f] = np.linspace(0, 1, f)
        music *= g
        sfx *= g
    mix = ba.compress(voice + music + sfx)
    out, ceil = audio_path(args.slug, "mix.mp3"), ba.CEIL
    with tempfile.TemporaryDirectory() as tmp:
        wav = os.path.join(tmp, "mix.wav")
        for _ in range(3):
            write_wav16(wav, ba.master(mix, ceil))
            ba.subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", wav, "-c:a", "libmp3lame", "-b:a", "192k", out], check=True)
            i, peak = ba.measure(out)
            if peak is None or peak <= -1.0:
                break
            ceil -= peak + 1.0 + 0.1
    speech = np.zeros(n, bool)
    for w in words:
        speech[int(w["start_s"] * SR): int(w["end_s"] * SR)] = True
    ratio = 10 * np.log10((voice[:, speech] ** 2).mean() / ((music[:, speech] ** 2).mean() + 1e-12))
    for a, b in report:  # speech-to-music over the narrator's words inside [a, b] s
        m = speech.copy()
        m[: int(a * SR)] = False
        m[int(b * SR):] = False
        print(f"speech-to-music {a}-{b} s: {10 * np.log10((voice[:, m] ** 2).mean() / ((music[:, m] ** 2).mean() + 1e-12)):.1f} dB")
    print(f"wrote {rel(out)}: {n / SR:.1f} s, {i} LUFS, true peak {peak} dBTP, speech-to-music {ratio:.1f} dB")


if __name__ == "__main__":
    main()
