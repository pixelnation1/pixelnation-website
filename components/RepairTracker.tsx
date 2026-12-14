"use client";

import { useId, useState } from "react";

type Ticket = { status: string; model: string | null };

function progress(status: string) {
  switch (status.toLowerCase()) {
    case "new":
      return {
        step: 0,
        title: "Checked in",
        note: "We’ve received your device.",
      };
    case "diagnosed":
      return {
        step: 1,
        title: "Diagnosis complete",
        note: "We’ve finished checking your device.",
      };
    case "waiting on parts":
    case "waiting for parts":
      return {
        step: 1,
        title: "Waiting for parts",
        label: "Parts",
        note: "We need parts before we can continue your repair.",
      };
    case "in progress":
      return {
        step: 2,
        title: "Repair in progress",
        note: "We’re working on your device.",
      };
    case "ready for pickup":
      return {
        step: 3,
        title: "Ready for pickup",
        note: "You can pick up your device during shop hours.",
      };
    case "delivered":
    case "completed":
      return { step: 3, title: status, end: "Complete", note: "" };
    case "waiting on customer":
      return {
        step: null,
        title: "We need your input",
        note: "Call or email us so we can move forward.",
      };
    default:
      // Custom and cancelled statuses have no reliable position on the timeline.
      return { step: null, title: status, note: "" };
  }
}

function RepairProgress({
  ticket,
  preview,
}: {
  ticket: Ticket;
  preview: boolean;
}) {
  const { step, title, label, end, note } = progress(ticket.status);
  return (
    <div className="rounded-xl border border-white/15 bg-background p-4 sm:p-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="break-words text-base font-semibold [overflow-wrap:anywhere]">
          {ticket.model || "Your device"}
        </p>
        {preview && (
          <span className="rounded-full bg-white/10 px-3 py-1 text-xs text-muted">
            Sample ticket
          </span>
        )}
      </div>
      <p className="mt-4 text-xl font-bold text-accent-secondary">{title}</p>
      {note && <p className="mt-1 text-sm text-muted">{note}</p>}
      {step !== null && (
        <ol
          aria-label="Repair progress"
          className="mt-5 grid grid-cols-4 gap-1 text-center text-xs"
        >
          {["Intake", label || "Review", "Repair", end || "Ready"].map(
            (name, i) => (
              <li
                key={name}
                aria-current={i === step ? "step" : undefined}
                className={i === step ? "font-bold text-accent" : "text-muted"}
              >
                <span
                  aria-hidden="true"
                  className={`mb-2 block h-1.5 rounded-full ${i < step ? "bg-accent-secondary" : i === step ? "bg-accent" : "bg-white/20"}`}
                />
                {name}
              </li>
            ),
          )}
        </ol>
      )}
    </div>
  );
}

export function RepairTracker({ preview }: { preview: boolean }) {
  const id = useId();
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [ticket, setTicket] = useState<Ticket | null>(null);

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy) return;
    const form = new FormData(event.currentTarget);
    const code = String(form.get("code"))
      .trim()
      .toUpperCase()
      .replace(/^RF[ -]?/, "RF-");
    const contact = String(form.get("contact")).trim();
    setError("");
    if (!/^RF-[A-Z0-9]{5}$/.test(code) || !contact) {
      setError(
        "Enter your RF code and the email or phone number on your ticket.",
      );
      return;
    }
    if (preview) {
      if (code === "RF-DEMO1" && contact.toLowerCase() === "demo@example.com") {
        setTicket({ model: "PlayStation 5", status: "Waiting on Parts" });
      } else {
        setError("For this preview, use RF-DEMO1 and demo@example.com.");
      }
      return;
    }
    setBusy(true);
    try {
      const response = await fetch("/api/repair-status", {
        method: "POST",
        cache: "no-store",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ code, contact }),
        signal: AbortSignal.timeout(10000),
      });
      const data = await response.json();
      if (response.ok && data.status) setTicket(data);
      else setError(data.error || "Please contact us for an update.");
    } catch {
      setError("We couldn’t check your repair. Please call or email us.");
    } finally {
      setBusy(false);
    }
  }

  const field =
    "mt-1.5 block min-h-11 w-full rounded-lg border border-white/30 bg-background px-3 py-2 text-base font-normal text-foreground focus:border-accent-secondary";
  return (
    <div className="mt-4 text-sm">
      <div role="status" aria-atomic="true">
        {ticket && <RepairProgress ticket={ticket} preview={preview} />}
      </div>
      {ticket ? (
        <button
          type="button"
          onClick={() => setTicket(null)}
          className="mt-3 min-h-11 w-full cursor-pointer rounded-lg border border-white/30 font-semibold hover:bg-white/10"
        >
          Check another repair
        </button>
      ) : (
        <form
          className="space-y-4"
          onSubmit={submit}
          onChange={() => setError("")}
        >
          <p className="text-muted">
            Use the RF code we give you when you check in your device.
          </p>
          {preview && (
            <p className="text-xs text-accent-secondary">
              Preview only · Sample details filled in
            </p>
          )}
          <label className="block font-semibold" htmlFor={id + "code"}>
            Repair ticket number{" "}
            <span className="font-normal text-muted">(RF code)</span>
            <input
              className={field + " uppercase tracking-wide"}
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
              autoCapitalize="none"
              spellCheck={false}
              maxLength={254}
              required
              disabled={busy}
              defaultValue={preview ? "demo@example.com" : ""}
            />
          </label>
          {error && (
            <p role="alert" className="text-accent">
              {error}
            </p>
          )}
          <button
            type="submit"
            disabled={busy}
            className="min-h-11 w-full cursor-pointer rounded-lg bg-accent px-4 font-bold text-background hover:bg-accent-hover disabled:opacity-60"
          >
            {busy ? "Checking…" : "Check repair status"}
          </button>
        </form>
      )}
    </div>
  );
}
