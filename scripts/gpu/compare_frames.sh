#!/usr/bin/env bash
# PSNR per PNG frame between two folders ("average:inf" = identical).
#   docker compose run --rm remotion bash scripts/gpu/compare_frames.sh out/gpu/pre out/gpu/post
set -u
for f in "$1"/*.png; do
  n=$(basename "$f")
  printf '%s  ' "$n"
  ffmpeg -hide_banner -nostats -i "$f" -i "$2/$n" -lavfi psnr -f null - 2>&1 | grep -o 'average:[^ ]*' || echo "missing in $2"
done
