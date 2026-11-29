#!/usr/bin/env python3
"""Stand-in art so the engine and scripts can run before the real library exists.

  python3 scripts/v3/make_placeholders.py [--ids farmer prop_shovel ...]

Draws every library asset in code into public/assets/v3/_placeholder_raw/ (props, sack masks and
textures come from draw_lib_art.py, the same drawers that made the committed library art), then
runs the normal ingest into public/assets/v3/_placeholder/. Both folders are
git-ignored. Episodes rendered with them carry a PLACEHOLDER ART watermark."""
import argparse
import colorsys
import math
import os
import subprocess
import sys
import zlib

import numpy as np
from PIL import Image, ImageDraw

from common import ROOT, library
from draw_lib_art import DRAWERS, render

MAGENTA, GREEN, INK = (255, 0, 255), (0, 255, 0), (14, 12, 12)
MOUTH_IN, TOOTH, TONGUE = (92, 34, 43), (255, 255, 255), (232, 110, 120)
SS = 2                                   # supersampling


class Pen:
    """Draws in 1x coordinates on a supersampled canvas."""

    def __init__(self, w, h, bg):
        self.w, self.h = w, h
        self.im = Image.new("RGB", (w * SS, h * SS), bg)
        self.d = ImageDraw.Draw(self.im)

    def _p(self, pts):
        return [(x * SS, y * SS) for x, y in pts]

    def poly(self, pts, fill, outline=INK, width=0):
        self.d.polygon(self._p(pts), fill=fill)
        if width:
            self.line(list(pts) + [pts[0], pts[1]], outline, width)

    def line(self, pts, fill=INK, width=10):
        self.d.line(self._p(pts), fill=fill, width=int(width * SS), joint="curve")
        for x, y in (pts[0], pts[-1]):
            self.d.ellipse([(x - width / 2) * SS, (y - width / 2) * SS, (x + width / 2) * SS, (y + width / 2) * SS], fill=fill)

    def ellipse(self, cx, cy, rx, ry, fill=None, outline=None, width=0):
        box = [(cx - rx) * SS, (cy - ry) * SS, (cx + rx) * SS, (cy + ry) * SS]
        self.d.ellipse(box, fill=fill, outline=outline, width=int(width * SS))

    def blob(self, cx, cy, rx, ry, fill, width=14):
        self.ellipse(cx, cy, rx + width, ry + width, fill=INK)
        self.ellipse(cx, cy, rx, ry, fill=fill)

    def chord(self, cx, cy, rx, ry, start, end, fill):
        self.d.chord([(cx - rx) * SS, (cy - ry) * SS, (cx + rx) * SS, (cy + ry) * SS], start, end, fill=fill)

    def arc(self, cx, cy, rx, ry, a0, a1, fill=INK, width=12, n=40):
        pts = [(cx + rx * math.cos(math.radians(a)), cy + ry * math.sin(math.radians(a))) for a in np.linspace(a0, a1, n)]
        self.line(pts, fill, width)

    def save(self, path):
        self.im.resize((self.w, self.h), Image.LANCZOS).save(path)


def hue(seed, s=0.55, v=0.78):
    h = (zlib.crc32(seed.encode()) % 360) / 360.0
    return tuple(int(c * 255) for c in colorsys.hsv_to_rgb(h, s, v))


