// QA stills of one composition from the existing bundle, with a single browser (much faster than one
// `remotion still` per frame), checked against the engine's QA telemetry.
//
//   docker compose --profile gpu run --rm remotion-gpu node scripts/v3/qa_stills.mjs <id>Draft out/qa/<slug> 0,40,95
//   ... qa_stills.mjs <id>Draft out/qa/<slug>_sweep --every 15 --scale 0.25 --strict     (sweep: one frame per 0.5 s)
//
// Flags: --every N (every Nth frame of the composition; with a frame list too, both are rendered), --scale S
// (still scale, 0.25 for a fast sweep), --strict (warnings fail too), --fast X (default 0.02: a frame whose camera
// moves faster than X, in frame widths per frame or subject distances per frame, or that sits under a transition
// veil above 0.5, is reported SKIP and not checked: whips, fast glides and fly-throughs are judged in the draft).
// Writes <outDir>/qa_report.json.
// Same backend as the renders: REMOTION_GL and REMOTION_BROWSER come from docker-compose.yml (unset browser =
// Remotion's own shell). Optional env: BROWSER (overrides REMOTION_BROWSER), CHROME_MODE (e.g. chrome-for-testing),
// BUNDLE (default ./build/site).
//
// Telemetry (src/engine/v3/qa/telemetry.ts, Stage.tsx), one `QA <json>` console line each:
//   {type:"frame", cameraInside, insideMesh, isDipBlack}
//   {type:"actor", id, speaking, x, y, top, boundsTop, occluded: "head"|"chest"|null, occluder}
//   {type:"prop", id, owner, gap, detached}
//   {type:"crowd", id, variants, count}
import fs from "node:fs";
import path from "node:path";
import { openBrowser, renderStill, selectComposition } from "@remotion/renderer";

// NDC limits: full silhouette top (hat, plume), bare head top, horizontal safe zone; crowd variants (MOTION.md)
const QA_LIMITS = { boundsTop: 0.94, headTop: 0.9, x: 0.85, minCrowdVariants: 10 };

const args = process.argv.slice(2);
const flag = (name) => {
  const i = args.indexOf(name);
  if (i < 0) return undefined;
  const v = args[i + 1];
  args.splice(i, 2);
  return v;
};
const strict = args.includes("--strict");
if (strict) args.splice(args.indexOf("--strict"), 1);
const every = Number(flag("--every") ?? 0);
const scale = Number(flag("--scale") ?? 1);
const fast = Number(flag("--fast") ?? 0.02);
const extra = JSON.parse(flag("--props") ?? "{}"); // QA switches, e.g. --props '{"ink":true}'
const [id, outDir, list = ""] = args;
if (!id || !outDir || (!list && !every)) {
  console.error("usage: node scripts/v3/qa_stills.mjs <compositionId> <outDir> [frame,frame,...] [--every N] [--scale S] [--fast X] [--strict]");
  process.exit(2);
}

/** failures and warnings for one telemetry event */
export const validate = (q, state) => {
  const fail = [], warn = [];
  if (q.type === "frame") {
    state.dip = !!q.isDipBlack;
    state.fast = (q.camSpeed ?? 0) > fast || (q.veil ?? 0) > 0.5;
    if (q.cameraInside && !q.isDipBlack) fail.push(`camera is inside or against "${q.insideMesh}" (wall clip)`);
  } else if (q.type === "actor") {
    const who = q.id + (q.speaking ? " (speaking)" : "");
    if (q.occluded === "head") fail.push(`${who} head hidden behind "${q.occluder}"`);
    // a deliberate foreground edge (ActorDef.fg) is only checked for a hidden head
    else if (q.fg) return state.dip ? { fail: [], warn: [] } : { fail, warn };
    else if (q.occluded === "chest") warn.push(`${who} chest hidden behind "${q.occluder}"`);
    if (q.boundsTop > QA_LIMITS.boundsTop) fail.push(`${who} hat/plume top ${q.boundsTop} is above ${QA_LIMITS.boundsTop} (cropped)`);
    else if (q.top > QA_LIMITS.headTop) fail.push(`${who} head top ${q.top} is above ${QA_LIMITS.headTop}`);
    if (Math.abs(q.x) > QA_LIMITS.x) (q.speaking ? fail : warn).push(`${who} x ${q.x} is outside +-${QA_LIMITS.x}`);
  } else if (q.type === "prop") {
    if (q.detached) fail.push(`${q.owner}'s prop is ${Math.round(q.gap * 100)} cm from the hand (floating)`);
  } else if (q.type === "crowd") {
    if (q.variants < QA_LIMITS.minCrowdVariants) fail.push(`${q.id} has ${q.variants} variant(s) for ${q.count} people (minimum ${QA_LIMITS.minCrowdVariants})`);
  } else warn.push(`unknown QA event ${JSON.stringify(q).slice(0, 80)}`);
  // nothing on a black dip frame is visible
  return state.dip && q.type !== "frame" ? { fail: [], warn: [] } : { fail, warn };
};

