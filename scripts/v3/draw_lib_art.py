#!/usr/bin/env python3
"""Draw the library props, sack masks, sprites and textures in code.

  python3 scripts/v3/draw_lib_art.py [--ids prop_shovel tex_grass ...] [--out DIR]

Without --ids it only writes files that are missing, so AI-made art is never overwritten; named ids are
always redrawn. Style: bold black outline, flat colours, one soft shade on the right side, flat magenta
background. Textures are tileable, top-down, hand-painted look, and are checked for seams.
make_placeholders.py uses the same drawers for its stand-in art."""
import argparse
import math
import os
import zlib

import numpy as np
from PIL import Image, ImageDraw
from scipy import ndimage
from scipy.spatial import cKDTree

INK, MAG = (14, 12, 12), (255, 0, 255)
S = 2  # supersampling
WOOD, WOOD_D = (190, 128, 68), (150, 96, 50)
STEEL, GOLD, BRASS = (176, 186, 198), (246, 198, 52), (222, 170, 66)
TAN = (186, 146, 92)


# ------------------------------------------------------------------ tileable noise
def noise(shape, cut, seed):
    """Periodic (tileable) low-pass noise in 0..1."""
    rng = np.random.default_rng(seed)
    h, w = shape
    f = np.fft.rfft2(rng.standard_normal(shape))
    fy = np.fft.fftfreq(h)[:, None] * h
    fx = np.fft.rfftfreq(w)[None, :] * w
    f *= np.exp(-(fx ** 2 + fy ** 2) / (2.0 * cut ** 2))
    out = np.fft.irfft2(f, s=shape)
    return (out - out.min()) / (np.ptp(out) + 1e-9)


def voronoi(size, n, seed):
    rng = np.random.default_rng(seed)
    pts = rng.random((n, 2)) * size
    tree = cKDTree(pts, boxsize=size)
    ys, xs = np.mgrid[0:size, 0:size]
    warp = (noise((size, size), 18, seed + 1) - 0.5) * size * 0.035
    q = np.stack([(xs + warp) % size, (ys + warp.T) % size], -1).reshape(-1, 2)
    d, i = tree.query(q, k=2)
    return (d[:, 1] - d[:, 0]).reshape(size, size), i[:, 0].reshape(size, size)


def mix(a, b, t):
    return np.array(a, float)[None, None, :] * (1 - t[..., None]) + np.array(b, float)[None, None, :] * t[..., None]


