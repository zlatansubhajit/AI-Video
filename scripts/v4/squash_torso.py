#!/usr/bin/env python3
"""Shorten a bust card's torso in place so it passes ingest (torso <= 3.2 head radii below the head).

  python3 scripts/v4/squash_torso.py <card.png> [--target 3.0]

Everything below the head circle is resampled vertically to `target` head radii; the head is untouched.
"""
import argparse
import os
import sys

import numpy as np
from PIL import Image

sys.path.insert(0, os.path.join(os.path.dirname(__file__), "..", "v3"))
import imaging as im  # noqa: E402


def main():
    ap = argparse.ArgumentParser(description=__doc__)
    ap.add_argument("card")
    ap.add_argument("--target", type=float, default=3.0)
    a = ap.parse_args()
    raw = np.array(Image.open(a.card).convert("RGBA"))
    keyed = im.key_alpha(raw.copy())[0]
    cx, cy, r = im.find_head(keyed)
    top = int(cy + r)
    bottom = im.bbox(keyed[..., 3], 128)[3]
    torso = bottom - top
    if torso <= a.target * r:
        print(f"{a.card}: torso {torso / r:.2f} radii, nothing to do")
        return
    n = int(round(a.target * r))
    band = Image.fromarray(raw[top:bottom + 1]).resize((raw.shape[1], n + 1), Image.LANCZOS)
    bg = raw[2, 2].copy()  # the flat background colour from the corner
    raw[top:] = bg
    raw[top:top + n + 1] = np.array(band)
    Image.fromarray(raw).save(a.card)
    print(f"{a.card}: torso {torso / r:.2f} -> {a.target:.2f} head radii")


if __name__ == "__main__":
    main()
