import { PUBLIC_SESSIONS, PUBLIC_CLASS_CAPACITY, ENROLLMENT_OPTIONS, displayDate, balanceDueDate } from "../training-program";

export const STAGES = ["inquiry", "invoiced", "waitlisted", "confirmed", "completed", "cancelled"] as const;
export type Stage = typeof STAGES[number];
export const STAGE_LABELS: Record<Stage, string> = { inquiry: "New inquiry", invoiced: "Invoice sent", waitlisted: "Waitlisted", confirmed: "Confirmed", completed: "Completed", cancelled: "Cancelled" };
export type Enrollment = { id: string; name: string; optionId: string; stage: Stage; paidCents: number; preference: "deposit" | "full"; note: string; email?: string; phone?: string; invoiceReference?: string; version?: number; source?: "manual" | "website"; createdAt?: string; updatedAt?: string };
export const optionFor = (id: string) => ENROLLMENT_OPTIONS.find(option => option.id === id);
export function sessionIds(optionId: string): string[] {
  if (optionId === "bootcamp-spring") return ["level1-feb", "level2-mar"];
  if (optionId === "bootcamp-summer") return ["level1-apr", "level2-jun"];
  return PUBLIC_SESSIONS.some(s => s.id === optionId) ? [optionId] : [];
}
export const reservesSeat = (e: Enrollment) => e.stage === "confirmed" || e.stage === "completed";
export const seatCount = (rows: Enrollment[], id: string) => rows.filter(e => reservesSeat(e) && sessionIds(e.optionId).includes(id)).length;
export const balance = (e: Enrollment) => Math.max(0, (optionFor(e.optionId)?.price ?? 0) * 100 - e.paidCents);
export const paymentStatus = (e: Enrollment) => balance(e) === 0 ? "Paid in full" : e.paidCents >= (optionFor(e.optionId)?.deposit ?? Infinity) * 100 ? "Deposit recorded" : e.paidCents > 0 ? "Partial payment" : "Not paid";
export const isBalanceDue = (e: Enrollment, today: string) => {
  const option = optionFor(e.optionId);
  return e.stage === "confirmed" && !!option && balance(e) > 0 && today >= balanceDueDate(option.starts);
};
export const currency = (cents: number) => new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(cents / 100);
export function validateEnrollment(row: Enrollment, rows: Enrollment[], today: string): string | null {
  const option = optionFor(row.optionId);
  if (!option || !sessionIds(row.optionId).length) return "Choose a published course or bootcamp.";
  if (!row.name.trim() || row.name.length > 120 || row.note.length > 1000) return "Enter a student name (120 characters max) and notes (1,000 characters max).";
  if (!STAGES.includes(row.stage) || !["deposit", "full"].includes(row.preference)) return "Choose a valid stage and payment preference.";
  if (!Number.isSafeInteger(row.paidCents) || row.paidCents < 0 || row.paidCents > option.price * 100) return "Recorded payments must be between zero and the tuition amount.";
  if (reservesSeat(row)) {
    const minimum = row.preference === "full" ? option.price : option.deposit;
    if (row.paidCents < minimum * 100) return "Record the requested payment before confirming a seat.";
    const existing = rows.find(e => e.id === row.id);
    const alreadyConfirmed = existing?.stage === "confirmed" && existing.optionId === row.optionId;
    if (row.stage === "confirmed" && !alreadyConfirmed && today >= balanceDueDate(option.starts) && balance(row) > 0) return "Full tuition is due for this session; record the remaining balance before confirming.";
    if (row.stage === "completed") {
      const sessions = PUBLIC_SESSIONS.filter(s => sessionIds(row.optionId).includes(s.id));
      if (sessions.some(s => s.end >= today)) return "A course cannot be marked complete until all its class dates have passed.";
    }
    const others = rows.filter(e => e.id !== row.id);
    if (sessionIds(row.optionId).some(id => seatCount(others, id) >= PUBLIC_CLASS_CAPACITY)) return "A required session is full. Use the waitlist instead.";
  }
  return null;
}
export function summarize(rows: Enrollment[], today: string) {
  const active = rows.filter(e => e.stage !== "cancelled");
  const confirmed = active.filter(reservesSeat);
  const upcoming = PUBLIC_SESSIONS.filter(s => s.end >= today);
  return {
    sessions: upcoming.length,
    confirmed: confirmed.filter(e => sessionIds(e.optionId).some(id => upcoming.some(s => s.id === id))).length,
    occupied: upcoming.reduce((n, s) => n + seatCount(confirmed, s.id), 0),
    capacity: upcoming.length * PUBLIC_CLASS_CAPACITY,
    recorded: active.reduce((n, e) => n + e.paidCents, 0),
    outstanding: confirmed.reduce((n, e) => n + balance(e), 0),
    followUps: active.filter(e => ["inquiry", "invoiced", "waitlisted"].includes(e.stage) || isBalanceDue(e, today)).length,
  };
}
export const SAMPLE_ENROLLMENTS: Enrollment[] = [
  { id: "demo-1", name: "Demo Learner A", optionId: "level2-jan", stage: "confirmed", paidCents: 32500, preference: "deposit", note: "Sample only: deposit recorded; send balance reminder." },
  { id: "demo-2", name: "Demo Learner B", optionId: "bootcamp-spring", stage: "confirmed", paidCents: 42500, preference: "deposit", note: "Sample only: occupies one seat in each bootcamp session." },
  { id: "demo-3", name: "Demo Learner C", optionId: "level2-jan", stage: "invoiced", paidCents: 0, preference: "deposit", note: "Sample only: awaiting payment." },
  { id: "demo-4", name: "Demo Learner D", optionId: "console-may", stage: "inquiry", paidCents: 0, preference: "full", note: "Sample only: asked about prerequisites." },
];

export function waitlistStatus(row: Enrollment, rows: Enrollment[], today: string) {
  const option = optionFor(row.optionId);
  if (!option || option.starts <= today) return "Date passed · review alternatives";
  const ids = sessionIds(row.optionId);
  return ids.length && ids.every(id => seatCount(rows, id) < PUBLIC_CLASS_CAPACITY)
    ? "Opening available · review before offering"
    : "Waiting for space";
}

export function welcomeNote(row: Enrollment, location: string, hours: string) {
  const option = optionFor(row.optionId);
  if (row.stage !== "confirmed" || !option) return "";
  return [
    "Hi " + row.name + ",",
    "Your seat is confirmed for " + option.name + " · " + option.dates + ".",
    location + " · " + hours,
    balance(row) > 0
      ? "Balance due by " + displayDate(balanceDueDate(option.starts)) + " · " + currency(balance(row))
      : "Your tuition is paid in full.",
    "We provide tools and practice boards. Bring a question about a repair you want to improve. Please leave customer devices and private data at your shop.",
    "Please reply if you need help planning your visit.",
    "PixelNation Repair Academy",
  ].join("\n\n");
}
