"use client";
import { useState } from "react";
import Link from "next/link";
import { money, type Stage } from "@/lib/print-lab/jobs";
import { demoKey, depositFor } from "@/lib/print-lab/quote";
type Offer = {
  total: number;
  deposit: number;
  quantity: number;
  version: number;
};
type Lookup = { stage: Stage; quote?: Offer; paid?: number; review?: boolean };
const messages: Record<Stage, string> = {
  Inquiry: "We received your request and will review the details.",
  Quoted: "Check your email for the reviewed specifications.",
  Approved: "Your print is approved for production.",
  Queued: "Your job is waiting for a printer.",
  Printing: "Your print is underway. Please wait for pickup confirmation.",
  Ready: "Ready for pickup at PixelNation in Emporia. Bring your reference.",
  "Picked up": "Your order has been picked up. Thank you!",
  Cancelled:
    "This order was cancelled. Contact the shop if you have questions.",
};
export default function Tracker({ preview }: { preview: boolean }) {
  const [result, setResult] = useState("");
  const [busy, setBusy] = useState(false);
  const [offer, setOffer] = useState<Offer | null>(null);
  const [lookup, setLookup] = useState({ reference: "", email: "" });
  const [approved, approve] = useState(false);
  const field =
    "block w-full mt-2 rounded-lg bg-background border border-white/20 p-3";
  const button =
    "rounded-lg bg-accent px-4 py-3 font-bold text-background disabled:opacity-50";
  async function pay() {
    if (!approved || !offer || busy) return;
    setBusy(true);
    try {
      if (preview) {
        sessionStorage.setItem(
          demoKey,
          JSON.stringify({
            total: offer.total,
            quantity: offer.quantity,
            stage: "Queued",
          }),
        );
        setOffer(null);
        setResult(
          "Demo · Deposit simulated. Your sample job is queued. No money was charged.",
        );
        return;
      }
      const r = await fetch("/api/print-deposit", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...lookup,
          version: offer.version,
          total: offer.total,
          approve: true,
        }),
      });
      if (!r.ok) throw Error();
      const data = await r.json();
      if (!data.url) throw Error();
      window.location.assign(data.url);
    } catch {
      setResult(
        "Checkout unavailable. Check your status and Square receipt before trying again.",
      );
      setOffer(null);
    } finally {
      setBusy(false);
    }
  }
  return (
    <section className="mx-auto max-w-lg px-5 py-16">
      <Link className="text-accent underline" href="/3d-printing">
        3D Print Lab
      </Link>
      <h1 className="my-4 text-4xl font-bold">Track your print</h1>
      <p>
        {preview
          ? "Try the prefilled sample. Approval and payment are simulated."
          : "Enter the full PN reference and email from your request. After paying, allow a moment for Square to confirm."}
      </p>
      <form
        className="my-6 grid gap-5 rounded-2xl bg-card p-5"
        onChange={() => {
          setResult("");
          setOffer(null);
          approve(false);
        }}
        onSubmit={async (e) => {
          e.preventDefault();
          const values = new FormData(e.currentTarget);
          const body = {
            reference: String(values.get("reference")),
            email: String(values.get("email")),
          };
          setBusy(true);
          setResult("");
          setOffer(null);
          approve(false);
          try {
            const r = await fetch("/api/print-status", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify(body),
            });
            if (r.status === 404)
              return setResult("Check your full reference and email address.");
            if (r.status === 429)
              return setResult(
                "Please wait a few minutes before trying again.",
              );
            if (!r.ok) throw Error();
            let info: Lookup = await r.json();
            if (preview) {
              const sample = JSON.parse(
                sessionStorage.getItem(demoKey) || "null",
              ) || { total: 2499, quantity: 1 };
              info =
                sample.stage === "Queued"
                  ? { stage: "Queued", paid: depositFor(sample.total) }
                  : {
                      stage: "Quoted",
                      quote: {
                        total: sample.total,
                        deposit: depositFor(sample.total),
                        quantity: sample.quantity,
                        version: 1,
                      },
                    };
            }
            if (info.review)
              return setResult(
                "Deposit under review. Contact the shop before paying or collecting your print.",
              );
            setLookup(body);
            setOffer(info.quote ?? null);
            setResult(
              (preview ? "Demo · " : "") +
                info.stage +
                " · " +
                (info.quote
                  ? "Review your total below."
                  : messages[info.stage]) +
                (info.paid
                  ? " Deposit received " + money(info.paid) + "."
                  : ""),
            );
          } catch {
            setResult("Tracking is unavailable. Please try again later.");
          } finally {
            setBusy(false);
          }
        }}
      >
        <label>
          Order reference
          <input
            className={field}
            name="reference"
            disabled={busy}
            required
            maxLength={42}
            defaultValue={
              preview ? "PN-22222222-2222-4222-8222-222222222222" : ""
            }
          />
        </label>
        <label>
          Email
          <input
            className={field}
            name="email"
            type="email"
            disabled={busy}
            required
            maxLength={254}
            defaultValue={preview ? "demo@example.com" : ""}
          />
        </label>
        <button className={button} disabled={busy}>
          {busy ? "Checking…" : "Check status"}
        </button>
      </form>
      <p role="status">{result}</p>
      {offer && (
        <section className="mt-5 rounded-2xl border border-accent/40 p-5 space-y-4">
          <h2 className="text-xl font-bold">
            {preview ? "Sample quote" : "Custom print"} · {offer.quantity}{" "}
            pieces
          </h2>
          <p>
            Total {money(offer.total)} · Deposit {money(offer.deposit)} ·
            Remaining {money(offer.total - offer.deposit)}
          </p>
          <p>
            Emporia pickup. Save your reference and Square receipt. Production
            enters the queue after payment confirmation.
          </p>
          <label className="flex items-start gap-2">
            <input
              type="checkbox"
              checked={approved}
              onChange={(e) => approve(e.target.checked)}
            />
            I approve the reviewed print specifications and total.
          </label>
          <button className={button} disabled={!approved || busy} onClick={pay}>
            {preview
              ? "Simulate deposit"
              : "Pay " + money(offer.deposit) + " with Square"}
          </button>
        </section>
      )}
    </section>
  );
}
