#!/usr/bin/env python3
"""Insert comic pauses into a synthesised voice, after synth_voice.py and before align_words.py.

  python3 scripts/v4/voice_gaps.py --slug <slug> --gap 12:0.45 --gap 47:0.30 --lead 0.10 --tail 1.6

--gap W:S (or @T:S, cut at T seconds) adds S seconds of silence just before narration word W (0-based, voice tags not counted), cut at the
middle of the pause before it; --lead pads the start, --tail pads the end (build_timeline keeps a padded tail).
Rewrites public/audio/<slug>_voice.wav and _align.json in place, so run it once per synthesis.
"""
import argparse
import os
import sys

import numpy as np

sys.path.insert(0, os.path.join(os.path.dirname(__file__), "..", "v3"))
from common import audio_path, read_json, write_json  # noqa: E402
from dsp import read_wav  # noqa: E402
from voice_lib import SR, write_wav16  # noqa: E402


def word_starts(chars):
    """character timings -> [(start_s, prev_end_s)] per whitespace-separated word"""
    out, prev_end, in_word = [], 0.0, False
    for c, s, e in chars:
        if c.isspace():
            in_word = False
            continue
        if not in_word:
            out.append((s, prev_end))
            in_word = True
        prev_end = e
    return out


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("--slug", required=True)
    ap.add_argument("--gap", action="append", default=[], help="W:seconds")
    ap.add_argument("--lead", type=float, default=0.0)
    ap.add_argument("--tail", type=float, default=0.0)
    args = ap.parse_args()

    wav, aln = audio_path(args.slug, "voice.wav"), audio_path(args.slug, "align.json")
    x, sr = read_wav(wav)
    assert sr == SR, sr
    if x.ndim > 1:
        x = x[0]
    meta = read_json(aln)
    chars = meta["characters"]
    starts = word_starts(chars)
    # (cut time, seconds), applied from the end so earlier times stay valid
    cuts = [(0.0, args.lead)] if args.lead > 0 else []
    for g in args.gap:
        w, sec = g.split(":")
        if w.startswith("@"):  # @T:S cuts at T seconds, for words the char timing merges ("cooked... until")
            cuts.append((float(w[1:]), float(sec)))
            continue
        s, prev_end = starts[int(w)]
        cuts.append(((s + prev_end) / 2, float(sec)))
    for t, sec in sorted(cuts, reverse=True):
        i = int(t * SR)
        x = np.concatenate([x[:i], np.zeros(int(sec * SR)), x[i:]])
        chars = [[c, s + sec if s >= t else s, e + sec if e > t else e] for c, s, e in chars]
    if args.tail > 0:
        x = np.concatenate([x, np.zeros(int(args.tail * SR))])
    assert len(word_starts(chars)) == len(starts), "word count changed"
    write_wav16(wav, x)
    meta["characters"] = chars
    meta["gaps"] = {"lead": args.lead, "gaps": args.gap, "tail": args.tail}
    write_json(aln, meta)
    print(f"{len(cuts)} gap(s), tail {args.tail} s -> {len(x) / SR:.2f} s, {len(starts)} words")


if __name__ == "__main__":
    main()