# ------------------------------------------------------------------ cards
def character(c, path):
    p = Pen(1024, 1536, MAGENTA if c.get("bg", "magenta") == "magenta" else GREEN)
    cx, cy, R, ring = 512, 420, 220, 20
    body, trim, hat = hue(c["id"]), hue(c["id"] + "t", 0.45, 0.45), hue(c["id"] + "h", 0.5, 0.55)
    wide = 1.22 if c["build"] == "stout" else 1.0
    top, bottom = 600, 1130 if c["build"] != "kid" else 1040
    torso = [(512 - 150 * wide, top), (512 + 150 * wide, top), (512 + 185 * wide, bottom), (512 - 185 * wide, bottom)]
    p.poly(torso, body, width=16)
    p.poly([(512 - 60, top), (512 + 60, top), (512, top + 150)], trim, width=8)
    for k in range(3):
        p.ellipse(512, top + 210 + 90 * k, 12, 12, fill=INK)
    if c["headwear"] == "sack":
        tan = (172, 134, 84)
        p.blob(512, 400, 210, 230, tan, 18)
        p.poly([(440, 600), (584, 600), (574, 668), (450, 668)], tan, width=14)
        p.line([(430, 634), (594, 634)], (110, 80, 40), 22)
        for ex in (440, 584):
            p.ellipse(ex, 390, 30, 38, fill=INK)
        p.line([(446, 490), (480, 505), (512, 488), (546, 505), (580, 492)], INK, 12)
        p.poly([(420, 215), (500, 130), (560, 205)], tan, width=14)
        p.save(path)
        return
    p.ellipse(cx, cy, R, R, fill=INK)
    p.ellipse(cx, cy, R - ring, R - ring, fill=(255, 255, 255))
    if c["headwear"] == "low_hat":
        brim = cy - 0.50 * R
        p.chord(cx, brim, R * 0.86, R * 0.82, 180, 360, hat)
        p.arc(cx, brim, R * 0.86, R * 0.82, 180, 360, INK, 16)
        p.poly([(cx - R * 1.18, brim - 6), (cx + R * 1.18, brim - 6), (cx + R * 1.10, brim + 30), (cx - R * 1.10, brim + 30)], hat, width=14)
    elif c["headwear"] == "hair":
        hair = (214, 214, 214) if c["id"] in ("grandma", "oldman_bald") else hue(c["id"] + "hair", 0.65, 0.5)
        if c["id"] != "oldman_bald":
            p.chord(cx, cy, R + 8, R + 8, 205, 335, hair)
            p.arc(cx, cy, R + 4, R + 4, 205, 335, INK, 14)
        for sx in (-1, 1):
            p.blob(cx + sx * R * 0.93, cy - 30, 40, 62, hair, 10)
    p.save(path)


def extra(e, path):
    p = Pen(1024, 1024, GREEN if e["bg"] == "green" else MAGENTA)
    colours = {"red": (150, 52, 36), "grey": (140, 128, 116), "brown": (104, 68, 40), "white": (240, 240, 240), "black": (28, 24, 24)}
    col = next((v for k, v in colours.items() if k in e["id"]), (120, 80, 50))
    cx, cy = 512, 512
    if e["slot"] == "moustache":
        big = e["widthFrac"] >= 1.0
        ry = 105 if big else 70
        for sx in (-1, 1):
            p.blob(cx + sx * 150, cy + 10, 175, ry, col, 16)
            p.blob(cx + sx * 300, cy - 40, 55, 48, col, 14)
        p.ellipse(cx, cy - 8, 70, ry - 30, fill=col)
    elif e["slot"] == "glasses":
        for sx in (-1, 1):
            p.ellipse(cx + sx * 220, cy, 170, 170, outline=INK, width=34)
        p.arc(cx, cy, 55, 40, 200, 340, INK, 30)
    elif e["slot"] == "beard":
        p.chord(cx, cy - 180, 300, 430, 0, 180, (240, 240, 240))
        for k in range(7):
            a = math.radians(15 + 25 * k)
            p.blob(cx + 280 * math.cos(a), cy - 180 + 400 * math.sin(a), 66, 66, (240, 240, 240), 12)
        p.chord(cx, cy - 180, 270, 395, 0, 180, (240, 240, 240))
    p.save(path)


