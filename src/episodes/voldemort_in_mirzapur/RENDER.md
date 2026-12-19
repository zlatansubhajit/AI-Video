# Render: Voldemort in Mirzapur

Composition ids: `voldemort-in-mirzapur` (1080x1920), `voldemort-in-mirzapurDraft` (540x960). Frames: `1698` (30 fps, 56.6 s).
Measured render time: draft about 1 min, final about 1.5 min (with the bundle on the Docker volume; more from `./build/site`).

Run in PowerShell:

```powershell
cd "C:\Users\subha\source\repos\AI Video"
git switch video/voldemort_in_mirzapur
docker compose run --rm remotion npx remotion bundle src/index.ts --out-dir ./build/site
# Draft 540x960 (GPU)
docker compose --profile gpu run --rm remotion-gpu npx remotion render ./build/site voldemort-in-mirzapurDraft out/voldemort_in_mirzapur_draft.mp4 --gl=angle-egl
# Final 1080x1920 (GPU draws, NVENC encodes)
docker compose --profile gpu run --rm remotion-gpu npx remotion render ./build/site voldemort-in-mirzapur out/voldemort_in_mirzapur_final.mp4 --gl=angle-egl --codec h264 --hardware-acceleration=required --video-bitrate=16M --image-format=png
# Verify
docker compose run --rm remotion ffprobe -v error -select_streams v:0 -count_frames -show_entries stream=width,height,r_frame_rate,nb_read_frames -of default=nw=1 out/voldemort_in_mirzapur_final.mp4
docker compose run --rm remotion ffmpeg -hide_banner -i out/voldemort_in_mirzapur_final.mp4 -af ebur128=peak=true -f null - 2>&1 | Select-String "I:|Peak:"
docker compose run --rm remotion python3 scripts/v4/look_metrics.py out/voldemort_in_mirzapur_final.mp4 --camera --json out/look/voldemort_in_mirzapur.json
```

Rendered from commit `d7cfed0`. `main` was merged in afterwards, with newer face shading (a thin rim, not a dome), so a
render from a later commit looks slightly different from the approved one. To repeat it exactly, check out `d7cfed0`.

## Final of 2026-12-19 (measured)

| Check | Result | Target |
|---|---|---|
| Format | 1080x1920, 30 fps, 1698 frames, h264 yuv420p + AAC 48 kHz stereo, 120 MB | pass |
| Loudness, true peak | -14.3 LUFS, -1.4 dBTP | pass |
| L* p2 / p50 / p98 | 7.9 / 51.3 / 96.2 | pass |
| Vivid share | 0.334 | 0.18-0.32, slightly over (carpets, green beam) |
| Dark band hue | 4 (violet-red) | not olive, pass |
| Camera moving | 40.6 % | at least 55 %, miss, accepted with the draft |
| Eased moves, hard cuts | 3.7 per 10 s, 6 counted (4 real) | pass |
| Same picture as the approved draft | SSIM at least 0.972 on every 10th frame | |
