#!/usr/bin/env python3
"""Key, trim and measure raw generations; write public PNGs + manifest.json.

  python3 scripts/v3/prepare_cutouts.py --in assets_src/v4/lib/raw --out public/assets/v3/lib
  python3 scripts/v3/prepare_cutouts.py --in assets_src/v4/<slug>/raw --out public/assets/v3/<slug>
  python3 scripts/v3/prepare_cutouts.py --slug <slug> --promote <id>      # move an asset into the library

Handles bust cards, extras, props and textures. Face-feature sheets are cut by
slice_features.py. Corrections go in <raw>/../overrides.json, for example
{"farmer": {"head": {"r": 150}, "face": {"mouthY": 0.5}}} (output pixels)."""
import argparse
import os
import shutil
import sys

import numpy as np
from PIL import Image
from scipy import ndimage

import imaging as im
from common import PROMPTS, ROOT, check_slug, die, library, read_json, rel, write_json

SKIP_PREFIXES = ("features_", "style_master", "ref_")
FACE = {"none": (-0.10, -0.40, 0.38), "hair": (-0.10, -0.40, 0.38), "low_hat": (0.00, -0.28, 0.45)}
MOUSTACHE_MOUTH = 0.55


def request_index(raw_dir):
    """id -> request entry, from library.json plus this folder's request.json."""
    lib = library()
    idx = {}
    for c in lib["characters"]:
        idx[c["id"]] = dict(c, type="character")
    for e in lib["extras"]:
        idx[e["id"]] = dict(e, type="extra")
    for p in lib["props"]:
        idx[p["id"]] = dict(p, type="prop")
    for t in lib["textures"]:
        idx[t["id"]] = dict(t, type="texture")
    for e in read_json(os.path.join(os.path.dirname(raw_dir), "request.json"), default={"entries": []})["entries"]:
        idx[e["id"]] = e
    return idx


def merge(dst, src):
    for k, v in src.items():
        if isinstance(v, dict) and isinstance(dst.get(k), dict):
            merge(dst[k], v)
        else:
            dst[k] = v


def bust(name, entry, rgba, out_path, head=None):
    """head: (cx, cy, r) when it is already known (cards composed by scripts/v4/compose_card.py)"""
    canvas_w = rgba.shape[1]
    headwear = entry.get("headwear", "none")
    head = head or (im.sack_head(rgba) if headwear == "sack" else im.find_head(rgba))
    if head is None:
        raise ValueError("no white head circle found (is the face area white and the outline closed?)")
    cx, cy, r = head
    x0, y0, x1, y1 = im.bbox(rgba[..., 3], 128)
    bottom = y1
    if headwear != "sack":
        # v4.1 cards have a smaller head (about 11 % radius) than the first library (15 %)
        if not 0.08 * canvas_w <= r <= 0.32 * canvas_w:
            raise ValueError(f"head radius is {r / canvas_w:.0%} of the canvas width (allowed 8-32 %)")
        if abs(cx - canvas_w / 2) > 0.15 * canvas_w:
            raise ValueError(f"head is {abs(cx - canvas_w / 2) / canvas_w:.0%} off-centre (allowed 15 %)")
        torso = bottom - (cy + r)
        # the slim v4.1 torso is about 2 head widths (4 radii) tall
        if not 0.9 * r <= torso <= 5.2 * r:
            raise ValueError(f"torso height is {torso / r:.1f} head radii (allowed 0.9-5.2); arms/legs drawn, or cropped?")
    ratio = None if headwear == "sack" else im.outline_ratio(rgba, head)

    sh_y = cy + r + 0.35 * (bottom - (cy + r))
    row = np.nonzero(rgba[int(min(sh_y, rgba.shape[0] - 1)), :, 3] > 128)[0]
    left, right = (row.min(), row.max()) if len(row) else (cx - r, cx + r)
    hip_y = bottom - 0.04 * (bottom - cy)

    img, scale, ox, oy = im.trim_resize(rgba, 1024)
    tx = lambda x: round(float((x - ox) * scale), 1)
    ty = lambda y: round(float((y - oy) * scale), 1)

    face = None
    extras = list(entry.get("extras", []))
    if headwear != "sack":
        eyes, brows, mouth = FACE.get(headwear, FACE["none"])
        if any(e.startswith("mst_") for e in extras):
            mouth = MOUSTACHE_MOUTH
        face = {"eyesY": eyes, "browsY": brows, "mouthY": mouth, "featureScale": 1.0}

    rec = {"file": os.path.basename(out_path), "w": img.shape[1], "h": img.shape[0], "kind": "bust",
           "build": entry.get("build", "adult"), "headwear": headwear,
           "head": {"cx": tx(cx), "cy": ty(cy), "r": round(float(r * scale), 1)},
           "shoulders": {"y": ty(sh_y), "left": tx(left), "right": tx(right)},
           "hipY": ty(hip_y), "face": face, "extras": extras}
    if entry.get("legs"):  # legs as a share of the standing height (request.json), stored as head diameters
        upper = (hip_y - cy) / (2 * r) + 0.5
        rec["legHD"] = round(entry["legs"] / (1 - entry["legs"]) * upper, 3)
    warn = None
    if ratio is not None:
        rec["outlineRatio"] = round(ratio, 4)
        if not 0.045 * 0.85 <= ratio <= 0.045 * 1.15:
            warn = f"outline is {ratio * 100:.1f} % of the head diameter (target 4.5 % +-15 %); regenerate if it looks different from the others"
    im.save_rgba(img, out_path)
    return rec, warn


