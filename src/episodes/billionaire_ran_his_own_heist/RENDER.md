# Render: How a Mastermind Tricked a Billionaire into Running His Own Heist

Composition ids: `billionaire-ran-his-own-heist` (1080x1920), `billionaire-ran-his-own-heistDraft` (540x960).
Frames: `2046` (30 fps, 68.2 s). Expected render time: draft about 15 min, final about 45-60 min (GPU).

Run in PowerShell:

```powershell
cd "C:\Users\subha\source\repos\AI Video"
git switch video/billionaire_ran_his_own_heist
docker compose run --rm remotion npx remotion bundle src/index.ts --out-dir ./build/site
# Draft 540x960 (GPU)
docker compose --profile gpu run --rm remotion-gpu npx remotion render ./build/site billionaire-ran-his-own-heistDraft out/billionaire_ran_his_own_heist_draft.mp4 --gl=angle-egl
# Final 1080x1920 (GPU draws, NVENC encodes)
docker compose --profile gpu run --rm remotion-gpu npx remotion render ./build/site billionaire-ran-his-own-heist out/billionaire_ran_his_own_heist_final.mp4 --gl=angle-egl --codec h264 --hardware-acceleration=required --video-bitrate=16M --image-format=png
# If Docker runs out of memory, render the final in segments instead
powershell -NoProfile -ExecutionPolicy Bypass -File scripts/render_segments.ps1 -Composition billionaire-ran-his-own-heist -OutFile out/billionaire_ran_his_own_heist_final.mp4 -TotalFrames 2046 -SegmentSize 250 -Codec h264 -VideoBitrate 16M -AudioFile public/audio/billionaire_ran_his_own_heist_mix.mp3
# Verify
docker compose run --rm remotion ffprobe -v error -select_streams v:0 -count_frames -show_entries stream=width,height,r_frame_rate,nb_read_frames -of default=nw=1 out/billionaire_ran_his_own_heist_final.mp4
docker compose run --rm remotion ffmpeg -hide_banner -i out/billionaire_ran_his_own_heist_final.mp4 -af ebur128=peak=true -f null - 2>&1 | Select-String "I:|Peak:"
docker compose run --rm remotion python3 scripts/v4/look_metrics.py out/billionaire_ran_his_own_heist_final.mp4 --camera --json out/look/billionaire_ran_his_own_heist.json
```

Expected: 1080x1920, 30/1, 2046 frames, about -14 LUFS, true peak at most -1 dBTP.

Notes:
- Audio is the synthesised stand-in mix; your own cues go by `AUDIO_CUES.md`, then re-run `cue_mix.py` and re-render.
- 12 setups (11 hard cuts): above the skill's 7-setup / 6-cut limit, forced by the review changes.
- Segments are kept in `out/seg/billionaire-ran-his-own-heist/` and reused. Delete that folder after changing the episode.
