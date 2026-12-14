// npx esbuild src/engine/v3/camera/drift.check.ts --bundle --platform=node | node
import assert from "node:assert";
import { driftFrame } from "./moves";

const g: [number, number][] = [[60, 84]];
assert.equal(driftFrame(0, g), 0);
assert.equal(driftFrame(30, g), 30, "drifts before the glide");
assert.equal(driftFrame(60, g), 60, "continuous where the glide starts");
assert.ok(driftFrame(72, g) > 0 && driftFrame(72, g) < 60, "fades during the glide");
assert.equal(driftFrame(84, g), 0, "glide lands on its framing");
assert.equal(driftFrame(100, g), 16, "restarts after landing");
assert.equal(driftFrame(10, [[0, 24]]), 0, "a glide at the shot start holds the drift");
assert.equal(driftFrame(50, []), 50);
console.log("drift ok");
