// Self-check of the part-key easing (run: npx esbuild src/engine/v3/cutout/parts.check.ts --bundle --platform=node | node)
import assert from "node:assert/strict";
import { handAt, handPoint, numAt, partEase } from "./parts";
import type { RigGeom } from "./types";

const geom: RigGeom = { shoulderX: 0.25, shoulderY: 0.6, headY: 1.1, headR: 0.5, legSeg: 0.72, armSeg: 0.55 };

// gesture: dips below 0 (anticipation), overshoots above 1, ends exactly at 1
const g = Array.from({ length: 101 }, (_, i) => partEase(i / 100, "gesture"));
assert.ok(Math.min(...g) < -0.05 && Math.min(...g) > -0.12, "anticipation about 10 %");
assert.ok(Math.max(...g) > 1.02 && Math.max(...g) < 1.15, "small overshoot");
assert.equal(partEase(1, "gesture"), 1);
assert.equal(partEase(0, "smooth"), 0);

// a key arrives at its frame, holds after, and the next key starts from the held value
const keys = [{ frame: 10, value: 20, ease: 6, style: "smooth" as const }, { frame: 30, value: -10, ease: 10, style: "smooth" as const }];
assert.equal(numAt(keys, 3), 0);
assert.equal(numAt(keys, 10), 20);
assert.equal(numAt(keys, 19), 20);
assert.ok(Math.abs(numAt(keys, 25) - 5) < 0.01, "halfway between 20 and -10");
assert.equal(numAt(keys, 40), -10);

// hands: rest -> temple -> released
const hk = [{ frame: 10, value: "temple" as const, ease: 8, style: "gesture" as const }, { frame: 30, value: null, ease: 6, style: "smooth" as const }];
assert.equal(handAt(hk, 0, geom).w, 0);
const at = handAt(hk, 12, geom);
assert.equal(at.w, 1);
assert.ok(Math.abs(at.x - 0.5) < 1e-9 && Math.abs(at.y - 1.18) < 1e-9, "on the temple");
assert.ok(handAt(hk, 27, geom).w > 0 && handAt(hk, 27, geom).w < 1, "releasing");
assert.equal(handAt(hk, 31, geom).w, 0);
const hp = handPoint(["mouth", 0.4, 0.1], geom);
assert.ok(Math.abs(hp[0] - 0.74) < 1e-9 && Math.abs(hp[1] - 0.98) < 1e-9, "gesture plus offset");
console.log("parts.check: ok");
