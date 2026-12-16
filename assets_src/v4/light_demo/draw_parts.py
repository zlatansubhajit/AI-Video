"""Drawn in code, nothing generated: the channel mascot's torso (red crew-neck tee with the channel's ZZ logo over
shorts) and hair (Paul Atreides' layered wavy curtains), plus a drawn bob for the demo cast. logo_zz.png is the
user's channel logo with its red ground keyed out. Same units and helpers as the dune_x_cid CID parts.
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


def tee_shorts(name, tee, tee_dark, shorts, shorts_dark, logo=None):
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
        # the channel logo (ZZ, white with a black outline; its red ground keyed out) centred on the chest
        lg = Image.open(os.path.join(os.path.dirname(os.path.abspath(__file__)), logo))
        lw = 178 * SS
        lg = lg.resize((lw, round(lg.height * lw / lg.width)), Image.LANCZOS)
        img.alpha_composite(lg, (int(CX * SS - lw / 2), int(150 * SS)))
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


def lock(spine, w0, n=60, both=False):
    """a tapered lock of hair: a wavy spine (head radii) widened to w0 at the root, narrowing to a point at the tip
    (both: pointed at both ends, a shine streak)"""
    c = np.array(curve(spine, n=n))
    g = np.gradient(c, axis=0)
    nrm = np.stack([-g[:, 1], g[:, 0]], 1) / np.maximum(np.hypot(g[:, 0], g[:, 1]), 1e-9)[:, None]
    t = np.linspace(0, 1, n)[:, None]
    w = w0 / 2 * (np.sin(np.pi * t) if both else (1 - t) ** 0.75 * (0.75 + 0.25 * np.sin(np.pi * np.minimum(t * 1.6, 1))))
    left, right = c + nrm * w, c - nrm * w
    return [tuple(q) for q in np.vstack([left, right[::-1]])], c, nrm, w


def wavy_paul():
    """Paul Atreides' hair, built from tapered locks: a tousled crown parted in the centre, curtains that curl down
    into two lobes over the forehead, side locks past the ears, one hooking in toward the face, one flicking out.
    Each lock has its own shade and a thin ink edge (layered clumps), two strands along it, and the top locks carry
    a broken shine. The ink outline runs round the whole mass."""
    name, brim = "hair_wavy_paul", -0.34
    S2, C2 = 720, 360                                          # a taller canvas than the stand-in's: the crown stands high
    P = lambda pts: [((C2 + x * RH) * SS, (C2 + y * RH) * SS) for x, y in pts]  # noqa: E731
    # right half, drawn back to front: (spine, root width, fill)
    R_ = [
        ([(0.86, -0.50), (1.06, -0.20), (1.15, 0.16), (1.19, 0.40), (1.27, 0.52)], 0.30, (34, 26, 25)),     # outer flick
        ([(0.70, -0.72), (0.98, -0.42), (1.11, -0.02), (1.08, 0.30), (0.96, 0.46), (0.83, 0.40)], 0.36, (40, 31, 29)),  # hook in
        ([(0.04, -1.04), (0.40, -1.14), (0.78, -0.99), (1.05, -0.66), (1.15, -0.30), (1.13, -0.02)], 0.36, (52, 41, 38)),
        ([(0.05, -0.95), (0.36, -0.98), (0.70, -0.83), (0.94, -0.52), (1.05, -0.16), (1.01, 0.16)], 0.30, (46, 36, 34)),
        ([(0.40, -0.93), (0.66, -0.82), (0.81, -0.62), (0.81, -0.46), (0.72, -0.40)], 0.24, (42, 33, 31)),  # temple lobe
        ([(0.04, -0.86), (0.25, -0.85), (0.46, -0.71), (0.58, -0.53), (0.55, -0.39), (0.45, -0.33)], 0.27, (48, 38, 35)),  # curtain
        ([(0.01, -1.08), (0.17, -1.21), (0.38, -1.21), (0.52, -1.14)], 0.15, (58, 46, 42)),                 # crown tuft
    ]
    nudge = lambda pts, s, i: [(s * x, y + (0.018 * ((i % 3) - 1) if s < 0 else 0)) for x, y in pts]  # noqa: E731
    locks = []
    for i in range(len(R_)):                                   # interleave the sides so each side's layers stack alike
        for s in (1, -1):
            sp, w0, col = R_[i]
            locks.append((nudge(sp, s, i), w0 * (0.95 if s < 0 else 1.0), col))
    img = Image.new("RGBA", (S2 * SS, S2 * SS))
    m = Image.new("L", img.size)
    d, md = ImageDraw.Draw(img), ImageDraw.Draw(m)
    # a base cap under the locks so no scalp shows between them; its hairline sits just above the curtains'
    cap = sym([(0.90, 0.20), (0.92, -0.20), (0.80, -0.44), (0.56, -0.42), (0.36, -0.42), (0.16, -0.60), (0.0, -0.72)])
    cap_top = sym([(0.90, 0.20), (1.08, -0.20), (1.06, -0.62), (0.80, -0.98), (0.40, -1.12), (0.0, -1.10)])[::-1]
    poly = P(curve(cap_top) + curve(cap))
    d.polygon(poly, fill=(30, 23, 22, 255))
    md.polygon(poly, fill=255)
    for sp, w0, col in locks:
        shape, c, nrm, w = lock(sp, w0)
        d.polygon(P(shape), fill=col + (255,))
        md.polygon(P(shape), fill=255)
        for off in (-0.35, 0.3):                              # two strands along the lock, short of root and tip
            q = c + nrm * (w * off * 2)
            d.line(P([tuple(x) for x in q[8:50]]), fill=(98, 82, 76, 255), width=int(2.0 * SS), joint="curve")
        d.line(P(shape + shape[:1]), fill=(16, 11, 11, 255), width=int(2.8 * SS), joint="curve")
    for sp, w0, col in locks:                                 # shine: two tapered streaks on each crown lock
        if col not in ((52, 41, 38), (46, 36, 34)):
            continue
        _, c, nrm, w = lock(sp, w0)
        for a, b, k in ((9, 24, 0.22), (26, 34, 0.3)):
            q = c[a:b] + nrm[a:b] * (w[a:b] * k)
            shine, *_ = lock([tuple(x) for x in q[:: max(1, (b - a) // 4)]], 0.07, n=30, both=True)
            d.polygon(P(shine), fill=(128, 108, 98, 255))
    d.line(P(curve([(0.0, -0.72), (0.012, -0.88), (-0.008, -1.0), (0.0, -1.1)], n=40)), fill=(16, 11, 11, 255), width=int(4 * SS))
    img.putalpha(ImageChops.multiply(img.getchannel("A"), m))
    dist = ndimage.distance_transform_edt(np.asarray(m) > 127)
    band = Image.fromarray(((dist > 0) & (dist <= 6 * SS)).astype(np.uint8) * 255)
    img.paste(Image.new("RGBA", m.size, INK), mask=band)
    save(img, os.path.join(PARTS, f"hw_{name}.png"))
    meta_path = os.path.join(PARTS, "headwear.json")
    meta = json.load(open(meta_path)) if os.path.exists(meta_path) else {}
    meta[name] = {"cx": C2, "cy": C2, "r": RH, "brim": brim}
    json.dump(meta, open(meta_path, "w"), indent=1)


def bob_auburn():
    """a chin-length bob with a straight fringe"""
    outer = sym([(1.14, 0.64), (1.20, 0.20), (1.16, -0.36), (0.98, -0.82), (0.58, -1.14), (0.0, -1.22)])[::-1]
    inner = sym([(0.86, 0.66), (0.86, 0.20), (0.82, -0.10), (0.74, -0.36), (0.40, -0.40), (0.0, -0.40)])
    strokes = [[(0.0, -1.10), (s * 0.50, -1.00), (s * 0.92, -0.56), (s * 1.04, 0.10), (s * 1.02, 0.52)] for s in (-1, 1)]
    strokes += [[(x, -0.44), (x * 1.04, -0.80)] for x in (-0.46, -0.16, 0.16, 0.46)]
    hair("hair_bob_auburn", (128, 58, 40, 255), (176, 96, 70, 255), outer, inner, strokes, -0.40)


os.makedirs(PARTS, exist_ok=True)
tee_shorts("tee_shorts_zz", (232, 39, 40, 255), (168, 22, 26, 255), (44, 58, 92, 255), (30, 40, 66, 255), logo="logo_zz.png")
wavy_paul()
bob_auburn()