def enclosed(alpha):
    """bool mask of the see-through pixels enclosed by the art (holes), not connected to the image border"""
    clear = alpha < 128
    h, w = clear.shape
    outside = np.zeros((h + 2, w + 2), bool)
    pad = np.pad(clear, 1, constant_values=True)
    outside[0, :] = outside[-1, :] = outside[:, 0] = outside[:, -1] = True
    while True:  # grow the outside region through clear pixels until it stops
        grown = outside.copy()
        grown[1:, :] |= outside[:-1, :]
        grown[:-1, :] |= outside[1:, :]
        grown[:, 1:] |= outside[:, :-1]
        grown[:, :-1] |= outside[:, 1:]
        grown &= pad
        if (grown == outside).all():
            break
        outside = grown
    return clear & ~outside[1:-1, 1:-1]


def top_hole(alpha):
    """centre [x, y] of the upper hole when the holes stack vertically (one eye slot over a mouth hole), or None"""
    ys, xs = np.nonzero(enclosed(alpha))
    if len(xs) < 200:
        return None
    rows = np.unique(ys)
    gaps = np.diff(rows)
    top = ys <= rows[int(np.argmax(gaps))] if len(gaps) and gaps.max() >= 4 else ys >= 0
    return [round(float(xs[top].mean()), 1), round(float(ys[top].mean()), 1)]


def hole_blobs(alpha):
    """[(area, x, y)] of each enclosed see-through hole of 100+ px, top to bottom"""
    lab, n = ndimage.label(enclosed(alpha))
    out = []
    for i in range(1, n + 1):
        ys, xs = np.nonzero(lab == i)
        if len(xs) >= 100:
            out.append((len(xs), round(float(xs.mean()), 1), round(float(ys.mean()), 1)))
    return sorted(out, key=lambda b: b[2])


def eye_holes(alpha):
    """centres [[x, y], [x, y]] of the two enclosed see-through holes of a mask or glasses (left to right), or None.
    A mask with three holes (two eye slots over a mouth slot) gives its top two."""
    ys, xs = np.nonzero(enclosed(alpha))
    if len(xs) < 200:
        return None
    blobs = hole_blobs(alpha)
    if len(blobs) >= 3 and blobs[1][2] - blobs[0][2] < 0.08 * alpha.shape[0]:
        return sorted([[b[1], b[2]] for b in blobs[:2]])
    cols = np.unique(xs)
    gaps = np.diff(cols)
    if not len(gaps) or gaps.max() < 4:
        return None
    split = cols[int(np.argmax(gaps))]
    out = []
    for side in (xs <= split, xs > split):
        if side.sum() < 100:
            return None
        out.append([round(float(xs[side].mean()), 1), round(float(ys[side].mean()), 1)])
    return out


