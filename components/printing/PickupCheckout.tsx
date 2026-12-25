"use client";
import { useRef, useState } from "react";
import type { BasketLine } from "@/lib/print-lab/commerce";
import { money } from "@/lib/print-lab/jobs";
export function PickupCheckout({
  lines,
  snapshot,
  preview,
}: {
  lines: BasketLine[];
  snapshot: string;
  preview: boolean;
}) {
  const [busy, setBusy] = useState(false),
    [error, setError] = useState("");
  const attempt = useRef({ key: "", reference: "" });
  async function buy() {
    if (busy) return;
    setBusy(true);
    setError("");
    try {
      const key = JSON.stringify(lines);
      if (attempt.current.key !== key)
        attempt.current = { key, reference: crypto.randomUUID() };
      const reference = attempt.current.reference;
      const res = await fetch("/api/print-checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ kind: "purchase", reference, lines }),
      });
      const result = await res.json();
      if (!res.ok || !result.url || !result.order) {
        setError(result.error || "Check your cart and retry.");
        return;
      }
      sessionStorage.setItem(
        "pn-pickup-" + reference,
        JSON.stringify({ order: result.order, snapshot }),
      );
      window.location.assign(result.url);
    } catch {
      setError("Could not open checkout. Allow browser storage and retry.");
    } finally {
      setBusy(false);
    }
  }
  return (
    <section className="mt-5 rounded-2xl border border-accent/50 bg-card p-5">
      <h2 className="text-xl font-bold">Standard prints · Emporia pickup</h2>
      <p className="my-3 text-muted">
        Choose this option for the finished designs as stocked. For special
        colors or materials, request a quote below. Square shows the final total
        with tax. Wait for pickup confirmation before visiting.
      </p>
      <button
        type="button"
        className="rounded-xl bg-accent px-5 py-3 font-bold text-background disabled:opacity-60"
        disabled={busy}
        onClick={buy}
      >
        {busy
          ? "Opening Square…"
          : (preview ? "Sandbox · " : "") +
            "Pay with Square · " +
            money(lines.reduce((n, l) => n + l.qty * l.cents, 0)) +
            " before tax"}
      </button>
      {error && (
        <p className="mt-3 text-accent" role="alert">
          {error}
        </p>
      )}
    </section>
  );
}
