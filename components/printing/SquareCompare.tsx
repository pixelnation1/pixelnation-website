"use client";
import { useState } from "react";
import { money } from "@/lib/print-lab/jobs";
type Result = {
  variation: string;
  sku: string;
  label: string;
  cents: number | null;
  units: number | null;
  soldOut: boolean;
  tracked: boolean;
};
export function SquareCompare({
  sku,
  units,
  price,
  apply,
  linked,
  link,
}: {
  sku: string;
  units: number;
  price: number | null;
  apply: (price: number) => void;
  linked?: string;
  link: (id: string) => void;
}) {
  const [result, setResult] = useState<Result | null>(null),
    [error, setError] = useState(""),
    [busy, setBusy] = useState(false);
  async function check() {
    setResult(null);
    setError("");
    setBusy(true);
    try {
      const res = await fetch("/api/admin/print-lab/square-lookup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ sku }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Could not check Square.");
        return;
      }
      setResult(data);
    } catch {
      setError("Could not reach Square. Please retry.");
    } finally {
      setBusy(false);
    }
  }
  const active = result?.sku === sku.trim().toUpperCase() ? result : null;
  return (
    <section className="rounded-xl border border-white/15 p-4">
      <h3 className="font-bold">Compare with Square</h3>
      <p className="my-2 text-sm text-muted">
        Use the exact Square variation SKU. This checks the shop location
        without changing Square or adjusting stock.
      </p>
      <button
        className="min-h-11 rounded-lg border border-accent px-4 font-semibold text-accent"
        type="button"
        onClick={check}
        disabled={!sku.trim() || busy}
      >
        {busy ? "Checking…" : "Check Square SKU"}
      </button>
      {linked && (
        <div className="mt-3">
          <p>
            Square manages this stock. Unlinking also clears storefront pricing
            and restores your separate local count of {units}. Reconcile it
            before publishing availability.
          </p>
          <button
            type="button"
            className="min-h-11 text-accent underline"
            onClick={() => link("")}
          >
            Unlink Square
          </button>
        </div>
      )}
      {error && (
        <p role="alert" className="mt-3 text-accent">
          {error}
        </p>
      )}
      {active && (
        <div role="status" className="mt-3 space-y-2">
          <b>{active.label}</b>
          {!linked &&
            active.variation &&
            active.tracked &&
            active.cents &&
            active.units !== null &&
            active.units >= 0 && (
              <button
                type="button"
                className="my-2 block min-h-11 text-accent underline"
                onClick={() => link(active.variation)}
              >
                Use Square stock for this design
              </button>
            )}
          <p>
            Square{" "}
            {active.cents === null ? "price unavailable" : money(active.cents)}{" "}
            · Lab retail {money(price)}
          </p>
          <p>
            Square stock{" "}
            {active.units ?? (active.tracked ? "unknown" : "untracked")} · Lab
            stock {units}
          </p>
          {active.soldOut && (
            <p className="text-accent">Square marks this variation sold out.</p>
          )}
          {active.units !== null && active.units !== units && (
            <p className="text-accent">
              Counts differ. Verify physical stock before listing for pickup.
            </p>
          )}
          {active.cents !== null && active.cents !== price && (
            <button
              type="button"
              className="min-h-11 font-semibold text-accent underline"
              onClick={() => apply(active.cents!)}
            >
              Copy Square retail price into this draft
            </button>
          )}
        </div>
      )}
    </section>
  );
}
