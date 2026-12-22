"use client";

import { ContactHoneypot } from "@/components/contact/ContactHoneypot";

import { useRef, useState } from "react";
import { AGENCY_PAYMENT_OPTIONS, INVESTIGATOR_CAPACITY, INVESTIGATOR_OPTIONS } from "@/lib/investigator-training";
import { money } from "@/lib/training-program";
import { SITE } from "@/lib/site";

const field = "min-h-11 w-full rounded-lg border border-card-border bg-background px-4 py-2.5 text-base text-foreground focus:border-accent-secondary focus:outline-none focus:ring-1 focus:ring-accent-secondary/40";
const label = "mb-1.5 block text-sm font-semibold text-foreground";

export function InvestigatorEnrollmentForm({ today, preview, initialSession }: { today: string; preview: boolean; initialSession?: string }) {
  const options = INVESTIGATOR_OPTIONS.filter(item => item.start > today);
  const [sessionId, setSessionId] = useState(initialSession === "private-agency" || options.some(item => item.id === initialSession) ? initialSession! : "");
  const [attendees, setAttendees] = useState(1);
  const [status, setStatus] = useState<"idle" | "submitting" | "success" | "error">("idle");
  const [error, setError] = useState("");
  const attempt = useRef({ fields: "", id: "" });
  const selected = options.find(item => item.id === sessionId);
  const privateTraining = sessionId === "private-agency";
  const maxAttendees = privateTraining ? 50 : INVESTIGATOR_CAPACITY;

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const contactWebsite = String(new FormData(event.currentTarget).get("contactWebsite") ?? "");
    if (preview || (!selected && !privateTraining) || status === "submitting") return;
    const form = new FormData(event.currentTarget);
    const get = (key: string) => String(form.get(key) ?? "").trim();
    const payload = {
      name: get("name"), email: get("email"), phone: get("phone"),
      service: "Training", description: "Investigator training request", deviceType: "",
      preferredContact: "Email", smsConsent: false,
      investigatorEnrollment: {
        sessionId, attendees, agency: get("agency"), role: get("role"),
        paymentOption: get("paymentOption"), notes: get("notes"),
        attested: form.get("attested") === "on",
      },
    };
    const fields = JSON.stringify(payload);
    if (attempt.current.fields !== fields) attempt.current = { fields, id: crypto.randomUUID() };
    setError(""); setStatus("submitting");
    try {
      const response = await fetch("/api/contact", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ ...payload, contactWebsite, inquiryId: attempt.current.id }) });
      const result = await response.json() as { ok?: boolean; error?: string };
      if (!response.ok || result.ok !== true) {
        setError(result.error || "We could not send your request. Please try again or contact us.");
        setStatus("error"); return;
      }
      setStatus("success");
    } catch {
      setError("Unable to send your request. Call " + SITE.phone + " or email " + SITE.email + ".");
      setStatus("error");
    }
  }

  if (status === "success") return <div role="status" className="rounded-2xl border border-accent-secondary/40 bg-accent-secondary-muted p-6"><h3 className="text-xl font-bold">Agency training request received</h3><p className="mt-2 text-sm text-muted">We will contact you to verify your agency affiliation, confirm prerequisites and available seats, and arrange approved payment. No seats have been reserved and no payment has been collected.</p></div>;

  return (
    <form onSubmit={submit} className="space-y-5 rounded-2xl border border-card-border bg-card p-5 sm:p-7">
      <ContactHoneypot />
      {preview && <p className="rounded-lg border border-card-border p-3 text-sm text-muted">Preview only: live requests are disabled.</p>}
      <div>
        <label htmlFor="agency-session" className={label}>Course and date</label>
        <select id="agency-session" required value={sessionId} onChange={event => { setSessionId(event.target.value); setAttendees(prev => Math.min(prev, event.target.value === "private-agency" ? 50 : INVESTIGATOR_CAPACITY)); }} className={field}>
          <option value="">Select a training session</option>
          {options.map(item => <option key={item.id} value={item.id}>{item.name} — {item.dates}</option>)}
          <option value="private-agency">Private / on-site agency training — request a quote</option>
        </select>
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <div><label htmlFor="agency-attendees" className={label}>Number of attendees</label><input id="agency-attendees" type="number" min={1} max={maxAttendees} step={1} required value={Number.isNaN(attendees) ? "" : attendees} onChange={event => setAttendees(event.target.valueAsNumber)} className={field}/></div>
        <div><label htmlFor="agency-payment" className={label}>Payment method requested</label><select id="agency-payment" name="paymentOption" required defaultValue="" className={field}><option value="">Choose a payment method</option>{AGENCY_PAYMENT_OPTIONS.map(item => <option key={item.id} value={item.id}>{item.label}</option>)}</select></div>
      </div>
      {selected && Number.isInteger(attendees) && attendees >= 1 && attendees <= INVESTIGATOR_CAPACITY && <div className="rounded-xl border border-card-border bg-background p-4"><p className="text-sm text-muted">Estimated tuition · {attendees} {attendees === 1 ? "student" : "students"}</p><p className="mt-1 text-2xl font-bold text-accent">{money(selected.price * attendees)}</p><p className="mt-1 text-xs text-muted">{money(selected.price)} per student. Subject to agency approval and available seats. No payment today.</p></div>}
      {privateTraining && <p className="rounded-lg border border-card-border p-3 text-sm text-muted">Private training pricing and scheduling will be quoted separately.</p>}
      <div><label htmlFor="agency-name" className={label}>Agency or department name</label><input id="agency-name" name="agency" required maxLength={160} autoComplete="organization" className={field}/></div>
      <div><label htmlFor="agency-role" className={label}>Professional role or title</label><input id="agency-role" name="role" required maxLength={100} autoComplete="organization-title" className={field}/></div>
      <div className="grid gap-4 sm:grid-cols-2">
        <div><label htmlFor="agency-contact" className={label}>Contact name</label><input id="agency-contact" name="name" autoComplete="name" required maxLength={120} className={field}/></div>
        <div><label htmlFor="agency-email" className={label}>Work email</label><input id="agency-email" name="email" autoComplete="email" type="email" required maxLength={254} className={field}/></div>
      </div>
      <div><label htmlFor="agency-phone" className={label}>Work phone</label><input id="agency-phone" name="phone" autoComplete="tel" type="tel" required maxLength={30} className={field}/></div>
      <div><label htmlFor="agency-notes" className={label}>Scheduling or purchasing questions (optional)</label><textarea id="agency-notes" name="notes" rows={3} maxLength={600} className={field} placeholder="Number of participants, travel or purchasing arrangements"/><p className="mt-2 text-xs text-muted">Do not include case details, evidence, investigative records, device credentials, passwords, badge numbers or sensitive personal information.</p></div>
      <label className="flex items-start gap-3 text-sm text-muted"><input type="checkbox" required name="attested" className="mt-1 accent-current"/><span>I confirm that I represent or am authorized by a qualifying law enforcement or government agency. I understand affiliation and eligibility must be independently verified before any enrollment or invoice.</span></label>
      <label className="flex items-start gap-3 text-sm text-muted"><input type="checkbox" required className="mt-1 accent-current"/><span>I have reviewed the <a href="#agency-policies" className="font-semibold text-accent-secondary underline">agency registration policies</a> and understand this request does not reserve seats.</span></label>
      {error && <p role="alert" className="rounded-lg border border-red-400/50 p-3 text-sm">{error}</p>}
      <button type="submit" disabled={preview || (!selected && !privateTraining) || status === "submitting"} className="inline-flex min-h-11 w-full items-center justify-center rounded-lg bg-accent px-5 py-3 text-sm font-bold text-background hover:bg-accent-hover disabled:cursor-not-allowed disabled:opacity-50">{status === "submitting" ? "Sending request…" : "Request agency enrollment"}</button>
      <p className="text-xs text-muted">We confirm agency affiliation and available seats before accepting payment. No payment or evidence is collected on this form.</p>
    </form>
  );
}
