import { Config } from "@remotion/cli/config";

Config.setVideoImageFormat("jpeg");
Config.setOverwriteOutput(true);
// Software WebGL needs a long timeout; hardware WebGL finishes well inside it.
Config.setTimeoutInMilliseconds(120000);

// GL backend per service (docker-compose.yml: REMOTION_GL). On WSL2, angle-egl
// (`--use-gl=angle --use-angle=gl-egl`) reaches Mesa's D3D12 driver; native Windows has no
// gl-egl, so it defaults to ANGLE (Direct3D 11) there. swangle is the software fallback.
// Check the GPU: docker compose --profile gpu run --rm remotion-gpu npm run gpu:check
const gl = (process.env.REMOTION_GL ?? (process.platform === "win32" ? "angle" : "angle-egl")) as Parameters<
  typeof Config.setChromiumOpenGlRenderer
>[0];
Config.setChromiumOpenGlRenderer(gl);

// Browser per service (docker-compose.yml, docs/gpu/RUNBOOK.md step 4). Unset = Remotion's own
// Chrome Headless Shell, the only browser with shared-memory frame capture.
// --browser-executable / --chrome-mode on the command line still win.
if (process.env.REMOTION_BROWSER) Config.setBrowserExecutable(process.env.REMOTION_BROWSER);
const chromeMode = process.env.REMOTION_CHROME_MODE;
if (chromeMode === "headless-shell" || chromeMode === "chrome-for-testing") Config.setChromeMode(chromeMode);
// Extra Chromium flags as JSON (keys without "--"), e.g. {"use-angle":"gles-egl"}.
if (process.env.REMOTION_CHROMIUM_FLAGS) Config.setChromiumFlags(JSON.parse(process.env.REMOTION_CHROMIUM_FLAGS));

// Tabs rendering in parallel. One Chrome GPU process serves all tabs and the GTX 1650 has 4 GB,
// so measure before raising it (docs/gpu/RUNBOOK.md step 7).
Config.setConcurrency(Number(process.env.REMOTION_CONCURRENCY ?? 1));
