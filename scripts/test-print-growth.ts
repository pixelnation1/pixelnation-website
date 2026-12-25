import assert from "node:assert/strict";
import {
  day,
  report,
  shift,
  capacity,
  restock,
  type Inputs,
} from "../lib/print-lab/growth";
import { printers } from "../lib/print-lab/jobs";
assert.equal(day("2026-03-09T04:59:00Z"), "2026-03-08");
assert.equal(day("2026-03-09T05:00:00Z"), "2026-03-09");
const today = "2026-12-24";
const sale = {
  product_id: "1",
  reason: "Sale",
  cost: 300,
  price: 1200,
  fees: 50,
  delta: -2,
  created_at: "2026-12-24T06:00:00Z",
};
const data: Inputs = {
  products: [{ id: "1", sku: "ABC", name: "Box" }],
  sales: [
    sale,
    { ...sale, created_at: "2026-12-21T05:59:00Z" },
    { ...sale, reason: "Damaged", delta: -1 },
  ],
  waiting: [{ costs: { hours: 32 } }, { costs: null }],
  spools: [{ id: "x", grams: 150, low_grams: 100, label: "PLA" }],
  use: [
    {
      spool_id: "x",
      grams: -280,
      reason: "Waste",
      created_at: "2026-12-01T18:00:00Z",
    },
  ],
  runs: printers.flatMap((printer) =>
    Array.from({ length: 28 }, (_, i) => ({
      printer,
      minutes: 420,
      revenue: i ? 5000 : 0,
      failed: !i,
      expenses: 300,
      material: 200,
      recorded: shift(today, -i - 1) + "T12:00:00Z",
    })),
  ),
};
const r = report(data, today);
assert.deepEqual(
  r.periods.map((p) => p.sales),
  [2400, 2400, 4800, 2400],
);
assert.equal(r.periods[0].products[0].profit, 1400);
assert.equal(r.periods[0].production, 0);
assert.equal(r.machines[0].profit, 121000);
assert.equal(r.unknown, 1);
assert.deepEqual(restock(r.spools[0], 7), { order: true, grams: 90, days: 15 });
assert.match(capacity(r, [8, 8], 30000, 40).reason, /Review a third/);
assert.match(capacity(r, [10, 8], 30000, 40).reason, /available time/);
assert.match(capacity(r, [8, 8], 900000, 1).reason, /exceeds/);
assert.match(
  capacity(report({ ...data, runs: [] }, today), [8, 8], 30000, 40).reason,
  /Collect/,
);
console.log("Growth cases passed");
