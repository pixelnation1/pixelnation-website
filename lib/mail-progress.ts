export type MailBalance =
  | { state: "pending" | "review" }
  | { state: "paid" | "due"; totalCents: number; paidCents: number; dueCents: number; canPay: boolean };

function cents(value: unknown): value is number {
  return typeof value === "number" && Number.isSafeInteger(value) && value >= 0;
}

// A malformed or stale balance must never suppress the customer's paperwork.
function balance(raw: unknown, stage: number, status: string): MailBalance | undefined {
  if (raw == null) return undefined;
  const review = { state: "review" } as const;
  if (typeof raw !== "object" || /review|hold/i.test(status)) return review;
  const { state, totalCents, paidCents, dueCents, canPay } = raw as Record<string, unknown>;
  if (state === "pending") return { state };
  if (
    (state !== "due" && state !== "paid") ||
    !cents(totalCents) || !cents(paidCents) || !cents(dueCents) ||
    totalCents === 0 || totalCents - paidCents !== dueCents ||
    (state === "paid" ? dueCents !== 0 || stage < 14 : dueCents === 0 || stage !== 14)
  ) return review;
  return {
    state, totalCents, paidCents, dueCents,
    canPay: state === "due" && canPay === true && status === "Awaiting Payment",
  };
}

// Select only customer-facing fields. Neither provider data nor checkout URLs
// belong in the response from PixelNation's private timeline.
export function mailProgressView(raw: unknown) {
  if (!raw || typeof raw !== "object") return null;
  const { number, stage, status, inbound, outbound, events, payment } = raw as Record<string, unknown>;
  if (
    typeof number !== "string" || !/^RF-\d+$/.test(number) ||
    typeof stage !== "number" || !Number.isInteger(stage) || stage < 1 || stage > 19 ||
    typeof status !== "string" || !status || !Array.isArray(events)
  ) return null;
  return {
    number, stage, status,
    inbound: typeof inbound === "string" ? inbound : null,
    outbound: typeof outbound === "string" ? outbound : null,
    events: events.flatMap((event) =>
      typeof event?.status === "string" && typeof event.date === "string"
        ? [{ status: event.status as string, date: event.date as string }] : []),
    payment: balance(payment, stage, status),
  };
}
