#!/usr/bin/env python3
"""Narration -> public/audio/<slug>_voice.wav at reference pacing (plan A9).

  python3 scripts/v3/synth_voice.py --slug <slug> [--engine elevenlabs|chatterbox|qwen|kokoro|placeholder]

Paragraph chunks of whole sentences (~600 characters), joined with 5-frame gaps; pauses over 0.30 s cut to
0.20 s; pace 3.5-4.5 words per second from the script and the engine speed (a second synthesis), never sped up
with atempo afterwards (SCRIPT_FORMULA.md); a too-fast read may be slowed to 0.92; -16 LUFS,
48 kHz mono. A video with its own rhythm sets "voice" in its script.json (see OVERRIDES). Engines that report character timings also get <slug>_align.json, mapped through every edit.
"""
import argparse
import re

import numpy as np

import tts_engines
from common import audio_path, config, die, episode_dir, read_json, rel, sentences, tokenize, write_json
from voice_lib import SR, atempo, mono_lufs, silences, speech_bounds, write_wav16

CHUNK = 600
GAP = 5 / 30
# a tight comic beat around a quoted line (MOTION.md: 80-150 ms), so a shout lands right after its set-up
QUOTE_GAP = 0.12
PAUSE_MAX, PAUSE_TO = 0.30, 0.20
PACE_MIN, PACE_MAX, PACE_TARGET = 3.5, 4.5, 3.7
# script.json "voice" keys that replace the constants above for one video (a calm long-form read); every other key
# ("speed", "voices": {...}) goes to the engine's own settings; a key named after an engine applies to that engine only
OVERRIDES = {"GAP", "QUOTE_GAP", "PAUSE_MAX", "PAUSE_TO", "PACE_MIN", "PACE_MAX", "PACE_TARGET"}
TARGET_LUFS = -16.0
PEAK = 10 ** (-1.5 / 20)


def chunks_of(narration):
    out = []
    for para in re.split(r"\n\s*\n", narration.strip()):
        cur = ""
        # a quoted line is its own chunk so the engine can act it (tts_engines.is_quote)
        for part in re.split(r'((?:\[[^\]]*\]\s*)?(?:"[^"]+"[.,!?]?|“[^”]+”[.,!?]?))', " ".join(para.split())):
            if not part.strip():
                continue
            if tts_engines.is_quote(part):
                if cur:
                    out.append(cur)
                    cur = ""
                out.append(part.strip())
                continue
            for s in sentences(part.strip()):
                if cur and len(cur) + len(s) + 1 > CHUNK:
                    out.append(cur)
                    cur = s
                else:
                    cur = f"{cur} {s}".strip()
        if cur:
            out.append(cur)
    return out


def render(engine, chunks):
    """-> (samples, characters or None) of the joined chunks"""
    audio, chars, have_chars = [], [], True
    t = 3 / 30  # lead-in
    audio.append(np.zeros(int(t * SR)))
    for i, text in enumerate(chunks):
        print(f"  chunk {i + 1}/{len(chunks)} ({len(text)} chars)")
        x, c = engine.say(text)
        a, b = speech_bounds(x)
        a, b = max(0.0, a - 0.02), min(len(x) / SR, b + 0.06)
        piece = np.array(x[int(a * SR): int(b * SR)], float)
        fade = int(0.008 * SR)
        piece[:fade] *= np.linspace(0, 1, fade)
        piece[-fade:] *= np.linspace(1, 0, fade)
        if i:
            gap = QUOTE_GAP if tts_engines.is_quote(text) or tts_engines.is_quote(chunks[i - 1]) else GAP
            audio.append(np.zeros(int(gap * SR)))
            t += int(gap * SR) / SR
        if c is None:
            have_chars = False
        else:
            if chars:
                chars.append([" ", t, t])
            chars += [[ch, t + max(0.0, s - a), t + max(0.0, e - a)] for ch, s, e in c]
        audio.append(piece)
        t += len(piece) / SR
    return np.concatenate(audio), chars if have_chars else None


def shorten_pauses(x, chars):
    """cut long silences down to PAUSE_TO with a 10 ms crossfade; returns the new audio and mapped timings"""
    start, end = speech_bounds(x)
    cuts = []  # (cut_from_s, cut_to_s) removed
    for a, b in silences(x, PAUSE_MAX):
        if a <= start or b >= end:
            continue
        extra = (b - a) - PAUSE_TO
        mid = (a + b) / 2
        cuts.append((mid - extra / 2, mid + extra / 2))
    if not cuts:
        return x, chars, 0
    xf = int(0.01 * SR)
    out = np.zeros(0)
    pos = 0
    for a, b in cuts:
        i, j = int(a * SR), int(b * SR)
        left = x[pos:i].copy()
        right_head = x[j - xf:j]
        if len(left) >= xf:
            ramp = np.linspace(0, 1, xf)
            left[-xf:] = left[-xf:] * (1 - ramp) + right_head * ramp
        out = np.concatenate([out, left])
        pos = j
    out = np.concatenate([out, x[pos:]])

    def shift(t):
        removed = 0.0
        for a, b in cuts:
            if t >= b:
                removed += b - a
            elif t > a:
                removed += t - a
        return t - removed

    return out, [[c, shift(s), shift(e)] for c, s, e in chars] if chars else None, len(cuts)


