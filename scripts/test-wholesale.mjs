// node --test scripts/test-wholesale.mjs (Node 22.18+)
import { test } from "node:test";
import assert from "node:assert/strict";
import { choices, price, steps } from "../app/wholesale/workflow.ts";
test("only the shop decides on an outstanding quote", () => {
  for (const stage of Object.keys(steps)) {
    assert.deepEqual(
      choices(stage, false),
      stage === "Quoted" ? ["Approved", "Declined"] : [],
    );
    assert.deepEqual(
      choices(stage, true),
      stage === "Quoted" ? [] : steps[stage],
    );
    if (stage !== "Approved") assert.ok(!steps[stage].includes("Repairing"));
  }
});
test("prices are positive whole cents", () => {
  for (const invalid of [
    "",
    "0",
    "0.00",
    "-1",
    "2e3",
    "11.123",
    "100000",
    "NaN",
  ])
    assert.equal(price(invalid), null);
  assert.equal(price("125"), 12500);
  assert.equal(price("125.10"), 12510);
});
