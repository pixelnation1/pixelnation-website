import assert from "node:assert/strict";
import { enrollmentSummary } from "../lib/training-program";
import { waitlistStatus, welcomeNote, seatCount, type Enrollment } from "../lib/academy/dashboard";

const waiting: Enrollment = {
  id: "example", optionId: "bootcamp-spring", name: "Example", paidCents: 0,
  note: "", stage: "waitlisted", preference: "deposit",
};
const today = "2026-12-23";
const date = new Date(today + "T18:00:00Z");
assert.equal(seatCount([waiting], "level1-feb"), 0);
assert.equal(welcomeNote(waiting, "", ""), "");
for (const optionId of ["level1-feb", "level2-mar"]) {
  const full = Array.from({length: 6}, (_, i): Enrollment => ({
    ...waiting, id: String(i), optionId, stage: "confirmed", paidCents: 32500,
  }));
  assert.equal(waitlistStatus(waiting, full, today), "Waiting for space");
  assert.match(waitlistStatus(waiting, full.slice(1), today), /Opening available/);
}
assert.match(waitlistStatus(waiting, [], "2027-02-05"), /Date passed/);
assert.match(welcomeNote({...waiting, stage:"confirmed", paidCents:42500}, "Emporia", "9–3"), /1,274.00/);
assert.match(enrollmentSummary(waiting.optionId, "deposit", "", date, true)!, /WAITLIST/);
assert.equal(enrollmentSummary("missing", "full", "", date, true), null);
assert.equal(enrollmentSummary("level1-feb", "deposit", "", new Date("2027-01-22T18:00Z")), null);
assert.match(enrollmentSummary("level1-feb", "full", "", date)!, /ENROLLMENT REQUEST/);