const serveUrl = path.resolve(process.env.BUNDLE || "build/site");
if (!fs.existsSync(path.join(serveUrl, "index.html"))) {
  console.error(`no bundle at ${serveUrl}: run "npx remotion bundle src/index.ts --out-dir=./build/site" first`);
  process.exit(1);
}
const browserExecutable = process.env.BROWSER || process.env.REMOTION_BROWSER || undefined;
const chromiumOptions = { gl: process.env.REMOTION_GL || "angle-egl" };
const chromeMode = process.env.CHROME_MODE || undefined;
const options = { browserExecutable, chromiumOptions, logLevel: "error", ...(chromeMode ? { chromeMode } : {}) };
const inputProps = { qa: true, ...extra };

const browser = await openBrowser("chrome", options);
let failed = 0, warned = 0, skipped = 0;
const report = { compositionId: id, strict, limits: QA_LIMITS, frames: [] };
try {
  const composition = await selectComposition({ serveUrl, id, inputProps, puppeteerInstance: browser, ...options });
  fs.mkdirSync(outDir, { recursive: true });
  const n = composition.durationInFrames;
  const wanted = list.split(",").filter(Boolean).map(Number);
  if (every > 0) for (let f = 0; f < n; f += every) wanted.push(f);
  const frames = [...new Set(wanted.filter(Number.isFinite).map((f) => Math.min(n - 1, Math.max(0, Math.round(f)))))].sort((a, b) => a - b);
  for (const frame of frames) {
    const t0 = Date.now();
    const output = path.join(outDir, `f${String(frame).padStart(5, "0")}.png`);
    const state = { dip: false, fast: false }, fail = [], warn = [], seen = new Set();
    try {
      await renderStill({
        composition, serveUrl, frame, output, inputProps, scale, puppeteerInstance: browser, timeoutInMilliseconds: 240000, ...options,
        onBrowserLog: (l) => {
          if (l.text.startsWith("QA ")) {
            if (seen.has(l.text)) return; // the frame renders more than once (warm-up pass)
            seen.add(l.text);
            if (process.env.QA_VERBOSE) console.log(`  ${l.text}`);
            let q;
            try { q = JSON.parse(l.text.slice(3)); } catch { warn.push(`malformed QA line ${l.text.slice(0, 80)}`); return; }
            const r = validate(q, state);
            fail.push(...r.fail);
            warn.push(...r.warn);
            return;
          }
          if (l.type === "error" && !/404|Failed to load resource/.test(l.text)) console.log(`  [browser] ${l.text.slice(0, 240)}`);
        },
      });
    } catch (e) {
      fail.push(`render failed: ${String(e.message || e).slice(0, 600)}`);
    }
    if (state.fast) {
      report.frames.push({ frame, output, status: "SKIP", reason: "rapid camera move or transition" });
      skipped++;
      console.log(`frame ${frame}: SKIP (rapid camera or transition)`);
      continue;
    }
    if (strict) fail.push(...warn.splice(0));
    for (const m of fail) console.error(`frame ${frame} QA FAIL: ${m}`);
    for (const m of warn) console.warn(`frame ${frame} QA WARN: ${m}`);
    failed += fail.length;
    warned += warn.length;
    report.frames.push({ frame, output, status: fail.length ? "FAIL" : warn.length ? "WARN" : "PASS", failures: fail, warnings: warn });
    console.log(`frame ${frame}: ${fail.length ? "FAIL" : warn.length ? "WARN" : "PASS"} (${((Date.now() - t0) / 1000).toFixed(1)} s)`);
  }
  const bad = report.frames.filter((f) => f.status === "FAIL").map((f) => f.frame);
  report.summary = { frames: frames.length, skipped, failures: failed, warnings: warned, failFrames: bad };
  fs.writeFileSync(path.join(outDir, "qa_report.json"), JSON.stringify(report, null, 2));
  console.log(`QA SUMMARY: ${frames.length} frame(s), ${skipped} skipped (rapid camera), ${failed} failure(s), ${warned} warning(s); FAIL frames: ${bad.join(",") || "none"}`);
} finally {
  await browser.close({ silent: true });
}
process.exit(failed ? 1 : 0);