def pace(x, n_words):
    a, b = speech_bounds(x)
    return n_words / max(0.1, b - a)


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("--slug")
    ap.add_argument("--engine", choices=tts_engines.ENGINES)
    ap.add_argument("--voice", help="voice id (ElevenLabs/Kokoro) or reference wav (Chatterbox/Qwen)")
    ap.add_argument("--speed", type=float, help="engine speed (ElevenLabs, Kokoro)")
    ap.add_argument("--list-voices", action="store_true", help="list ElevenLabs voices and exit")
    args = ap.parse_args()
    if args.list_voices:
        tts_engines.list_elevenlabs_voices()
        return
    if not args.slug:
        die("--slug is required")
    cfg = config()
    name = args.engine or cfg.get("engine")
    if not name:
        die("no engine chosen: pass --engine or set \"engine\" in faceless-video-v4/config.json")

    script = read_json(f"{episode_dir(args.slug)}/script.json")
    narration = script["narration"]
    own = script.get("voice")
    own = own if isinstance(own, dict) else {}  # a SCRIPT.md "Voice:" header is a plain note; config.json decides
    globals().update({k: v for k, v in own.items() if k in OVERRIDES})
    cfg.setdefault("voice", {}).setdefault(name, {}).update({**{k: v for k, v in own.items() if k not in OVERRIDES and k not in tts_engines.ENGINES}, **own.get(name, {})})
    n_words = len(tokenize(narration))
    chunks = chunks_of(narration)
    print(f"{args.slug}: {n_words} words in {len(chunks)} chunk(s), engine {name}")

    engine = tts_engines.make_engine(name, cfg, args.speed, args.voice)
    x, chars = render(engine, chunks)
    x, chars, n_cuts = shorten_pauses(x, chars)
    rate = pace(x, n_words)

    # engine speed first: worth a second synthesis only when tempo change alone cannot reach the window
    if name in tts_engines.SPEED_CAPABLE and not args.speed and (rate < PACE_MIN or rate > PACE_MAX * 1.1) and name != "placeholder":
        engine.speed = float(np.clip(engine.speed * PACE_TARGET / rate, 0.85, 1.2))
        print(f"pace {rate:.2f} w/s is far off; synthesising again at speed {engine.speed:.2f}")
        x, chars = render(engine, chunks)
        x, chars, n_cuts = shorten_pauses(x, chars)
        rate = pace(x, n_words)

    tempo = 1.0
    if rate < PACE_MIN:
        print(f"WARN pace {rate:.2f} w/s is under {PACE_MIN}: tighten the script or raise the engine speed (no atempo)")
    elif rate > PACE_MAX:
        tempo = max(0.92, PACE_MAX / rate)
    if abs(tempo - 1) > 1e-3:
        before = len(x)
        x = atempo(x, tempo)
        k = len(x) / before
        chars = [[c, s * k, e * k] for c, s, e in chars] if chars else None
        rate = pace(x, n_words)

    lufs = mono_lufs(x)
    x = x * 10 ** ((TARGET_LUFS - lufs) / 20)
    peak = np.abs(x).max()
    if peak > PEAK:  # soft-knee the rare peaks instead of turning the whole voice down
        knee = PEAK * 0.7
        over = np.abs(x) > knee
        x[over] = np.sign(x[over]) * (knee + (PEAK - knee) * np.tanh((np.abs(x[over]) - knee) / (PEAK - knee)))

    out = audio_path(args.slug, "voice.wav")
    write_wav16(out, x)
    align = audio_path(args.slug, "align.json")
    write_json(align, {"engine": name, "voice": engine.name, "characters": chars})

    print(f"wrote {rel(out)}: {len(x) / SR:.1f} s, {rate:.2f} words/s (atempo {tempo:.3f}), "
          f"{n_cuts} pause(s) shortened, {mono_lufs(x):.1f} LUFS")
    if not PACE_MIN <= rate <= PACE_MAX:
        print(f"WARNING: pace is outside {PACE_MIN}-{PACE_MAX} words/s; try --speed, or shorten/lengthen the narration")
    if name == "placeholder":
        print("NOTE: this is the wordless placeholder voice, for pipeline checks only.")


if __name__ == "__main__":
    main()