# ------------------------------------------------------------------ faces
def draw_eye(p, fid, x, y):
    def dot(w=20, h=28, dx=0, dy=0):
        p.ellipse(x + dx, y + dy, w, h, fill=INK)

    def white(rx=50, ry=56):
        p.ellipse(x, y, rx, ry, fill=(255, 255, 255), outline=INK, width=11)

    def half(w, h, dx=0, dy=0):
        p.chord(x + dx, y + dy, w, h, 0, 180, INK)

    if fid == "eye_dot":
        dot()
    elif fid == "eye_dot_small":
        dot(14, 20)
    elif fid == "eye_wide_dot":
        dot(28, 36)
    elif fid == "eye_lidded":
        p.line([(x - 34, y - 6), (x + 34, y - 6)], INK, 12)
        half(23, 28, 0, -6)
    elif fid == "eye_lidded_angry":
        p.line([(x - 36, y - 20), (x + 36, y + 6)], INK, 13)
        half(23, 28, 2, -8)
    elif fid == "eye_lidded_tired":
        p.arc(x, y + 8, 36, 20, 200, 340, INK, 12)
        half(19, 20, 0, -2)
    elif fid == "eye_sly":
        p.line([(x - 36, y - 6), (x + 36, y - 6)], INK, 12)
        half(21, 26, 12, -6)
    elif fid == "eye_half":
        p.line([(x - 28, y), (x + 28, y)], INK, 10)
        half(20, 26)
    elif fid == "eye_closed_line":
        p.line([(x - 30, y), (x + 30, y)], INK, 12)
    elif fid == "eye_happy_arc":
        p.arc(x, y + 14, 32, 30, 190, 350, INK, 13)
    elif fid == "eye_sad_arc":
        p.arc(x, y - 14, 32, 26, 20, 160, INK, 13)
    elif fid == "eye_squeeze":
        p.line([(x - 28, y - 26), (x + 24, y), (x - 28, y + 26)], INK, 13)
    elif fid == "eye_shock":
        white()
        dot(13, 15)
    elif fid == "eye_shock_small_pupil":
        white()
        dot(7, 8)
    elif fid == "eye_scared":
        white()
        dot(10, 12, 0, -24)
    elif fid == "eye_side":
        white(40, 44)
        dot(16, 20, 17, 2)
    elif fid == "eye_spiral":
        pts = [(x + (4 + 3.4 * t) * math.cos(t), y + (4 + 3.4 * t) * math.sin(t)) for t in np.linspace(0, 4.2 * math.pi, 90)]
        p.line(pts, INK, 8)
    elif fid in ("eye_star", "eye_heart"):
        if fid == "eye_star":
            pts = [(x + (48 if k % 2 == 0 else 20) * math.sin(k * math.pi / 5), y - (48 if k % 2 == 0 else 20) * math.cos(k * math.pi / 5)) for k in range(10)]
            p.poly(pts, INK)
        else:
            p.ellipse(x - 18, y - 12, 22, 22, fill=(220, 40, 60))
            p.ellipse(x + 18, y - 12, 22, 22, fill=(220, 40, 60))
            p.poly([(x - 39, y - 4), (x + 39, y - 4), (x, y + 42)], (220, 40, 60))
    elif fid == "eye_x":
        p.line([(x - 26, y - 26), (x + 26, y + 26)], INK, 13)
        p.line([(x + 26, y - 26), (x - 26, y + 26)], INK, 13)


def draw_brow(p, fid, x, y):
    L = {"brow_flat": [(-55, 0), (55, 0)], "brow_raised": [(-52, 8), (-20, -14), (20, -14), (52, 8)],
         "brow_angry": [(-55, -20), (55, 18)], "brow_worried": [(-55, 18), (55, -20)],
         "brow_high_arc": [(-52, 22), (-30, -12), (0, -24), (30, -12), (52, 22)], "brow_skeptical": [(-52, 4), (0, -2), (34, -30), (54, -10)],
         "brow_thick_flat": [(-58, 0), (58, 0)], "brow_thick_angry": [(-55, -22), (55, 20)], "brow_short": [(-30, 0), (30, 0)],
         "brow_wavy": [(-55, 8), (-28, -10), (0, 8), (28, -10), (55, 6)], "brow_droop": [(-55, 12), (-10, -8), (55, -2)]}
    width = 30 if "thick" in fid else 16
    p.line([(x + a, y + b) for a, b in L[fid]], INK, width)


