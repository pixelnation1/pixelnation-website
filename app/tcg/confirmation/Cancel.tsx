"use client";
import { useState } from "react";
export default function Cancel({ reference }: { reference: string }) {
  const [pending, set] = useState(false),
    [error, warn] = useState("");
  return (
    <div>
      <button
        className="rounded-lg px-4 py-3 border border-accent text-accent"
        disabled={pending}
        onClick={async () => {
          if (!confirm("Cancel this unpaid checkout and release its items?"))
            return;
          set(true);
          try {
            const res = await fetch("/api/tcg/checkout", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({ reference, cancel: true }),
            });
            if ((await res.json()).cancelled) {
              location.reload();
              return;
            }
          } catch {}
          warn(
            "Couldn't confirm cancellation. Call the shop before paying again.",
          );
          set(false);
        }}
      >
        Cancel unpaid checkout
      </button>
      {error && <p role="alert">{error}</p>}
    </div>
  );
}
