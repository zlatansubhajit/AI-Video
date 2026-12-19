#!/usr/bin/env python3
"""v4.2 modular characters: a generated torso + a head drawn here + generated headwear -> an ordinary bust card.

  python3 scripts/v4/compose_card.py torsos   <sheet> <parts_dir> <id> [<id> ...]   # torsos left to right
  python3 scripts/v4/compose_card.py headwear <sheet> <parts_dir> <id> [<id> ...]   # 2x2 grid, row by row
  python3 scripts/v4/compose_card.py build <recipes.json> <out_dir> <parts_dir> [<parts_dir> ...]
  python3 scripts/v4/compose_card.py make --lib | --slug <slug>   # slice the requested part sheets, build the recipes

`make` reads the part sheets (library.json "partSheets", or the video's request.json "parts" entries), cuts them into
assets_src/v4/<folder>/parts/, and composes assets_src/v4/<folder>/recipes.json into public/assets/v3/<folder>/
(a video's recipes also use the library's parts).

Torsos come on magenta; headwear is worn on a flat cyan stand-in head, which gives its exact fit and is keyed out.
A recipe: {"id", "torso", "hair" (painted on: warped to the head), "hat" (an object on top), "head": {"h": height /
width, "seed": which lopsided shape, "lump": how lopsided, 1 = default}, "torsoW": torso width in head widths,
"torsoH": extra vertical stretch (1 = as drawn), "torsoShape": can | taper | pear | cup | barrel, "torsoSeed",
"torsoHue": degrees to turn the torso's colours (one torso, several outfits), "hatTilt": degrees, "sink": how far the head sinks into the collar (head radii),
"legs", "build", "extras", "torsoBack": the torso seen from behind (same outline; the back view of a bald character,
whose head is the same from both sides)}.
"""
import glob
import json
import os
import sys

import numpy as np
from PIL import Image, ImageDraw
from scipy import ndimage

sys.path.insert(0, os.path.join(os.path.dirname(__file__), "..", "v3"))
import imaging as im  # noqa: E402
from common import ROOT, library, read_json, rel  # noqa: E402
from prepare_cutouts import FACE, MOUSTACHE_MOUTH, bust  # noqa: E402

R = 200  # head radius (half the head width) of a composed card, px
SKIN, SHADE, INK = (248, 248, 246), (222, 226, 233), (18, 18, 18)
INK_W = 11  # head outline px: about the weight of the scaled torso and hat outlines (2.75 % of the head width)


def components(rgba, min_frac=0.05):
    """bounding slices of the big opaque parts, left to right"""
    lab, n = ndimage.label(rgba[..., 3] > 128)
    areas = np.bincount(lab.ravel())[1:]
    boxes = [s for i, s in enumerate(ndimage.find_objects(lab)) if areas[i] >= areas.max() * min_frac]
    return sorted(boxes, key=lambda s: s[1].start), lab


def cut(rgba, box, pad=12):
    ys, xs = box
    y0, x0 = max(0, ys.start - pad), max(0, xs.start - pad)
    return rgba[y0:ys.stop + pad, x0:xs.stop + pad].copy(), x0, y0


def save(rgba, path):
    os.makedirs(os.path.dirname(path), exist_ok=True)
    im.save_rgba(rgba, path)


def torsos(sheet, parts, ids):
    rgba = im.load_rgba(sheet)
    rgba[..., :3] = im.unspark(rgba[..., :3])
    rgba = im.key_alpha(rgba)[0]
    # also drop darker magenta (a cast shadow under the row would join the torsos into one piece)
    # hue test, not distance: shadow magenta blended into the outline is dark but still magenta
    r, g, b = rgba[..., 0], rgba[..., 1], rgba[..., 2]
    ratio = (np.minimum(r, b) - g) / np.maximum(np.maximum(r, b), 1)
    rgba[..., 3] *= np.clip((0.75 - ratio) / 0.25, 0, 1)
    rgba = im.drop_specks(rgba)
    boxes, lab = components(rgba)
    if len(boxes) != len(ids):
        sys.exit(f"found {len(boxes)} torsos, expected {len(ids)}")
    for tid, box in zip(ids, boxes):
        own = np.bincount(lab[box].ravel())
        own[0] = 0
        keep = ndimage.binary_dilation(lab == np.argmax(own), iterations=2)   # not a neighbour inside the padded box
        part, *_ = cut(np.dstack([rgba[..., :3], rgba[..., 3] * keep]), box)
        save(part, os.path.join(parts, f"torso_{tid}.png"))
        print(f"torso_{tid}: {part.shape[1]}x{part.shape[0]}")


