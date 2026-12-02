// QA stills of one composition from the existing bundle, with a single browser (much faster than one
// `remotion still` per frame).
//
//   docker compose --profile gpu run --rm remotion-gpu node scripts/v3/qa_stills.mjs <id>Draft out/qa/<slug> 0,40,95
//
// Same backend as the renders: REMOTION_GL and REMOTION_BROWSER come from docker-compose.yml (unset browser =
// Remotion's own shell). Optional env: BROWSER (overrides REMOTION_BROWSER),
// CHROME_MODE (e.g. chrome-for-testing), BUNDLE (default ./build/site).
import fs from "node:fs";
import path from "node:path";
import { openBrowser, renderStill, selectComposition } from "@remotion/renderer";

// speaking actors must keep their head below the top 4 %, inside x +-0.85, and clear of the caption band (NDC)
const QA_LIMITS = { top: 0.92, x: 0.85, band: [-0.58, -0.26] };

const [id, outDir, list] = process.argv.slice(2);
if (!id || !outDir || !list) {
  console.error("usage: node scripts/v3/qa_stills.mjs <compositionId> <outDir> <frame,frame,...>");
  process.exit(2);
}

const serveUrl = path.resolve(process.env.BUNDLE || "build/site");
if (!fs.existsSync(path.join(serveUrl, "index.html"))) {
  console.error(`no bundle at ${serveUrl}: run "npx remotion bundle src/index.ts --out-dir=./build/site" first`);
  process.exit(1);
}
const browserExecutable = process.env.BROWSER || process.env.REMOTION_BROWSER || undefined;
const chromiumOptions = { gl: process.env.REMOTION_GL || "angle-egl" };
const chromeMode = process.env.CHROME_MODE || undefined;
const options = { browserExecutable, chromiumOptions, logLevel: "error", ...(chromeMode ? { chromeMode } : {}) };
const inputProps = { qa: true };

const browser = await openBrowser("chrome", options);
let failed = 0;
try {
  const composition = await selectComposition({ serveUrl, id, inputProps, puppeteerInstance: browser, ...options });
  fs.mkdirSync(outDir, { recursive: true });
  const frames = [...new Set(list.split(",").map(Number))]
    .filter((f) => Number.isFinite(f))
    .map((f) => Math.min(composition.durationInFrames - 1, Math.max(0, Math.round(f))))
    .sort((a, b) => a - b);
  for (const frame of frames) {
    const t0 = Date.now();
    const output = path.join(outDir, `f${String(frame).padStart(5, "0")}.png`);
    try {
      await renderStill({
        composition, serveUrl, frame, output, inputProps, puppeteerInstance: browser, timeoutInMilliseconds: 240000, ...options,
        onBrowserLog: (l) => {
          if (l.text.startsWith("QA ")) {
            const q = JSON.parse(l.text.slice(3));
            const why = q.top > QA_LIMITS.top ? `head top ${q.top} is above ${QA_LIMITS.top}` : Math.abs(q.x) > QA_LIMITS.x ? `x ${q.x} is outside +-${QA_LIMITS.x}` : q.y > QA_LIMITS.band[0] && q.y < QA_LIMITS.band[1] ? `head y ${q.y} sits in the caption band` : "";
            if (why) { failed++; console.error(`frame ${frame} QA FAIL: ${q.id} ${why}`); }
            return;
          }
          if (l.type === "error" && !/404|Failed to load resource/.test(l.text)) console.log(`  [browser] ${l.text.slice(0, 240)}`);
        },
      });
      console.log(`frame ${frame}: ${output} (${((Date.now() - t0) / 1000).toFixed(1)} s)`);
    } catch (e) {
      failed++;
      console.error(`frame ${frame} FAILED: ${String(e.message || e).slice(0, 600)}`);
    }
  }
} finally {
  await browser.close({ silent: true });
}
process.exit(failed ? 1 : 0);