def draw_mouth(p, fid, x, y):
    def d_shape(w, h, teeth=True, tongue=True, up=0):
        p.chord(x, y - h * 0.5 + up, w + 10, h + 10, 0, 180, INK)
        p.chord(x, y - h * 0.5 + 6 + up, w, h - 2, 0, 180, MOUTH_IN)
        if tongue:
            p.ellipse(x, y + h * 0.28 + up, w * 0.42, h * 0.17, fill=TONGUE)
        if teeth:
            p.poly([(x - w * 0.82, y - h * 0.5 + 8 + up), (x + w * 0.82, y - h * 0.5 + 8 + up),
                    (x + w * 0.7, y - h * 0.5 + 8 + h * 0.2 + up), (x - w * 0.7, y - h * 0.5 + 8 + h * 0.2 + up)], TOOTH)

    def oval(rx, ry, tongue=False):
        p.ellipse(x, y, rx + 9, ry + 9, fill=INK)
        p.ellipse(x, y, rx, ry, fill=MOUTH_IN)
        if tongue:
            p.ellipse(x, y + ry * 0.45, rx * 0.62, ry * 0.36, fill=TONGUE)

    def grin(w, h):
        p.poly([(x - w, y - h), (x + w, y - h), (x + w * 0.9, y + h), (x - w * 0.9, y + h)], TOOTH, width=10)
        p.line([(x - w, y), (x + w, y)], INK, 6)
        for k in (-0.5, 0, 0.5):
            p.line([(x + k * w, y - h), (x + k * w, y + h)], INK, 5)

    if fid == "mouth_smile":
        p.arc(x, y - 30, 45, 40, 30, 150, INK, 12)
    elif fid == "mouth_smile_wide":
        p.arc(x, y - 40, 62, 56, 25, 155, INK, 12)
    elif fid == "mouth_closed_smile_wide":
        p.arc(x, y - 30, 64, 42, 20, 160, INK, 13)
    elif fid == "mouth_smirk":
        p.line([(x - 42, y + 6), (x - 5, y + 10), (x + 25, y), (x + 44, y - 18)], INK, 12)
    elif fid == "mouth_dash":
        p.line([(x - 28, y), (x + 28, y)], INK, 12)
    elif fid == "mouth_flat_long":
        p.line([(x - 55, y), (x + 55, y)], INK, 12)
    elif fid == "mouth_frown":
        p.arc(x, y + 34, 42, 38, 210, 330, INK, 12)
    elif fid == "mouth_wavy":
        p.line([(x - 48, y + 6), (x - 24, y - 8), (x, y + 6), (x + 24, y - 8), (x + 48, y + 6)], INK, 11)
    elif fid == "mouth_o_small":
        oval(14, 18)
    elif fid == "mouth_O_big":
        oval(36, 50, True)
    elif fid == "mouth_talk_a":
        oval(30, 28, True)
    elif fid == "mouth_talk_e":
        grin(38, 15)
    elif fid == "mouth_talk_o":
        oval(20, 24)
    elif fid == "mouth_gasp":
        oval(24, 36)
    elif fid == "mouth_whistle":
        oval(9, 11)
    elif fid == "mouth_open_happy":
        d_shape(52, 66)
    elif fid == "mouth_laugh":
        d_shape(62, 84)
    elif fid == "mouth_yell":
        p.poly([(x - 42, y - 44), (x + 42, y - 44), (x + 66, y + 50), (x - 66, y + 50)], MOUTH_IN, width=11)
        p.ellipse(x, y + 28, 36, 18, fill=TONGUE)
        p.poly([(x - 38, y - 40), (x + 38, y - 40), (x + 42, y - 22), (x - 42, y - 22)], TOOTH)
    elif fid == "mouth_yell_small":
        p.poly([(x - 28, y - 26), (x + 28, y - 26), (x + 42, y + 30), (x - 42, y + 30)], MOUTH_IN, width=10)
    elif fid == "mouth_grin_teeth":
        grin(56, 28)
    elif fid == "mouth_gritted_small":
        grin(36, 17)
    elif fid == "mouth_sad_open":
        p.chord(x, y + 30, 52, 58, 180, 360, INK)
        p.chord(x, y + 24, 40, 40, 180, 360, MOUTH_IN)
    elif fid == "mouth_tongue_out":
        p.arc(x, y - 30, 48, 36, 25, 155, INK, 12)
        p.blob(x + 12, y + 20, 22, 24, TONGUE, 8)
    elif fid == "mouth_chew":
        p.line([(x - 36, y), (x - 10, y + 8), (x + 16, y - 6), (x + 38, y + 4)], INK, 13)