def mouth_hole(alpha):
    """{x, y, w} of a third hole below two eye slots (a mask's mouth slot), or None"""
    ys, xs = np.nonzero(enclosed(alpha))
    blobs = hole_blobs(alpha)
    if len(blobs) < 3 or blobs[1][2] - blobs[0][2] >= 0.08 * alpha.shape[0]:
        return None
    b = blobs[2]
    lab, _ = ndimage.label(enclosed(alpha))
    my, mx = np.nonzero(lab == lab[int(round(b[2])), int(round(b[1]))])
    return {"x": b[1], "y": b[2], "w": int(mx.max() - mx.min() + 1)} if len(mx) else None


def extra(name, entry, rgba, out_path):
    img, *_ = im.trim_resize(rgba, 512)
    im.save_rgba(img, out_path)
    rec = {"file": os.path.basename(out_path), "w": img.shape[1], "h": img.shape[0], "kind": "extra",
           "slot": entry.get("slot", "moustache"), "widthFrac": entry.get("widthFrac", 1.0),
           "anchor": {"x": img.shape[1] / 2, "y": img.shape[0] / 2}}
    if rec["slot"] == "glasses":
        holes = eye_holes(img[:, :, 3])
        if holes:
            # the engine puts the anchor on the eyes and spaces the eyes like the holes
            rec["holes"] = holes
            rec["anchor"] = {"x": (holes[0][0] + holes[1][0]) / 2, "y": (holes[0][1] + holes[1][1]) / 2}
            if (mouth := mouth_hole(img[:, :, 3])):
                rec["mouthHole"] = mouth  # the engine moves the drawn mouth into this slot
        elif (top := top_hole(img[:, :, 3])):
            # one wide eye slot (a mouth hole may sit below it): the slot goes on the eyes, the eyes keep their spacing
            rec["anchor"] = {"x": top[0], "y": top[1]}
    return rec, None


if __name__ == "__main__" and os.environ.get("SELFCHECK"):
    a = np.full((60, 120), 255, np.uint8)
    a[20:40, 20:40] = 0
    a[20:40, 80:100] = 0
    got = eye_holes(a)
    assert got == [[29.5, 29.5], [89.5, 29.5]], got
    s = np.full((100, 120), 255, np.uint8)
    s[20:35, 20:100] = 0   # eye slot
    s[60:75, 45:75] = 0    # mouth hole
    assert eye_holes(s) is None and top_hole(s) == [59.5, 27.0], (eye_holes(s), top_hole(s))
    t = np.full((100, 120), 255, np.uint8)
    t[20:35, 15:45] = 0
    t[20:35, 75:105] = 0
    t[70:80, 40:80] = 0
    assert eye_holes(t) == [[29.5, 27.0], [89.5, 27.0]] and mouth_hole(t)["w"] == 40, (eye_holes(t), mouth_hole(t))
    print("eye_holes, top_hole, mouth_hole: ok")
    sys.exit(0)


