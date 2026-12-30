import test from "node:test";
import assert from "node:assert/strict";
import { resolveSession, schedule } from "../lib/workshops/catalog.ts";
import {
  series,
  finance,
  checkWindow,
  passURL,
  passCode,
  suppliesOk,
} from "../lib/workshops/operations.ts";
test("Recurring sessions retain Central closing time and weekday", () => {
  assert.deepEqual(series("2027-01-29", "monthly", 3), [
    "2027-01-29",
    "2027-02-26",
    "2027-03-26",
  ]);
  assert.deepEqual(series("2027-01-29", "fortnight", 2), [
    "2027-01-29",
    "2027-02-12",
  ]);
  assert.deepEqual(series("2027-02-29", "weekly", 1), []);
  assert.deepEqual(series("2027-01-29", "weekly", 13), []);
  assert.equal(
    schedule(resolveSession("0114-2027-07-08")).end,
    "20270708T200000Z",
  );
  assert.equal(
    schedule(resolveSession("0114-2027-11-18")).end,
    "20271118T210000Z",
  );
  assert.equal(resolveSession("0114-2027-02-30"), undefined);
});
test("Paid pairs, partial and full refunds and costs", () => {
  assert.deepEqual(
    finance(
      [
        { state: "paid", teen: "Test", cents: 7000, refund: 500 },
        { state: "refunded", cents: 2000, refund: 2000 },
        { state: "pending", cents: 3000 },
      ],
      1200,
    ),
    {
      gross: 9000,
      refunds: 2500,
      net: 6500,
      cost: 1200,
      profit: 5300,
      paid: 1,
    },
  );
  assert.ok(suppliesOk([{ name: "Pads", need: 6, ready: 4 }]));
  assert.ok(!suppliesOk([{ name: "Pads", need: 6, ready: -1 }]));
});
test("Pass and arrival window boundaries", () => {
  const s = resolveSession("0114"),
    t = Date.parse(s.start);
  assert.ok(checkWindow(s, t - 1800000));
  assert.ok(!checkWindow(s, t - 1800001));
  assert.ok(!checkWindow(s, t + 7200000));
  const id = "bdcf1290-365a-4b27-b4a5-0505186f4ca0";
  assert.equal(passCode(passURL(id)), id);
  assert.equal(passCode("https://example.org/#check=" + id), "");
});