def draw_emote(p, fid, x, y):
    blue, white, beige = (132, 204, 250), (255, 255, 255), (226, 204, 160)

    def drop(cx, cy, s):
        p.poly([(cx, cy - 60 * s), (cx + 34 * s, cy + 6 * s), (cx - 34 * s, cy + 6 * s)], blue, width=9 * s)
        p.blob(cx, cy + 14 * s, 32 * s, 32 * s, blue, 8 * s)
        p.ellipse(cx, cy + 4 * s, 28 * s, 30 * s, fill=blue)
        p.ellipse(cx - 12 * s, cy + 8 * s, 7 * s, 12 * s, fill=white)

    def cloud(col, pts):
        for dx, dy, r in pts:
            p.ellipse(x + dx, y + dy, r + 8, r + 8, fill=INK)
        for dx, dy, r in pts:
            p.ellipse(x + dx, y + dy, r, r, fill=col)

    def twinkle(s):
        pts = [(x, y - 70 * s), (x + 16 * s, y - 16 * s), (x + 70 * s, y), (x + 16 * s, y + 16 * s), (x, y + 70 * s),
               (x - 16 * s, y + 16 * s), (x - 70 * s, y), (x - 16 * s, y - 16 * s)]
        p.poly(pts, white, width=8)

    if fid == "sweat_drop":
        drop(x, y, 1.0)
    elif fid == "tear_drop":
        drop(x, y, 0.7)
    elif fid == "tear_stream":
        p.line([(x, y - 70), (x + 10, y - 10), (x + 16, y + 60)], INK, 46)
        p.line([(x, y - 70), (x + 10, y - 10), (x + 16, y + 60)], blue, 28)
        p.blob(x + 18, y + 66, 24, 24, blue, 8)
    elif fid == "steam_puff":
        cloud(white, [(-30, 10, 34), (12, -12, 42), (44, 18, 28)])
    elif fid == "steam_puff_2":
        cloud(white, [(-20, 16, 26), (14, -6, 32), (32, 24, 22)])
    elif fid == "dust_puff":
        cloud(beige, [(-50, 14, 30), (-8, -8, 44), (42, 12, 34), (2, 24, 30)])
    elif fid == "sparkle_4pt":
        twinkle(1.0)
    elif fid == "sparkle_small":
        twinkle(0.55)
    elif fid == "anger_mark":
        for a in range(4):
            ang = a * 90 + 45
            cx, cy = x + 46 * math.cos(math.radians(ang)), y + 46 * math.sin(math.radians(ang))
            p.arc(cx, cy, 34, 34, ang + 135, ang + 225, (222, 40, 40), 18)
    elif fid == "question_mark":
        p.arc(x, y - 28, 30, 30, 180, 410, INK, 22)
        p.line([(x + 20, y - 4), (x, y + 14), (x, y + 30)], INK, 22)
        p.ellipse(x, y + 58, 13, 13, fill=INK)
    elif fid == "exclaim_mark":
        p.line([(x, y - 60), (x, y + 18)], INK, 30)
        p.ellipse(x, y + 52, 16, 16, fill=INK)
    elif fid == "zzz":
        for k, (dx, dy, s) in enumerate([(-42, 34, 20), (-2, -2, 26), (46, -40, 32)]):
            p.line([(x + dx - s, y + dy - s), (x + dx + s, y + dy - s), (x + dx - s, y + dy + s), (x + dx + s, y + dy + s)], INK, 11)


def sheet(s, path):
    p = Pen(1024, 1024, MAGENTA)
    fn = {"eyes": draw_eye, "brows": draw_brow, "mouths": draw_mouth, "emotes": draw_emote}[s["sheet"]]
    cw, ch = 1024 / s["cols"], 1024 / s["rows"]
    for i, item in enumerate(s["items"]):
        fn(p, item["id"], (i % s["cols"] + 0.5) * cw, (i // s["cols"] + 0.5) * ch)
    p.save(path)


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("--ids", nargs="*")
    args = ap.parse_args()
    raw = os.path.join(ROOT, "public", "assets", "v3", "_placeholder_raw")
    out = os.path.join(ROOT, "public", "assets", "v3", "_placeholder")
    os.makedirs(raw, exist_ok=True)
    lib = library()
    want = lambda i: not args.ids or i in args.ids
    out_path = lambda i: os.path.join(raw, i + ".png")
    for c in lib["characters"]:
        if want(c["id"]):
            character(c, out_path(c["id"]))
    for e in lib["extras"]:
        if want(e["id"]) and e["id"] in DRAWERS:  # sack masks
            render(e["id"], out_path(e["id"]))
        elif want(e["id"]):
            extra(e, out_path(e["id"]))
    for s in lib["sheets"]:
        if want(s["id"]):
            sheet(s, out_path(s["id"]))
    for item in lib["props"] + lib["textures"]:  # props, sack masks and textures share the library drawers
        if want(item["id"]):
            render(item["id"], out_path(item["id"]))
    here = os.path.dirname(os.path.abspath(__file__))
    code = subprocess.call([sys.executable, os.path.join(here, "prepare_cutouts.py"), "--in", raw, "--out", out])
    code |= subprocess.call([sys.executable, os.path.join(here, "slice_features.py"), "--in", raw, "--out", out])
    sys.exit(code)


if __name__ == "__main__":
    main()
