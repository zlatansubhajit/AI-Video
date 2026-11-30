# GPU render plan: get the GTX 1650 doing the work in Remotion renders

## Context

The render step (Remotion + three.js in Docker Desktop on WSL2, on a laptop with a 4 GB GTX 1650 and an
integrated GPU) barely uses the NVIDIA GPU. Research (this repo, the published Remotion 4.0.547 code, and
Chromium/WSL/Mesa reports) found four layers of cause:

1. The documented render commands run on the **CPU-only** Docker service, so WebGL is drawn by Mesa llvmpipe.
2. The GPU service's Chromium **crashes** when it tries Mesa's D3D12 driver (the repo's own note: "exit 139").
3. Even on the GPU, the pipeline is **serial and CPU-bound**: concurrency 1, JPEG screenshots, x264 encoding.
4. The engine **re-creates its postprocessing buffers every frame**.

Goal: WebGL on the GTX 1650, encoding on NVENC, no per-frame waste, all measured against today's render time.

**Expectation:** Remotion renders each frame as "React update → WebGL draw → capture → encode". The GPU
only does the draw (and NVENC the encode), so Task Manager will never sit at 100 %. Success means a shorter
render time, GPU activity during renders, and the log lines listed in the steps below.

## Status on branch `faceless-v3-gpu`

Steps 1–9 are done on this machine (2026-11-30); the full log is in `out\gpu\NOTES.md` (not in git).

| Result | Value |
|---|---|
| Crash cause | RC2b: `EGL_PLATFORM=surfaceless`. Without it every browser reaches `D3D12 (NVIDIA GeForce GTX 1650)`, Chromium 156 included (RC2a not the cause here) |
| 3.7 row | **2**: Remotion's own Chrome Headless Shell, `EGL_PLATFORM` removed, shared-memory capture on |
| NVENC (5) | works: `h264_nvenc, hardware accelerated: true` |
| Concurrency (7) | **2** (14–20 % faster than 1 on an episode; 3–4 slower; peak 1.6 GB GPU memory at 1080×1920) |
| Engine fix (6) | pixel-identical (PSNR inf) |
| Episode draft, frames 0–89 | 27.9 s (CPU, before) → 17.5 s (GPU + NVENC, after) |
| Full episode final (9) | `two-digit-check`, 1517 frames: about 20 min (CPU) → **81 s** (GPU + NVENC); 1517 frames, -14.3 LUFS unchanged. PSNR vs the CPU final avg 38.3 dB; lit scenes show weaker bloom on the GPU, so re-check a video by eye when switching backends |
| Host | `.wslconfig` processors=8, memory=8GB |

Notes from the run:
- Chrome for Testing 149 was removed from the Dockerfile (step 8.4), so the probe now skips its `cft-149` rows.
- The probe cannot read Remotion's own shell (`--dump-dom` does not exit: rc=124 on every `remotion-shell` row).
  Judge rows 1–4 with the 4.3 render instead.
- The 1.6 GPU-service test was followed about 3 minutes later by a Windows bugcheck 0x1AA (cause not proven).
  After any hard crash or force-quit, Docker Desktop fails on start with "The file cannot be accessed by the system"
  on its AF_UNIX sockets. Fix: rename `%LOCALAPPDATA%\Docker\run` and `%LOCALAPPDATA%\docker-secrets-engine` aside
  and start Docker again. Quit Docker from the tray or with `docker desktop stop`, never by killing it.

## Root causes (most likely first)

| ID | Cause | Evidence | Confirm | Fix |
|---|---|---|---|---|
| RC1 | Every documented render uses service `remotion`, which has no `/dev/dxg`, no `/usr/lib/wsl` and no `GALLIUM_DRIVER`. WebGL runs on Mesa llvmpipe (CPU). **Certain.** | `faceless-video-v3/templates/RENDER.md:13,15`, `faceless-video-v3/SKILL.md:195`, `scripts/render_segments.ps1:14`, `docker-compose.yml:3-19` | 1.4, 3.6 control | 4, 8 |
| RC2 | GPU service: Chromium's GPU process dies on Mesa D3D12 (`scripts/render_segments.ps1:10-11`). **Probable**; sub-causes RC2a–f. | | 1.6, 3.6 | 2–4 |
| RC2a | Chrome ≥150 regression: a third-party bisect on WSL2 + Mesa D3D12 found Chrome 139–149 reach the GPU and 150–155 fail ("No suitable EGL configs found", "Exiting GPU process"), Chromium bug 567222741. The image has Debian Chromium **156** (DSA-6605-1/6667-1); Remotion's own shell is **158**. Note: another project reached D3D12 with Chromium 153 in Docker Desktop, so it depends on the EGL setup. That is why step 3 tests a matrix. | HyperFrames #5548/#5591, ShipIt #3145 | 3.6 (cft-149 rows) | 4 |
| RC2b | EGL display: compose forces `EGL_PLATFORM=surfaceless`. On Mesa D3D12, the surfaceless display had pbuffer configs but **no window configs** (48/0); X11 had both (64/64). | HyperFrames #5548 | 3.6 (egl=inherit/unset/x11 rows) | 4 |
| RC2c | Windows GPU stack: old NVIDIA driver, WSL or Docker Desktop. Known D3D12-runtime segfaults exist in `libd3d12core.so` under WSL. | WSL #41675 (open), wslg #1229/#1214, WSL #12513 | 2, then re-run 1.6 | 2 |
| RC2d | Mesa 25.0.7 (trixie) D3D12 driver bug. Unverified. | — | 3b | 3b |
| RC2e | Remotion's default chrome mode passes `--headless=old`. Chrome 132+ removed old headless from the full browser binary, and the repo forces Debian's full Chromium. | Remotion `open-browser.js`; Chrome blog | 1.4/1.6 logs, probe row `headless=old` | 4 |
| RC2f | Mesa picks the integrated GPU. | `MESA_D3D12_DEFAULT_ADAPTER_NAME=NVIDIA` | probe RESULT shows Intel/AMD | 4 |
| RC3 | `--browser-executable=/usr/bin/chromium` disables Remotion's shared-memory frame capture. That capture needs Remotion's own Chrome build (custom CDP `Page.remotionCreateFramePool`) and its FFmpeg `remotionshm` device. Without it, every frame becomes a q80 JPEG screenshot: CPU work, and lossy before x264. **Certain.** | Remotion `remotion-shared-memory.js`, bundled FFmpeg configure flags | 1.4 log | 4 |
| RC4 | Concurrency is forced to 1, so nothing overlaps and the GPU idles while the CPU works. Note that one Chrome GPU process serves all tabs. **Certain.** | `remotion.config.ts:19` and every command | 7 | 7 |
| RC5 | Encoding runs on the CPU (x264 "medium", CRF 16). NVENC is never enabled: `--hardware-acceleration` defaults to off, and any `--crf` turns it off. The bundled FFmpeg does contain `h264_nvenc` (Linux and Windows) and loads `libnvidia-encode.so.1`/`libcuda.so.1` via `LD_LIBRARY_PATH`. **Certain.** | Remotion `get-codec-name.js`, compositor `--enable-encoder=h264_nvenc` | 1.4 log, 5 | 5 |
| RC6 | Engine: `PostChain` passes new JSX children every frame. `@react-three/postprocessing` 2.19.1 `EffectComposer` rebuilds every pass when `children` changes. With N8AO (`needsDepthTexture = true`), postprocessing 6.39.6 then deletes and re-creates the depth textures, and `createDepthTexture()` disposes the full-size MSAA input/output buffers. Result: GPU buffers are re-allocated every frame. **Certain (code).** | `src/engine/composition/PostChain.tsx:89-99` | 6 | 6 |
| RC7 | About 430+ unbatched meshes per farm frame, plus a 2048² shadow pass. Draw submission through ANGLE→Mesa→D3D12 is CPU-bound. Optional. | `src/engine/v3/world/materials.ts:114-153`, Sunflowers, Mailroom, PlaneCabin | after 7 | Track D |
| RC8 | Host limits: WSL VM CPU/RAM caps (`.wslconfig`), battery or power mode, repo on a Windows-drive bind mount. | Docker WSL best practices | 1.1 | 2 |
| RC9 | Every 250 frames, `render_segments.ps1` starts a new container and browser (textures, world and shaders rebuilt). A browser downloaded at run time is lost because `/app/node_modules` is an anonymous volume. | `scripts/render_segments.ps1:52-99`; Remotion caches browsers in `node_modules/.remotion` | — | 3, 8 |
| RC10 | Drift: `npm run gpu:check` does not exist; with no lockfile, Remotion's version floats on rebuild; `NVIDIA_DRIVER_CAPABILITIES` lacks `video`; `REMOTION_TMP` is not read by Remotion (harmless). | `remotion.config.ts:12`, `package.json` | — | 3, 8 |

Not causes (checked in Remotion 4.0.547): the GPU blocklist (Remotion always passes `--ignore-gpu-blocklist`),
and `--single-process` (multi-process is the default since 4.0.137). Fonts are web fonts from
`public/fonts`, so they render the same everywhere.

---

## Runbook (Windows PowerShell, repo root `C:\Users\subha\source\repos\AI Video`)

**Executor rules**
1. Run the steps in order. After each step, append one result line (and the key log lines) to `out\gpu\NOTES.md`.
2. Do not improvise fixes. If an outcome is not covered by a decision table, stop and report the log lines.
3. Never install NVIDIA, CUDA or display drivers inside WSL or the image. Never set `LIBGL_ALWAYS_SOFTWARE`.
4. Use one GL backend per video. If the backend changes, re-render the whole video.
5. Quote any argument that contains a comma (for example `"--concurrencies=1,2,3"`). PowerShell splits bare commas.

### Step 0 — Branch and files
```powershell
cd "C:\Users\subha\source\repos\AI Video"
git fetch origin
git switch faceless-v3-gpu
New-Item -ItemType Directory -Force out\gpu | Out-Null
```

### Step 1 — Facts and baseline
Note: the code edits listed under "Status" are already on this branch. For a true "before" baseline of 1.4/1.5,
run them from `u/subhajit/faceless-v3` (old image and config), then switch back.

1.1 Windows facts:
```powershell
nvidia-smi --query-gpu=name,driver_version,memory.total --format=csv
(Get-CimInstance Win32_OperatingSystem) | Select-Object Caption, BuildNumber
wsl --version
docker version --format "{{.Server.Version}}"
docker info --format "{{.OperatingSystem}} | kernel {{.KernelVersion}} | CPUs {{.NCPU}} | RAM bytes {{.MemTotal}}"
(Get-CimInstance Win32_Processor).NumberOfLogicalProcessors
[math]::Round((Get-CimInstance Win32_ComputerSystem).TotalPhysicalMemory/1GB)
Get-Content "$env:USERPROFILE\.wslconfig" -ErrorAction SilentlyContinue
```
1.2 Container versions:
```powershell
docker compose run --rm remotion npx remotion versions
docker compose run --rm remotion bash -c "chromium --version; dpkg-query -W libgl1-mesa-dri"
```
1.3 Bundle: `docker compose run --rm remotion npx remotion bundle src/index.ts --out-dir ./build/site`

1.4 CPU baseline. `V3WorldTest` is 5 frames at 1080×1920 with the full post chain.
```powershell
Measure-Command { docker compose run --rm remotion bash -c "npx remotion render ./build/site V3WorldTest out/gpu/base_cpu.mp4 --gl=angle-egl --browser-executable=/usr/bin/chromium --concurrency=1 --log=verbose > out/gpu/base_cpu.log 2>&1" } | Select-Object TotalSeconds
Select-String -Path out\gpu\base_cpu.log -Pattern "Opening browser","shared-memory","Old Headless","Encoder:","GPU process"
```
Expected log lines:
- `executable = /usr/bin/chromium` confirms RC1.
- `shared-memory capture is unavailable. Falling back to encoded screenshots` confirms RC3.
- `Encoder: libx264, hardware accelerated: false` confirms RC5.
- `Old Headless` present: note it for RC2e.

1.5 Optional episode baseline. Only if a video branch has `src/episodes/<slug>/RENDER.md`; take `<id>` from it.
```powershell
git switch video/<slug>
docker compose run --rm remotion npx remotion bundle src/index.ts --out-dir ./build/site
Measure-Command { docker compose run --rm remotion npx remotion render ./build/site <id>Draft out/gpu/base_draft.mp4 --frames=0-89 --gl=angle-egl --browser-executable=/usr/bin/chromium --concurrency=1 } | Select-Object TotalSeconds
git switch faceless-v3-gpu
docker compose run --rm remotion npx remotion bundle src/index.ts --out-dir ./build/site
```
1.6 GPU service today (expected to fail):
```powershell
docker compose --profile gpu run --rm remotion-gpu bash -c "npx remotion render ./build/site V3WorldTest out/gpu/base_gpu.mp4 --gl=angle-egl --browser-executable=/usr/bin/chromium --concurrency=1 --log=verbose > out/gpu/base_gpu.log 2>&1"
Select-String -Path out\gpu\base_gpu.log -Pattern "exit_code","No suitable EGL","GPU process","Goodbye","Old Headless","WebGL","rror" | Select-Object -First 30
```

### Step 2 — Host prerequisites (RC2c, RC8)
1. Install the latest NVIDIA Game Ready or Studio driver for "GeForce GTX 1650 (Notebook)" from nvidia.com or the NVIDIA app. Do not rely on Windows Update.
2. Run `wsl --update`, then `wsl --shutdown`. Update Docker Desktop and confirm Settings → General → "Use the WSL 2 based engine" is on.
3. Plug in the charger. Set Settings → System → Power & battery → Power mode to **Best performance**. Optional: NVIDIA Control Panel → Manage 3D settings → Global → Power management mode → "Prefer maximum performance".
4. If 1.1 showed Docker CPUs below the logical processor count, or RAM well under about 60 % of total, edit `%USERPROFILE%\.wslconfig`:
   ```
   [wsl2]
   memory=<total RAM minus 4>GB
   processors=<logical processors>
   swap=8GB
   ```
   Then run `wsl --shutdown` and restart Docker Desktop.
5. Re-run 1.6. If WebGL now works there, note "RC2c confirmed" and still continue with step 3 to pick the best browser.

### Step 3 — Diagnostic image and GPU probe (RC2a/b/d/e/f)
3.1–3.4 are applied on this branch: `.dockerignore`, pinned Remotion + `gpu:check` (Appendix B1), the new
`Dockerfile` (Appendix B2: Chrome for Testing 149, Xvfb, Remotion's own Chrome Headless Shell baked in), and
`NVIDIA_DRIVER_CAPABILITIES=graphics,utility,compute,video` on `remotion-gpu`.

3.5 Build: `docker compose build remotion`. Both services use this image tag.
3.6 Probe the GPU service, then the CPU service as a control:
```powershell
docker compose --profile gpu run --rm remotion-gpu bash -c "bash scripts/gpu/probe.sh > out/gpu/probe_gpu.txt 2>&1"
docker compose run --rm remotion bash -c "bash scripts/gpu/probe.sh > out/gpu/probe_cpu.txt 2>&1"
Get-Content out\gpu\probe_gpu.txt
```
How to read a RESULT:

| RESULT contains | Meaning |
|---|---|
| `D3D12 (NVIDIA GeForce GTX 1650)` | GPU |
| `D3D12 (Intel` or `(AMD` | wrong adapter |
| `llvmpipe` | Mesa on the CPU |
| `SwiftShader` | Chrome's CPU fallback |
| `UNAVAILABLE` or `none` | no WebGL |

Exit codes: rc 124 = timeout, rc 139 = crash. The control run (CPU service) should show `llvmpipe` on working rows; that validates the probe. If `remotion shell: not downloaded` appears, run `docker compose down -v --remove-orphans` and retry.

3.7 **Decision.** Take the first row, in this order, whose GPU-probe RESULT contains `D3D12 (NVIDIA`. Write the row number in NOTES.md. The edits are applied in step 4.2.

| # | Probe row | `remotion-gpu` edits in step 4.2 |
|---|---|---|
| 1 | `remotion-shell egl=inherit` | none |
| 2 | `remotion-shell egl=unset` | delete `- EGL_PLATFORM=surfaceless` |
| 3 | `remotion-shell gles-egl` | add `- 'REMOTION_CHROMIUM_FLAGS={"use-angle":"gles-egl"}'` |
| 4 | `remotion-shell egl=x11` | delete the EGL_PLATFORM line; add `entrypoint: ["xvfb-run", "-a", "-s", "-screen 0 1920x1080x24"]` (service level, same indent as `image:`) |
| 5 | `debian-chromium new-headless egl=inherit` | add `- REMOTION_BROWSER=/usr/bin/chromium` and `- REMOTION_CHROME_MODE=chrome-for-testing` |
| 6 | `debian-chromium new-headless egl=unset` | row 5, and delete the EGL_PLATFORM line |
| 7 | `debian-chromium gles-egl` | row 5, plus the gles line from row 3 |
| 8 | `debian-chromium new-headless egl=x11` | row 5, plus the edits from row 4 |
| 9 | `cft-149 headless-shell egl=inherit` | add `- REMOTION_BROWSER=/opt/cft149/chrome-headless-shell-linux64/chrome-headless-shell` |
| 10 | `cft-149 headless-shell egl=unset` | row 9, and delete the EGL_PLATFORM line |
| 11 | `cft-149 headless-shell egl=x11` | row 9, plus the edits from row 4 |
| 12 | `cft-149 chrome new-headless` (any egl) | add `- REMOTION_BROWSER=/opt/cft149/chrome-linux64/chrome` and `- REMOTION_CHROME_MODE=chrome-for-testing`, plus that row's egl edit |

Rows 1–4 keep shared-memory capture (RC3), so prefer them.

If no row matches:
- **Intel or AMD in the RESULT:** set `MESA_D3D12_DEFAULT_ADAPTER_NAME=GTX 1650` (a substring of the `nvidia-smi -L` line in the probe facts) and re-run 3.6.
- **"Mesa alone" shows `D3D12 (NVIDIA` but no Chrome row does:** do step 3b, then re-run 3.6. If it still fails, go to Track B (or Track C).
- **"Mesa alone" shows llvmpipe or nothing, `/dev/dxg` is missing, or "wsl libs" is empty:** the GPU plumbing is broken. Redo step 2 and re-probe. If it still fails, go to Track B.

3b (only when sent here): Mesa from trixie-backports. Add the block from Appendix B2-extra to the Dockerfile after the first `RUN`. Then `docker compose build remotion`, and re-run 3.6. The probe facts must show `~bpo13`. If apt reports held/broken packages, add `mesa-libgallium` to that install line.

### Step 4 — Apply the decision (RC1, RC2, RC3)
4.1 `remotion.config.ts` (Appendix B3) is applied: it reads the browser, chrome mode and flags from the environment, so commands stay PowerShell-safe.
4.2 Edit `docker-compose.yml`:
- Service `remotion`: `- REMOTION_BROWSER=/usr/bin/chromium` is applied. The CPU fallback keeps today's browser now that the commands stop passing `--browser-executable`.
- Service `remotion-gpu`: apply the row from 3.7 and add `- REMOTION_CONCURRENCY=1`.

4.3 Verify. In a second PowerShell window, start this first:
```powershell
nvidia-smi --query-gpu=utilization.gpu,utilization.encoder,memory.used --format=csv -l 1
```
Then run:
```powershell
docker compose --profile gpu run --rm remotion-gpu npx remotion gpu --gl=angle-egl
Measure-Command { docker compose --profile gpu run --rm remotion-gpu bash -c "npx remotion render ./build/site V3WorldTest out/gpu/gpu_worldtest.mp4 --gl=angle-egl --log=verbose > out/gpu/gpu_worldtest.log 2>&1" } | Select-Object TotalSeconds
Select-String -Path out\gpu\gpu_worldtest.log -Pattern "Opening browser","shared-memory","Encoder:","GPU process","exit_code"
```
Pass criteria:
- the render finishes;
- `executable = ` shows the chosen browser (for rows 1–4 it is a path under `node_modules/.remotion`);
- there is no `GPU process exited`;
- utilization.gpu rises above idle during the render;
- `out/gpu/gpu_worldtest.mp4` looks like `out/gpu/base_cpu.mp4`;
- for rows 1–4, the log contains `shared-memory capture uses the POSIX shared-memory backend`.

`npx remotion gpu` alone is not proof: with `--ignore-gpu-blocklist` it can say "Hardware accelerated" even on llvmpipe. If 4.3 fails even though the probe row passed, apply the next matching row from 3.7. If none is left, go to Track B or C.

### Step 5 — NVENC encoding (RC5)
```powershell
docker compose --profile gpu run --rm remotion-gpu bash -c "ls -l /usr/lib/wsl/lib | grep -E 'nvidia-encode|libcuda'"
docker compose --profile gpu run --rm remotion-gpu bash -c "npx remotion render ./build/site V3WorldTest out/gpu/nvenc.mp4 --gl=angle-egl --codec=h264 --hardware-acceleration=required --video-bitrate=16M --log=verbose > out/gpu/nvenc.log 2>&1"
Select-String -Path out\gpu\nvenc.log -Pattern "Encoder:","nvenc","Cannot load","OpenEncodeSession","No capable"
```
- **Pass:** the log shows `Encoder: h264_nvenc, hardware accelerated: true` (and the `Generated FFMPEG command` line contains `h264_nvenc`), the file plays, and Task Manager → GPU (NVIDIA) → "Video Encode" shows activity. From now on, final renders use `--hardware-acceleration=required --video-bitrate=16M` and **never `--crf`**, because CRF disables NVENC. Use 12M if files are too large.
- **Fail** (`Cannot load libnvidia-encode.so.1`, `OpenEncodeSessionEx failed`, `No capable devices`): NVENC is not reachable from WSL with this driver. Keep `--crf 16` and time `--x264-preset=faster` against the default; keep `faster` if the output looks the same. Track B has NVENC natively.

### Step 6 — Engine fix: stop rebuilding the post chain every frame (RC6)
The edit (Appendix B4) is applied on this branch. To verify, render `pre` stills from `u/subhajit/faceless-v3`
and `post` stills from this branch:
```powershell
git switch u/subhajit/faceless-v3
docker compose run --rm remotion npx remotion bundle src/index.ts --out-dir ./build/site
docker compose run --rm -e REMOTION_GL=angle-egl remotion node scripts/v3/qa_stills.mjs V3WorldTest out/gpu/pre "0,1,2,3,4"
git switch faceless-v3-gpu
docker compose run --rm remotion npx remotion bundle src/index.ts --out-dir ./build/site
docker compose run --rm -e REMOTION_GL=angle-egl remotion node scripts/v3/qa_stills.mjs V3WorldTest out/gpu/post "0,1,2,3,4"
docker compose run --rm remotion bash scripts/gpu/compare_frames.sh out/gpu/pre out/gpu/post
```
- **Expected:** `average:inf` (identical) or 50 dB or more on every frame.
- **Otherwise:** open both PNGs. Revert if anything visibly differs.
- **If it passes:** re-time 4.3.

### Step 7 — Concurrency (RC4)
```powershell
docker compose --profile gpu run --rm remotion-gpu npx remotion benchmark ./build/site V3WorldTest --gl=angle-egl "--concurrencies=1,2,3,4" --runs=2
```
- Add `--codec=h264 --hardware-acceleration=required --video-bitrate=16M` if step 5 passed.
- If Remotion says the maximum concurrency is lower, drop the higher values.
- With an episode, also benchmark `<id>Draft --frames=0-89 --runs=1`.
- While it runs, watch Task Manager "Dedicated GPU memory" (keep it under 3.5 GB) and `docker stats` in a second window.

Pick the fastest concurrency. If two are within 5 %, pick the lower one. Set `- REMOTION_CONCURRENCY=<N>` in `remotion-gpu`.

### Step 8 — Scripts, docs, cleanup (RC9, RC10)
1. `scripts/render_segments.ps1`: Appendix B5 is applied. Set the default `$Service` to `remotion-gpu` only if step 4 passed.
2. `faceless-video-v3/templates/RENDER.md` and `faceless-video-v3/SKILL.md`: apply Appendix B6. Existing `src/episodes/<slug>/RENDER.md` files on video branches need the same line changes.
3. `docker-compose.yml` line 22 comment: applied.
4. Dockerfile cleanup: if the chosen row is not 9–12, delete the Chrome for Testing 149 `ARG`/`RUN` block. If it is not 4, 8 or 11, `xvfb xauth` may stay (small).
5. Rebuild, re-run 4.3 quickly, then commit `infra(gpu): render on the GTX 1650 (browser, NVENC, concurrency)`.
6. Optional: if `docker stats` showed headroom, raise `-SegmentSize` from 250 to 500–900. Fewer restarts means less warm-up time.

### Step 9 — Final verification and merge
```powershell
git switch u/subhajit/faceless-v3; git merge --ff-only faceless-v3-gpu
git switch video/<slug>; git merge u/subhajit/faceless-v3
docker compose run --rm remotion npx remotion bundle src/index.ts --out-dir ./build/site
Measure-Command { docker compose --profile gpu run --rm remotion-gpu npx remotion render ./build/site <id>Draft out/gpu/draft_gpu.mp4 --frames=0-89 --gl=angle-egl } | Select-Object TotalSeconds
```
1. Compare the timing with 1.5.
2. Render the full final using the new RENDER.md commands.
3. Run its two verify commands: the frame count and about -14 LUFS must be unchanged.
4. Report back: RC1–RC10 (confirmed or not), the chosen 3.7 row, NVENC yes/no, concurrency N, and the before/after times.

---

## Track B — Native Windows render (when the Docker GPU path fails, or as an A/B test)
This uses ANGLE on Direct3D 11 with real NVIDIA drivers, plus NVENC (Remotion's Windows FFmpeg has `h264_nvenc`).
1. `.dockerignore` (step 3.1) is in place, so Windows `node_modules` can never be copied into the Docker image.
2. Install Node.js 22 LTS from nodejs.org, then run:
   ```powershell
   node --version
   npm install
   npx remotion browser ensure
   ```
3. Find the browser and probe it:
```powershell
$exe = (Get-ChildItem -Recurse -File node_modules\.remotion -Include chrome-headless-shell.exe,headless_shell.exe | Select-Object -First 1).FullName; $exe
$page = [System.Uri]::new((Resolve-Path scripts\gpu\probe.html).Path).AbsoluteUri
& $exe --use-gl=angle --use-angle=d3d11 --ignore-gpu-blocklist --dump-dom $page | Select-String RESULT
```
4. If the RESULT names Intel or AMD:
   1. Go to Settings → System → Display → Graphics → Add desktop app.
   2. Choose `$exe` → Options → **High performance** → Save.
   3. Re-run the probe; it must name `NVIDIA GeForce GTX 1650`.
   4. Redo this whenever Remotion updates the browser.
5. Render natively. Always pass `--gl=angle`: Windows has no `angle-egl`, and Appendix B3 also defaults to `angle` on win32.
```powershell
npx remotion bundle src/index.ts --out-dir ./build/site
Measure-Command { npx remotion render ./build/site V3WorldTest out/gpu/win_worldtest.mp4 --gl=angle } | Select-Object TotalSeconds
npx remotion render ./build/site <id> out/<slug>_final.mp4 --gl=angle --concurrency=<N> --codec=h264 --hardware-acceleration=required --video-bitrate=16M
```
6. Benchmark concurrency as in step 7, with `npx remotion benchmark ... --gl=angle`. If Node runs out of memory, set `$env:NODE_OPTIONS="--max-old-space-size=6144"`.
7. Keep whichever track is faster for a whole video. The Docker `tts` and Python steps are unchanged.

## Track C — CPU only (no GPU path works)
Do steps 3 (bakes the Remotion shell), 6 and 7 on service `remotion`. If the control probe shows `remotion-shell egl=inherit … llvmpipe`, remove `REMOTION_BROWSER=/usr/bin/chromium` from `remotion`. That enables shared-memory capture; confirm with the log line from 4.3. Also use `--x264-preset=faster` (step 5 fallback) and the `.wslconfig` CPU/RAM from step 2.

## Track D — Optional engine work (RC7)
Only if, after steps 4–7, the GPU is still under-used and one CPU core is pegged during renders. In that case, merge static meshes per material (`BufferGeometryUtils.mergeGeometries`) or use `InstancedMesh` for repeated boxes, rods, seats, letter boxes, bunting and sunflowers. It changes the engine and is not part of this fix.

## Do not do
- `--gl=vulkan`: WSL has no NVIDIA Vulkan driver, so it ends up on lavapipe (CPU).
- `--gl=swangle`: slowest.
- NVIDIA or CUDA Linux drivers inside WSL or the image.
- `--crf` together with NVENC.
- Mixing backends within one video.

---

## Appendix A — New files
`scripts/gpu/probe.sh`, `scripts/gpu/probe.html`, `scripts/gpu/compare_frames.sh` and `.dockerignore` are in the
repo. Note: the probe table labels use "remotion-shell egl=inherit" etc. The decision table in 3.7 matches on
those labels (extra spaces ignored).

## Appendix B — Edits to existing files
B1 (`package.json`), B2 (`Dockerfile`), B3 (`remotion.config.ts`), B4 (`PostChain.tsx`) and B5
(`render_segments.ps1`) are applied on this branch; read the files for their content. Remotion is pinned to
4.0.547 (NVENC ≥4.0.500, shared-memory capture ≥4.0.534, `--chromium-flags` ≥4.0.543).

**B2-extra (step 3b only)**, inserted in the Dockerfile after the first `RUN`:
```dockerfile
RUN echo "deb http://deb.debian.org/debian trixie-backports main" > /etc/apt/sources.list.d/trixie-backports.list \
    && apt-get update \
    && apt-get install -y --no-install-recommends -t trixie-backports libgl1-mesa-dri libegl-mesa0 libglx-mesa0 libgbm1 mesa-vulkan-drivers \
    && rm -rf /var/lib/apt/lists/*
```

**B6 docs** (apply in step 8, after steps 4 and 5 pass):

`faceless-video-v3/templates/RENDER.md`, the draft/final/segments lines:
```powershell
# Draft 540x960 (GPU)
docker compose --profile gpu run --rm remotion-gpu npx remotion render ./build/site <id>Draft out/<slug>_draft.mp4 --gl=angle-egl
# Final 1080x1920 (GPU draws, NVENC encodes)
docker compose --profile gpu run --rm remotion-gpu npx remotion render ./build/site <id> out/<slug>_final.mp4 --gl=angle-egl --codec h264 --hardware-acceleration=required --video-bitrate=16M
# If Docker runs out of memory, render the final in segments instead (keep -AudioFile: its default is another video's mix)
powershell -NoProfile -ExecutionPolicy Bypass -File scripts/render_segments.ps1 -Composition <id> -OutFile out/<slug>_final.mp4 -TotalFrames <total_frames> -SegmentSize 250 -Codec h264 -VideoBitrate 16M -AudioFile public/audio/<slug>_mix.mp3
```
- If step 5 failed, use `--crf 16` (plus the chosen `--x264-preset`) instead of the NVENC flags, and `-Crf 16` instead of `-VideoBitrate 16M`.
- Replace the second note with: `- No GPU: use "docker compose run --rm remotion" and "--crf 16" (segments: -Service remotion, no -VideoBitrate). Check the GPU with "docker compose --profile gpu run --rm remotion-gpu npm run gpu:check". Use one backend for a whole video.`

`faceless-video-v3/SKILL.md`:
- The motion-check render becomes `docker compose --profile gpu run --rm remotion-gpu npx remotion render ./build/site <id>Draft out/qa/<slug>/preview.mp4 --frames=0-449 --gl=angle-egl`.
- The `angle-egl fails` troubleshooting row becomes `| GPU render fails (WebGL error, "GPU process exited") | run "docker compose --profile gpu run --rm remotion-gpu npm run gpu:check" (docs/gpu/RUNBOOK.md step 3); CPU fallback: "docker compose run --rm remotion ..." with "--crf 16"; keep one backend for the whole video |`.

---

## Verification (end to end)
Results are written into `out\gpu\NOTES.md` by the executor.

| Check | Before (CPU) | After |
|---|---|---|
| Step 1.4 vs 4.3 `V3WorldTest` render time | baseline | lower |
| Browser in the log | `executable = /usr/bin/chromium` | the chosen row's browser |
| Shared-memory capture | "Falling back to encoded screenshots" | "uses the POSIX shared-memory backend" (rows 1–4) |
| Encoder (step 5) | `libx264` | `h264_nvenc, hardware accelerated: true` |
| nvidia-smi during render | utilization.gpu ≈ idle | utilization.gpu and utilization.encoder rise |
| Engine fix (step 6) | — | PSNR inf or ≥ 50 dB on every frame |
| Episode draft, frames 0–89 (1.5 vs 9) | baseline | lower |
| Final video | — | ffprobe frame count and about -14 LUFS unchanged |

## Sources
- Remotion 4.0.547 (npm), read directly: `@remotion/renderer` `dist/open-browser.js` (flags, `--headless=old`, `--ignore-gpu-blocklist`), `browser/get-chrome-download-url.js` (own shell 158 from remotion.media), `remotion-shared-memory.js` / `prespawn-ffmpeg.js` (capture fallback), `get-codec-name.js` (NVENC, CRF rule); `@remotion/compositor-linux-x64-gnu` / `-win32-x64-msvc` FFmpeg (`h264_nvenc`, `remotionshm`); `@remotion/cli` `config/index.d.ts`, `gpu.js`, `benchmark.js`.
- `@react-three/postprocessing` 2.19.1 `EffectComposer.js`; `postprocessing` 6.39.6 `createDepthTexture()`/`removePass()`; `n8ao` 1.10.3.
- [Remotion: Using the GPU](https://www.remotion.dev/docs/gpu) · [Cloud GPU](https://www.remotion.dev/docs/miscellaneous/cloud-gpu) · [Hardware acceleration](https://www.remotion.dev/docs/hardware-acceleration) · [chrome-headless-shell](https://www.remotion.dev/docs/miscellaneous/chrome-headless-shell)
- [HyperFrames #5548](https://github.com/heygen-com/hyperframes/issues/5548) and [PR #5591](https://github.com/heygen-com/hyperframes/pull/5591): Chrome 150+ on WSL2/Mesa D3D12, EGL config counts
- [ShipIt PR #3145](https://github.com/nikzlabs/shipit/pull/3145): Chromium 153 on D3D12 in Docker Desktop with `--use-angle=gl-egl`, `GALLIUM_DRIVER=d3d12`
- [Edit PR #16](https://github.com/spheceo/edit/pull/16): WSL GPU via Mesa D3D12, no NVIDIA Vulkan in WSL
- [WSL #41675](https://github.com/microsoft/WSL/issues/41675), [WSL discussion #12513](https://github.com/microsoft/WSL/discussions/12513): D3D12 runtime segfaults, driver updates
- [Chrome: removing --headless=old](https://developer.chrome.com/blog/removing-headless-old-from-chrome)
- [Debian DSA-6605-1 Chromium 156](https://linuxsecurity.com/advisories/debian/debian-dsa-6605-1-chromium) · [Mesa 25.2 in trixie-backports](https://ftp-master.debian.org/new/mesa_25.2.3-1~bpo13%2B1.html)
- [Docker Desktop WSL 2 best practices](https://docs.docker.com/desktop/features/wsl/best-practices/) · [NVIDIA: FFmpeg with NVIDIA GPU (WSL)](https://docs.nvidia.com/video-technologies/video-codec-sdk/13.0/ffmpeg-with-nvidia-gpu/index.html) · [NVENC support matrix](https://developer.nvidia.com/video-encode-and-decode-gpu-support-matrix-new) · [NVIDIA forum: no drivers inside WSL2](https://forums.developer.nvidia.com/t/building-ffmpeg-with-nvenc-inside-docker-container-in-wsl-2-linux-distro/155102)
- Chrome for Testing 149.0.7827.22 linux64 zips: HTTP 200 checked on storage.googleapis.com.
