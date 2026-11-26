#!/usr/bin/env python3
"""QA helpers (plan B2 phase 7).

  python3 scripts/v3/contact_sheet.py out/qa/<slug> [--slug <slug>] [--cols 6]
      -> out/qa/<slug>/contact_sheet.png (stills labelled with frame number and shot id)
  python3 scripts/v3/contact_sheet.py --frames --slug <slug>
      -> the comma list of frames worth checking: every shot midpoint, camera/callout/SFX word anchors
"""
import argparse
import glob
import os
import re
import sys

from common import FPS, audio_path, die, episode_dir, read_json, rel, resolve_anchor, word_frames


def qa_frames(slug):
    script = read_json(os.path.join(episode_dir(slug), "script.json"))
    timeline = read_json(audio_path(slug, "timeline.json"))
    onsets = word_frames(read_json(audio_path(slug, "words.json")))
    shots = {s["id"]: s for s in script["shots"]}
    frames = set()
    for t in timeline["shots"]:
        a, b = t["start"], t["end"]
        frames.add((a + b) // 2)
        s = shots.get(t["id"], {})
        marks = []
        for anchor in re.findall(r"\bending at (w\d+(?:[+-]\d+)?)", s.get("camera", "")):
            marks.append((anchor, 1))  # a snap or punch has just landed
        for anchor in re.findall(r"(?<!ending )\bat (w\d+(?:[+-]\d+)?)", s.get("camera", "")):
            marks.append((anchor, 8))  # a pan or reveal that starts on this word
        for c in s.get("callouts", []):
            marks.append((c["at"], 4))
        for c in s.get("sfx", [])[:2]:
            marks.append((c["at"], 3))
        for anchor, after in marks:
            try:
                f = resolve_anchor(anchor, onsets, a, b) + after
            except ValueError:
                continue
            if a <= f < b:
                frames.add(f)
    kept = []
    for f in sorted(frames):  # drop near duplicates
        if not kept or f - kept[-1] > 3:
            kept.append(f)
    return kept


def sheet(folder, slug, cols, width):
    from PIL import Image, ImageDraw, ImageFont
    files = sorted(f for f in glob.glob(os.path.join(folder, "*.png")) + glob.glob(os.path.join(folder, "*.jpg"))
                   if not os.path.basename(f).startswith("contact_sheet"))
    if not files:
        die(f"no stills in {folder}")
    spans = read_json(audio_path(slug, "timeline.json"))["shots"] if slug else []
    thumbs = []
    for f in files:
        im = Image.open(f).convert("RGB")
        h = round(im.height * width / im.width)
        nums = re.findall(r"\d+", os.path.basename(f))
        label = os.path.splitext(os.path.basename(f))[0]
        if nums:
            frame = int(nums[-1])
            shot = next((s["id"] for s in spans if s["start"] <= frame < s["end"]), "")
            label = f"{shot} f{frame}  {frame / FPS:.2f}s".strip()
        thumbs.append((label, im.resize((width, h), Image.LANCZOS)))
    pad, bar = 8, 26
    cell_h = max(t.height for _, t in thumbs) + bar
    rows = (len(thumbs) + cols - 1) // cols
    canvas = Image.new("RGB", (cols * (width + pad) + pad, rows * (cell_h + pad) + pad), (24, 24, 28))
    draw = ImageDraw.Draw(canvas)
    try:
        font = ImageFont.truetype("DejaVuSans.ttf", 17)
    except OSError:
        font = ImageFont.load_default()
    for i, (label, im) in enumerate(thumbs):
        x = pad + (i % cols) * (width + pad)
        y = pad + (i // cols) * (cell_h + pad)
        draw.text((x + 4, y + 3), label, fill=(240, 240, 240), font=font)
        canvas.paste(im, (x, y + bar))
    out = os.path.join(folder, "contact_sheet.png")
    canvas.save(out)
    print(f"wrote {rel(os.path.abspath(out))}: {len(thumbs)} stills")


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("folder", nargs="?")
    ap.add_argument("--slug")
    ap.add_argument("--frames", action="store_true")
    ap.add_argument("--cols", type=int, default=6)
    ap.add_argument("--width", type=int, default=270)
    args = ap.parse_args()
    if args.frames:
        if not args.slug:
            die("--frames needs --slug")
        print(",".join(str(f) for f in qa_frames(args.slug)))
        sys.exit(0)
    if not args.folder:
        ap.error("pass the folder with the stills")
    sheet(args.folder, args.slug, args.cols, args.width)


if __name__ == "__main__":
    main()
