"""Drawn in code, nothing generated: the cast's four torsos, the Sorting Hat (four faces: shut, peeking down, talking
small, yelling) into <parts>, and the wand, katta, dumbbell and rejected letter as raw props on magenta into <raw>.
Same units and helpers as light_demo/draw_parts.py.
Run: docker compose run --rm remotion python3 assets_src/v4/voldemort_in_mirzapur/draw_parts.py \
       assets_src/v4/voldemort_in_mirzapur/parts assets_src/v4/voldemort_in_mirzapur/raw"""
import json
import os
import sys

import numpy as np
from PIL import Image, ImageChops, ImageDraw
from scipy import ndimage
from scipy.interpolate import splev, splprep

PARTS, RAW = sys.argv[1], sys.argv[2]
SS = 4
INK = (28, 22, 34, 255)
KEY = (255, 0, 255, 255)


def curve(pts, closed=False, n=240):
    p = np.array(pts + pts[:1] if closed else pts, float).T
    tck, _ = splprep(p, s=0, per=closed, k=min(3, p.shape[1] - 1))
    return [tuple(q) for q in np.array(splev(np.linspace(0, 1, n), tck)).T]


def save(img, path):
    img.resize((img.width // SS, img.height // SS), Image.LANCZOS).save(path)


class Pen:
    """draw in units; at(x, y) -> units maps a point first (the diagonal props turn by 45 degrees)"""
    def __init__(self, img, at=lambda x, y: (x, y)):
        self.d, self.at = ImageDraw.Draw(img), at

    def p(self, pts):
        return [tuple(v * SS for v in self.at(x, y)) for x, y in pts]

    def line(self, pts, w=4, c=INK):
        self.d.line(self.p(pts), fill=c, width=int(w * SS), joint="curve")

    def poly(self, pts, c, ink=4):
        self.d.polygon(self.p(pts), fill=c)
        if ink:
            self.line(pts + pts[:2], ink)

    def dot(self, x, y, r, c, ink=2):
        self.poly([(x + r * np.cos(a), y + r * np.sin(a)) for a in np.linspace(0, 2 * np.pi, 40)], c, ink)


# ---------------------------------------------------------------- torsos (400 x 730 units, the can outline)
W, H, CX = 400, 730, 200


def mirror(pts):
    return [(2 * CX - x, y) for x, y in pts]


BOTH = (lambda p: p, mirror)


def torso(name, paint):
    img = Image.new("RGBA", (W * SS, H * SS))
    L, R = 20, 380
    body = (curve([(112, 44), (62, 56), (30, 78), (L, 120)], n=40) + curve([(L, 120), (L, 400), (L + 3, 640), (36, 690), (80, 708)], n=80)
            + curve([(80, 708), (CX, 714), (320, 708)], n=30) + curve([(320, 708), (364, 690), (R - 3, 640), (R, 400), (R, 120)], n=80)
            + curve([(R, 120), (370, 78), (338, 56), (288, 44)], n=40) + curve([(288, 44), (CX, 78), (112, 44)], n=40))
    mask = Image.new("L", img.size)
    ImageDraw.Draw(mask).polygon([(x * SS, y * SS) for x, y in body], fill=255)
    pen = Pen(img)
    paint(pen)
    img.putalpha(ImageChops.multiply(img.getchannel("A"), mask))
    Pen(img).line(body + body[:2], 6)
    save(img, os.path.join(PARTS, f"torso_{name}.png"))


def fill(pen, c):
    pen.d.rectangle([0, 0, W * SS, H * SS], fill=c)


def robe_dark_lord(pen):
    fill(pen, (38, 46, 46, 255))
    pen.poly([(128, 30), (CX - 34, 730), (CX + 34, 730), (272, 30)], (24, 29, 31, 255), 3)       # the under-robe
    for s in BOTH:
        pen.poly(s([(60, 40), (112, 34), (CX - 10, 250), (CX - 22, 420), (120, 250)]), (56, 68, 66, 255), 4)   # wrapped collar
        for x0, x1 in ((58, 46), (96, 84), (134, 128)):                                         # long falling folds
            pen.line(s(curve([(x0 + 14, 300), (x0 + 2, 480), (x1, 716)], n=40)), 4, (20, 26, 27, 255))
        pen.line(s(curve([(44, 160), (38, 330), (40, 520)], n=40)), 4, (64, 78, 76, 255))
    pen.line(curve([(CX, 110), (CX - 4, 400), (CX, 716)], n=40), 3, (46, 56, 56, 255))
    torn = [(20, 712)] + [(20 + 24 * k, 712 - (34 if k % 2 else 8) - 6 * (k % 3)) for k in range(1, 15)] + [(380, 712), (380, 740), (20, 740)]
    pen.poly(torn, (20, 25, 27, 255), 3)                                                         # a frayed hem, painted


def robe_dark_lord_back(pen):
    """the same robe from behind: a collar band, a back seam, long folds"""
    fill(pen, (38, 46, 46, 255))
    pen.poly(curve([(90, 20), (110, 96), (CX, 122), (290, 96), (310, 20)], n=50), (56, 68, 66, 255), 4)
    pen.line(curve([(CX, 124), (CX + 4, 420), (CX, 716)], n=40), 4, (20, 26, 27, 255))
    for s in BOTH:
        for x0, x1 in ((150, 160), (104, 108), (62, 50)):
            pen.line(s(curve([(x0, 190), (x0 - 4, 440), (x1, 716)], n=40)), 4, (20, 26, 27, 255))
        pen.line(s(curve([(128, 170), (124, 340), (130, 560)], n=40)), 4, (64, 78, 76, 255))
    torn = [(20, 712)] + [(20 + 24 * k, 712 - (34 if k % 2 else 8) - 6 * (k % 3)) for k in range(1, 15)] + [(380, 712), (380, 740), (20, 740)]
    pen.poly(torn, (20, 25, 27, 255), 3)


def vest_gym_chain(pen):
    fill(pen, (200, 150, 112, 255))                                                              # bare shoulders: his skin
    for s in BOTH:
        pen.line(s(curve([(30, 168), (70, 190), (96, 176)], n=30)), 4, (158, 110, 80, 255))      # deltoid edge
    vest, dark = (44, 78, 104, 255), (28, 54, 76, 255)
    half = curve([(84, 30), (92, 130), (70, 210), (14, 262)], n=60)
    neck = curve([(136, 30), (150, 130), (CX, 190), (250, 130), (264, 30)], n=60)
    pen.poly(half + [(14, 580), (386, 580)] + mirror(half)[::-1] + neck[::-1], vest, 5)
    for s in BOTH:
        pen.line([(x + (7 if s is BOTH[0] else -7), y) for x, y in s(half)], 5, dark)
    pen.line([(x, y + 9) for x, y in neck], 5, dark)
    pen.line(curve([(96, 306), (150, 330), (CX - 8, 312)], n=30), 4, dark)                       # chest
    pen.line(curve([(CX + 8, 312), (250, 330), (304, 306)], n=30), 4, dark)
    pen.line([(CX, 250), (CX, 330)], 4, dark)
    for y in (420, 490):
        pen.line(curve([(140, y), (CX, y + 10), (260, y)], n=30), 3, dark)
    for x, y in curve([(128, 40), (140, 150), (CX, 232), (260, 150), (272, 40)], n=23):           # a thick gold chain
        pen.dot(x, y, 9, (242, 190, 52, 255), 3)
    pen.poly([(14, 574), (386, 574), (386, 740), (14, 740)], (70, 72, 80, 255), 5)                # track pants
    pen.poly([(14, 574), (386, 574), (386, 608), (14, 608)], (48, 50, 58, 255), 3)
    for s in BOTH:
        pen.line(s([(CX - 10, 600), (CX - 20, 662)]), 4, (236, 232, 224, 255))
        pen.line(s([(50, 610), (54, 720)]), 9, (236, 232, 224, 255))
    pen.line([(CX, 610), (CX, 720)], 3)


def shirt_munna_print(pen):
    fill(pen, (150, 34, 48, 255))
    gold, leaf = (240, 182, 66, 255), (32, 110, 104, 255)
    for r, y in enumerate(range(96, 640, 82)):                                                   # a loud flower print
        for x in range(44 + 46 * (r % 2), 400, 92):
            for a in np.arange(5) * 2 * np.pi / 5 + r:
                pen.dot(x + 15 * np.cos(a), y + 15 * np.sin(a), 10, gold, 0)
            pen.dot(x, y, 7, (250, 238, 206, 255), 0)
            pen.poly([(x + 24, y + 26), (x + 46, y + 22), (x + 34, y + 42)], leaf, 0)
    pen.poly([(104, 20), (CX, 330), (296, 20)], (216, 172, 134, 255), 4)                          # open to the chest: his skin
    pen.line(curve([(126, 40), (158, 160), (CX, 214), (242, 160), (274, 40)], n=50), 6, (240, 200, 96, 255))
    pen.poly([(CX, 210), (CX + 13, 228), (CX, 250), (CX - 13, 228)], (240, 200, 96, 255), 3)
    for s in BOTH:
        pen.poly(s([(112, 20), (64, 46), (74, 176), (126, 132), (CX - 34, 216)]), (184, 48, 60, 255), 4)   # wide collar points
    pen.line([(CX, 330), (CX, 640)], 4)
    for y in (380, 460, 540):
        pen.dot(CX + 13, y, 7, (250, 238, 206, 255))
    pen.poly([(14, 626), (386, 626), (386, 740), (14, 740)], (46, 58, 90, 255), 5)                # jeans and belt
    pen.poly([(14, 626), (386, 626), (386, 660), (14, 660)], (62, 42, 32, 255), 3)
    pen.poly([(CX - 26, 622), (CX + 26, 622), (CX + 26, 664), (CX - 26, 664)], (240, 200, 96, 255), 4)
    pen.line([(CX, 664), (CX, 720)], 3)


def kurta_shawl(pen):
    fill(pen, (236, 224, 198, 255))
    crease = (200, 184, 152, 255)
    pen.poly([(CX - 22, 60), (CX + 22, 60), (CX + 22, 330), (CX, 346), (CX - 22, 330)], (246, 236, 214, 255), 3)   # placket
    for y in (130, 200, 270):
        pen.dot(CX, y, 7, (150, 104, 52, 255))
    for s in BOTH:
        pen.poly(s([(CX - 3, 94), (CX - 4, 70), (110, 34), (96, 58)]), (246, 236, 214, 255), 4)   # band collar
    for x in (250, 300, 340):
        pen.line(curve([(x, 420), (x + 6, 560), (x + 2, 716)], n=30), 3, crease)
    shawl, dark, gold = (104, 44, 40, 255), (78, 30, 30, 255), (224, 172, 70, 255)
    edge = curve([(150, 30), (166, 180), (150, 420), (170, 730)], n=80)                           # the shawl over one shoulder
    pen.poly([(0, 20)] + edge + [(0, 730)], shawl, 5)
    for k in (44, 88, 122):
        pen.line(curve([(150 - k, 60), (158 - k, 240), (140 - k, 480), (156 - k, 720)], n=50), 4, dark)
    pen.line([(x - 15, y) for x, y in edge], 18, gold)                                            # woven gold border
    for x, y in edge[4::7]:
        pen.poly([(x - 15, y - 8), (x - 8, y), (x - 15, y + 8), (x - 22, y)], shawl, 0)
    back = curve([(290, 30), (336, 70), (356, 190), (366, 420), (364, 730)], n=60)               # its other end, behind the arm
    pen.poly(back + [(400, 730), (400, 20)], shawl, 5)
    pen.line([(x + 9, y) for x, y in back], 9, gold)


# ---------------------------------------------------------------- the Sorting Hat (head radius 260, centre CXH, CYH)
RH, WH, HH, CXH, CYH = 260, 1060, 900, 530, 690


def hat_sorting(name, eyes="calm", mouth=0.0):
    """a tall patched leather wizard hat with a face in its creases; mouth 0 (a shut seam) .. 1 (a yell)"""
    img = Image.new("RGBA", (WH * SS, HH * SS))
    pen = Pen(img, lambda x, y: (CXH + x * RH, CYH + y * RH))
    hide, dark, light = (122, 84, 52, 255), (84, 54, 34, 255), (156, 112, 70, 255)
    crown = curve([(-1.0, -0.50), (-0.90, -0.92), (-0.80, -1.20), (-0.64, -1.62), (-0.34, -2.04), (0.10, -2.36), (0.62, -2.42), (0.98, -2.10),
                   (1.04, -1.86)], n=120) + curve([(1.04, -1.86), (0.74, -2.00), (0.52, -1.84), (0.60, -1.50), (0.80, -1.16), (0.90, -0.86), (1.0, -0.50)], n=100)
    brim = curve([(-1.02, -0.66), (-1.50, -0.60), (-1.80, -0.38), (-1.52, -0.20), (-0.80, -0.22), (0.0, -0.28), (0.80, -0.20), (1.50, -0.22),
                  (1.82, -0.44), (1.48, -0.64), (1.02, -0.66), (0.0, -0.56)], closed=True)
    pen.poly(crown, hide, 5)
    pen.poly(brim, light, 5)
    pen.line(curve([(-1.0, -0.62), (-0.5, -0.50), (0.0, -0.47), (0.5, -0.50), (1.0, -0.62)], n=50), 9, dark)
    # crumples where the cone folds over, and a stitched patch
    for pts in ([(0.50, -1.82), (0.24, -1.92), (0.02, -1.86)], [(0.56, -1.96), (0.40, -2.14), (0.18, -2.18)], [(-0.60, -1.60), (-0.40, -1.68), (-0.22, -1.62)]):
        pen.line(curve(pts, n=30), 6, dark)
    pen.poly([(-0.24, -2.04), (0.06, -2.12), (0.12, -1.84), (-0.16, -1.78)], (146, 120, 66, 255), 4)
    for t in np.linspace(0.12, 0.88, 4):
        for (ax, ay), (bx, by), nx, ny in (((-0.24, -2.04), (0.06, -2.12), 0, 0.06), ((-0.16, -1.78), (0.12, -1.84), 0, 0.06)):
            x, y = ax + (bx - ax) * t, ay + (by - ay) * t
            pen.line([(x - nx, y - ny), (x + nx, y + ny)], 4)
    # the face: two brow folds, eyes as dark creases, a torn mouth above the brim
    for s in (-1, 1):
        lift = {"calm": 0.0, "peek": -0.06, "wide": -0.14}[eyes]
        brow = curve([(s * 0.12, -1.30 + lift * 0.4), (s * 0.32, -1.46 + lift), (s * 0.60, -1.36 + lift)], n=30)
        pen.line(brow, 15, dark)
        open_ = {"calm": 0.07, "peek": 0.12, "wide": 0.18}[eyes]
        eye = [(s * 0.35 + 0.19 * np.cos(a), -1.15 + open_ * np.sin(a)) for a in np.linspace(0, 2 * np.pi, 40)]
        pen.poly(eye, (30, 20, 18, 255), 5)
        gy = {"calm": -1.14, "peek": -1.08, "wide": -1.16}[eyes]                                  # a lit slit: where it looks
        pen.dot(s * 0.35, gy, {"calm": 0.045, "peek": 0.05, "wide": 0.07}[eyes], (250, 214, 110, 255), 0)
    pen.line(curve([(-0.07, -1.10), (-0.10, -0.98), (0.02, -0.95)], n=20), 7, dark)               # nose crease
    top, low = -0.80 - 0.04 * mouth, -0.76 + 0.20 * mouth
    w = 0.60 - 0.10 * mouth
    rip = curve([(-w, -0.80), (-0.3, top - 0.03), (0.0, top + 0.02), (0.3, top - 0.03), (w, -0.80)], n=50)
    if mouth > 0:
        pen.poly(rip + curve([(w, -0.80), (0.34, low), (0.0, low + 0.03), (-0.34, low), (-w, -0.80)], n=50), (34, 14, 16, 255), 7)
        for x in (-0.30, -0.06, 0.20):                                                           # torn threads for teeth
            pen.poly([(x, top), (x + 0.12, top), (x + 0.06, top + 0.07 + 0.03 * mouth)], light, 2)
    else:
        pen.line(rip, 11, (34, 14, 16, 255))
    m = np.asarray(img.getchannel("A")) > 127
    dist = ndimage.distance_transform_edt(m)
    img.paste(Image.new("RGBA", img.size, INK), mask=Image.fromarray(((dist > 0) & (dist <= 7 * SS)).astype(np.uint8) * 255))
    save(img, os.path.join(PARTS, f"hw_{name}.png"))
    meta_path = os.path.join(PARTS, "headwear.json")
    meta = json.load(open(meta_path)) if os.path.exists(meta_path) else {}
    up = 0.12                                                                                   # sits this much higher: tilted, the brim clears his eye
    meta[name] = {"cx": CXH, "cy": CYH + up * RH, "r": RH, "brim": -0.28 - up}
    json.dump(meta, open(meta_path, "w"), indent=1)


# ---------------------------------------------------------------- props (1024 x 1024 on magenta)
def prop(name, paint, diagonal=False):
    """diagonal: drawn along +x from the grip end (x -600) to the working end (x 600), turned to run bottom-left to top-right"""
    img = Image.new("RGBA", (1024 * SS, 1024 * SS), KEY)
    c = np.sqrt(0.5)
    paint(Pen(img, (lambda x, y: (512 + c * (x + y), 512 + c * (y - x))) if diagonal else (lambda x, y: (512 + x, 512 + y))))
    save(img, os.path.join(RAW, f"{name}.png"))


def wand(pen):
    bone, shade = (236, 228, 204, 255), (196, 182, 150, 255)
    edge = [(-470, 38), (-380, 34), (-340, 50), (-290, 34), (-120, 31), (-90, 40), (-60, 30), (130, 25), (160, 33), (190, 24), (420, 17), (600, 9)]
    top, low = curve([(x, -h) for x, h in edge], n=160), curve([(x, h) for x, h in edge], n=160)
    hook = curve([(-470, -30), (-560, -34), (-610, 20), (-590, 96), (-520, 130), (-470, 104)], n=60)     # the hooked handle
    inner = curve([(-470, 104), (-520, 92), (-548, 60), (-540, 30), (-470, 30)], n=40)
    pen.poly(top[::-1] + hook + inner + low, bone, 11)
    pen.line(curve([(-450, 12), (-200, 8), (200, 4), (520, 1)], n=40), 8, shade)
    for x, h in ((-380, 34), (-290, 34), (-75, 34), (160, 31)):
        pen.line(curve([(x - 4, -h), (x + 6, 0), (x - 4, h)], n=16), 7, (120, 104, 84, 255))


def katta(pen):
    at = pen.at
    pen.at = lambda x, y: at(x + 20, y - 60)
    steel, dark, wood = (142, 146, 152, 255), (96, 100, 108, 255), (136, 84, 48, 255)
    grip = curve([(-250, -60), (-330, 20), (-400, 190), (-420, 290), (-330, 330), (-260, 300), (-210, 170), (-130, 70), (-100, 0)], n=90)
    pen.line(curve([(-110, 60), (-60, 150), (30, 140), (50, 50)], n=40), 20, INK)                # trigger guard
    pen.line(curve([(-40, 50), (-30, 90), (-50, 112)], n=20), 16, INK)
    pen.poly(grip, wood, 14)
    for k in range(4):                                                                           # black tape round the grip
        a = np.array([-346 - 17 * k, 60 + 48 * k])
        pen.poly([tuple(a), tuple(a + (150 - 4 * k, 46)), tuple(a + (136 - 4 * k, 78)), tuple(a + (-14, 32))], (40, 38, 46, 255), 4)
    pen.poly([(-290, -110), (70, -110), (70, 60), (-170, 60), (-290, -10)], dark, 14)            # frame
    pen.poly([(50, -100), (470, -92), (470, -2), (50, 8)], steel, 14)                             # short pipe barrel
    pen.poly([(440, -106), (492, -106), (492, 12), (440, 12)], dark, 12)
    pen.line([(80, -70), (430, -66)], 9, (196, 200, 206, 255))
    pen.poly(curve([(-250, -108), (-300, -190), (-370, -214), (-356, -160), (-300, -100)], n=40), steel, 12)   # exposed hammer
    for x, y in ((-210, -50), (20, -70), (20, 20)):
        pen.dot(x, y, 14, steel, 6)
    for x in (130, 240):                                                                         # crude weld bands
        pen.poly([(x, -104), (x + 30, -104), (x + 30, 10), (x, 10)], (170, 112, 66, 255), 9)


def dumbbell(pen):
    iron, dark, steel = (58, 60, 70, 255), (40, 41, 50, 255), (176, 180, 188, 255)

    def rr(x0, y0, x1, y1, c):
        pen.d.rounded_rectangle(pen.p([(x0, y0), (x1, y1)]), radius=22 * SS, fill=c, outline=INK, width=14 * SS)
    rr(-450, -30, 450, 30, steel)
    for x in range(-150, 151, 25):                                                               # knurling
        pen.line([(x - 10, -18), (x + 10, 18)], 5, (112, 116, 126, 255))
    for s in (-1, 1):
        for a, b, h, c in ((320, 400, 150, dark), (200, 310, 220, iron)):
            rr(min(s * a, s * b), -h, max(s * a, s * b), h, c)
        pen.line([(s * 255 - 26, -170), (s * 255 - 26, 120)], 12, (104, 108, 120, 255))


def letter_rejected(pen):
    paper, green, red = (244, 230, 192, 255), (34, 104, 70, 255), (206, 34, 40, 255)
    sheet = [(-330, -430), (-110, -440), (120, -430), (332, -438), (326, -150), (338, 130), (328, 436), (90, 426), (-140, 438), (-326, 428), (-338, 120), (-326, -160)]
    pen.poly(sheet, paper, 13)
    for y in (-146, 146):                                                                        # fold lines
        pen.line([(-322, y), (322, y + 4)], 5, (212, 192, 146, 255))
    rng = np.random.default_rng(7)
    for k, y in enumerate((-262, -214, -100, -52, -4, 44, 92, 206, 254, 302, 350)):              # green handwriting: loops, no words
        end = (250, 200, 260, 230, 260, 120, 190, 250, 235, 260, 60)[k]
        x = np.arange(-260, end, 6.0)
        gap = np.convolve(rng.random(len(x)) < 0.07, np.ones(4), "same") > 0
        pts = list(zip(x, y + 11 * np.sin(x * 0.21 + k) * (0.6 + 0.4 * np.sin(x * 0.05 + 2 * k))))
        run = []
        for q, g in zip(pts + [None], list(gap) + [True]):
            if g:
                if len(run) > 1:
                    pen.line(run, 6, green)
                run = []
            else:
                run.append(q)
    wax = [(58 * (1 + 0.09 * np.sin(5 * a)) * np.cos(a), -356 + 58 * (1 + 0.09 * np.sin(5 * a + 1)) * np.sin(a)) for a in np.linspace(0, 2 * np.pi, 60)]
    pen.poly(wax, (168, 26, 34, 255), 9)
    pen.dot(0, -356, 34, (194, 44, 50, 255), 6)
    for cx, cy, r, turn in ((20, -66, 132, 0.10), (-10, 262, 132, -0.12)):                       # two rubber-stamped crosses
        for a in (np.pi / 4 + turn, 3 * np.pi / 4 + turn):
            u, v = np.array([np.cos(a), np.sin(a)]), np.array([-np.sin(a), np.cos(a)])
            bar = [tuple(np.array([cx, cy]) + u * r * i + v * 25 * j) for i, j in ((-1, -1), (1, -0.8), (1.04, 1), (-0.97, 0.9))]
            pen.poly(bar, red, 0)
        for q in rng.uniform(-0.8, 0.8, 12):                                                     # uneven ink
            a = np.pi / 4 + turn + (np.pi / 2 if rng.random() < 0.5 else 0)
            pen.dot(cx + np.cos(a) * r * q, cy + np.sin(a) * r * q, 5, (228, 112, 96, 255), 0)


def nose_slits(pen):
    for s in (-1, 1):
        pen.poly(curve([(s * 60, -150), (s * 150, -20), (s * 190, 150), (s * 100, 60)], closed=True, n=60), INK, 0)


os.makedirs(PARTS, exist_ok=True)
os.makedirs(RAW, exist_ok=True)
for fn in (robe_dark_lord, robe_dark_lord_back, vest_gym_chain, shirt_munna_print, kurta_shawl):
    torso(fn.__name__, fn)
hat_sorting("hat_sorting")
hat_sorting("hat_sorting_peek", "peek")
hat_sorting("hat_sorting_talk", "wide", 0.45)
hat_sorting("hat_sorting_yell", "wide", 1.0)
prop("prop_wand_pale", wand, diagonal=True)
prop("prop_katta", katta, diagonal=True)
prop("prop_dumbbell", dumbbell)
prop("prop_letter_rejected", letter_rejected)
prop("nose_slits", nose_slits)
