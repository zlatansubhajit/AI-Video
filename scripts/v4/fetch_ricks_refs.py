#!/usr/bin/env python3
"""Reference frames for the side-by-side (LOOK_TARGETS.md): downloads each listed Short at 1080p-or-lower, keeps
one frame per second, tags each frame by light, and deletes the video. Frames stay private and out of git
(faceless-video-v4/references/private/ is ignored): they are for measuring, never for publishing.

  docker compose run --rm remotion sh -c "pip3 install -q --break-system-packages yt-dlp && \
      python3 scripts/v4/fetch_ricks_refs.py faceless-video-v4/references/private/ricks/urls.txt"

urls.txt: one Short URL per line (# comments allowed). Output: references/private/ricks/<video id>/<light>/<n>.jpg
"""
import argparse
import glob
import os
import subprocess
import sys

import numpy as np
from PIL import Image

sys.path.insert(0, os.path.dirname(__file__))
from look_metrics import lab  # noqa: E402

OUT = "faceless-video-v4/references/private/ricks"


def light_tag(img):
    """shortcut: day / sunset / night from brightness and highlight hue only; interiors are not told apart
    from day. Move frames by hand (interior/, plus wide/medium/close in the name) when it matters."""
    px = lab(np.asarray(img.resize((90, 160)))).reshape(-1, 3)
    L = px[:, 0]
    if np.median(L) < 35:
        return "night"
    hi = px[L > 70]
    if len(hi) > 100:
        hue = np.degrees(np.arctan2(hi[:, 2].mean(), hi[:, 1].mean())) % 360
        if 30 <= hue <= 85 and np.hypot(hi[:, 1].mean(), hi[:, 2].mean()) > 22:
            return "sunset"
    return "day"


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("urls")
    a = ap.parse_args()
    urls = [u.strip() for u in open(a.urls, encoding="utf-8") if u.strip() and not u.startswith("#")]
    for url in urls:
        vid = subprocess.run(["yt-dlp", "--get-id", url], capture_output=True, text=True, check=True).stdout.strip()
        folder = os.path.join(OUT, vid)
        if os.path.isdir(folder):
            print("have", vid)
            continue
        tmp = os.path.join(OUT, f"_{vid}.mp4")
        subprocess.run(["yt-dlp", "-q", "-f", "bv*[height<=1920]/b", "-o", tmp, url], check=True)
        raw = os.path.join(folder, "_raw")
        os.makedirs(raw, exist_ok=True)
        subprocess.run(["ffmpeg", "-v", "error", "-i", tmp, "-vf", "fps=1", "-q:v", "2", os.path.join(raw, "%03d.jpg")], check=True)
        os.remove(tmp)
        for f in sorted(glob.glob(os.path.join(raw, "*.jpg"))):
            tag = light_tag(Image.open(f).convert("RGB"))
            os.makedirs(os.path.join(folder, tag), exist_ok=True)
            os.replace(f, os.path.join(folder, tag, os.path.basename(f)))
        os.rmdir(raw)
        print("got", vid, {t: len(os.listdir(os.path.join(folder, t))) for t in os.listdir(folder)})


if __name__ == "__main__":
    main()