def prop(name, entry, rgba, out_path):
    img, *_ = im.trim_resize(rgba, entry.get("longSide", 512))  # hero cut-outs that fill the frame set a bigger longSide
    h, w = img.shape[:2]
    x0, y0, x1, y1 = im.bbox(img[..., 3])
    bw, bh = x1 - x0, y1 - y0
    axis = entry.get("axis", "diagonal")
    if axis == "diagonal":                      # grip 12 % along the bbox diagonal from bottom-left
        grip = (x0 + 0.12 * bw, y1 - 0.12 * bh)
        angle, length = float(np.degrees(np.arctan2(bh, bw))), float(np.hypot(bw, bh))
    elif axis == "upright_top":                 # held by a handle on top, hangs down
        grip, angle, length = (x0 + 0.5 * bw, y0 + 0.04 * bh), -90.0, float(bh)
    else:                                       # held at the centre
        grip, angle, length = (x0 + 0.5 * bw, y0 + 0.5 * bh), 0.0, float(max(bw, bh))
    im.save_rgba(img, out_path)
    return {"file": os.path.basename(out_path), "w": w, "h": h, "kind": "prop", "axis": axis,
            "grip": {"x": round(float(grip[0]), 1), "y": round(float(grip[1]), 1)},
            "axisDeg": round(angle, 2), "lengthPx": round(length, 1), "lengthHD": entry.get("lengthHD", 1.0),
            "noMirror": bool(entry.get("noMirror"))}, None


def texture(name, entry, rgba, out_path, raw_path):
    if entry.get("bg") or entry.get("type") == "backdrop":
        keyed, *_ = im.key_alpha(rgba)
        if entry.get("type") != "backdrop":
            keyed, *_ = im.trim_resize(im.drop_specks(keyed), 512)
        else:
            # a backdrop's corners are half sky, half ground, so the corner key can miss the magenta sky: drop it by chroma
            mag = np.minimum(keyed[..., 0], keyed[..., 2]).astype(float) - keyed[..., 1]
            keyed[..., 3] = keyed[..., 3] * np.clip((150.0 - mag) / 60.0, 0.0, 1.0)
            # despill that new skyline rim too (key_alpha only despilled the corner-keyed edge)
            rim = ndimage.binary_dilation(keyed[..., 3] < 128, iterations=3) & (keyed[..., 3] > 0)
            for c in (0, 2):
                keyed[..., c] = np.where(rim, np.minimum(keyed[..., c], keyed[..., 1] + 40), keyed[..., c])
            keyed = im.resize_rgba(keyed, (4096, 1024))
        im.save_rgba(keyed, out_path)
        return {"file": os.path.basename(out_path), "w": keyed.shape[1], "h": keyed.shape[0], "kind": "texture", "tile": False}, None
    size = entry.get("size", [2048, 2048])
    target = (1024, int(round(1024 * size[1] / size[0])))
    with Image.open(raw_path) as src:
        pic = src.convert("RGB").resize(target, Image.LANCZOS)
    pic.save(out_path, optimize=True)
    return {"file": os.path.basename(out_path), "w": target[0], "h": target[1], "kind": "texture", "tile": entry.get("tile", True)}, None


def ingest(raw_dir, out_dir, only=None):
    if not os.path.isdir(raw_dir):
        die(f"no such folder: {rel(raw_dir)}")
    os.makedirs(out_dir, exist_ok=True)
    index = request_index(raw_dir)
    overrides = read_json(os.path.join(os.path.dirname(raw_dir), "overrides.json"), default={})
    manifest = read_json(os.path.join(out_dir, "manifest.json"), default={"version": 1, "assets": {}})
    errors, warnings, done = [], [], 0
    for fn in sorted(os.listdir(raw_dir)):
        name, ext = os.path.splitext(fn)
        if ext.lower() not in (".png", ".jpg", ".jpeg", ".webp") or name.startswith(SKIP_PREFIXES) or name.endswith("_concept"):
            continue
        if only and name not in only:
            continue
        entry = index.get(name)
        if entry is None and name.endswith("_backdrop"):
            entry = {"type": "backdrop"}
        if entry is None:
            warnings.append(f"{fn}: not in any request, skipped")
            continue
        raw_path = os.path.join(raw_dir, fn)
        out_path = os.path.join(out_dir, name + ".png")
        try:
            kind = entry["type"]
            if kind in ("texture", "backdrop"):
                rec, warn = texture(name, entry, im.load_rgba(raw_path), out_path, raw_path)
            else:
                rgba = im.load_rgba(raw_path)
                if entry.get("bg", "magenta") == "magenta":       # unspark paints magenta
                    rgba[..., :3] = im.unspark(rgba[..., :3])
                rgba, *_ = im.key_alpha(rgba)
                rgba = im.drop_specks(rgba)
                fn_kind = {"character": bust, "extra": extra, "prop": prop}[kind]
                rec, warn = fn_kind(name, entry, rgba, out_path)
        except Exception as exc:  # noqa: BLE001 - report every bad asset in one run
            errors.append(f"{name}: {exc}")
            continue
        if name in overrides:
            merge(rec, overrides[name])
        manifest["assets"][name] = rec
        done += 1
        if warn:
            warnings.append(f"{name}: {warn}")
    write_json(os.path.join(out_dir, "manifest.json"), manifest)
    print(f"{done} assets ingested into {rel(out_dir)} ({len(manifest['assets'])} in the manifest).")
    for w in warnings:
        print("WARNING " + w)
    for e in errors:
        print("FAILED  " + e)
    return 1 if errors else 0


