"use client";

import {pixelHeader} from "@/lib/pixel-client";
import { ContactHoneypot } from "@/components/contact/ContactHoneypot";

import { useRef, useState } from "react";
import { CLASS_HOURS, REGISTRATION_VERSION, ENROLLMENT_OPTIONS, balanceDueDate, displayDate, money } from "@/lib/training-program";
import { SITE } from "@/lib/site";

const fieldClass = "min-h-11 w-full rounded-lg border border-card-border bg-background px-4 py-2.5 text-base text-foreground focus:border-accent-secondary focus:outline-none focus:ring-1 focus:ring-accent-secondary/40";
const labelClass = "mb-1.5 block text-sm font-semibold text-foreground";

export function TrainingEnrollmentForm({ today, preview, initialSession, fullIds = [] }: { fullIds?: string[]; today: string; preview: boolean; initialSession?: string }) {
  const available = ENROLLMENT_OPTIONS.filter(item => item.starts > today);
  const [sessionId, setSessionId] = useState(available.some(item => item.id === initialSession) ? initialSession! : "");
  const [payment, setPayment] = useState<"deposit" | "full">("deposit");
  const [status, setStatus] = useState<"idle" | "submitting" | "success" | "error">("idle");
  const [error, setError] = useState("");
  const attempt = useRef({ fields: "", id: "" });
  const selected = available.find(item => item.id === sessionId);
  const waitlist = fullIds.includes(sessionId);
  const [review, setReview] = useState(false);
  const [sent, setSent] = useState(false);
  const [reference, setReference] = useState("");
  const depositAvailable = Boolean(selected && today < balanceDueDate(selected.starts));
  const effectivePayment = depositAvailable ? payment : "full";
  const paidNow = selected ? effectivePayment === "deposit" ? selected.deposit : selected.price : 0;

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const contactWebsite = String(new FormData(event.currentTarget).get("contactWebsite") ?? "");
    if (!event.currentTarget.checkValidity() || preview || !selected || status === "submitting") return;
    const data = new FormData(event.currentTarget);
    const name = String(data.get("name") ?? "").trim();
    const email = String(data.get("email") ?? "").trim();
    const phone = String(data.get("phone") ?? "").trim();
    const notes = String(data.get("notes") ?? "").trim();
    const payload = { name, email, phone, service: "Training", deviceType: "", description: "Training enrollment request", preferredContact: "Email", smsConsent: false, trainingEnrollment: { waitlist, policyVersion: data.get("policyVersion"), sessionId: selected.id, paymentOption: effectivePayment, notes } };
    const fields = JSON.stringify(payload);
    if (attempt.current.fields !== fields) attempt.current = { fields, id: crypto.randomUUID() };
    setError("");
    setStatus("submitting");
    try {
      const response = await fetch("/api/contact", { method: "POST", headers: { ...pixelHeader(), "Content-Type": "application/json" }, body: JSON.stringify({ ...payload, contactWebsite, inquiryId: attempt.current.id }) });
      const result = await response.json() as { ok?: boolean; error?: string; reference?: string; studentEmail?: boolean };
      if (!response.ok || result.ok !== true) {
        setError(result.error || "Unable to submit the request. Please try again or call us.");
        setStatus("error");
        return;
      }
      setSent(result.studentEmail === true);
      setReview(!result.reference);
      setReference(result.reference ?? "");
      setStatus("success");
    } catch {
      setError("Unable to submit the request. Please call " + SITE.phone + " or email " + SITE.email + ".");
      setStatus("error");
    }
  }

  if (status === "success" && review) return <p role="status">Your request was received for review. No seat or waitlist place is confirmed. No payment was taken.</p>;
  if (status === "success") return (
    <div role="status" className="rounded-2xl border border-accent-secondary/40 bg-accent-secondary-muted p-6">
      <h3 className="text-xl font-bold">{waitlist ? "Waitlist request received" : "Enrollment request received"}</h3>
      <p className="mt-3 font-semibold">{selected?.name} · {selected?.dates}</p>
      {reference && <p className="mt-1 break-all text-sm">Save your reference · {reference}</p>}
      <p className="mt-3">{sent ? "Receipt accepted for email delivery. Check your inbox or spam folder." : "Email delivery unconfirmed. Keep this reference and contact us if needed. No need to submit again."}</p>
      <p className="mt-3">No charge or seat reservation has been made.</p>
      <ol className="mt-4 list-decimal space-y-2 pl-5">
        <li>{waitlist ? "We’ll review your request if space opens. Wait for an offer before arranging payment." : "Watch your email for our availability review. If there’s room, we’ll send a Square invoice."}</li>
        <li>Wait for written confirmation before booking travel.</li>
        <li>After confirmation, plan for {CLASS_HOURS} at {SITE.address.singleLine}. We supply your tools and practice boards.</li>
      </ol>
      <button type="button" onClick={() => window.print()} className="mt-5 font-semibold underline print:hidden">Print this page</button>
    </div>
  );

  if (!available.length) return <p>No classes are currently open. Call <a className="underline" href={SITE.phoneHref}>{SITE.phone}</a> for upcoming dates or waitlist requests.</p>;
  return (
    <form onSubmit={submit} className="space-y-5 rounded-2xl border border-card-border bg-card p-5 sm:p-7">
      <fieldset disabled={status === "submitting"} className="min-w-0 space-y-5">
      <ContactHoneypot />
      {preview && <p className="rounded-lg border border-card-border p-3 text-sm text-muted">Preview only: you can explore the enrollment options, but live requests are disabled.</p>}
      <div>
        <label htmlFor="training-session" className={labelClass}>Choose a class and date</label>
        <select id="training-session" required className={fieldClass} value={sessionId} onChange={e => setSessionId(e.target.value)}>
          <option value="">Select a scheduled course</option>
          {available.map(item => <option key={item.id} value={item.id}>{fullIds.includes(item.id) ? "Waitlist · " : ""}{item.name} — {item.dates}</option>)}
        </select>
      </div>
      {waitlist && <p role="status" className="rounded-xl border border-card-border p-4">This class is full. Joining the waitlist is free. We’ll check availability before offering a place. Payment options may change as the date approaches.</p>}
      {selected && (
        <fieldset className="space-y-3">
          <legend className={labelClass}>{waitlist ? "Preference if a seat opens" : "Payment preference"}</legend>
          {depositAvailable && <label className="flex gap-3 rounded-xl border border-card-border p-4"><input type="radio" name="payment" checked={effectivePayment === "deposit"} onChange={() => setPayment("deposit")} className="mt-1 accent-current" /><span><strong>{money(selected.deposit)} deposit</strong><span className="block text-sm text-muted">{money(selected.price - selected.deposit)} balance due {displayDate(balanceDueDate(selected.starts))}</span></span></label>}
          <label className="flex gap-3 rounded-xl border border-card-border p-4"><input type="radio" name="payment" checked={effectivePayment === "full"} onChange={() => setPayment("full")} className="mt-1 accent-current"/><span><strong>{money(selected.price)} full tuition</strong><span className="block text-sm text-muted">One invoice after availability is confirmed.</span></span></label>
          {!depositAvailable && <p className="text-sm text-muted">Because the class starts within 14 days, full tuition is required.</p>}
          <div className="rounded-xl bg-background p-4"><p className="text-sm text-muted">{waitlist ? "Estimated invoice only if offered a seat" : "Estimated first invoice after confirmation"}</p><p className="mt-1 text-2xl font-bold text-accent">{money(paidNow)}</p><p className="mt-1 text-xs text-muted">No payment is collected today.</p></div>
        </fieldset>
      )}
      <div className="grid gap-4 sm:grid-cols-2">
        <div><label htmlFor="training-name" className={labelClass}>Full name</label><input id="training-name" name="name" autoComplete="name" required maxLength={120} className={fieldClass}/></div>
        <div><label htmlFor="training-email" className={labelClass}>Email</label><input id="training-email" name="email" type="email" autoComplete="email" required maxLength={254} className={fieldClass}/></div>
      </div>
      <div><label htmlFor="training-phone" className={labelClass}>Phone number</label><input id="training-phone" name="phone" type="tel" autoComplete="tel" required maxLength={30} className={fieldClass} placeholder="(620) 555-0123"/></div>
      <div><label htmlFor="training-notes" className={labelClass}>Repair experience or questions (optional)</label><textarea id="training-notes" name="notes" rows={3} maxLength={1000} className={fieldClass} placeholder="Tell us about your current skills and what you want to learn."/></div>
      <p className="text-sm text-muted">
        Leave out passwords, card details and customer data. We email a receipt and send arrival details when your seat is confirmed.
        {" "}<a className="font-semibold text-accent-secondary underline" href="/privacy-policy#academy" target="_blank" rel="noopener noreferrer">Student privacy (opens in a new tab)</a>
      </p>
      <label className="flex items-start gap-3 text-sm text-muted"><input type="checkbox" name="policyVersion" value={REGISTRATION_VERSION} required className="mt-1 accent-current"/><span>I have reviewed the <a href="#repair-registration-policies" className="font-semibold text-accent-secondary underline">registration and cancellation policies</a> and understand that my request is not a confirmed reservation.</span></label>
      </fieldset>
      {error && <p role="alert" className="rounded-lg border border-red-400/50 p-3 text-sm text-foreground">{error}</p>}
      <button type="submit" disabled={preview || !selected || status === "submitting"} className="inline-flex min-h-11 w-full items-center justify-center rounded-lg bg-accent px-5 py-3 text-sm font-bold text-background transition hover:bg-accent-hover disabled:cursor-not-allowed disabled:opacity-50">{status === "submitting" ? "Sending request…" : waitlist ? "Join the waitlist" : "Request enrollment"}</button>
      <p className="text-xs leading-relaxed text-muted">We review each request before sending an invoice. No card details are collected on this form.</p>
    </form>
  );
}
