#!/usr/bin/env python3
"""Word timings for the narration (plan A9).

  python3 scripts/v3/align_words.py --slug <slug> [--model small.en]

Uses the engine's character timings when synth_voice.py saved them, otherwise faster-whisper (CPU int8) mapped
onto the script words. Writes <slug>_words.json (one entry per script word, with its index) and <slug>_env.json
(voice loudness per video frame, 0..1).
"""
import argparse
import difflib
import os

import numpy as np

from common import FPS, audio_path, die, episode_dir, norm_word, read_json, rel, tokenize, write_json
from voice_lib import SR, decode, speech_bounds

NUMBERS = {"zero": "0", "one": "1", "two": "2", "three": "3", "four": "4", "five": "5", "six": "6", "seven": "7",
           "eight": "8", "nine": "9", "ten": "10", "eleven": "11", "twelve": "12", "twenty": "20", "hundred": "100"}


def key(token):
    w = norm_word(token)
    return NUMBERS.get(w, w)


def from_characters(tokens, chars):
    """walk the engine's characters and cut them at the script tokens"""
    stream = [(c.lower(), s, e) for c, s, e in chars if c.isalnum()]
    text = "".join(c for c, _, _ in stream)
    out, pos = [], 0
    for token in tokens:
        w = norm_word(token)
        i = text.find(w, pos) if w else -1
        if i < 0 or i - pos > 40:
            out.append(None)
            continue
        span = stream[i:i + len(w)]
        # (start, end, letters, start second of each letter)
        out.append((span[0][1], span[-1][2], text[i:i + len(w)], [round(c[1], 3) for c in span]))
        pos = i + len(w)
    return out


def from_whisper(tokens, wav, model_name):
    try:
        from faster_whisper import WhisperModel
    except ImportError:
        die("faster-whisper is not installed; run this inside the tts service: docker compose run --rm tts python scripts/v3/align_words.py ...")
    model = WhisperModel(model_name, device="cpu", compute_type="int8")
    segments, _ = model.transcribe(wav, word_timestamps=True, language="en")
    heard = [(key(w.word), float(w.start), float(w.end)) for s in segments for w in (s.words or [])]
    heard = [h for h in heard if h[0]]
    sm = difflib.SequenceMatcher(a=[key(t) for t in tokens], b=[h[0] for h in heard], autojunk=False)
    out = [None] * len(tokens)
    for tag, a0, a1, b0, b1 in sm.get_opcodes():
        if tag == "equal":
            for k in range(a1 - a0):
                out[a0 + k] = (heard[b0 + k][1], heard[b0 + k][2])
        elif tag == "replace" and a1 - a0 == b1 - b0:
            for k in range(a1 - a0):
                out[a0 + k] = (heard[b0 + k][1], heard[b0 + k][2])
    matched = sum(x is not None for x in out)
    print(f"whisper matched {matched}/{len(tokens)} words")
    if matched < len(tokens) * 0.8:
        print("WARNING: many words were not recognised; check that the voice file belongs to this script")
    return out


def fill_gaps(tokens, times, start, end):
    """interpolate unmatched words between their neighbours, by length"""
    i = 0
    n = len(tokens)
    while i < n:
        if times[i] is not None:
            i += 1
            continue
        j = i
        while j < n and times[j] is None:
            j += 1
        a = times[i - 1][1] if i else start
        b = times[j][0] if j < n else end
        weights = [len(norm_word(t)) + 1 for t in tokens[i:j]]
        span = max(b - a, 0.08 * (j - i))
        acc = a
        for k, w in enumerate(weights):
            d = span * w / sum(weights)
            times[i + k] = (acc, acc + d)
            acc += d
        i = j
    # onsets must increase and every word needs some length
    prev = -1.0
    for i, (s, e) in enumerate(times):
        s = max(s, prev + 1 / FPS)
        times[i] = (s, max(e, s + 0.04))
        prev = s
    return times


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("--slug", required=True)
    ap.add_argument("--model", default="small.en")
    args = ap.parse_args()

    wav = audio_path(args.slug, "voice.wav")
    if not os.path.exists(wav):
        die(f"missing {rel(wav)}; run synth_voice.py first")
    tokens = tokenize(read_json(f"{episode_dir(args.slug)}/script.json")["narration"])
    x = decode(wav)
    start, end = speech_bounds(x)

    align = read_json(audio_path(args.slug, "align.json"), default={})
    # trust saved engine timings only if they are newer than the audio they describe
    fresh = os.path.exists(audio_path(args.slug, "align.json")) and os.path.getmtime(audio_path(args.slug, "align.json")) >= os.path.getmtime(wav) - 2
    if align.get("characters") and fresh:
        print(f"using {align.get('engine')} character timings")
        times = from_characters(tokens, align["characters"])
    else:
        times = from_whisper(tokens, wav, args.model)
    # letter times exist only for words matched in the engine's characters
    letters = {i: t[2:] for i, t in enumerate(times) if t is not None and len(t) == 4}
    times = [t[:2] if t is not None else None for t in times]
    missing = sum(t is None for t in times)
    if missing:
        print(f"interpolating {missing} word(s)")
    times = fill_gaps(tokens, times, start, end)

    words = [{"idx": i, "word": t, "start_s": round(s, 3), "end_s": round(e, 3), "duration_s": round(e - s, 3)}
             for i, (t, (s, e)) in enumerate(zip(tokens, times))]
    for i, (lt, ls) in letters.items():
        words[i]["letters"], words[i]["letter_s"] = lt, ls
    write_json(audio_path(args.slug, "words.json"), words)

    hop = SR // FPS
    n = int(np.ceil(len(x) / hop))
    padded = np.pad(x, (0, n * hop - len(x)))
    env = np.sqrt((padded.reshape(n, hop) ** 2).mean(axis=1))
    env = np.clip(env / (np.percentile(env, 98) + 1e-9), 0, 1)
    write_json(audio_path(args.slug, "env.json"), [round(float(v), 3) for v in env])

    print(f"wrote {len(words)} words -> {rel(audio_path(args.slug, 'words.json'))}; {n} envelope frames")


if __name__ == "__main__":
    main()
