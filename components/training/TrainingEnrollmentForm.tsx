"use client";

import { ContactHoneypot } from "@/components/contact/ContactHoneypot";

import { useRef, useState } from "react";
import { ENROLLMENT_OPTIONS, balanceDueDate, displayDate, money } from "@/lib/training-program";
import { SITE } from "@/lib/site";

const fieldClass = "min-h-11 w-full rounded-lg border border-card-border bg-background px-4 py-2.5 text-base text-foreground focus:border-accent-secondary focus:outline-none focus:ring-1 focus:ring-accent-secondary/40";
const labelClass = "mb-1.5 block text-sm font-semibold text-foreground";

export function TrainingEnrollmentForm({ today, preview, initialSession, fullIds = [] }: { fullIds?: string[]; today: string; preview: boolean; initialSession?: string }) {
  const available = ENROLLMENT_OPTIONS.filter(item => item.starts > today && !fullIds.includes(item.id));
  const [sessionId, setSessionId] = useState(available.some(item => item.id === initialSession) ? initialSession! : "");
  const [payment, setPayment] = useState<"deposit" | "full">("deposit");
  const [status, setStatus] = useState<"idle" | "submitting" | "success" | "error">("idle");
  const [error, setError] = useState("");
  const attempt = useRef({ fields: "", id: "" });
  const selected = available.find(item => item.id === sessionId);
  const depositAvailable = Boolean(selected && today < balanceDueDate(selected.starts));
  const effectivePayment = depositAvailable ? payment : "full";
  const paidNow = selected ? effectivePayment === "deposit" ? selected.deposit : selected.price : 0;

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const contactWebsite = String(new FormData(event.currentTarget).get("contactWebsite") ?? "");
    if (preview || !selected || status === "submitting") return;
    const data = new FormData(event.currentTarget);
    const name = String(data.get("name") ?? "").trim();
    const email = String(data.get("email") ?? "").trim();
    const phone = String(data.get("phone") ?? "").trim();
    const notes = String(data.get("notes") ?? "").trim();
    const payload = { name, email, phone, service: "Training", deviceType: "", description: "Training enrollment request", preferredContact: "Email", smsConsent: false, trainingEnrollment: { sessionId: selected.id, paymentOption: effectivePayment, notes } };
    const fields = JSON.stringify(payload);
    if (attempt.current.fields !== fields) attempt.current = { fields, id: crypto.randomUUID() };
    setError("");
    setStatus("submitting");
    try {
      const response = await fetch("/api/contact", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ ...payload, contactWebsite, inquiryId: attempt.current.id }) });
      const result = await response.json() as { ok?: boolean; error?: string };
      if (!response.ok || result.ok !== true) {
        setError(result.error || "Unable to submit the request. Please try again or call us.");
        setStatus("error");
        return;
      }
      setStatus("success");
    } catch {
      setError("Unable to submit the request. Please call " + SITE.phone + " or email " + SITE.email + ".");
      setStatus("error");
    }
  }

  if (status === "success") return (
    <div role="status" className="rounded-2xl border border-accent-secondary/40 bg-accent-secondary-muted p-6">
      <h3 className="text-xl font-bold">Enrollment request received</h3>
      <p className="mt-2 text-sm text-muted">No payment has been taken. We will review the requested date and email you to confirm availability and arrange your Square invoice. Your seat is not yet reserved.</p>
    </div>
  );

  if (!available.length) return <p>No classes are currently open. Call <a className="underline" href={SITE.phoneHref}>{SITE.phone}</a> for upcoming dates or waitlist requests.</p>;
  return (
    <form onSubmit={submit} className="space-y-5 rounded-2xl border border-card-border bg-card p-5 sm:p-7">
      <ContactHoneypot />
      {preview && <p className="rounded-lg border border-card-border p-3 text-sm text-muted">Preview only: you can explore the enrollment options, but live requests are disabled.</p>}
      <div>
        <label htmlFor="training-session" className={labelClass}>Choose a class and date</label>
        <select id="training-session" required className={fieldClass} value={sessionId} onChange={e => setSessionId(e.target.value)}>
          <option value="">Select a scheduled course</option>
          {available.map(item => <option key={item.id} value={item.id}>{item.name} — {item.dates}</option>)}
        </select>
      </div>
      {selected && (
        <fieldset className="space-y-3">
          <legend className={labelClass}>Payment preference</legend>
          {depositAvailable && <label className="flex gap-3 rounded-xl border border-card-border p-4"><input type="radio" name="payment" checked={effectivePayment === "deposit"} onChange={() => setPayment("deposit")} className="mt-1 accent-current" /><span><strong>{money(selected.deposit)} deposit</strong><span className="block text-sm text-muted">{money(selected.price - selected.deposit)} balance due {displayDate(balanceDueDate(selected.starts))}</span></span></label>}
          <label className="flex gap-3 rounded-xl border border-card-border p-4"><input type="radio" name="payment" checked={effectivePayment === "full"} onChange={() => setPayment("full")} className="mt-1 accent-current"/><span><strong>{money(selected.price)} full tuition</strong><span className="block text-sm text-muted">One invoice after availability is confirmed.</span></span></label>
          {!depositAvailable && <p className="text-sm text-muted">Because the class starts within 14 days, full tuition is required.</p>}
          <div className="rounded-xl bg-background p-4"><p className="text-sm text-muted">Estimated first invoice after confirmation</p><p className="mt-1 text-2xl font-bold text-accent">{money(paidNow)}</p><p className="mt-1 text-xs text-muted">No payment is collected today.</p></div>
        </fieldset>
      )}
      <div className="grid gap-4 sm:grid-cols-2">
        <div><label htmlFor="training-name" className={labelClass}>Full name</label><input id="training-name" name="name" autoComplete="name" required maxLength={120} className={fieldClass}/></div>
        <div><label htmlFor="training-email" className={labelClass}>Email</label><input id="training-email" name="email" type="email" autoComplete="email" required maxLength={254} className={fieldClass}/></div>
      </div>
      <div><label htmlFor="training-phone" className={labelClass}>Phone number</label><input id="training-phone" name="phone" type="tel" autoComplete="tel" required maxLength={30} className={fieldClass} placeholder="(620) 555-0123"/></div>
      <div><label htmlFor="training-notes" className={labelClass}>Repair experience or questions (optional)</label><textarea id="training-notes" name="notes" rows={3} maxLength={1000} className={fieldClass} placeholder="Tell us about your current skills and what you want to learn."/></div>
      <p className="text-sm text-muted">
        Leave out passwords, card details and customer data. We use email to follow up.
        {" "}<a className="font-semibold text-accent-secondary underline" href="/privacy-policy#academy" target="_blank" rel="noopener noreferrer">Student privacy (opens in a new tab)</a>
      </p>
      <label className="flex items-start gap-3 text-sm text-muted"><input type="checkbox" required className="mt-1 accent-current"/><span>I have reviewed the <a href="#repair-registration-policies" className="font-semibold text-accent-secondary underline">registration and cancellation policies</a> and understand that my request is not a confirmed reservation.</span></label>
      {error && <p role="alert" className="rounded-lg border border-red-400/50 p-3 text-sm text-foreground">{error}</p>}
      <button type="submit" disabled={preview || !selected || status === "submitting"} className="inline-flex min-h-11 w-full items-center justify-center rounded-lg bg-accent px-5 py-3 text-sm font-bold text-background transition hover:bg-accent-hover disabled:cursor-not-allowed disabled:opacity-50">{status === "submitting" ? "Sending request…" : "Request enrollment"}</button>
      <p className="text-xs leading-relaxed text-muted">We confirm the seat and send your Square invoice by email. No card details are collected on this form.</p>
    </form>
  );
}