def fit_centre(pts, r, c0, steps=20):
    """centre of a circle of known radius r through pts (Gauss-Newton from c0)"""
    c = np.array(c0, float)
    for _ in range(steps):
        d = pts - c
        n = np.maximum(np.hypot(d[:, 0], d[:, 1]), 1e-6)
        c -= np.linalg.lstsq(-d / n[:, None], n - r, rcond=None)[0]
    return c


def headwear(sheet, parts, ids):
    """Cut hats or hair drawn on cyan stand-in heads in a 2x2 grid (row by row). Records each stand-in circle (the fit),
    and the brim (lowest pixel on the centre line). Handles stand-ins drawn with or without a black outline and hair
    in several pieces (side patches, a wisp on top); anything not touching the stand-in (a watermark) is dropped."""
    rgba = im.load_rgba(sheet)
    rgb = im.unspark(rgba[..., :3])
    r, g, b = rgb[..., 0], rgb[..., 1], rgb[..., 2]
    mag, cyan, blue = np.minimum(r, b) - g, np.minimum(g, b) - r, b - np.maximum(r, g)
    is_cyan, is_bg = cyan > 100, mag > 100
    # blue is a cyan-magenta antialias blend only where the stand-in meets the background (blue paint stays)
    seam = ndimage.binary_dilation(is_cyan, iterations=3) & ndimage.binary_dilation(is_bg, iterations=3)
    rgba[..., 3] = 255 * np.clip((110 - np.maximum(np.maximum(mag, cyan), np.where(seam, blue, 0))) / 50, 0, 1)
    rim = ndimage.binary_dilation(is_cyan, iterations=3) & ~is_cyan        # despill the stand-in's tint off hair edges
    for c in (1, 2):
        rgba[..., c] = np.where(rim, np.minimum(rgba[..., c], r + 20), rgba[..., c])
    # and the background's magenta off thin strokes (pinkish pixels only, so a red tassel keeps its red)
    rim = ndimage.binary_dilation(is_bg, iterations=3) & ~is_bg & (np.minimum(r, b) > g + 30)
    for c in (0, 2):
        rgba[..., c] = np.where(rim, np.minimum(rgba[..., c], g + 30), rgba[..., c])
    # the stand-in's rim: cyan boundary pixels with background within an outline's width (outlined or not)
    edge = (is_cyan & ~ndimage.binary_erosion(is_cyan)) & ndimage.binary_dilation(is_bg, iterations=16)
    dark = im.luma(rgb) < 90
    meta_path = os.path.join(parts, "headwear.json")
    meta = json.load(open(meta_path)) if os.path.exists(meta_path) else {}
    H, W = rgb.shape[:2]
    items = []
    for k, hid in enumerate(ids):
        qy, qx = divmod(k, 2)
        sl = (slice(qy * H // 2, (qy + 1) * H // 2), slice(qx * W // 2, (qx + 1) * W // 2))
        ys, xs = np.nonzero(edge[sl])
        if len(xs) < 50:
            sys.exit(f"{hid}: no cyan stand-in head found in quadrant {k + 1}")
        pts = np.c_[xs, ys].astype(float)
        items.append((hid, sl, pts, im._fit_ls(pts)))
    # every stand-in is drawn the same size; a free fit to a short visible arc (long hair hides the sides) is unreliable,
    # so take the median radius and fit only the centre
    cr = float(np.median([it[3][2] for it in items]))
    for hid, sl, pts, (fx, fy, fr) in items:
        cx, cy = fit_centre(pts, cr, (fx, fy))
        q = rgba[sl].copy()
        h, w = q.shape[:2]
        yy, xx = np.mgrid[:h, :w]
        rho, t = np.hypot(xx - cx, yy - cy), np.arctan2(yy - cy, xx - cx)
        at = lambda rr: (np.clip((cy + rr * np.sin(t)).astype(int), 0, h - 1), np.clip((cx + rr * np.cos(t)).astype(int), 0, w - 1))  # noqa: E731
        # the stand-in's own outline: a dark ring with cyan just inside and background just outside on the same ray
        ring = (rho > cr - 4) & (rho < cr + 24) & dark[sl] & is_cyan[sl][at(cr - 8)] & is_bg[sl][at(cr + 30)]
        q[..., 3] *= ~ndimage.binary_dilation(ring, iterations=2)
        lab, n = ndimage.label(q[..., 3] > 128)
        if n == 0:
            sys.exit(f"{hid}: nothing drawn on the stand-in")
        areas = np.bincount(lab.ravel())
        areas[0] = 0
        near = np.unique(lab[ndimage.binary_dilation(is_cyan[sl], iterations=10)])
        keep = [i for i in near if i and areas[i] >= 0.02 * areas.max()]
        q[..., 3] *= ndimage.binary_dilation(np.isin(lab, keep), iterations=2)
        part, x0, y0 = cut(q, ndimage.find_objects((q[..., 3] > 25).astype(int))[0])
        save(part, os.path.join(parts, f"hw_{hid}.png"))
        # brim: lowest headwear pixel on the head's centre line, in head radii below the centre (+ = down)
        col = np.nonzero(q[: int(cy + cr), int(cx), 3] > 128)[0]
        brim = (col.max() - cy) / cr if len(col) else -1.0
        meta[hid] = {"cx": round(float(cx - x0), 1), "cy": round(float(cy - y0), 1), "r": round(cr, 1), "brim": round(float(brim), 3)}
        print(f"hw_{hid}: {meta[hid]}")
    json.dump(meta, open(meta_path, "w"), indent=1)


def head_shape(seed, lump=1.0):
    """A hand-drawn circle (the reference): mostly round, one stretch drawn almost straight (a chord cut d deep, about
    35 degrees long), a second shorter one elsewhere, and the corners where a chord meets the circle rounded just a
    little, so the curve there is tighter than the rest. f(t) is the radius in polar form: the soft minimum of the
    circle and the chords' lines r = (1 - d) / cos(t - phi). The same seed always gives the same head; lump scales d."""
    rng = np.random.default_rng(seed)
    p1 = rng.uniform(-np.pi, np.pi)
    flats = [(p1, lump * rng.uniform(0.04, 0.06)),
             (p1 + rng.choice([-1, 1]) * rng.uniform(1.8, 2.8), lump * rng.uniform(0.012, 0.028))]
    q = rng.uniform(0, 2 * np.pi)
    soft = 0.008                                                        # corner rounding (radius units)

    def f(t):
        r = np.ones_like(np.asarray(t, float))
        for phi, d in flats:
            c = np.cos(t - phi)
            line = np.where(c > 0.2, (1 - d) / np.maximum(c, 0.2), 5.0)
            m = np.minimum(r, line)
            r = m - soft * np.log(np.exp((m - r) / soft) + np.exp((m - line) / soft))
        return r

    ink = lambda t: INK_W * (1 + 0.12 * np.cos(2 * t + q))  # noqa: E731
    return f, ink


def jaw_shape(jaw):
    """A head with a jaw (recipe head.jaw, opt-in, head radii, +y down): the top half stays the round cranium; below,
    a polyline from the circle's side through the cheekbone {"cheek": half width at y 0.3}, the jaw corner {"w", "y"}
    and the chin corner {"chin": half width, "drop": its y} to the chin, mirrored, corners rounded (Chaikin;
    {"sharp": 1} rounds them once, a chiselled jaw with crisp corners; default 3, soft).
    -> g(t), the radius per angle that multiplies head_shape's f"""
    right = [(np.cos(-0.2), np.sin(-0.2)), (1.0, 0.05), (jaw.get("cheek", 1.0), 0.3), (jaw["w"], jaw["y"]),
             (jaw["chin"], jaw["drop"]), (0.0, jaw["drop"] + 0.02)]
    pts = np.array(right + [(-x, y) for x, y in reversed(right[:-1])])
    for _ in range(jaw.get("sharp", 3)):
        q, r = pts[:-1] * 0.75 + pts[1:] * 0.25, pts[:-1] * 0.25 + pts[1:] * 0.75
        pts = np.vstack([pts[:1], np.column_stack([q, r]).reshape(-1, 2), pts[-1:]])
    # dense along every edge: radius is interpolated per angle, and a straight edge between far-apart points would
    # bow into an arc (a flat chin read as a round one)
    pts = np.vstack([np.linspace(pts[i], pts[i + 1], 24, endpoint=False) for i in range(len(pts) - 1)] + [pts[-1:]])
    ts = np.unwrap(np.arctan2(pts[:, 1], pts[:, 0]))                  # -0.2 .. pi + 0.2, rising (the outline is star-shaped)
    rad = np.hypot(pts[:, 0], pts[:, 1])

    def g(t):
        t = np.asarray(t, float)
        tw = np.where(t < -np.pi / 2, t + 2 * np.pi, t)
        return np.where((tw > ts[0]) & (tw < ts[-1]), np.interp(tw, ts, rad), 1.0)
    return g


def outline_shape(half, cut=0.1):
    """A head traced from a reference (recipe head.outline): the right half as points (x, y) in head radii (x by the
    width, y by the height, +y down) from the top centre round to the bottom centre; mirrored, each corner cut by
    `cut` of its edges (a crisp but not pointed corner), then made dense so straight edges stay straight.
    -> f(t), the radius per angle (the outline must be star-shaped around the centre)"""
    right = [tuple(q) for q in half]
    pts = np.array(right + [(-x, y) for x, y in reversed(right[1:-1])])     # closed loop, clockwise on screen
    loop = np.vstack([pts, pts[:1]])
    q, r = loop[:-1] * (1 - cut) + loop[1:] * cut, loop[:-1] * cut + loop[1:] * (1 - cut)
    pts = np.column_stack([q, r]).reshape(-1, 2)
    loop = np.vstack([pts, pts[:1]])
    pts = np.vstack([np.linspace(loop[i], loop[i + 1], 24, endpoint=False) for i in range(len(loop) - 1)])
    ts, rad = np.arctan2(pts[:, 1], pts[:, 0]), np.hypot(pts[:, 0], pts[:, 1])
    o = np.argsort(ts)
    ts, rad = ts[o], rad[o]

    def f(t):
        return np.interp(np.asarray(t, float), ts, rad, period=2 * np.pi)
    return f


def polar(xs, ys, cx, cy, rx, ry):
    u, v = (xs - cx) / rx, (ys - cy) / ry
    return np.hypot(u, v), np.arctan2(v, u)


def warp_hair(img, m, rx, ry, f, box):
    """Paint hair drawn on the round stand-in onto the lopsided head: each pixel at polar (rho, t) on the head samples
    the stand-in at rho / f(t), so the hair's edge lands exactly on the head's outline and tufts keep sticking out."""
    c = box / 2
    ys, xs = np.mgrid[:box, :box] + 0.5
    rho, t = polar(xs, ys, c, c, rx, ry)
    k = m["r"] * rho / f(t)
    return sample(img, m["cy"] + k * np.sin(t), m["cx"] + k * np.cos(t))


def sample(img, sy, sx):
    """img resampled at source coords (sy, sx) per output pixel, premultiplied so edges do not fringe"""
    pre = img.copy()
    pre[..., :3] *= img[..., 3:4] / 255
    out = np.stack([ndimage.map_coordinates(pre[..., ch], [sy, sx], order=1, cval=0) for ch in range(4)], -1)
    out[..., :3] /= np.maximum(out[..., 3:4] / 255, 1e-3)
    return out


# half-width multipliers at the shoulders, the middle and the bottom; a smooth curve runs through them
TORSO_SHAPES = {"can": (1.0, 1.0, 1.0), "taper": (0.86, 1.0, 1.07), "pear": (0.76, 1.0, 1.16),
                "cup": (1.1, 1.0, 0.84), "barrel": (0.9, 1.08, 0.92)}


def torso_profile(shape, seed, n):
    """(left, right) half-width multipliers for n rows: the shape's curve on one side, the other side drawn straighter
    (half the curve) with a small extra bulge somewhere along it, so the two sides never mirror each other"""
    rng = np.random.default_rng(seed)
    y = np.linspace(0, 1, n)
    a, b, c = TORSO_SHAPES[shape]
    curve = a * (2 * y - 1) * (y - 1) + 4 * b * y * (1 - y) + c * y * (2 * y - 1)
    straight = 1 + 0.5 * (curve - 1) + rng.uniform(0.02, 0.045) * np.exp(-((y - rng.uniform(0.35, 0.75)) / 0.2) ** 2)
    return (curve, straight) if rng.random() < 0.5 else (straight, curve)


def shape_torso(t, shape, seed):
    """Reshape a straight generated torso: each row's left and right halves are scaled about the centre line by the
    profile, so patterns and bands follow the new silhouette"""
    x0, y0, x1, y1 = im.bbox(t[..., 3], 128)
    c, n = (x0 + x1) / 2, y1 - y0 + 1
    sl, sr = torso_profile(shape, seed, n)
    half = max(c, t.shape[1] - c) * max(sl.max(), sr.max(), 1.0)
    W = int(2 * half) + 2
    ys, xs = np.mgrid[: t.shape[0], :W].astype(float)
    row = np.clip(ys - y0, 0, n - 1).astype(int)
    s = np.where(xs < W / 2, sl[row], sr[row])
    return sample(t, ys, c + (xs - W / 2) / s)


def head_layer(rx, ry, f, ink, box, hair=None, ss=3, clip=False, skin=SKIN):
    """RGBA box x box centred on the head: skin fill (white unless the recipe sets "skin") with a soft shade, painted
    hair, brush outline on top (hidden only under a bun or tuft that sticks out past the outline)"""
    c = box / 2
    ys, xs = (np.mgrid[: box * ss, : box * ss] + 0.5) / ss
    rho, t = polar(xs, ys, c, c, rx, ry)
    s = (rho - f(t)) * rx                                            # about the distance to the outline, px
    cov = lambda m: m.reshape(box, ss, box, ss).mean((1, 3))  # noqa: E731
    outer, inner = cov(s <= 0), cov(s <= -ink(t))
    rho2, t2 = polar(xs, ys, c - 0.1 * rx, c - 0.1 * ry, 0.97 * rx, 0.97 * ry)
    lit = cov(rho2 <= f(t2))[..., None]
    layer = np.zeros((box, box, 4), np.float32)
    layer[..., :3] = np.array(skin) * lit + np.array(skin) * np.array(SHADE) / np.array(SKIN) * (1 - lit)
    layer[..., 3] = 255 * outer
    line = outer - inner
    if hair is not None:
        if clip:                                                      # under a hat: no tuft poking through it
            hair = hair.copy()
            hair[..., 3] *= outer
        over(layer, hair, 0, 0)
        out_far = (hair[..., 3] > 128) & (s[ss // 2::ss, ss // 2::ss] > INK_W)
        line = line * ~ndimage.binary_dilation(out_far, iterations=2 * INK_W)
    line = line[..., None]
    layer[..., :3] = layer[..., :3] * (1 - line) + np.array(INK) * line
    layer[..., 3] = np.maximum(layer[..., 3], 255 * line[..., 0])
    return layer


def chin_cleft(layer, box, ry, f, ss=4):
    """recipe head.cleft (opt-in): a short ink crease up from the bottom of the chin, slightly bowed (a hero jaw)"""
    c, y1 = box / 2, box / 2 + ry * f(DOWN) - 0.06 * ry
    y0 = y1 - 0.2 * ry
    m = Image.new("L", (box * ss, box * ss))
    pts = [((c + dx * ry) * ss, y * ss) for dx, y in ((-0.035, y0), (0.0, (y0 + y1) / 2), (-0.012, y1))]
    ImageDraw.Draw(m).line(pts, fill=255, width=max(2, int(INK_W * 0.65 * ss)), joint="curve")
    a = np.asarray(m.resize((box, box), Image.LANCZOS)).astype(np.float32)[..., None] / 255 * (layer[..., 3:4] > 128)
    layer[..., :3] = layer[..., :3] * (1 - a) + np.array(INK) * a
    return layer


def chin_block(layer, box, rx, ry, chin, ss=4):
    """recipe head.chinLines (opt-in, needs head.jaw or head.outline): two short ink ticks that come down from inside
    the face onto the chin corners (chin = the right chin corner, head radii), so the chin reads as a block (the
    chiselled jaw of the mascot reference)"""
    c, m = box / 2, Image.new("L", (box * ss, box * ss))
    d = ImageDraw.Draw(m)
    cx, cy = chin
    for s in (-1, 1):
        pts = [(s * (cx + 0.08), cy - 0.17), (s * (cx + 0.05), cy - 0.09), (s * (cx + 0.02), cy - 0.02)]
        d.line([((c + x * rx) * ss, (c + y * ry) * ss) for x, y in pts], fill=255, width=max(2, int(INK_W * 0.6 * ss)), joint="curve")
    a = np.asarray(m.resize((box, box), Image.LANCZOS)).astype(np.float32)[..., None] / 255 * (layer[..., 3:4] > 128)
    layer[..., :3] = layer[..., :3] * (1 - a) + np.array(INK) * a
    return layer


def over(dst, src, x, y):
    """alpha-composite src onto dst at integer offset (x, y)"""
    h, w = src.shape[:2]
    d = dst[y:y + h, x:x + w]
    a = src[..., 3:4] / 255
    d[..., :3] = src[..., :3] * a + d[..., :3] * (1 - a)
    d[..., 3:4] = 255 * (a + d[..., 3:4] / 255 * (1 - a))


def scaled(rgba, sx, sy):
    return im.resize_rgba(rgba, (max(1, round(rgba.shape[1] * sx)), max(1, round(rgba.shape[0] * sy))))


UP, DOWN = -np.pi / 2, np.pi / 2


def part_path(dirs, name):
    """the first parts folder that has this file (a video's own parts win over the library's)"""
    for d in dirs:
        if os.path.exists(os.path.join(d, name)):
            return os.path.join(d, name)
    sys.exit(f"part {name} is in none of: {', '.join(rel(d) for d in dirs)}")


def part_meta(dirs):
    meta = {}
    for d in reversed(dirs):
        meta.update(read_json(os.path.join(d, "headwear.json"), default={}))
    return meta


def turn_hue(rgba, deg):
    """rotate the colours' hue (greys, black outlines and white stay as they are)"""
    pic = Image.fromarray(np.clip(rgba[..., :3], 0, 255).astype(np.uint8)).convert("HSV")
    hsv = np.asarray(pic).copy()
    hsv[..., 0] = ((hsv[..., 0].astype(int) + round(deg / 360 * 256)) % 256).astype(np.uint8)
    out = rgba.copy()
    out[..., :3] = np.asarray(Image.fromarray(hsv, "HSV").convert("RGB")).astype(np.float32)
    return out


def ink_edge(rgba, w=INK_W * 1.5):
    """paint a dark outline just inside the silhouette, so generated parts with thin or faint edges (white
    kurtas) match the head's ink weight; anti-aliased, size unchanged"""
    # holes filled: a pinhole in the art is not part of the silhouette (it grew a black blob)
    d = ndimage.distance_transform_edt(ndimage.binary_fill_holes(rgba[..., 3] > 128))
    a = np.clip(w + 0.5 - d, 0, 1)[..., None] * (d > 0)[..., None]
    out = rgba.copy()
    out[..., :3] = out[..., :3] * (1 - a) + np.array([28, 22, 34], np.float32) * a
    return out


def build_one(rc, parts, meta):
    """-> layers {name: (rgba, x, y)} in card px (torso, head = face + painted hair, hat), head (cx, cy, r),
    head top (card px), lowest brim or hairline in head radii below the centre (or None)"""
    hd = rc.get("head", {})
    rx, ry = R, R * hd.get("h", 1.0)
    f, ink = head_shape(hd.get("seed", 1), hd.get("lump", 1.0))
    if hd.get("outline"):                                           # traced from a reference: replaces circle and jaw
        f = outline_shape(hd["outline"], hd.get("cut", 0.1))
    elif hd.get("jaw"):
        f0, g = f, jaw_shape(hd["jaw"])
        f = lambda t: f0(t) * g(t)  # noqa: E731
    skin = tuple(rc.get("skin", SKIN))
    t = im.load_rgba(part_path(parts, f"torso_{rc['torso']}.png"))
    if rc.get("torsoHue"):
        t = turn_hue(t, rc["torsoHue"])
    if rc.get("torsoShape", "can") != "can":
        t = shape_torso(t, rc["torsoShape"], rc.get("torsoSeed", 1))
    x0, _, x1, _ = im.bbox(t[..., 3], 128)
    sx = 2 * R * rc.get("torsoW", 1.0) / (x1 - x0)
    t = scaled(t, sx, sx * rc.get("torsoH", 1.0))
    t = ink_edge(t)
    x0, _, x1, _ = im.bbox(t[..., 3], 128)
    mid = (x0 + x1) // 2
    notch = np.nonzero(t[:, mid, 3] > 128)[0][0]                    # bottom of the neckline dip
    top = 3.5 * R
    cx = 3 * R
    cy = top + notch + rc.get("sink", 0.2) * ry - ry * f(DOWN)      # the head's bottom sinks into the collar
    layers = {"torso": (t, int(round(cx - mid)), int(top))}
    box = 4 * R
    brims = []
    hair = None
    if rc.get("hair"):
        m = meta[rc["hair"]]
        hair = warp_hair(im.load_rgba(part_path(parts, f"hw_{rc['hair']}.png")), m, rx, ry, f, box)
        brims.append(m["brim"] * f(UP))
    cleft = (lambda l: chin_cleft(l, box, ry, f)) if hd.get("cleft") else (lambda l: l)  # noqa: E731
    chin = tuple(hd["outline"][-2]) if hd.get("outline") else (hd["jaw"]["chin"], hd["jaw"]["drop"]) if hd.get("jaw") else None
    crease = (lambda l: chin_block(cleft(l), box, rx, ry, chin)) if hd.get("chinLines") and chin else cleft  # noqa: E731
    layers["head"] = (crease(head_layer(rx, ry, f, ink, box, hair, skin=skin)), int(round(cx - box / 2)), int(round(cy - box / 2)))
    if hair is not None:                                            # the same head with tufts trimmed: worn under any hat
        layers["headc"] = (crease(head_layer(rx, ry, f, ink, box, hair, clip=True, skin=skin)), layers["head"][1], layers["head"][2])
    head_top = cy - ry * f(UP)
    if rc.get("hat"):                                               # a hat is an object: not warped, it sits on the head's top
        m = meta[rc["hat"]]
        k = rx / m["r"]
        hat = scaled(im.load_rgba(part_path(parts, f"hw_{rc['hat']}.png")), k, k)
        hcx, hcy = m["cx"] * k, m["cy"] * k
        if rc.get("hatTilt"):                                       # degrees, + = clockwise; turns about the stand-in's centre
            p = max(hat.shape[:2])
            hat = np.pad(hat, ((p, p), (p, p), (0, 0)))
            pic = Image.fromarray(np.clip(hat, 0, 255).astype(np.uint8), "RGBA")
            hat = np.asarray(pic.rotate(-rc["hatTilt"], Image.BICUBIC, center=(hcx + p, hcy + p))).astype(np.float32)
            bx0, by0, bx1, by1 = im.bbox(hat[..., 3], 1)
            hat, hcx, hcy = hat[by0:by1 + 1, bx0:bx1 + 1], hcx + p - bx0, hcy + p - by0
        hx, hy = cx - hcx, head_top - (hcy - rx)
        layers["hat"] = (hat, int(round(hx)), int(round(hy)))
        brims.append((hy + hcy + m["brim"] * rx - cy) / ry)
    return layers, (cx, cy, rx), head_top, (max(brims) if brims else None)


def flatten(layers):
    """the layers composited (torso, head, hat) on one canvas, for the whole-card asset (crowd atlas, old engine path)"""
    W = max(x + l.shape[1] for l, x, _ in layers.values())
    H = max(y + l.shape[0] for l, _, y in layers.values())
    card = np.zeros((H + 8, W + 8, 4), np.float32)
    head = "headc" if "hat" in layers and "headc" in layers else "head"
    for name in ("torso", head, "hat"):
        if name in layers:
            l, x, y = layers[name]
            over(card, l, x, y)
    return card


def build(recipes_path, parts, out_dir):
    """parts: the parts folders to look in, in order"""
    """Each recipe -> a whole card <id>.png (kind bust) plus its moving parts <id>__torso/__head/__hat.png (kind part).
    A part's x, y is its image centre in head radii from the head centre (+y down); a hat's y is from the head's top,
    so any hat sits on any head. The engine draws the parts separately: the head and hat turn with the head."""
    recipes = json.load(open(recipes_path))
    meta = part_meta(parts)
    os.makedirs(out_dir, exist_ok=True)
    man_path = os.path.join(out_dir, "manifest.json")
    manifest = json.load(open(man_path)) if os.path.exists(man_path) else {"version": 1, "assets": {}}
    for rc in recipes:
        layers, (cx, cy, rx), head_top, brim = build_one(rc, parts, meta)
        hr = rc.get("head", {}).get("h", 1.0)
        kind = "low_hat" if rc.get("hat") else ("hair" if rc.get("hair") else "none")
        entry = {"headwear": kind, "build": rc.get("build", "adult"), "extras": rc.get("extras", []), "legs": rc.get("legs")}
        rec, warn = bust(rc["id"], entry, flatten(layers), os.path.join(out_dir, rc["id"] + ".png"), head=(cx, cy, rx))
        eyes, brows, mouth = FACE[kind]
        if brim is not None:                                        # keep the brows clear of the brim or hairline
            eyes = float(np.clip(brim + 0.40, eyes, 0.25))
        mouth = MOUSTACHE_MOUTH if any(e.startswith("mst_") for e in entry["extras"]) else eyes + (mouth - FACE[kind][0])
        rec["face"] = {"eyesY": round(eyes * hr, 3), "browsY": round((eyes - 0.28) * hr, 3), "mouthY": round(mouth * hr, 3),
                       "featureScale": 1.0}
        rec["composed"] = {k: rc[k] for k in ("torso", "torsoShape", "hair", "hat", "head", "torsoW", "torsoH", "skin") if k in rc}
        s = rec["head"]["r"] / rx                                   # card px -> ingested px
        rec["parts"] = {}
        for name, (l, x, y) in layers.items():
            bx0, by0, bx1, by1 = im.bbox(l[..., 3], 1)
            l, x, y = l[by0:by1 + 1, bx0:bx1 + 1], x + bx0, y + by0
            pid = f"{rc['id']}__{name}"
            img = scaled(l, s, s)
            im.save_rgba(img, os.path.join(out_dir, pid + ".png"))
            px, py = (x + l.shape[1] / 2 - cx) / rx, (y + l.shape[0] / 2 - cy) / rx
            part = {"file": pid + ".png", "w": img.shape[1], "h": img.shape[0], "kind": "part", "r": rec["head"]["r"],
                    "x": round(px, 4), "y": round(py, 4)}
            if name.startswith("head"):
                part["top"] = round((head_top - cy) / rx, 4)
            if name == "hat":
                part["y"] = round((y + l.shape[0] / 2 - head_top) / rx, 4)
            manifest["assets"][pid] = part
            rec["parts"][name] = pid
        if rc.get("torsoBack"):                                      # the back view: same canvas as the front torso
            b = build_one({**rc, "torso": rc["torsoBack"]}, parts, meta)[0]["torso"][0]
            t = layers["torso"][0]
            assert b.shape == t.shape, f"{rc['id']}: torsoBack must have the front torso's outline"
            bx0, by0, bx1, by1 = im.bbox(t[..., 3], 1)
            pid = f"{rc['id']}__torso_back"
            im.save_rgba(scaled(b[by0:by1 + 1, bx0:bx1 + 1], s, s), os.path.join(out_dir, pid + ".png"))
            manifest["assets"][pid] = {**manifest["assets"][rec["parts"]["torso"]], "file": pid + ".png"}
            rec["parts"]["views"] = {"back": {"torso": pid, "head": rec["parts"]["head"]}}
        manifest["assets"][rc["id"]] = rec
        # the old outline check measures generated heads; a composed head is drawn here at a fixed weight
        warn = None if warn and warn.startswith("outline") else warn
        print(f"{rc['id']}: face {rec['face']}" + (f"  WARNING {warn}" if warn else ""))
    json.dump(manifest, open(man_path, "w"), indent=1)


def make(folder):
    """slice this folder's part sheets that exist, then compose its recipes"""
    src = os.path.join(ROOT, "assets_src", "v4", folder)
    parts = os.path.join(src, "parts")
    os.makedirs(parts, exist_ok=True)
    if folder == "lib":
        sheets = library().get("partSheets", [])
    else:
        sheets = [e for e in read_json(os.path.join(src, "request.json"), default={"entries": []})["entries"] if e["type"] == "parts"]
    for sh in sheets:
        raw = [p for p in glob.glob(os.path.join(src, "raw", sh["id"] + ".*"))]
        if not raw:
            print(f"MISSING {rel(os.path.join(src, 'raw', sh['id']))}.png: its parts are not cut")
            continue
        ids = [it["id"] for it in sh["items"]]
        (torsos if sh["kind"] == "torso" else headwear)(raw[0], parts, ids)
    dirs = [parts] + ([] if folder == "lib" else [os.path.join(ROOT, "assets_src", "v4", "lib", "parts")])
    build(os.path.join(src, "recipes.json"), dirs, os.path.join(ROOT, "public", "assets", "v3", folder))


def selfcheck():
    f0, _ = head_shape(5, lump=0)
    assert np.ptp(f0(np.linspace(-3, 3, 50))) < 0.01                               # lump 0 is (nearly) a circle
    for seed in range(20):
        f, _ = head_shape(seed)
        v = f(np.linspace(-np.pi, np.pi, 720))
        assert 0.93 < v.min() < 0.965 and v.max() <= 1.0, (seed, v.min(), v.max())  # flattened, never swollen
    l, r = torso_profile("pear", 3, 50)
    assert l[0] < 1 < l[-1] and r[0] < 1 < r[-1] and not np.allclose(l, r)         # pear on both sides, not mirrored
    lay = head_layer(40, 40, f0, lambda t: 4.0 + 0 * t, 100, ss=2)
    assert abs((lay[..., 3] / 255).sum() - np.pi * 1600) < 60                     # the drawn area is the ellipse
    t = np.full((80, 80, 4), 255, np.float32)
    t[:5, :, 3] = t[40, 40, 3] = 0                                                # empty above the silhouette, and a pinhole
    e = ink_edge(t, 6)
    assert e[5, 40, 0] < 40 and (e[30:50, 30:50, 0] == 255).all()                  # ink on the edge, none round the hole
    g = jaw_shape({"w": 0.95, "y": 0.75, "chin": 0.45, "drop": 1.12})
    assert g(UP) == 1.0 and abs(g(0.0) - 1.0) < 0.02 and 1.08 < g(DOWN) < 1.15     # round top, jaw only below
    assert g(np.arctan2(0.75, 0.95)) > 1.1                                         # the jaw corner sticks out past the circle
    sharp = jaw_shape({"w": 1.0, "y": 0.75, "chin": 0.55, "drop": 1.13, "sharp": 1})
    soft = jaw_shape({"w": 1.0, "y": 0.75, "chin": 0.55, "drop": 1.13})
    assert sharp(np.arctan2(0.75, 1.0)) > soft(np.arctan2(0.75, 1.0))              # sharp keeps more of the corner
    box_ = outline_shape([(0, -1.0), (1.0, -1.0), (1.0, 1.0), (0, 1.0)])
    assert abs(box_(0.0) - 1.0) < 0.01 and abs(box_(UP) - 1.0) < 0.01 and 1.3 < box_(np.pi / 4) < 1.42   # a square
    sq = np.full((200, 200, 3), (255, 0, 255), np.float32)
    sq[185:193, 185:193] = (254, 128, 253)                                         # the sparkle of a square 2K image
    sq[170, 170] = (167, 129, 100)                                                 # the art itself stays
    sq = im.unspark(sq)
    assert (sq[185:193, 185:193] == (255, 0, 255)).all() and sq[170, 170, 1] == 129
    print("compose_card: ok")


if __name__ == "__main__":
    a = sys.argv[1:]
    if not a or a[0] == "selfcheck":
        selfcheck()
    elif a[0] == "torsos":
        torsos(a[1], a[2], a[3:])
    elif a[0] == "headwear":
        headwear(a[1], a[2], a[3:])
    elif a[0] == "build":
        build(a[1], a[3:], a[2])
    elif a[0] == "make" and len(a) >= 2:
        make("lib" if a[1] == "--lib" else a[2])
    else:
        sys.exit(__doc__)
