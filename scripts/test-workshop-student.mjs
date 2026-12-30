// Node 24. Synthetic records only.
import test from "node:test";
import assert from "node:assert/strict";
import {
  studentView,
  suggestions,
  materials,
} from "../lib/workshops/student.ts";
import { track } from "../lib/workshops/outreach.ts";
import { sessions } from "../lib/workshops/catalog.ts";
const s = sessions[0],
  end = Date.parse(s.start) + s.hours * 3600000;
const paid = {
  buyer: "a",
  student: "Sample",
  workshop: s.id,
  state: "paid",
  completed: true,
  attendance: "present",
  email: "private@example.invalid",
  signature: "secret",
  stop_key: "private-key",
};
const stock = sessions.map((s) => ({ id: s.id, paused: false, left: 2 }));
const data = (rows, now = end, inventory = stock) =>
  studentView("a", rows, sessions, inventory, now);
test("Only the authenticated buyer sees their own results", () => {
  const d = data([{ ...paid, buyer: "b", student: "Someone else" }, paid]);
  assert.equal(d.records.length, 1);
  assert.equal(d.records[0].recipient, "Sample");
  assert.doesNotMatch(
    JSON.stringify(d),
    /Someone else|private|secret|buyer|email|signature/,
  );
  assert.deepEqual(data([{ ...paid, buyer: "b" }]).records, []);
});
test("Attendance, payment, end time and completion are all required", () => {
  for (const change of [
    { state: "wait" },
    { state: "review" },
    { state: "hold" },
    { state: "refunded" },
    { attendance: "pending" },
    { attendance: "absent" },
    { completed: false },
  ]) {
    const b = data([{ ...paid, ...change }]).records[0];
    assert.ok(!b.earned && !b.recipient);
  }
  assert.equal(data([paid], end - 1).records[0].earned, false);
  assert.equal(data([paid], end).records[0].earned, true);
  assert.equal(data([{ ...paid, state: "closed" }]).records.length, 0);
});
test("Rebookings count once and family certificates include both names", () => {
  assert.equal(data([{ ...paid, state: "refunded" }, paid]).records.length, 1);
  const pair = data(
    [{ ...paid, workshop: "0624", teen: "Sam" }],
    Date.parse("2027-07-04"),
  ).records[0];
  assert.equal(pair.recipient, "Sample & Sam");
});
test("No recommendation duplicates or unavailable classes", () => {
  const d = data([paid]);
  assert.equal(suggestions(d, track, sessions)[0][0], "0121");
  const result = suggestions(
    data(
      [paid, { ...paid, workshop: "0121", state: "wait" }],
      end,
      stock.map((x) => ({
        ...x,
        paused: x.id === "0429",
        left: x.id === "0325" ? 0 : 2,
      })),
    ),
    track,
    sessions,
  );
  assert.ok(
    result.every(([id]) => !["0121", "0429", "0325", "0114"].includes(id)),
  );
  assert.deepEqual(
    suggestions(data([], Date.parse("2027-07-01")), track, sessions),
    [],
  );
});
test("Each workshop has a distinct badge and guided practice", () => {
  assert.equal(new Set(sessions.map((s) => materials[s.id].badge)).size, 12);
  for (const s of sessions) {
    assert.equal(materials[s.id].prompts.length, 3);
    assert.ok(materials[s.id].practice.length > 30);
  }
});
