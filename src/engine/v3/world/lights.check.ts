// Self-check of the light blend (run: npx esbuild src/engine/v3/world/lights.check.ts --bundle --platform=node | node)
import assert from "node:assert/strict";
import { LIGHTS3, mixLight3 } from "./lights";

const a = LIGHTS3.golden, b = LIGHTS3.golden_drama;
assert.deepEqual(mixLight3(a, b, 0), a, "k 0 is the first preset");
assert.deepEqual(mixLight3(a, b, 1), b, "k 1 is the second preset");
const m = mixLight3(a, b, 0.5);
assert.equal(m.sun.elev, (a.sun.elev + b.sun.elev) / 2, "numbers blend");
assert.equal(m.char.tint[1], (a.char.tint[1] + b.char.tint[1]) / 2, "arrays blend");
assert.match(m.skyTop, /^#[0-9a-f]{6}$/, "colours stay hex");
assert.equal(mixLight3(a, LIGHTS3.night, 0.4).night, false, "switches flip half-way");
assert.equal(mixLight3(a, LIGHTS3.night, 0.6).night, true);
console.log("lights.check ok");
