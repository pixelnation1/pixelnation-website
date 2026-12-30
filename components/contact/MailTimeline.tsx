"use client";

import { useState } from "react";
import { mailProgressView, type MailBalance } from "@/lib/mail-progress";
import { MailPaperwork } from "./MailPaperwork";

type Progress = NonNullable<ReturnType<typeof mailProgressView>>;
const usd = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" });

export function MailPortal({ payment, token }: { payment?: MailBalance; token: string }) {
  const checkout = payment?.state === "due" && payment.canPay;
  const link = (
    <a
      href={"https://www.getrepairforge.com/portal/" + token}
      referrerPolicy="no-referrer"
      target="_blank"
      rel="noopener noreferrer"
      className={checkout
        ? "block rounded-lg bg-accent px-4 py-3 text-center font-bold text-background hover:bg-accent-hover"
        : "inline-block min-h-11 py-2.5 font-semibold text-accent-secondary underline underline-offset-4"}
    >
      {checkout ? "Review and pay in RepairForge" : "Open full repair portal"}
    </a>
  );
  if (!payment) return link;
  const paid = payment.state === "paid";
  return (
    <section aria-label="Repair payment" className="space-y-3 rounded-xl border border-card-border bg-card p-4">
      <h3 className="font-bold">
        {paid ? "Paid in full" : payment.state === "due" ? "Repair balance" :
          payment.state === "pending" ? "Payment pending" : "Payment under review"}
      </h3>
      {"totalCents" in payment && (
        <dl className="space-y-2 text-sm tabular-nums">
          <div className="flex flex-wrap justify-between gap-x-2">
            <dt>Invoice total</dt><dd>{usd.format(payment.totalCents / 100)}</dd>
          </div>
          <div className="flex flex-wrap justify-between gap-x-2">
            <dt>Paid</dt><dd>{usd.format(payment.paidCents / 100)}</dd>
          </div>
          <div className="flex flex-wrap justify-between gap-x-2 border-t border-muted/30 pt-2 text-base font-bold">
            <dt>Balance due</dt><dd>{usd.format(payment.dueCents / 100)}</dd>
          </div>
        </dl>
      )}
      <p className="text-sm leading-relaxed text-muted">
        {paid ? "Your receipt is available in the repair portal." :
          payment.state === "pending" ? "We’re checking your payment. Wait for confirmation before trying again." :
          payment.state === "review" ? "Contact PixelNation to confirm your balance before making a payment." :
          checkout ? "RepairForge will confirm the latest balance before checkout." :
          "Online payment is unavailable. Contact PixelNation about this invoice."}
      </p>
      {link}
    </section>
  );
}

export function MailTimeline() {
  const [verified, setVerified] = useState<{ result: Progress; token: string }>();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function check(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy) return;
    const url = String(new FormData(event.currentTarget).get("link")).trim();
    setVerified(undefined);
    setError("");
    const token = /^https:\/\/www\.getrepairforge\.com\/portal\/([0-9a-f]{48})\/?$/.exec(url)?.[1];
    if (!token) {
      setError("Paste the full private link from your mail-in confirmation.");
      return;
    }
    setBusy(true);
    try {
      const response = await fetch("/api/mail-timeline", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ token }),
        cache: "no-store",
        redirect: "error",
      });
      if (response.status === 503) {
        setError("The mail-in timeline is temporarily unavailable. Try again or open your original private link.");
        return;
      }
      if (!response.ok) throw Error();
      const result = mailProgressView(await response.json());
      if (!result) throw Error();
      setVerified({ result, token });
    } catch {
      setError("Could not verify this link. Open your original portal or contact the shop.");
    } finally {
      setBusy(false);
    }
  }

  const result = verified?.result;
  return (
    <div className="my-5 space-y-4 border-y border-card-border py-5">
      <form onSubmit={check} className="space-y-3">
        <label className="block text-sm font-semibold">
          Private mail-in repair link
          <input
            type="password"
            autoComplete="off"
            required
            readOnly={busy}
            name="link"
            onChange={() => { setVerified(undefined); setError(""); }}
            className="mt-2 w-full rounded-lg border border-card-border bg-background p-3 text-base"
            placeholder="Paste your private link"
          />
        </label>
        <button disabled={busy} className="rounded-lg bg-accent px-4 py-3 font-bold text-background">
          {busy ? "Checking…" : verified ? "Refresh timeline" : "View mail-in timeline"}
        </button>
        {error && <p role="alert">{error}</p>}
      </form>
      {verified && result && (
        <div role="status" className="space-y-3">
          <strong>{result.number} · {result.status}</strong>
          <progress className="w-full" aria-label="Repair stage" value={result.stage} max={19} />
          {result.inbound && <p className="break-all">Inbound · {result.inbound}</p>}
          {result.outbound && <p className="break-all">Return · {result.outbound}</p>}
          {result.payment && <MailPortal payment={result.payment} token={verified.token} />}
          <ol className="space-y-2 border-l border-accent pl-3">
            {result.events.map((item, index) => (
              <li key={index} className="text-sm">{item.date} · {item.status}</li>
            ))}
          </ol>
          <MailPaperwork token={verified.token} number={result.number} />
          {!result.payment && <MailPortal token={verified.token} />}
          <p className="text-sm text-muted">Missing repair updates? Open the portal to review your contact details.</p>
        </div>
      )}
    </div>
  );
}
