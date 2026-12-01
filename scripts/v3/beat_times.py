#!/usr/bin/env python3
"""Fill the "s" column of every Beats table in SCRIPT.md with the time in seconds (references/MOTION.md).

  python3 scripts/v3/beat_times.py --slug <slug>

Needs the voice timing (public/audio/<slug>_words.json) and the timeline (build_timeline.py). Re-run after a new
voice take or after moving beats; it always overwrites the column.
"""
import argparse
import os
import re

from common import FPS, audio_path, die, episode_dir, read_json, read_text, rel, resolve_anchor, word_frames


def fill(text, onsets, spans):
    out, shot = [], None
    in_beats = False
    for line in text.split("\n"):
        m = re.match(r"^## Shot (\w+)\s*$", line)
        if m:
            shot, in_beats = m.group(1), False
        elif re.match(r"^####\s+Beats\s*$", line):
            in_beats = True
        elif re.match(r"^#{1,4}\s", line):
            in_beats = False
        if in_beats and shot in spans and line.strip().startswith("|"):
            cells = line.strip().strip("|").split("|")
            if len(cells) == 4 and not set("".join(cells)) <= set("-: ") and cells[0].strip().lower() != "at":
                start, end = spans[shot]
                frame = resolve_anchor(cells[0].strip(), onsets, start, end)
                cells[1] = f" {frame / FPS:.2f} "
                line = "|" + "|".join(cells) + "|"
        out.append(line)
    return "\n".join(out)


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("--slug", required=True)
    args = ap.parse_args()
    path = os.path.join(episode_dir(args.slug), "SCRIPT.md")
    words = read_json(audio_path(args.slug, "words.json"))
    timeline = read_json(audio_path(args.slug, "timeline.json"))
    if not words or not timeline:
        die("needs the words and timeline files (align_words.py, build_timeline.py)")
    spans = {s["id"]: (s["start"], s["end"]) for s in timeline["shots"]}
    text = read_text(path)
    new = fill(text, word_frames(words), spans)
    with open(path, "w", encoding="utf-8", newline="") as f:
        f.write(new)
    print(f"filled beat times in {rel(path)}")


if __name__ == "__main__":
    # self-check: a word anchor, a shot-relative anchor and an end anchor
    sample = "## Shot S1\n#### Beats\n| at | s | track | beat |\n|---|---|---|---|\n| w1-3 | | CAM | x |\n| +6 | | ENV | y |\n| end-6 | | OUT | z |"
    got = fill(sample, {1: 33}, {"S1": (12, 60)})
    assert "| 1.00 | CAM" in got and "| 0.60 | ENV" in got and "| 1.80 | OUT" in got, got
    main()
