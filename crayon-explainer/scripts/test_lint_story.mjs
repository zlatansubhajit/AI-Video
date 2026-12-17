// Self-check of the story lint's number reader: node crayon-explainer/scripts/test_lint_story.mjs
import assert from "node:assert/strict";
import { numbers } from "./lint_story.mjs";

const v = (t) => numbers(t).map((n) => n.value);
assert.deepEqual(v("a hundred and five billion dollars"), [105e9]);
assert.deepEqual(v("Up to $105B, and $60.1B of $107.6B"), [105e9, 60.1e9, 107.6e9]);
assert.deepEqual(v("about thirty billion, 39,200 job cuts in 2001"), [30e9, 39200, 2001]);
assert.deepEqual(v("one in twelve, 5 % of the S&P 500"), [1, 12, 5, 500]);
assert.deepEqual(v("twenty-five years and a million users"), [25, 1e6]);
assert.deepEqual(v("see https://example.com/2025/11/18/x for it"), []);
assert.equal(numbers("one question").at(0).spelled, true);
console.log("lint_story numbers OK");
