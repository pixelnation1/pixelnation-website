// Run from the site root with npx tsx --test scripts/test-mail-balance.tsx.
import assert from "node:assert/strict";
import test from "node:test";
import { renderToStaticMarkup } from "react-dom/server";
import { MailPortal } from "@/components/contact/MailTimeline";
import { mailProgressView } from "@/lib/mail-progress";

const token = "0".repeat(48);
const due = { state: "due", totalCents: 14999, paidCents: 5000, dueCents: 9999, canPay: true };
const timeline = { number: "RF-123456", status: "Awaiting Payment", stage: 14, events: [] };

function render(payment?: unknown, patch = {}) {
  const result = mailProgressView({ ...timeline, ...patch, payment });
  assert.ok(result);
  return renderToStaticMarkup(<MailPortal token={token} payment={result.payment} />);
}

test("an eligible partial balance links only to the existing private portal", () => {
  const html = render({ ...due, checkoutURL: "https://example.invalid" });
  for (const price of ["$149.99", "$50.00", "$99.99"]) assert.ok(html.includes(price));
  assert.match(html, /Review and pay in RepairForge/);
  assert.ok(html.includes('href="https://www.getrepairforge.com/portal/' + token + '"'));
  assert.match(html, /rel="noopener noreferrer"/);
  assert.doesNotMatch(html, /example.invalid|<form|<button/);
});

test("no payment request on disabled checkout, absent payment data or a paid invoice", () => {
  for (const canPay of [false, 1, "true", undefined]) {
    const html = render({ ...due, canPay });
    assert.match(html, /Online payment is unavailable/);
    assert.doesNotMatch(html, /Review and pay/);
  }
  assert.doesNotMatch(render(), /Repair payment/);
  const paid = render({ ...due, state: "paid", dueCents: 0, paidCents: 14999 }, { stage: 15 });
  assert.match(paid, /Paid in full/);
  assert.match(paid, /\$0\.00/);
  assert.doesNotMatch(paid, /Review and pay/);
});

test("held, pending or inconsistent amounts retain access without a checkout prompt", () => {
  const pending = render({ ...due, state: "pending" });
  assert.match(pending, /Payment pending/);
  assert.doesNotMatch(pending, /\$|Review and pay/);
  for (const html of [
    render(due, { status: "Shop review in progress" }),
    render(due, { stage: 13 }), render(due, { stage: 17 }),
    ...[{ state: "paid" }, { state: "review" }, { state: "unknown" }, { dueCents: 0 },
      { paidCents: -1 }, { dueCents: 9999.5 }, { paidCents: "5000" },
      { totalCents: 14998 }, { totalCents: Number.MAX_SAFE_INTEGER + 1 }].map((patch) =>
        render({ ...due, ...patch })),
  ]) {
    assert.match(html, /Payment under review/);
    assert.match(html, /Open full repair portal/);
    assert.doesNotMatch(html, /\$|Review and pay/);
  }
});
