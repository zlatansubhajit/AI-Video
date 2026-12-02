#!/usr/bin/env python3
"""Cut the four face-feature sheets into single sprites.

  python3 scripts/v3/slice_features.py [--in assets_src/v4/lib/raw] [--out public/assets/v3/lib]

Fails (and writes scratch/feature_debug_<sheet>.png) when a sheet does not hold
the expected number of items."""
import argparse
import os
import sys

import numpy as np
from PIL import Image, ImageDraw
from scipy import ndimage

import imaging as im
from common import ROOT, die, library, read_json, rel, write_json


def find_items(alpha):
    """Boxes [(x0, y0, x1, y1)] of the separate drawings on a keyed sheet."""
    mask = ndimage.binary_dilation(alpha > 40, iterations=6)
    lab, n = ndimage.label(mask)
    if n == 0:
        return []
    objs = ndimage.find_objects(lab)
    areas = np.array([int((lab[s] == i + 1).sum()) for i, s in enumerate(objs)])
    med = np.median(areas)
    boxes = [[s[1].start, s[0].start, s[1].stop, s[0].stop] for s, a in zip(objs, areas) if a >= 0.003 * med]
    # parts of one drawing (the dot of "?", the letters of "zzz") sit much closer than two items
    size = np.median([max(b[2] - b[0], b[3] - b[1]) for b in boxes])
    reach = 0.18 * size
    merged = True
    while merged:
        merged = False
        for i in range(len(boxes)):
            for j in range(i + 1, len(boxes)):
                a, b = boxes[i], boxes[j]
                dx = max(0, max(a[0], b[0]) - min(a[2], b[2]))
                dy = max(0, max(a[1], b[1]) - min(a[3], b[3]))
                if dx <= reach and dy <= reach:
                    boxes[i] = [min(a[0], b[0]), min(a[1], b[1]), max(a[2], b[2]), max(a[3], b[3])]
                    del boxes[j]
                    merged = True
                    break
            if merged:
                break
    return [tuple(b) for b in boxes]


def reading_order(boxes, rows):
    """Row-major order. Rows split at the (rows - 1) largest vertical gaps."""
    by_y = sorted(boxes, key=lambda b: (b[1] + b[3]) / 2)
    cy = [(b[1] + b[3]) / 2 for b in by_y]
    gaps = sorted(range(1, len(cy)), key=lambda i: cy[i] - cy[i - 1], reverse=True)[: max(0, rows - 1)]
    cuts = [0] + sorted(gaps) + [len(by_y)]
    out = []
    for a, b in zip(cuts, cuts[1:]):
        out += sorted(by_y[a:b], key=lambda x: x[0])
    return out


def debug(rgba, boxes, path):
    base = Image.new("RGBA", (rgba.shape[1], rgba.shape[0]), (128, 128, 128, 255))
    base.alpha_composite(Image.fromarray(np.clip(rgba, 0, 255).astype(np.uint8), "RGBA"))
    d = ImageDraw.Draw(base)
    for i, b in enumerate(boxes, 1):
        d.rectangle(b, outline=(0, 255, 255, 255), width=2)
        d.text((b[0] + 3, b[1] + 3), str(i), fill=(255, 255, 0, 255))
    os.makedirs(os.path.dirname(path), exist_ok=True)
    base.convert("RGB").save(path)


def add_code_features(feat_dir, manifest):
    """Sprites drawn here instead of cut from a sheet: brow_none (empty) and mouth_sip (pursed lips at a cup rim,
    a small "3" that pushes toward the facing side)."""
    Image.new("RGBA", (1, 1), (0, 0, 0, 0)).save(os.path.join(feat_dir, "brow_none.png"))
    manifest["assets"]["brow_none"] = {"file": "features/brow_none.png", "w": 1, "h": 1, "cx": 0.5, "cy": 0.5, "kind": "feature", "sheet": "brows"}
    k, ink = 4, (30, 6, 20, 255)
    w, h = 54, 64
    img = Image.new("RGBA", (w * k, h * k), (0, 0, 0, 0))
    d = ImageDraw.Draw(img)
    lw = 8 * k
    for cy in (19, 45):  # two lip bumps, each a right half-ellipse
        d.arc([(6) * k, (cy - 13) * k, (40) * k, (cy + 13) * k], -100, 100, fill=ink, width=lw)
    for cy in (6, 58):  # round caps on the outer ends
        d.ellipse([(21 - 4) * k, (cy - 4) * k, (21 + 4) * k, (cy + 4) * k], fill=ink)
    img = img.resize((w, h), Image.LANCZOS)
    pad = Image.new("RGBA", (w + 16, h + 16), (0, 0, 0, 0))
    pad.paste(img, (8, 8))
    pad.save(os.path.join(feat_dir, "mouth_sip.png"))
    manifest["assets"]["mouth_sip"] = {"file": "features/mouth_sip.png", "w": w + 16, "h": h + 16, "cx": (w + 16) / 2, "cy": (h + 16) / 2, "kind": "feature", "sheet": "mouths"}


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("--in", dest="src", default="assets_src/v4/lib/raw")
    ap.add_argument("--out", default="public/assets/v3/lib")
    args = ap.parse_args()
    src, out = os.path.abspath(args.src), os.path.abspath(args.out)
    feat_dir = os.path.join(out, "features")
    os.makedirs(feat_dir, exist_ok=True)
    manifest = read_json(os.path.join(out, "manifest.json"), default={"version": 1, "assets": {}})
    manifest.setdefault("refSize", {})
    failed = 0
    for sheet in library()["sheets"]:
        path = os.path.join(src, sheet["id"] + ".png")
        if not os.path.exists(path):
            print(f"FAILED  missing {rel(path)}")
            failed += 1
            continue
        rgba, *_ = im.key_alpha(im.load_rgba(path))
        boxes = reading_order(find_items(rgba[..., 3]), sheet["rows"])
        items = sheet["items"]
        if len(boxes) != len(items):
            dbg = os.path.join(ROOT, "scratch", f"feature_debug_{sheet['id']}.png")
            debug(rgba, boxes, dbg)
            print(f"FAILED  {sheet['id']}: found {len(boxes)} items, expected {len(items)}; see {rel(dbg)}")
            failed += 1
            continue
        for item, (x0, y0, x1, y1) in zip(items, boxes):
            tx0, ty0, tx1, ty1 = im.bbox(rgba[y0:y1, x0:x1, 3])
            crop = rgba[y0 + ty0:y0 + ty1, x0 + tx0:x0 + tx1]
            pad = np.zeros((crop.shape[0] + 16, crop.shape[1] + 16, 4), np.float32)
            pad[8:-8, 8:-8] = crop
            im.save_rgba(pad, os.path.join(feat_dir, item["id"] + ".png"))
            manifest["assets"][item["id"]] = {"file": f"features/{item['id']}.png", "w": pad.shape[1], "h": pad.shape[0],
                                              "cx": pad.shape[1] / 2, "cy": pad.shape[0] / 2, "kind": "feature", "sheet": sheet["sheet"]}
        ref = manifest["assets"][sheet["ref"]]
        manifest["refSize"][sheet["sheet"]] = (ref["h"] if sheet["refDim"] == "h" else ref["w"]) - 16
        print(f"OK      {sheet['id']}: {len(items)} sprites")
    add_code_features(feat_dir, manifest)
    write_json(os.path.join(out, "manifest.json"), manifest)
    sys.exit(1 if failed else 0)


if __name__ == "__main__":
    main()
