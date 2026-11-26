#!/usr/bin/env python3
"""Visual QA of ingested assets.

  python3 scripts/v3/qa_sheet.py --manifest public/assets/v3/lib/manifest.json \
      [--manifest public/assets/v3/<slug>/manifest.json] --out scratch/qa_lib.png

Shows every bust card at the same head size (cyan = detected head circle, red =
shoulder and hip lines, yellow = face anchors), every expression on a plain head
and every prop at its grip (red cross)."""
import argparse
import os

from PIL import Image, ImageDraw

from common import ENGINE, die, read_json, rel

HEAD_PX = 56          # head radius used for the cards on the sheet
K = {"eyes": 0.24, "brows": 0.36, "mouths": 0.50, "emotes": 0.45}
BG = (122, 128, 138, 255)


def load(entry):
    return Image.open(os.path.join(entry["_dir"], entry["file"])).convert("RGBA")


def paste_centre(canvas, img, cx, cy):
    canvas.alpha_composite(img, (int(round(cx - img.width / 2)), int(round(cy - img.height / 2))))


def scaled(img, s, mirror=False):
    out = img.resize((max(1, int(round(img.width * s))), max(1, int(round(img.height * s)))), Image.LANCZOS)
    return out.transpose(Image.FLIP_LEFT_RIGHT) if mirror else out


class Features:
    def __init__(self, assets, ref_size):
        self.assets, self.ref = assets, ref_size
        self.rules = read_json(os.path.join(ENGINE, "cutout", "expressions.json"))

    def draw(self, canvas, expr, cx, cy, r, face):
        e = self.rules["expressions"][expr]
        missing = []

        def put(fid, x, y, mirror=False):
            a = self.assets.get(fid)
            if a is None:
                missing.append(fid)
                return
            if fid == "brow_none":
                return
            sheet = a["sheet"]
            paste_centre(canvas, scaled(load(a), r * K[sheet] / self.ref[sheet], mirror), x, y)

        ex = 0.36 if "shock" in e["eyeL"] else 0.32
        s = face.get("featureScale", 1.0)
        rr, r = r, r * s
        for side, eye, brow in ((-1, e["eyeL"], e["browL"]), (1, e["eyeR"], e["browR"])):
            mirror_eye = side > 0 and eye is None and e["eyeL"] not in self.rules["noFlipEyes"]
            put(eye or e["eyeL"], cx + side * ex * rr, cy + face["eyesY"] * rr, mirror_eye)
            put(brow or e["browL"], cx + side * ex * rr, cy + face["browsY"] * rr, side > 0 and brow is None)
        put(e["mouth"], cx, cy + face["mouthY"] * rr)
        emote = e["emote"]
        if emote == "sweat_drop":
            put(emote, cx + 0.85 * rr, cy - 0.55 * rr)
        elif emote == "steam_puff":
            put(emote, cx - 1.25 * rr, cy - 0.2 * rr, True)
            put(emote, cx + 1.25 * rr, cy - 0.2 * rr)
        elif emote == "tear_stream":
            for side in (-1, 1):
                put(emote, cx + side * 0.34 * rr, cy + 0.45 * rr, side > 0)
        return missing


def card_cell(entry, name, assets, features):
    cell = Image.new("RGBA", (330, 420), BG)
    s = HEAD_PX / entry["head"]["r"]
    img = scaled(load(entry), s)
    ox, oy = int(165 - entry["head"]["cx"] * s), int(120 - entry["head"]["cy"] * s)
    cell.alpha_composite(img, (ox, oy))
    face = entry.get("face")
    hx, hy = 165, 120
    if face and features:
        features.draw(cell, "neutral", hx, hy, HEAD_PX, face)
        for slot_id in entry.get("extras", []):
            x = assets.get(slot_id)
            if not x:
                continue
            xi = load(x)
            y = hy + (face["eyesY"] if x["slot"] == "glasses" else face["mouthY"] - 0.17) * HEAD_PX
            if x["slot"] == "beard":
                y = hy + HEAD_PX * 0.95
            paste_centre(cell, scaled(xi, HEAD_PX * x["widthFrac"] / xi.width), hx, y)
    d = ImageDraw.Draw(cell)
    d.ellipse([hx - HEAD_PX, hy - HEAD_PX, hx + HEAD_PX, hy + HEAD_PX], outline=(0, 255, 255, 255), width=1)
    sh = entry["shoulders"]
    y = oy + sh["y"] * s
    d.line([ox + sh["left"] * s, y, ox + sh["right"] * s, y], fill=(255, 60, 60, 255), width=1)
    y = oy + entry["hipY"] * s
    d.line([hx - 60, y, hx + 60, y], fill=(255, 60, 60, 255), width=1)
    if face:
        for key in ("eyesY", "browsY", "mouthY"):
            yy = hy + face[key] * HEAD_PX
            d.line([hx - HEAD_PX - 14, yy, hx - HEAD_PX - 4, yy], fill=(255, 230, 0, 255), width=2)
    ratio = entry.get("outlineRatio")
    note = f"{name}  {entry.get('build', '')}" + (f"  line {ratio * 100:.1f}%" if ratio else "")
    d.text((6, 404), note, fill=(255, 255, 255, 255))
    return cell


