"use client";

import { measure } from "@/lib/repair-visit";
import { useState } from "react";

export function MailPaperwork({
  token,
  number,
}: {
  token: string;
  number: string;
}) {
  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState(false);
  async function open(inline: boolean) {
    if (busy) return;
    measure(inline ? "print" : "download");
    setBusy(true);
    setFailed(false);
    // Open synchronously on the customer's click so phone browsers allow the viewer.
    const viewer = inline && navigator.pdfViewerEnabled !== false ? window.open("about:blank", "_blank") : null;
    if (viewer) viewer.opener = null;
    try {
      const response = await fetch("/api/mail-document", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ token, inline }),
        cache: "no-store",
        redirect: "error",
      });
      if (
        !response.ok ||
        !response.headers.get("content-type")?.startsWith("application/pdf")
      )
        throw Error();
      const url = URL.createObjectURL(await response.blob());
      try {
        if (viewer && !viewer.closed) viewer.location.replace(url);
        else {
          const a = document.createElement("a");
          a.href = url;
          a.download = number + "-repair-form.pdf";
          document.body.appendChild(a);
          a.click();
          a.remove();
        }
      } finally {
        window.setTimeout(() => URL.revokeObjectURL(url), 120000);
      }
    } catch {
      viewer?.close();
      setFailed(true);
    } finally {
      setBusy(false);
    }
  }
  return (
    <div className="space-y-2 rounded-xl border border-card-border bg-background p-4">
      <p className="font-semibold">Your mail-in paperwork</p>
      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          disabled={busy}
          onClick={() => void open(true)}
          className="min-h-11 rounded-lg bg-accent px-4 py-2 font-bold text-background disabled:opacity-60"
        >
          Print repair form
        </button>
        <button
          type="button"
          disabled={busy}
          onClick={() => void open(false)}
          className="min-h-11 rounded-lg border border-card-border px-4 py-2 font-semibold disabled:opacity-60"
        >
          Download PDF
        </button>
      </div>
      {busy && <p role="status">Preparing your form…</p>}
      {failed && (
        <p role="alert">
          We couldn’t load the form. Use your private repair timeline or contact
          the shop. You don’t need to submit again.
        </p>
      )}
      <p className="text-sm text-muted">
        Choose Print in the PDF viewer. After shipping approval, put the latest
        packing slip inside the box. Postage is separate.
      </p>
      <p className="text-sm text-muted">
        No printer? After approval, write {number} and the device model on a
        note and put it inside the box.
      </p>
    </div>
  );
}
