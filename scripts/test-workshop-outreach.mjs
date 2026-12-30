// Run with Node 24. No credentials, live messages or bookings.
import test from "node:test";
import assert from "node:assert/strict";
import { due, channel, recommend, low } from "../lib/workshops/outreach.ts";
import { sessions } from "../lib/workshops/catalog.ts";
const s = sessions[0],
  t = Date.parse(s.start),
  hour = 3600000;
const b = {
  state: "paid",
  workshop: s.id,
  notices: { confirmed: "accepted" },
  email: "user@example.invalid",
  created_at: new Date(t - 250 * hour).toISOString(),
};
test("Reminder windows use the actual class instant and skip old windows", () => {
  for (const [hours, key] of [
    [180, null],
    [168, "week"],
    [165, "week"],
    [120, null],
    [48, "reminder"],
    [47, "reminder"],
    [3, null],
    [2, "soon"],
    [0, null],
  ]) {
    assert.equal(due(b, s, t - hours * hour), key);
    if (key)
      for (const status of ["sending", "accepted", "check delivery"])
        assert.equal(
          due(
            { ...b, notices: { ...b.notices, [key]: status } },
            s,
            t - hours * hour,
          ),
          null,
        );
  }
  assert.equal(due({ ...b, notices: {} }, s, t - hour), "confirmed");
  assert.equal(
    due(
      { ...b, created_at: new Date(t - 2 * hour).toISOString() },
      s,
      t - 1.9 * hour,
    ),
    null,
  );
  for (const state of ["refunded", "closed", "review"])
    assert.equal(due({ ...b, state }, s, t - 48 * hour), null);
});
test("Waitlist offers expire and never repeat", () => {
  assert.equal(
    due({ ...b, state: "wait", notices: {} }, s, t - hour),
    "waitlisted",
  );
  const hold = {
    ...b,
    state: "hold",
    expires: new Date(t - hour).toISOString(),
    notices: { offer: "due" },
  };
  assert.equal(due(hold, s, t - 2 * hour), "offer");
  assert.equal(due(hold, s, t - hour), null);
  assert.equal(
    due({ ...hold, notices: { offer: "accepted" } }, s, t - 2 * hour),
    null,
  );
});
test("Optional mail requires attendance and affirmative consent", () => {
  const attended = {
    ...b,
    followups: true,
    stop_key: "test",
    attendance: "present",
  };
  const end = t + s.hours * hour;
  assert.equal(due(attended, s, end + hour), null);
  assert.equal(due(attended, s, end + 2 * hour), "review");
  assert.equal(due(attended, s, end + 72 * hour), "next");
  for (const change of [
    { followups: false },
    { state: "refunded" },
    { attendance: "absent" },
    { request: "Cancellation" },
  ])
    assert.equal(due({ ...attended, ...change }, s, end + 3 * hour), null);
});
test("Related classes must be open, available, in the future and new to the guest", () => {
  const stock = sessions.map((x) => ({ id: x.id, left: 2, paused: false }));
  assert.equal(recommend(b, [b], stock, sessions, t).id, "0121");
  assert.equal(
    recommend(b, [b, { ...b, workshop: "0121" }], stock, sessions, t).id,
    "0429",
  );
  assert.equal(
    recommend(
      b,
      [],
      stock.map((x) => ({ ...x, paused: true })),
      sessions,
      t,
    ),
    undefined,
  );
  assert.equal(
    recommend(
      b,
      [],
      stock.map((x) => ({ ...x, left: 0 })),
      sessions,
      t,
    ),
    undefined,
  );
  assert.equal(
    recommend(b, [], stock, sessions, t + 365 * 24 * hour),
    undefined,
  );
});
test("Low seat alerts use paid places. Holds and waitlists do not trigger them", () => {
  assert.equal(low(s, Array(4).fill(b), { left: 2 }, t - hour), 2);
  assert.equal(low(s, Array(4).fill(b), { left: 1 }, t - hour), 0);
  assert.equal(low(s, Array(6).fill(b), { left: 0 }, t - hour), 0);
  assert.equal(low(s, Array(5).fill(b), { left: 1 }, t + hour), 0);
});
test("Source tracking keeps known channel names only", () => {
  assert.equal(channel("FACEBOOK"), "facebook");
  assert.equal(channel("user@example.invalid"), "direct");
});
