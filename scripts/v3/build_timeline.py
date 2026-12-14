#!/usr/bin/env python3
"""Shot timing from the word timings (plan A9).

  python3 scripts/v3/build_timeline.py --slug <slug>

A shot starts 2 frames before its first word (the first shot at 0); the last one ends 0.6 s after the last
word. Shots shorter than 12 frames are merged into the previous shot and reported.
Writes public/audio/<slug>_timeline.json.
"""
import argparse
import math
import wave

from common import FPS, audio_path, die, episode_dir, read_json, rel, write_json

MIN_FRAMES = 12


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("--slug", required=True)
    ap.add_argument("--tail", type=float, default=0.6, help="seconds after the last word (loop videos: under 0.2)")
    args = ap.parse_args()

    script = read_json(f"{episode_dir(args.slug)}/script.json")
    words = read_json(audio_path(args.slug, "words.json"))
    by_idx = {w.get("idx", i): w for i, w in enumerate(words)}
    shots = script["shots"]
    if not shots:
        die("script.json has no shots")
    expect = 0
    for s in shots:
        a, b = s["words"]
        if a != expect or b < a:
            die(f"shot {s['id']}: words {a}-{b} do not continue from w{expect} (re-run script_build.py)")
        expect = b + 1
    if expect != len(words):
        die(f"the shots cover w0-w{expect - 1} but the voice has {len(words)} words (re-run align_words.py)")

    out = []
    for i, s in enumerate(shots):
        a, b = s["words"]
        start = 0 if i == 0 else max(0, round(by_idx[a]["start_s"] * FPS) - 2)
        out.append({"id": s["id"], "start": start, "firstWord": a, "lastWord": b})
    # a voice file padded past the last word (scripts/v4/voice_gaps.py --tail) keeps its silent tail
    with wave.open(audio_path(args.slug, "voice.wav")) as w:
        voice_s = w.getnframes() / w.getframerate()
    total = math.ceil(max(by_idx[expect - 1]["end_s"] + args.tail, voice_s) * FPS)
    for i, s in enumerate(out):
        s["end"] = out[i + 1]["start"] if i + 1 < len(out) else total

    merged = []
    i = 0
    while i < len(out):
        s = out[i]
        if s["end"] - s["start"] < MIN_FRAMES and len(out) > 1:
            if i == 0:
                nxt = out[1]
                merged.append((nxt["id"], s["id"], nxt["end"] - nxt["start"]))
                s["end"], s["lastWord"] = nxt["end"], nxt["lastWord"]
                out.pop(1)
                continue
            prev = out[i - 1]
            merged.append((s["id"], prev["id"], s["end"] - s["start"]))
            prev["end"], prev["lastWord"] = s["end"], s["lastWord"]
            out.pop(i)
            continue
        i += 1

    path = audio_path(args.slug, "timeline.json")
    write_json(path, {"total_frames": total, "shots": [{k: s[k] for k in ("id", "start", "end", "firstWord", "lastWord")} for s in out]})
    lengths = [(s["end"] - s["start"]) / FPS for s in out]
    spoken = by_idx[expect - 1]["end_s"] - by_idx[0]["start_s"]
    print(f"wrote {rel(path)}: {total} frames ({total / FPS:.1f} s), {len(out)} shots, "
          f"mean {sum(lengths) / len(lengths):.2f} s, shortest {min(lengths):.2f} s, longest {max(lengths):.2f} s, "
          f"{expect / spoken:.2f} words/s")
    for gone, into, n in merged:
        print(f"WARNING: shot {gone} ({n} frames) was merged into {into}: move anything it needs into {into} in shots.ts")


if __name__ == "__main__":
    main()
