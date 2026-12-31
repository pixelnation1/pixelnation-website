"use client";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { ref } from "@/lib/inventor/catalog";
export default function Controls({
  id,
  updated,
  slot,
  model,
  closed,
}: {
  id: string;
  updated: string;
  slot: boolean;
  model: boolean;
  closed: boolean;
}) {
  const router = useRouter(),
    [busy, wait] = useState(false),
    [error, set] = useState("");
  async function run(stage: string) {
    if (
      stage === "Closed" &&
      !confirm(
        "Close this inquiry? Its status will be visible to the requester.",
      )
    )
      return;
    const file = stage === "Download STL";
    wait(true);
    set("");
    try {
      const res = await fetch("/api/inventor-lab", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id,
          updated,
          stage,
          action: file ? "download" : "review",
        }),
      });
      if (!res.ok) {
        set(
          "Could not update. Check for an occupied slot or changed request and refresh.",
        );
        return;
      }
      if (file) {
        const a = document.createElement("a");
        a.href = URL.createObjectURL(await res.blob());
        a.download = ref(id) + ".stl";
        a.click();
        setTimeout(() => URL.revokeObjectURL(a.href), 5000);
      } else router.refresh();
    } catch {
      set("Request failed. Refresh to verify.");
    } finally {
      wait(false);
    }
  }
  return (
    <div className="flex flex-wrap gap-3">
      {[
        ...(closed
          ? []
          : [
              "Reviewing",
              ...(slot ? ["Confirmed"] : []),
              "Contact shop",
              "Closed",
            ]),
        ...(model ? ["Download STL"] : []),
      ].map((k) => (
        <button
          key={k}
          className="rounded-lg border p-3"
          disabled={busy}
          onClick={() => run(k)}
        >
          {k}
        </button>
      ))}
      {error && <p role="alert">{error}</p>}
    </div>
  );
}