def expression_cell(name, features):
    cell = Image.new("RGBA", (220, 240), BG)
    d = ImageDraw.Draw(cell)
    d.ellipse([40, 40, 180, 180], fill=(250, 250, 250, 255), outline=(10, 10, 10, 255), width=7)
    missing = features.draw(cell, name, 110, 110, 70, {"eyesY": -0.10, "browsY": -0.40, "mouthY": 0.38})
    d = ImageDraw.Draw(cell)
    d.text((8, 222), name + (f"  MISSING {','.join(sorted(set(missing)))}" if missing else ""), fill=(255, 255, 255, 255))
    return cell, missing


def prop_cell(entry, name):
    cell = Image.new("RGBA", (220, 240), BG)
    img = load(entry)
    s = min(1.0, 200 / max(img.size))
    small = scaled(img, s)
    ox, oy = (220 - small.width) // 2, 10 + (200 - small.height) // 2
    cell.alpha_composite(small, (ox, oy))
    d = ImageDraw.Draw(cell)
    g = entry.get("grip") or entry.get("anchor")
    if g:
        gx, gy = ox + g["x"] * s, oy + g["y"] * s
        d.line([gx - 9, gy, gx + 9, gy], fill=(255, 0, 0, 255), width=2)
        d.line([gx, gy - 9, gx, gy + 9], fill=(255, 0, 0, 255), width=2)
    d.text((8, 222), name, fill=(255, 255, 255, 255))
    return cell


def grid(cells, cols):
    if not cells:
        return None
    w, h = cells[0].size
    out = Image.new("RGBA", (w * cols, h * ((len(cells) + cols - 1) // cols)), BG)
    for i, c in enumerate(cells):
        out.alpha_composite(c, ((i % cols) * w, (i // cols) * h))
    return out


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("--manifest", action="append", required=True)
    ap.add_argument("--out", required=True)
    args = ap.parse_args()
    assets, ref = {}, {}
    for path in args.manifest:
        man = read_json(os.path.abspath(path))
        base = os.path.dirname(os.path.abspath(path))
        for k, v in man["assets"].items():
            assets[k] = dict(v, _dir=base)
        ref.update(man.get("refSize", {}))
    features = Features(assets, ref) if len(ref) == 4 else None
    cards = [card_cell(v, k, assets, features) for k, v in assets.items() if v["kind"] == "bust"]
    exprs, missing = [], set()
    if features:
        for name in features.rules["expressions"]:
            cell, miss = expression_cell(name, features)
            exprs.append(cell)
            missing.update(miss)
    props = [prop_cell(v, k) for k, v in assets.items() if v["kind"] in ("prop", "extra")]
    parts = [g for g in (grid(cards, 6), grid(exprs, 9), grid(props, 9)) if g]
    if not parts:
        die("nothing to show")
    width = max(p.width for p in parts)
    sheet = Image.new("RGBA", (width, sum(p.height + 12 for p in parts)), (40, 40, 44, 255))
    y = 0
    for p in parts:
        sheet.alpha_composite(p, (0, y))
        y += p.height + 12
    out = os.path.abspath(args.out)
    os.makedirs(os.path.dirname(out), exist_ok=True)
    sheet.convert("RGB").save(out)
    print(f"{len(cards)} cards, {len(exprs)} expressions, {len(props)} props/extras -> {rel(out)}")
    if missing:
        print("WARNING missing feature sprites: " + ", ".join(sorted(missing)))


if __name__ == "__main__":
    main()
