"use client";

import { ContactHoneypot } from "@/components/contact/ContactHoneypot";

import { useRef, useState, type FormEvent } from "react";
import { PRINT_CATEGORIES, PRINT_INQUIRY, type PrintCategory } from "@/lib/printing";
import { SITE } from "@/lib/site";

const field = "mt-1 block w-full rounded-lg border border-card-border bg-background px-3 py-2.5 text-base text-foreground";

export function PrintRequestForm({ category, design }: { category: PrintCategory; design?: string }) {
  const [status, setStatus] = useState<"idle" | "sending" | "sent" | "error">("idle");
  const [error, setError] = useState("");
  const attempt = useRef({ fields: "", id: "" });
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const contactWebsite = String(new FormData(event.currentTarget).get("contactWebsite") ?? "");
    if (status === "sending") return;
    const data = new FormData(event.currentTarget);
    const value = (key: string) => String(data.get(key) ?? "").trim();
    const idea = value("idea");
    if (idea.length < 10) {
      setError("Tell us a little more about the print (at least 10 characters).");
      setStatus("error");
      return;
    }
    const description = [
      PRINT_CATEGORIES[category].title, design && "Design: " + design, idea,
      value("date") && "Requested pickup date: " + value("date"),
    ].filter(Boolean).join("\n");
    const payload = { service: PRINT_INQUIRY, name: value("name"), email: value("email"), phone: "", preferredContact: "Email", description };
    setStatus("sending");
    try {
      const fields = JSON.stringify(payload);
      if (attempt.current.fields !== fields) attempt.current = { fields, id: crypto.randomUUID() };
      const response = await fetch("/api/contact", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ ...payload, contactWebsite, inquiryId: attempt.current.id }) });
      const result = await response.json();
      if (!response.ok || result.ok !== true) throw new Error(result.error || "Your request could not be sent.");
      setStatus("sent");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Your request could not be sent.");
      setStatus("error");
    }
  }
  if (status === "sent") return <p role="status" className="rounded-xl border border-card-border p-4">Request received. We’ll email you about your print, pricing, and pickup timing.</p>;
  return (
    <form onSubmit={submit} className="space-y-4">
      <ContactHoneypot />
      <label className="block font-medium">What would you like printed?
        <textarea name="idea" required minLength={10} maxLength={3000} rows={3} placeholder={PRINT_CATEGORIES[category].example} className={field} />
      </label>
      <div className="grid gap-4 sm:grid-cols-2">
        <label className="block font-medium">Your name<input required name="name" autoComplete="name" maxLength={120} className={field} /></label>
        <label className="block font-medium">Email<input required name="email" type="email" maxLength={254} autoComplete="email" className={field} /></label>
      </div>
      <label className="block font-medium">Preferred pickup date (optional)<input type="date" name="date" className={field + " sm:max-w-60"} /></label>
      {status === "error" && <p role="alert">{error} You can also call <a className="underline" href={SITE.phoneHref}>{SITE.phone}</a>.</p>}
      <button disabled={status === "sending"} className="min-h-11 rounded-lg bg-accent px-5 py-3 font-semibold text-background disabled:opacity-60">
        {status === "sending" ? "Sending…" : "Request a print quote"}
      </button>
    </form>
  );
}
