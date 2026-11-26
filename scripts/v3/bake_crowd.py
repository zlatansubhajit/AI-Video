#!/usr/bin/env python3
"""Bake the far-crowd sprite atlas from the library outfits.

  docker compose run --rm remotion python3 scripts/v3/bake_crowd.py

Writes crowd_atlas.png + crowd_atlas.json next to the manifest in use (the
library, or the stand-in folder while the library does not exist). Run again
whenever a library character is added. --extra passes flags to Remotion."""
import argparse
import os
import shutil
import subprocess
import sys

from common import ENGINE, ROOT, die, read_json, rel, write_json


def asset_dir():
    for name in ("lib", "_placeholder"):
        d = os.path.join(ROOT, "public", "assets", "v3", name)
        man = read_json(os.path.join(d, "manifest.json"), default={})
        if man and any(a["kind"] == "bust" for a in man["assets"].values()) and len(man.get("refSize", {})) == 4:
            return d, man
    die("no ingested assets found (run prepare_cutouts.py + slice_features.py, or make_placeholders.py)")


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("--no-bundle", action="store_true", help="reuse ./build/site")
    ap.add_argument("--extra", nargs=argparse.REMAINDER, default=[])
    args = ap.parse_args()
    if not args.no_bundle:
        subprocess.check_call(["npx", "remotion", "bundle", "src/index.ts", "--out-dir=./build/site"], cwd=ROOT)
    out, man = asset_dir()
    png = os.path.join(out, "crowd_atlas.png")
    cmd = ["npx", "remotion", "still", "./build/site", "V3CrowdAtlasBake", png, "--frame=0", "--image-format=png"]
    if not any(a.startswith("--browser-executable") for a in args.extra) and shutil.which("chromium"):
        cmd.append("--browser-executable=" + shutil.which("chromium"))
    subprocess.check_call(cmd + args.extra, cwd=ROOT)
    outfits = sorted(k for k, a in man["assets"].items() if a["kind"] == "bust")
    layout = read_json(os.path.join(ENGINE, "cutout", "crowdLayout.json"))
    write_json(os.path.join(out, "crowd_atlas.json"), {"outfits": outfits, "cols": layout["cols"], "cellPx": layout["cellPx"]})
    # the bundle copies public/, so refresh it with the new atlas
    if os.path.isdir(os.path.join(ROOT, "build", "site", "public")):
        subprocess.check_call(["npx", "remotion", "bundle", "src/index.ts", "--out-dir=./build/site"], cwd=ROOT)
    print(f"crowd atlas: {len(outfits)} outfits -> {rel(png)}")


if __name__ == "__main__":
    sys.exit(main())
