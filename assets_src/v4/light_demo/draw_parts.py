"""Drawn in code, nothing generated: the channel mascot's torso (crew-neck tee over shorts) and hair (Paul-style
wavy curtains), plus a drawn bob for the demo cast. Same units and helpers as the dune_x_cid CID parts.
Run: docker compose run --rm remotion python3 assets_src/v4/light_demo/draw_parts.py assets_src/v4/light_demo/parts"""
import json
import os
import sys

import numpy as np
from PIL import Image, ImageChops, ImageDraw
from scipy import ndimage
from scipy.interpolate import splev, splprep

PARTS = sys.argv[1]
SS = 4
INK = (28, 22, 34, 255)


def curve(pts, closed=False, n=240):
    p = np.array(pts + pts[:1] if closed else pts, float).T
    tck, _ = splprep(p, s=0, per=closed, k=min(3, p.shape[1] - 1))
    return [tuple(q) for q in np.array(splev(np.linspace(0, 1, n), tck)).T]


def save(img, path):
    img.resize((img.width // SS, img.height // SS), Image.LANCZOS).save(path)


# ---------------------------------------------------------------- torso: tee over shorts (400 x 760 units)
W, H, CX = 400, 760, 200
WAIST = 468                                       # bottom of the tee / top of the waistband


def mirror(pts):
    return [(2 * CX - x, y) for x, y in pts]


def tee_shorts(name, tee, tee_dark, shorts, shorts_dark, logo=True):
    img = Image.new("RGBA", (W * SS, H * SS))
    d = ImageDraw.Draw(img)
    P = lambda pts: [(x * SS, y * SS) for x, y in pts]  # noqa: E731
    line = lambda pts, w=4, c=INK: d.line(P(pts), fill=c, width=int(w * SS), joint="curve")  # noqa: E731
    poly = lambda pts, c, ink=4: (d.polygon(P(pts), fill=c), ink and line(pts + pts[:1], ink))  # noqa: E731
    # silhouette: broad square shoulders, straight sides, the tee's hem, then shorts with two leg openings
    left = (curve([(124, 46), (70, 54), (34, 76), (22, 124)], n=40) + curve([(22, 124), (20, 300), (24, WAIST)], n=50)
            + curve([(24, WAIST), (22, 560), (30, 690), (44, 742)], n=50) + curve([(44, 742), (118, 748), (186, 740)], n=30)
            + curve([(186, 740), (192, 690), (CX, 650)], n=20))
    right = [(2 * CX - x, y) for x, y in reversed(left)]
    body = left + right[1:] + curve([(276, 46), (CX, 84), (124, 46)], n=40)
    mask = Image.new("L", img.size)
    ImageDraw.Draw(mask).polygon(P(body), fill=255)

    d.rectangle([0, 0, W * SS, WAIST * SS], fill=tee)
    d.rectangle([0, WAIST * SS, W * SS, H * SS], fill=shorts)
    # crew neck: a ribbed band following the neckline
    neck = curve([(118, 40), (CX, 80), (282, 40)], n=60)
    line(neck, 26, tee_dark)
    line([(x, y + 13) for x, y in neck], 3)
    # soft folds of the tee: under the chest, at the sides above the hem
    for pts in ([(70, 300), (110, 318), (150, 314)], [(250, 330), (300, 318), (338, 290)], [(60, 430), (96, 448)], [(310, 440), (346, 424)]):
        line(pts, 4, tee_dark)
    line([(24, WAIST), (CX, WAIST + 6), (376, WAIST)], 5)         # the tee's hem
    # waistband with a drawstring
    poly([(24, WAIST + 4), (376, WAIST + 4), (377, WAIST + 40), (23, WAIST + 40)], shorts_dark, 3)
    for s in (-1, 1):
        line([(CX + s * 10, WAIST + 30), (CX + s * 18, WAIST + 92), (CX + s * 12, WAIST + 104)], 4, (240, 236, 226, 255))
    # fly seam, side seams and turned-up cuffs on both legs
    line([(CX, WAIST + 44), (CX, 600), (CX - 22, 628)], 3)
    for s in (lambda p: p, mirror):
        line(s([(30, 520), (40, 728)]), 3, shorts_dark)
        poly(s([(40, 700), (190, 700), (188, 742), (44, 744)]), shorts_dark, 3)
    if logo:
        # a small crayon on the left chest (the channel's sign): wrapper, coloured bands, sharpened tip
        cx, cy, a = 268, 196, np.radians(-35)
        R = lambda pts: [(cx + x * np.cos(a) - y * np.sin(a), cy + x * np.sin(a) + y * np.cos(a)) for x, y in pts]  # noqa: E731
        poly(R([(-46, -13), (30, -13), (30, 13), (-46, 13)]), (250, 248, 240, 255), 3)
        poly(R([(30, -13), (54, 0), (30, 13)]), tee_dark, 3)
        for x0 in (-36, 14):
            poly(R([(x0, -13), (x0 + 8, -13), (x0 + 8, 13), (x0, 13)]), tee_dark, 0)
    img.putalpha(ImageChops.multiply(img.getchannel("A"), mask))
    d = ImageDraw.Draw(img)
    d.line(P(body + body[:2]), fill=INK, width=6 * SS, joint="curve")
    save(img, os.path.join(PARTS, f"torso_{name}.png"))


# ---------------------------------------------------------------- hair (head radius 260 on a 620 canvas)
S_, RH = 620, 260
C_ = S_ / 2


def hair(name, colour, strand, outer, inner, strokes, brim, locks=()):
    """outer and inner contours in head radii (+y down) close the hair; locks are extra closed shapes (curls) joined
    to it. The ink outline runs round the union, so a curl reads as part of the lock it flicks out of."""
    P = lambda pts: [((C_ + x * RH) * SS, (C_ + y * RH) * SS) for x, y in pts]  # noqa: E731
    m = Image.new("L", (S_ * SS, S_ * SS))
    md = ImageDraw.Draw(m)
    md.polygon(P(curve(outer) + curve(inner)), fill=255)
    for lk in locks:
        md.polygon(P(curve(lk, closed=True, n=80)), fill=255)
    img = Image.new("RGBA", m.size, colour)
    img.putalpha(m)
    d = ImageDraw.Draw(img)
    for st in strokes:
        d.line(P(curve(st, n=80)), fill=strand, width=int(5 * SS), joint="curve")
    dist = ndimage.distance_transform_edt(np.asarray(m) > 127)
    band = Image.fromarray(((dist > 0) & (dist <= 6 * SS)).astype(np.uint8) * 255)
    img.paste(Image.new("RGBA", m.size, INK), mask=band)
    save(img, os.path.join(PARTS, f"hw_{name}.png"))
    meta_path = os.path.join(PARTS, "headwear.json")
    meta = json.load(open(meta_path)) if os.path.exists(meta_path) else {}
    meta[name] = {"cx": C_, "cy": C_, "r": RH, "brim": brim}
    json.dump(meta, open(meta_path, "w"), indent=1)


def sym(half):
    """a contour from its right half (x >= 0, from the side up to the centre), mirrored to the left"""
    return half + [(-x, y) for x, y in reversed(half) if x > 0]


def wavy_paul():
    """Paul-style: parted in the centre (a dip in the crown), curtains falling into two lobes over the forehead,
    wavy locks past the ears to the jaw, each side waving out and in, the ends flicked outward"""
    outer = sym([(1.02, 0.70), (1.22, 0.62), (1.20, 0.46), (1.12, 0.30), (1.22, 0.06), (1.20, -0.30), (1.06, -0.74),
                 (0.76, -1.08), (0.38, -1.24), (0.13, -1.20), (0.0, -1.11)])[::-1]
    inner = sym([(0.90, 0.64), (0.96, 0.40), (0.92, 0.12), (0.90, -0.14), (0.78, -0.34), (0.58, -0.42), (0.36, -0.40),
                 (0.18, -0.52), (0.0, -0.66)])
    strokes = []
    for s in (-1, 1):
        strokes += [[(s * 0.06, -1.02), (s * 0.40, -0.98), (s * 0.78, -0.70), (s * 1.02, -0.20)],
                    [(s * 0.10, -0.80), (s * 0.40, -0.74), (s * 0.70, -0.52), (s * 0.92, -0.06), (s * 1.0, 0.30)],
                    [(s * 0.22, -0.60), (s * 0.44, -0.56), (s * 0.62, -0.44)],
                    [(s * 1.10, -0.10), (s * 1.04, 0.20), (s * 1.12, 0.52)],
                    [(s * 1.08, 0.50), (s * 1.16, 0.60)]]
    hair("hair_wavy_paul", (44, 34, 32, 255), (96, 80, 74, 255), outer, inner, strokes, -0.40)


def bob_auburn():
    """a chin-length bob with a straight fringe"""
    outer = sym([(1.14, 0.64), (1.20, 0.20), (1.16, -0.36), (0.98, -0.82), (0.58, -1.14), (0.0, -1.22)])[::-1]
    inner = sym([(0.86, 0.66), (0.86, 0.20), (0.82, -0.10), (0.74, -0.36), (0.40, -0.40), (0.0, -0.40)])
    strokes = [[(0.0, -1.10), (s * 0.50, -1.00), (s * 0.92, -0.56), (s * 1.04, 0.10), (s * 1.02, 0.52)] for s in (-1, 1)]
    strokes += [[(x, -0.44), (x * 1.04, -0.80)] for x in (-0.46, -0.16, 0.16, 0.46)]
    hair("hair_bob_auburn", (128, 58, 40, 255), (176, 96, 70, 255), outer, inner, strokes, -0.40)


os.makedirs(PARTS, exist_ok=True)
tee_shorts("tee_shorts_crayon", (232, 92, 52, 255), (176, 58, 34, 255), (44, 58, 92, 255), (30, 40, 66, 255))
wavy_paul()
bob_auburn()
