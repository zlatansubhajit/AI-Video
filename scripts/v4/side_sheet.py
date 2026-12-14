#!/usr/bin/env python3
"""Side-by-side sheet: our QA stills (top row) above reference frames of the same light (bottom row).

  python3 scripts/v4/side_sheet.py out/qa/<slug> faceless-video-v4/references/private/ricks --tag day [--n 5]

Reference frames are tagged by folder or file name (day, sunset, night, interior; plus wide, medium, close,
insert), as fetch_ricks_refs.py writes them; --tag picks the ones whose path contains every given tag.
Writes <ours>/side_<tag>.png.
"""
import argparse
import glob
import os

from PIL import Image, ImageDraw

CELL = (270, 480)


def pick(folder, tags, n):
    files = sorted(glob.glob(os.path.join(folder, "**", "*.png"), recursive=True) + glob.glob(os.path.join(folder, "**", "*.jpg"), recursive=True))
    files = [f for f in files if all(t in f.replace("\\", "/").lower() for t in tags)]
    step = max(1, len(files) // n) if files else 1
    return files[::step][:n]


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("ours")
    ap.add_argument("refs")
    ap.add_argument("--tag", action="append", default=[], help="reference tag(s): day, sunset, night, interior, wide, close ...")
    ap.add_argument("--n", type=int, default=5)
    a = ap.parse_args()
    rows = [pick(a.ours, [], a.n), pick(a.refs, a.tag, a.n)]
    if not rows[0] or not rows[1]:
        raise SystemExit(f"nothing to compare: {len(rows[0])} of ours, {len(rows[1])} references with tags {a.tag}")
    cols = max(len(r) for r in rows)
    sheet = Image.new("RGB", (cols * CELL[0], 2 * CELL[1] + 40), "#111")
    d = ImageDraw.Draw(sheet)
    for y, (label, files) in enumerate(zip(["ours", "reference " + "/".join(a.tag)], rows)):
        for x, f in enumerate(files):
            sheet.paste(Image.open(f).convert("RGB").resize(CELL, Image.LANCZOS), (x * CELL[0], y * (CELL[1] + 40) + 20))
        d.text((6, y * (CELL[1] + 40) + 4), label, fill="#fff")
    out = os.path.join(a.ours, f"side_{'_'.join(a.tag) or 'all'}.png")
    sheet.save(out)
    print(out)


if __name__ == "__main__":
    main()
