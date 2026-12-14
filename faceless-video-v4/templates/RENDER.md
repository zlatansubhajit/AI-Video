# Render: <title>

Composition ids: `<id>` (1080x1920), `<id>Draft` (540x960). Frames: `<total_frames>` (30 fps, <seconds> s).
Expected render time: draft about <minutes> min, final about <minutes> min.

Run in PowerShell:

```powershell
cd "C:\Users\subha\source\repos\AI Video"
git switch video/<slug>
docker compose run --rm remotion npx remotion bundle src/index.ts --out-dir ./build/site
# Draft 540x960 (GPU)
docker compose --profile gpu run --rm remotion-gpu npx remotion render ./build/site <id>Draft out/<slug>_draft.mp4 --gl=angle-egl
# Final 1080x1920 (GPU draws, NVENC encodes)
docker compose --profile gpu run --rm remotion-gpu npx remotion render ./build/site <id> out/<slug>_final.mp4 --gl=angle-egl --codec h264 --hardware-acceleration=required --video-bitrate=16M --image-format=png
# If Docker runs out of memory, render the final in segments instead (keep -AudioFile: its default is another video's mix)
powershell -NoProfile -ExecutionPolicy Bypass -File scripts/render_segments.ps1 -Composition <id> -OutFile out/<slug>_final.mp4 -TotalFrames <total_frames> -SegmentSize 250 -Codec h264 -VideoBitrate 16M -AudioFile public/audio/<slug>_mix.mp3
# Verify
docker compose run --rm remotion ffprobe -v error -select_streams v:0 -count_frames -show_entries stream=width,height,r_frame_rate,nb_read_frames -of default=nw=1 out/<slug>_final.mp4
docker compose run --rm remotion ffmpeg -hide_banner -i out/<slug>_final.mp4 -af ebur128=peak=true -f null - 2>&1 | Select-String "I:|Peak:"
# Look and camera against the reference (LOOK_TARGETS.md "Pass bands")
docker compose run --rm remotion python3 scripts/v4/look_metrics.py out/<slug>_final.mp4 --camera --json out/look/<slug>.json
```

Expected: 1080x1920 (final) or 540x960 (draft), 30/1, `<total_frames>` frames, about -14 LUFS, true peak at most
-1 dBTP; every LOOK_TARGETS pass band met (camera moving at least 55 %, 2-4 moves per 10 s, at most 6 cuts).

Notes:
- Segments are kept in `out/seg/<id>/` and reused. Delete that folder after changing the episode.
- No GPU: use "docker compose run --rm remotion" and "--crf 16" (segments: -Service remotion, no -VideoBitrate). Check the GPU with "docker compose --profile gpu run --rm remotion-gpu npm run gpu:check". Use one backend for a whole video.