def stretch_x(a, k):
    """Stretch features along x by k without breaking tiling (resize sees three copies, keeps the middle)."""
    h, w = a.shape
    im = Image.fromarray((np.hstack([a, a, a]) * 255).astype(np.uint8))
    im = im.resize((3 * w // k, h), Image.LANCZOS).resize((3 * w, h), Image.BICUBIC)
    return np.asarray(im)[:, w:2 * w] / 255.0


# ------------------------------------------------------------------ cutout renderer
class Art:
    def __init__(self, w=1024, h=1024, bg=MAG):
        self.w, self.h, self.W, self.H = w, h, w * S, h * S
        self.rgb = np.empty((self.H, self.W, 3), np.float32)
        self.rgb[:] = bg

    def _mask(self, draw):
        im = Image.new("L", (self.W, self.H), 0)
        draw(ImageDraw.Draw(im))
        return np.asarray(im) > 127

    @staticmethod
    def _p(pts):
        return [(x * S, y * S) for x, y in pts]

    def m_poly(self, pts):
        return self._mask(lambda d: d.polygon(self._p(pts), fill=255))

    def m_ell(self, cx, cy, rx, ry):
        return self._mask(lambda d: d.ellipse([(cx - rx) * S, (cy - ry) * S, (cx + rx) * S, (cy + ry) * S], fill=255))

    def m_line(self, pts, w):
        def draw(d):
            d.line(self._p(pts), fill=255, width=int(w * S), joint="curve")
            for x, y in (pts[0], pts[-1]):
                d.ellipse([(x - w / 2) * S, (y - w / 2) * S, (x + w / 2) * S, (y + w / 2) * S], fill=255)
        return self._mask(draw)

    def put(self, m, col, ow=13, shade=0.8, band=0.2):
        """Outline, fill, then darken a crescent on the right side of the shape."""
        if ow:
            ys, xs = np.nonzero(m)
            pad = int(ow * S) + 2
            y0, y1 = max(ys.min() - pad, 0), min(ys.max() + pad + 1, self.H)
            x0, x1 = max(xs.min() - pad, 0), min(xs.max() + pad + 1, self.W)
            sub = m[y0:y1, x0:x1]
            ring = (ndimage.distance_transform_edt(~sub) <= ow * S) & ~sub
            self.rgb[y0:y1, x0:x1][ring] = INK
        self.rgb[m] = col
        if shade:
            xs = np.nonzero(m)[1]
            k = max(int((xs.max() - xs.min()) * band), 2)
            moved = np.zeros_like(m)
            moved[:, :-k] = m[:, k:]
            self.rgb[m & ~moved] = np.array(col, np.float32) * shade

    def ink(self, pts, w=6, col=INK):
        self.rgb[self.m_line(pts, w)] = col

    def dot(self, cx, cy, r, col=INK):
        self.rgb[self.m_ell(cx, cy, r, r)] = col

    def save(self, path, size=None):
        im = Image.fromarray(np.clip(self.rgb, 0, 255).astype(np.uint8)).resize(size or (self.w, self.h), Image.LANCZOS)
        im.save(path)


# diagonal frame: grip at bottom-left, working end at top-right
D, P = (math.sqrt(0.5), -math.sqrt(0.5)), (math.sqrt(0.5), math.sqrt(0.5))


def loc(o, u, v):
    return (o[0] + u * D[0] + v * P[0], o[1] + u * D[1] + v * P[1])


def locs(o, pts):
    return [loc(o, u, v) for u, v in pts]


def handle(a, o0, o1, w=40):
    a.put(a.m_line([o0, o1], w), WOOD, band=0.12)
    a.ink([loc(o0, 60, -6), loc(o0, 200, -6)], 4, np.array(WOOD) * 0.7)  # grain
    a.ink([loc(o1, -260, 6), loc(o1, -120, 6)], 4, np.array(WOOD) * 0.7)


# ------------------------------------------------------------------ props
def prop_shovel(a):
    g, h = (215, 815), (610, 420)
    handle(a, g, h)
    grip = locs(g, [(0, -24), (-70, -60), (-110, -56), (-110, 56), (-70, 60), (0, 24)])
    a.put(a.m_line(grip + [grip[0]], 24), WOOD_D, band=0.1)
    a.put(a.m_poly(locs(h, [(-30, -26), (60, -30), (60, 30), (-30, 26)])), STEEL)
    blade = locs(h, [(50, -70), (90, -125), (270, -120), (340, -60), (365, 0), (340, 60), (270, 120), (90, 125), (50, 70)])
    a.put(a.m_poly(blade), STEEL)
    a.ink(locs(h, [(110, -70), (300, -40)]), 7, (236, 240, 246))


def prop_pickaxe(a):
    g, h = (210, 830), (690, 350)
    handle(a, g, h, 44)
    ts = np.linspace(-1, 1, 41)
    top = [(55 + 30 * (1 - abs(t)) - 120 * t * t, 340 * t) for t in ts]
    bot = [(55 - 30 * (1 - abs(t)) - 120 * t * t, 340 * t) for t in ts[::-1]]
    a.put(a.m_poly(locs(h, top + bot)), STEEL)
    a.put(a.m_ell(*loc(h, 55, 0), 46, 46), (130, 138, 150))


def prop_spoon(a):
    g, h = (200, 830), (590, 440)
    a.put(a.m_poly(locs(g, [(0, -20), (550, -28), (550, 28), (0, 20)])), STEEL, band=0.12)
    th = np.linspace(0, 2 * math.pi, 60)
    a.put(a.m_poly(locs(h, [(150 + 170 * math.cos(t), 120 * math.sin(t)) for t in th])), STEEL)
    a.put(a.m_poly(locs(h, [(160 + 125 * math.cos(t), 80 * math.sin(t)) for t in th])), (150, 160, 174), ow=0, shade=0.85)
    a.ink(locs(h, [(90, -40), (200, -60)]), 8, (240, 244, 250))


def prop_hammer(a):
    g, h = (200, 830), (650, 380)
    handle(a, g, h, 46)
    a.put(a.m_poly(locs(h, [(-60, -70), (60, -70), (60, 40), (-60, 40)])), STEEL)
    a.put(a.m_poly(locs(h, [(-50, 30), (50, 30), (55, 180), (-55, 180)])), STEEL)
    claw = locs(h, [(45, -70), (30, -150), (-20, -230), (-75, -265), (-40, -200), (-35, -140), (-45, -70)])
    a.put(a.m_poly(claw), STEEL)
    a.ink(locs(h, [(5, -100), (-30, -210)]), 7)
    a.ink(locs(h, [(-40, 170), (40, 170)]), 7, (236, 240, 246))


def prop_lantern(a):
    body = (214, 118, 38)
    a.put(a.m_line([(370, 300), (390, 180), (512, 130), (634, 180), (654, 300)], 22), (60, 60, 66), shade=0)
    a.put(a.m_poly([(420, 260), (604, 260), (650, 330), (374, 330)]), body)
    a.put(a.m_ell(512, 255, 40, 26), body)
    a.put(a.m_ell(512, 555, 165, 215), (255, 224, 140), shade=0.88)
    a.put(a.m_ell(512, 590, 40, 70), (255, 170, 40), ow=0, shade=0)
    a.put(a.m_ell(512, 610, 22, 40), (255, 240, 180), ow=0, shade=0)
    for x in (400, 512, 624):
        a.ink([(x, 340), (x + (x - 512) * 0.15, 560), (x, 770)], 16, body)
    a.put(a.m_poly([(360, 760), (664, 760), (700, 870), (324, 870)]), body)
    a.ink([(450, 420), (430, 520)], 12, (255, 248, 220))


def prop_megaphone(a):
    o = (240, 790)
    a.put(a.m_poly(locs(o, [(0, -42), (540, -230), (540, 230), (0, 42)])), BRASS, band=0.15)
    a.put(a.m_poly(locs(o, [(-60, -36), (10, -40), (10, 40), (-60, 36)])), (60, 50, 46))
    th = np.linspace(0, 2 * math.pi, 60)
    a.put(a.m_poly(locs(o, [(540 + 55 * math.cos(t), 230 * math.sin(t)) for t in th])), (176, 128, 40), shade=0.85)
    a.put(a.m_poly(locs(o, [(545 + 35 * math.cos(t), 180 * math.sin(t)) for t in th])), (80, 58, 30), ow=0, shade=0)
    a.put(a.m_line(locs(o, [(140, 70), (150, 170), (240, 170)]), 30), (60, 50, 46), shade=0)
    a.ink(locs(o, [(80, -55), (480, -195)]), 8, (250, 220, 140))


def prop_paintbrush_yellow(a):
    g, h = (200, 830), (580, 450)
    a.put(a.m_poly(locs(g, [(0, -26), (540, -34), (540, 34), (0, 26)])), (200, 60, 48), band=0.12)
    a.put(a.m_poly(locs(h, [(-10, -44), (90, -50), (90, 50), (-10, 44)])), STEEL)
    yel = (252, 212, 40)
    a.put(a.m_poly(locs(h, [(90, -55), (240, -64), (300, -20), (310, 10), (290, 40), (240, 64), (90, 55)])), yel)
    for v in (-30, 0, 30):
        a.ink(locs(h, [(110, v), (230, v * 1.1)]), 5, (214, 170, 20))
    drip = loc(h, 250, 60)
    a.put(a.m_line([drip, (drip[0] + 10, drip[1] + 120)], 26), yel, shade=0.85)
    a.put(a.m_ell(drip[0] + 10, drip[1] + 140, 24, 30), yel, shade=0.85)


def prop_cane(a):
    col = (112, 64, 34)
    g, h = (240, 860), (690, 410)
    a.put(a.m_line([g, h], 30), col, band=0.12)
    arc = [loc(h, 60 + 90 * math.sin(t), -90 + 90 * math.cos(t)) for t in np.linspace(0, math.pi * 1.15, 30)]
    a.put(a.m_line([h, loc(h, 60, 0)] + arc, 30), col, band=0.12)
    a.put(a.m_poly(locs(h, [(-50, -22), (-10, -22), (-10, 22), (-50, 22)])), GOLD)
    a.put(a.m_poly(locs(g, [(-12, -18), (40, -18), (40, 18), (-12, 18)])), (40, 34, 30), shade=0)


def coin_face(a, cx, cy, r):
    a.put(a.m_ell(cx, cy, r, r), GOLD, band=0.14)
    a.put(a.m_ell(cx, cy, r * 0.78, r * 0.78), (234, 182, 40), ow=6, shade=0.9, band=0.1)
    pts = [(cx + (r * 0.45 if k % 2 == 0 else r * 0.2) * math.sin(k * math.pi / 5),
            cy - (r * 0.45 if k % 2 == 0 else r * 0.2) * math.cos(k * math.pi / 5)) for k in range(10)]
    a.put(a.m_poly(pts), (252, 222, 110), ow=5, shade=0)
    a.ink([(cx - r * 0.55, cy - r * 0.35), (cx - r * 0.35, cy - r * 0.6)], 10, (255, 240, 170))


def prop_coin(a):
    coin_face(a, 512, 512, 300)


def prop_coin_side(a):
    a.put(a.m_poly([(452, 220), (572, 220), (586, 260), (586, 764), (572, 804), (452, 804), (438, 764), (438, 260)]), GOLD, band=0.25)
    for y in range(250, 790, 26):
        a.ink([(452, y), (572, y)], 4, (196, 146, 24))


def prop_cashbox(a):
    green, dark = (70, 140, 82), (46, 102, 58)
    a.put(a.m_poly([(250, 250), (774, 250), (810, 470), (214, 470)]), dark)
    a.put(a.m_poly([(286, 290), (738, 290), (764, 450), (260, 450)]), (36, 70, 42), ow=0, shade=0)
    for k in range(4):
        x = 330 + 120 * k
        for j in range(4):
            a.put(a.m_ell(x, 440 - 26 * j, 52, 22), GOLD, ow=7, band=0.15)
    a.put(a.m_poly([(214, 470), (810, 470), (780, 800), (244, 800)]), green)
    a.put(a.m_poly([(470, 560), (554, 560), (554, 640), (470, 640)]), STEEL, ow=8)
    a.dot(512, 595, 12)


def prop_moneybag(a):
    a.put(a.m_ell(512, 630, 270, 255), TAN, band=0.18)
    a.put(a.m_poly([(430, 400), (594, 400), (680, 230), (600, 260), (512, 210), (424, 260), (344, 230)]), TAN)
    a.put(a.m_line([(410, 405), (614, 405)], 34), (130, 88, 40), band=0.1)
    for t in np.linspace(0.1, 0.9, 6):  # weave
        a.ink([(300 + 420 * t, 450), (290 + 440 * t, 840)], 3, (160, 122, 74))
    sx, sy = 512, 640
    a.ink([(sx + 70, sy - 95), (sx - 20, sy - 110), (sx - 75, sy - 70), (sx - 60, sy - 20), (sx, sy), (sx + 65, sy + 25),
           (sx + 75, sy + 75), (sx + 20, sy + 112), (sx - 75, sy + 95)], 30, (40, 96, 48))
    a.ink([(sx, sy - 150), (sx, sy + 150)], 24, (40, 96, 48))


def prop_nail(a):
    g = (240, 790)
    a.put(a.m_poly(locs(g, [(0, -16), (560, -16), (640, 0), (560, 16), (0, 16)])), STEEL, band=0.1)
    a.put(a.m_poly(locs(g, [(-30, -70), (12, -70), (12, 70), (-30, 70)])), (150, 160, 172))
    a.ink(locs(g, [(60, -6), (480, -6)]), 5, (236, 240, 246))


def prop_woodchip(a):
    a.put(a.m_poly([(250, 700), (330, 610), (520, 450), (700, 330), (800, 290), (760, 360), (640, 480), (470, 620), (320, 720)]),
          (214, 168, 108), band=0.15)
    for d in (-25, 0, 25):
        a.ink([(330, 690 + d * 0.5), (520, 535 + d), (740, 340 + d * 0.6)], 4, (160, 112, 62))


def prop_rake(a):
    g, h = (200, 830), (660, 370)
    handle(a, g, h, 40)
    a.put(a.m_poly(locs(h, [(-10, -230), (40, -230), (40, 230), (-10, 230)])), (120, 126, 138))
    for v in np.linspace(-205, 205, 7):
        a.put(a.m_poly(locs(h, [(35, v - 10), (150, v - 6), (165, v), (150, v + 6), (35, v + 10)])), (150, 158, 170), ow=8, band=0.1)


def prop_bucket(a):
    a.put(a.m_line([(300, 400), (330, 230), (512, 180), (694, 230), (724, 400)], 18), (70, 70, 78), shade=0)
    a.put(a.m_poly([(290, 400), (734, 400), (676, 840), (348, 840)]), STEEL, band=0.2)
    a.put(a.m_ell(512, 400, 222, 50), (196, 204, 214), shade=0)
    a.put(a.m_ell(512, 404, 196, 34), (110, 118, 130), ow=0, shade=0)
    for y, x0, x1 in ((560, 309, 715), (760, 334, 690)):
        a.ink([(x0, y), (x1, y)], 12, (130, 138, 150))
    a.ink([(360, 460), (390, 800)], 10, (230, 236, 244))


def sack_mask_head(a):
    burlap = (178, 140, 90)
    a.put(a.m_poly([(330, 300), (360, 170), (450, 120), (560, 150), (690, 200), (640, 290)]), (160, 124, 78))  # floppy top
    a.put(a.m_ell(512, 480, 310, 320), burlap, band=0.16)
    for t in np.linspace(0.08, 0.92, 9):
        a.ink([(240 + 544 * t, 200), (230 + 564 * t, 760)], 3, (150, 114, 70))
    for x in (400, 624):
        a.put(a.m_ell(x, 440, 58, 64), (30, 22, 16), ow=0, shade=0)
        for k in range(10):
            ang = 2 * math.pi * k / 10
            cx, cy = x + 78 * math.cos(ang), 440 + 84 * math.sin(ang)
            a.ink([(cx - 12 * math.sin(ang), cy + 12 * math.cos(ang)), (cx + 12 * math.sin(ang), cy - 12 * math.cos(ang))], 6)
    mouth = [(380, 640), (450, 615), (520, 650), (600, 618), (650, 645)]
    a.ink(mouth, 10)
    for x, y in mouth[:-1]:
        a.ink([(x + 20, y - 22), (x + 34, y + 22)], 6)
    a.put(a.m_poly([(250, 760), (774, 760), (740, 830), (284, 830)]), (164, 126, 80))
    a.put(a.m_line([(250, 775), (774, 775)], 30), (210, 180, 120), band=0.08)
    a.put(a.m_line([(600, 785), (630, 900)], 22), (210, 180, 120), shade=0)
    a.put(a.m_line([(640, 785), (690, 890)], 22), (210, 180, 120), shade=0)


def sack_mask_hand(a):
    burlap = (178, 140, 90)
    a.put(a.m_poly([(470, 140), (560, 150), (600, 260), (720, 520), (760, 760), (640, 880), (480, 900), (330, 830), (290, 640), (380, 420), (440, 260)]),
          burlap, band=0.16)
    for pts in ([(470, 180), (420, 420), (380, 700)], [(540, 200), (580, 460), (640, 760)], [(500, 300), (520, 600), (500, 860)]):
        a.ink(pts, 6, (130, 98, 60))
    for x, y in ((450, 560), (580, 590)):
        a.put(a.m_ell(x, y, 38, 26), (30, 22, 16), ow=0, shade=0)
    a.ink([(430, 720), (480, 700), (530, 725), (580, 705)], 8)
    a.put(a.m_ell(510, 130, 40, 34), (164, 126, 80))


# ------------------------------------------------------------------ sprites (hand-painted, front view)
def tex_sunflower_head(a, rng):
    for ring, (r, n, col) in enumerate(((330, 22, (236, 168, 20)), (300, 22, (252, 204, 44)))):
        for k in range(n):
            t = 2 * math.pi * (k + 0.5 * ring) / n
            tip = (512 + (r + 60) * math.cos(t), 512 + (r + 60) * math.sin(t))
            l = (512 + 200 * math.cos(t - 0.16), 512 + 200 * math.sin(t - 0.16))
            rr = (512 + 200 * math.cos(t + 0.16), 512 + 200 * math.sin(t + 0.16))
            mid1 = (512 + r * 0.8 * math.cos(t - 0.12), 512 + r * 0.8 * math.sin(t - 0.12))
            mid2 = (512 + r * 0.8 * math.cos(t + 0.12), 512 + r * 0.8 * math.sin(t + 0.12))
            a.put(a.m_poly([l, mid1, tip, mid2, rr]), col, ow=5, shade=0.88, band=0.3)
    a.put(a.m_ell(512, 512, 230, 230), (110, 62, 24), ow=7, band=0.14)
    a.put(a.m_ell(512, 512, 150, 150), (84, 46, 18), ow=0, shade=0)
    gold = math.pi * (3 - math.sqrt(5))
    for i in range(260):
        r, t = 215 * math.sqrt(i / 260), i * gold
        a.dot(512 + r * math.cos(t), 512 + r * math.sin(t), 7, (52, 28, 10) if i % 3 else (150, 96, 40))


def tex_leaf(a, rng):
    ts = np.linspace(0, 1, 40)
    pts = [(512 + 290 * math.sin(math.pi * t) ** 0.9 * s, 930 - 820 * t) for s, tt in ((1, ts), (-1, ts[::-1])) for t in tt]
    a.put(a.m_poly(pts), (86, 162, 60), ow=6, band=0.25)
    a.ink([(512, 920), (512, 140)], 12, (52, 112, 38))
    for y in np.linspace(780, 260, 7):
        w = 250 * math.sin(math.pi * (930 - y) / 820)
        a.ink([(512, y), (512 - w * 0.8, y - 90)], 6, (60, 124, 44))
        a.ink([(512, y), (512 + w * 0.8, y - 90)], 6, (60, 124, 44))


def tuft(a, rng, cols):
    for k in range(22):
        x = 512 + np.clip(rng.normal(0, 80), -170, 170)
        lean = np.clip(rng.normal(0, 0.25) + (x - 512) / 400, -0.7, 0.7)
        hgt = rng.uniform(420, 720)
        tip = (x + lean * hgt * 0.6, 920 - hgt)
        mid = (x + lean * hgt * 0.25 + 8, 920 - hgt * 0.55)
        col = cols[k % len(cols)]
        a.put(a.m_poly([(x - 22, 925), mid, tip, (x + 22, 925)]), col, ow=4, shade=0.82, band=0.35)


def tex_grass_tuft(a, rng):
    tuft(a, rng, [(84, 156, 52), (106, 178, 62), (70, 136, 44)])


def tex_dead_grass_tuft(a, rng):
    tuft(a, rng, [(226, 214, 176), (204, 188, 144), (238, 230, 200)])


# ------------------------------------------------------------------ tileable textures
def wrap_draw(img, fn, x, y, r):
    """Call fn(draw, x, y) at every wrapped copy that touches the tile."""
    W, H = img.size
    d = ImageDraw.Draw(img)
    for dx in (-W, 0, W):
        for dy in (-H, 0, H):
            if -r <= x + dx <= W + r and -r <= y + dy <= H + r:
                fn(d, x + dx, y + dy)


def pebbles(img, rng, n, cols, rmin, rmax):
    for _ in range(n):
        x, y, r = rng.random() * img.size[0], rng.random() * img.size[1], rng.uniform(rmin, rmax)
        col = tuple(int(c) for c in cols[rng.integers(len(cols))])
        ry = r * rng.uniform(0.6, 1.0)

        def fn(d, X, Y, r=r, ry=ry, col=col):
            d.ellipse([X - r + 2, Y - ry + 4, X + r + 2, Y + ry + 4], fill=tuple(int(c * 0.6) for c in col))
            d.ellipse([X - r, Y - ry, X + r, Y + ry], fill=col)
            d.ellipse([X - r * 0.5, Y - ry * 0.6, X, Y - ry * 0.1], fill=tuple(min(255, int(c * 1.18)) for c in col))
        wrap_draw(img, fn, x, y, r + 6)


def finish(rgb, N, seed):
    fine = noise((N, N), N // 6, seed + 11)
    return Image.fromarray(np.clip(rgb * (0.93 + 0.14 * fine[..., None]), 0, 255).astype(np.uint8))


def tex_cracked_earth(N, seed, rng):
    edge, cell = voronoi(N, 90, seed)
    shade = rng.random(cell.max() + 1)[cell]
    base = noise((N, N), 6, seed)
    rgb = mix((190, 140, 84), (218, 172, 110), 0.55 * shade + 0.45 * base)
    k = edge / (N * 0.012)
    rgb *= (0.9 + 0.1 * np.clip(k, 0, 1))[..., None]  # plates darken toward the cracks
    crack = np.clip(1.6 - k * 1.6, 0, 1) * np.clip(0.6 + noise((N, N), 30, seed + 2), 0, 1)
    rgb = rgb * (1 - crack[..., None]) + np.array((92, 58, 32), float) * crack[..., None]
    img = finish(rgb, N, seed)
    pebbles(img, rng, 70, [(150, 120, 90), (176, 150, 116), (128, 104, 80)], 6, 16)
    return img


def tex_grass(N, seed, rng):
    rgb = mix((70, 134, 48), (132, 188, 66), 0.6 * noise((N, N), 5, seed) + 0.4 * noise((N, N), 40, seed + 1))
    img = finish(rgb, N, seed)
    cols = [(60, 118, 40), (96, 160, 56), (128, 192, 72), (84, 146, 50)]
    for _ in range(int(N * N / 260)):
        x, y = rng.random() * N, rng.random() * N
        ln, ang = rng.uniform(14, 30), rng.normal(-math.pi / 2, 0.5)
        col = cols[rng.integers(len(cols))]

        def fn(d, X, Y, ln=ln, ang=ang, col=col):
            d.line([(X, Y), (X + ln * math.cos(ang), Y + ln * math.sin(ang))], fill=col, width=3)
        wrap_draw(img, fn, x, y, 32)
    return img


def tex_plaster_white(N, seed, rng):
    rgb = mix((226, 220, 206), (248, 244, 236), 0.7 * noise((N, N), 5, seed) + 0.3 * noise((N, N), 60, seed + 1))
    img = finish(rgb, N, seed)
    pebbles(img, rng, 400, [(214, 206, 192), (236, 230, 220)], 2, 5)
    return img


def tex_dirt_path(N, seed, rng):
    rgb = mix((168, 128, 82), (204, 166, 116), 0.5 * noise((N, N), 6, seed) + 0.5 * noise((N, N), 50, seed + 5))
    img = finish(rgb, N, seed)
    pebbles(img, rng, 260, [(150, 128, 104), (190, 170, 140), (120, 96, 72)], 5, 14)
    return img


def tex_tilled_soil(N, seed, rng):
    rgb = mix((86, 52, 30), (132, 86, 50), 0.5 * noise((N, N), 6, seed) + 0.5 * noise((N, N), 40, seed + 5))
    img = finish(rgb, N, seed)
    pebbles(img, rng, 160, [(70, 44, 26), (110, 74, 44)], 5, 12)
    return img


def tex_cobblestone(N, seed, rng):
    edge, cell = voronoi(N, 70, seed)
    tone = rng.random(cell.max() + 1)[cell]
    dome = np.clip(edge / (N * 0.045), 0, 1) ** 0.5
    stone = mix((128, 126, 122), (180, 174, 164), 0.85 * tone + 0.15 * noise((N, N), 60, seed + 1))
    lit = 0.5 + 0.6 * dome  # rounded stones: darker toward the joints
    gap = np.clip(1.5 - edge / (N * 0.006), 0, 1)
    rgb = stone * lit[..., None]
    rgb = rgb * (1 - gap[..., None]) + np.array((72, 64, 54), float) * gap[..., None]
    return finish(rgb, N, seed)


def rows_cols(N, rows, cols, stagger=True):
    ys, xs = np.mgrid[0:N, 0:N].astype(np.float32)
    rh, cw = N / rows, N / cols
    row = (ys // rh).astype(int)
    shift = (row % 2) * cw / 2 if stagger else 0
    xx = (xs + shift) % N
    col = (xx // cw).astype(int) % cols
    return row % rows, col, (ys % rh) / rh, (xx % cw) / cw


def tex_red_brick(N, seed, rng):
    row, col, fy, fx = rows_cols(N, 16, 8)
    tone = rng.random((16, 8))[row, col]
    rgb = mix((160, 66, 46), (204, 104, 70), 0.7 * tone + 0.3 * noise((N, N), 40, seed + 2))
    bevel = np.minimum(np.minimum(fy, 1 - fy) * 4, np.minimum(fx, 1 - fx) * 8)
    rgb *= (0.82 + 0.18 * np.clip(bevel, 0, 1))[..., None]
    mortar = (fy < 0.1) | (fx < 0.045)
    rgb[mortar] = (214, 202, 184)
    return finish(rgb, N, seed)


def tex_roof_tiles_grey(N, seed, rng):
    rows, cols = 12, 10
    row, col, fy, fx = rows_cols(N, rows, cols)
    tone = rng.random((rows, cols))[row, col]
    rgb = mix((104, 112, 126), (152, 160, 174), 0.7 * tone + 0.3 * noise((N, N), 40, seed + 2))
    rgb *= (0.7 + 0.35 * fy)[..., None]  # each row darker under the row above
    round_bottom = fy > 1 - 0.18 * (1 - (2 * fx - 1) ** 2)  # rounded lower edge
    rgb[round_bottom] *= 0.55
    rgb[fx < 0.03] = (60, 64, 76)
    return finish(rgb, N, seed)


def boards(N, seed, rng, n, vertical, c0, c1, seam):
    grain = stretch_x(noise((N, N), N // 10, seed + 7), 14)  # grain runs along x
    ys, xs = np.mgrid[0:N, 0:N]
    across = xs if vertical else ys
    along = ys if vertical else xs
    g = grain.T if vertical else grain
    board = (across // (N / n)).astype(int)
    seg = ((along + rng.random(n)[board] * N) // (N / 2)).astype(int)  # staggered end joints, 2 per tile
    tone = rng.random((n, 2))[board, seg % 2]  # % 2 so the piece cut by the tile edge keeps one colour
    rgb = mix(c0, c1, np.clip(0.45 * tone + 0.75 * g - 0.1, 0, 1))
    fa = (across % (N / n)) / (N / n)
    rgb *= (0.86 + 0.14 * np.clip(np.minimum(fa, 1 - fa) * 10, 0, 1))[..., None]
    rgb[fa < 0.012] = seam
    joint = ((along + rng.random(n)[board] * N) % (N / 2)) < 4
    rgb[joint] = seam
    return rgb


def tex_wood_planks(N, seed, rng):
    rgb = boards(N, seed, rng, 8, False, (164, 106, 52), (214, 156, 88), (66, 40, 22))
    img = finish(rgb, N, seed)
    for _ in range(10):  # knots
        x, y, r = rng.random() * N, rng.random() * N, rng.uniform(10, 22)

        def fn(d, X, Y, r=r):
            d.ellipse([X - r * 1.6, Y - r, X + r * 1.6, Y + r], fill=(130, 82, 40))
            d.ellipse([X - r * 0.8, Y - r * 0.5, X + r * 0.8, Y + r * 0.5], fill=(96, 58, 28))
        wrap_draw(img, fn, x, y, 40)
    return img


def tex_barn_boards_red(N, seed, rng):
    rgb = boards(N, seed, rng, 8, True, (140, 42, 32), (186, 66, 48), (60, 20, 16))
    wash = np.clip(noise((N, N), 8, seed + 9) * 1.6 - 0.75, 0, 1) * 0.55  # white-washed wear
    streak = stretch_x(noise((N, N), N // 8, seed + 4), 16).T  # wear streaks run down the boards
    wash *= np.clip(streak * 1.5 - 0.3, 0, 1)
    rgb = rgb * (1 - wash[..., None]) + np.array((232, 220, 206), float) * wash[..., None]
    return finish(rgb, N, seed)


def tex_sign_wood_blank(N, seed, rng):
    W, H = 2048, 1280
    rgb = boards(W, seed, rng, 3, False, (84, 54, 32), (122, 82, 50), (36, 22, 14))
    img = finish(rgb, W, seed).resize((W, H), Image.LANCZOS)
    d = ImageDraw.Draw(img)
    for i, w in enumerate((70, 52)):
        d.rectangle([i * 8, i * 8, W - 1 - i * 8, H - 1 - i * 8], outline=(54, 34, 20) if i == 0 else (70, 46, 28), width=w)
    for x in (120, W - 120):
        for y in (120, H - 120):
            d.ellipse([x - 26, y - 26, x + 26, y + 26], fill=(70, 72, 78), outline=(24, 24, 28), width=6)
            d.ellipse([x - 12, y - 14, x + 2, y - 2], fill=(140, 142, 150))
    return img


CUTOUTS = [prop_shovel, prop_pickaxe, prop_spoon, prop_hammer, prop_lantern, prop_megaphone, prop_paintbrush_yellow, prop_cane,
           prop_coin, prop_coin_side, prop_cashbox, prop_moneybag, prop_nail, prop_woodchip, prop_rake, prop_bucket,
           sack_mask_head, sack_mask_hand]
SPRITES = [tex_sunflower_head, tex_leaf, tex_grass_tuft, tex_dead_grass_tuft]
TEXTURES = [tex_cracked_earth, tex_tilled_soil, tex_grass, tex_roof_tiles_grey, tex_plaster_white, tex_wood_planks, tex_red_brick,
            tex_barn_boards_red, tex_cobblestone, tex_dirt_path, tex_sign_wood_blank]
DRAWERS = {fn.__name__: fn for fn in CUTOUTS + SPRITES + TEXTURES}
SEAM_LIMIT = 1.05  # seamed boards measured 1.07-1.98, clean textures <= 0.97 (red brick, mortar on the edge)


def seam_ratio(img):
    """How much the colour jumps across the wrap edge, relative to the worst jump inside the tile (both axes)."""
    a = np.asarray(img.convert("RGB"), np.float32)
    worst = 0.0
    for t in (a, a.transpose(1, 0, 2)):
        for w in (16, 64):
            m = ndimage.uniform_filter1d(t, w, axis=1, mode="wrap")
            d = np.abs(np.roll(m, -(w // 2), 1) - np.roll(m, w // 2, 1)).mean(axis=(0, 2))
            worst = max(worst, d[0] / d[w:-w].max())
    return worst


def render(name, path):
    """Draw one library asset to path."""
    fn = DRAWERS[name]
    seed = zlib.crc32(name.encode()) % 100000
    rng = np.random.default_rng(seed)
    if fn in TEXTURES:
        img = fn(2048, seed, rng)
        if fn is not tex_sign_wood_blank and seam_ratio(img) > SEAM_LIMIT:
            raise ValueError(f"{name} does not tile: seam ratio {seam_ratio(img):.2f} > {SEAM_LIMIT}")
        img.save(path)
    else:
        a = Art()
        fn(a) if fn in CUTOUTS else fn(a, rng)
        a.save(path)


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("--ids", nargs="*", help="redraw these (default: only the missing files)")
    ap.add_argument("--out", default="assets_src/v4/lib/raw")
    args = ap.parse_args()
    os.makedirs(args.out, exist_ok=True)
    for name in args.ids or DRAWERS:
        path = os.path.join(args.out, name + ".png")
        if not args.ids and os.path.exists(path):
            continue
        render(name, path)
        print("wrote", path)


if __name__ == "__main__":
    main()
