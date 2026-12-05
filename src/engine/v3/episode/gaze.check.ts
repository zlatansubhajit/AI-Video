// Self-check of the eye lead (run: npx esbuild src/engine/v3/episode/gaze.check.ts --bundle --platform=node | node)
import assert from "node:assert/strict";
import { glanceAt } from "./resolve";
import { EYE_LEAD, emptyParts, eyeLeadAt } from "../cutout/parts";

// facing 1 -> -1 at frame 20: eyes glance back over the 3 frames before, full on the last, nothing after
const flip: [number, -1 | 0 | 1][] = [[0, 1], [20, -1]];
assert.deepEqual(glanceAt(flip, 16), { target: 0, k: 0 });
assert.equal(glanceAt(flip, 17).target, -1);
assert.ok(Math.abs(glanceAt(flip, 17).k - 1 / 3) < 1e-9);
assert.equal(glanceAt(flip, 19).k, 1);
assert.equal(glanceAt(flip, 20).k, 0);
// from the lens (0) toward screen right: the glance goes to +1 (screen terms)
assert.equal(glanceAt([[0, 0], [10, 1]], 9).target, 1);
// a key that repeats the same facing is not a turn
assert.equal(glanceAt([[0, 1], [10, 1]], 9).k, 0);

// head turn keyed 0 -> 1 between frames 10 and 20: the eyes are ahead while it moves, level once it lands
const t = emptyParts();
t.turn = [{ frame: 20, value: 1, ease: 10, style: "smooth" }];
assert.equal(eyeLeadAt(t, 5), 0);
assert.ok(eyeLeadAt(t, 12) > 0.02, "eyes ahead mid-turn");
assert.ok(Math.abs(eyeLeadAt(t, 20 + EYE_LEAD)) < 1e-9, "no lead after the turn");
console.log("gaze.check ok");