def promote(slug, asset_id):
    """Copy a video's asset (public + raw + definition) into the shared library."""
    check_slug(slug)
    src_pub = os.path.join(ROOT, "public", "assets", "v3", slug)
    dst_pub = os.path.join(ROOT, "public", "assets", "v3", "lib")
    sman = read_json(os.path.join(src_pub, "manifest.json"))
    if asset_id not in sman["assets"]:
        die(f"{asset_id} is not in {rel(src_pub)}/manifest.json")
    dman = read_json(os.path.join(dst_pub, "manifest.json"), default={"version": 1, "assets": {}})
    if asset_id in dman["assets"]:
        die(f"the library already has an asset called {asset_id}")
    rec = sman["assets"].pop(asset_id)
    os.makedirs(dst_pub, exist_ok=True)
    shutil.move(os.path.join(src_pub, rec["file"]), os.path.join(dst_pub, rec["file"]))
    dman["assets"][asset_id] = rec
    write_json(os.path.join(dst_pub, "manifest.json"), dman)
    write_json(os.path.join(src_pub, "manifest.json"), sman)
    raw = os.path.join(ROOT, "assets_src", "v4", slug, "raw", asset_id + ".png")
    if os.path.exists(raw):
        os.makedirs(os.path.join(ROOT, "assets_src", "v4", "lib", "raw"), exist_ok=True)
        shutil.copy2(raw, os.path.join(ROOT, "assets_src", "v4", "lib", "raw", asset_id + ".png"))
    req = read_json(os.path.join(ROOT, "assets_src", "v4", slug, "request.json"), default={"entries": []})
    entry = next((e for e in req["entries"] if e["id"] == asset_id), None)
    if entry:
        lib = library()
        key = {"character": "characters", "extra": "extras", "prop": "props", "texture": "textures"}.get(entry["type"])
        if key and not any(x["id"] == asset_id for x in lib[key]):
            item = {k: v for k, v in entry.items() if k not in ("type", "path", "prompt", "size", "optional")}
            marker = entry["prompt"]
            if entry["type"] == "character" and "CHARACTER:" in marker:
                marker = marker[marker.index("CHARACTER:"):].split("\nBACKGROUND:")[0].strip()
            item["text"] = marker
            lib[key].append(item)
            write_json(os.path.join(PROMPTS, "library.json"), lib)
    print(f"{asset_id} is now a library asset.")
    if rec["kind"] == "bust":
        print("Rebake the crowd atlas:\n  docker compose run --rm remotion python3 scripts/v3/bake_crowd.py")
    return 0


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("--in", dest="src")
    ap.add_argument("--out")
    ap.add_argument("--only", nargs="*")
    ap.add_argument("--slug")
    ap.add_argument("--promote")
    args = ap.parse_args()
    if args.promote:
        if not args.slug:
            ap.error("--promote needs --slug")
        sys.exit(promote(args.slug, args.promote))
    if not args.src or not args.out:
        ap.error("--in and --out are required")
    sys.exit(ingest(os.path.abspath(args.src), os.path.abspath(args.out), set(args.only or []) or None))


if __name__ == "__main__":
    main()
