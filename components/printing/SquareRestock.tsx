"use client";
import { useState, useRef } from "react";
export function SquareRestock({
  id,
  version,
}: {
  id: string;
  version: number;
}) {
  const [count, setCount] = useState("1"),
    [busy, setBusy] = useState(false),
    [message, setMessage] = useState("");
  const attempt = useRef<{
    action: string;
    time: string;
    count: number;
  } | null>(null);
  async function add() {
    if (
      busy ||
      !confirm(
        "Add " +
          count +
          " completed units to Square? Only include units that have not already been recorded.",
      )
    )
      return;
    if (!attempt.current || attempt.current.count !== Number(count))
      attempt.current = {
        count: Number(count),
        action: crypto.randomUUID(),
        time: new Date().toISOString(),
      };
    setBusy(true);
    try {
      const res = await fetch("/api/admin/print-lab/restock", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id, version, ...attempt.current }),
      });
      const data = await res.json();
      if (!res.ok || !data.ok)
        throw Error(data.error || "Check Square before retrying.");
      window.location.reload();
    } catch (e) {
      setMessage(
        e instanceof Error ? e.message : "Check Square before retrying.",
      );
      setBusy(false);
    }
  }
  return (
    <details className="mt-4">
      <summary className="cursor-pointer py-2 font-semibold text-accent">
        Restock in Square
      </summary>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          void add();
        }}
        className="flex flex-wrap items-end gap-3"
      >
        <label>
          Newly printed units
          <input
            className="mt-1 block w-32 rounded-lg bg-background p-3"
            type="number"
            min={1}
            max={999}
            required
            disabled={busy || !!message}
            value={count}
            onChange={(e) => setCount(e.target.value)}
          />
        </label>
        <button
          className="min-h-11 rounded-xl bg-accent px-4 font-bold text-background"
          disabled={busy}
        >
          {busy ? "Updating…" : message ? "Retry same batch" : "Add to Square"}
        </button>
      </form>
      {message && (
        <p role="alert">
          {message} Check Square before starting another batch.
        </p>
      )}
    </details>
  );
}
