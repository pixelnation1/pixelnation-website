"use client";

import { useId, useState } from "react";

export function RepairTracker({ preview }: { preview: boolean }) {
  const id = useId();
  const [result, setResult] = useState("");
  const [busy, setBusy] = useState(false);
  const [success, setSuccess] = useState(false);

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy) return;
    const form = new FormData(event.currentTarget);
    const code = String(form.get("code"))
      .trim()
      .toUpperCase()
      .replace(/^RF[ -]?/, "RF-");
    const contact = String(form.get("contact")).trim();
    setSuccess(false);
    if (!/^RF-[A-Z0-9]{5}$/.test(code) || !contact) {
      setResult(
        "Use the RF code on your repair ticket and the contact details you gave the shop.",
      );
      return;
    }
    if (preview) {
      const demo = code === "RF-DEMO1" && contact === "demo@example.com";
      setSuccess(demo);
      setResult(
        demo
          ? "Example status · Waiting for parts"
          : "Preview only. Use the sample details above.",
      );
      return;
    }
    setBusy(true);
    setResult("");
    try {
      const response = await fetch("/api/repair-status", {
        method: "POST",
        cache: "no-store",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ code, contact }),
        signal: AbortSignal.timeout(10000),
      });
      const data = await response.json();
      if (response.ok && data.status) {
        setSuccess(true);
        setResult("Repair status · " + data.status);
      } else setResult(data.error || "Please contact us for an update.");
    } catch {
      setResult("We couldn’t check your repair. Please call or email us.");
    } finally {
      setBusy(false);
    }
  }

  const field =
    "mt-1 block min-h-11 w-full rounded-lg border border-white/30 bg-background px-3 py-2 text-base text-foreground focus:border-accent-secondary";
  return (
    <form
      className="mt-3 space-y-3 text-sm"
      onSubmit={submit}
      onChange={() => setResult("")}
    >
      {preview && (
        <p className="rounded-lg bg-background p-3 text-accent-secondary">
          Preview only · Try RF-DEMO1 and demo@example.com. No customer records
          are accessed.
        </p>
      )}
      <label className="block font-semibold" htmlFor={id + "code"}>
        RepairForge tracking code
        <input
          className={field + " uppercase"}
          id={id + "code"}
          name="code"
          placeholder="RF-XXXXX"
          autoComplete="off"
          maxLength={12}
          required
          disabled={busy}
          defaultValue={preview ? "RF-DEMO1" : ""}
        />
      </label>
      <label className="block font-semibold" htmlFor={id + "contact"}>
        Email or phone on the ticket
        <input
          className={field}
          id={id + "contact"}
          name="contact"
          autoComplete="off"
          maxLength={254}
          required
          disabled={busy}
          defaultValue={preview ? "demo@example.com" : ""}
        />
      </label>
      <button
        type="submit"
        disabled={busy}
        className="min-h-11 w-full cursor-pointer rounded-lg bg-accent px-4 font-bold text-background hover:bg-accent-hover disabled:opacity-60"
      >
        {busy ? "Checking…" : "Check repair status"}
      </button>
      <div
        role="status"
        className={success ? "font-bold text-accent-secondary" : "text-accent"}
      >
        {result}
      </div>
    </form>
  );
}
