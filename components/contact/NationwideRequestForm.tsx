"use client";

import { ContactHoneypot } from "@/components/contact/ContactHoneypot";

import Link from "next/link";
import { useRef, useState } from "react";
import { BATTERY_CONDITIONS, MAIL_IN_SENDERS, MAIL_IN_SERVICES, PARTNER_INTERESTS, PARTNER_VOLUME } from "@/lib/nationwide-repair";
import { SITE } from "@/lib/site";
import { getRepairRequest } from "@/lib/repair-request";

const field = "min-h-11 w-full rounded-lg border border-card-border bg-background px-4 py-2.5 text-base text-foreground focus:border-accent-secondary focus:outline-none focus:ring-1 focus:ring-accent-secondary/40";
const label = "mb-1.5 block text-sm font-semibold";

function SelectField({ id, title, options, initial = "", onChange }: { id: string; title: string; options: readonly string[]; initial?: string; onChange?: (value: string) => void }) {
  return <div><label htmlFor={id} className={label}>{title}</label><select name={id} id={id} required defaultValue={initial} onChange={event => onChange?.(event.target.value)} className={field}><option value="">Choose an option</option>{options.map(option => <option key={option}>{option}</option>)}</select></div>;
}

export function NationwideRequestForm({ mode, preview, initialService, initialShop, initialRequestCode }: { mode: "partner" | "mail-in"; preview: boolean; initialService?: string; initialShop?: boolean; initialRequestCode?: string }) {
  const partner = mode === "partner";
  const [service, setService] = useState(initialService ?? "");
  const requested = getRepairRequest(initialRequestCode);
  const recovery = service === "Data Recovery";
  const [sender, setSender] = useState<string>(initialShop ? MAIL_IN_SENDERS[1] : MAIL_IN_SENDERS[0]);
  const [status, setStatus] = useState<"idle" | "submitting" | "success" | "error">("idle");
  const [error, setError] = useState("");
  const attempt = useRef({ fields: "", id: "" });
  const sending = status === "submitting";

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const contactWebsite = String(new FormData(event.currentTarget).get("contactWebsite") ?? "");
    if (preview || sending) return;
    const form = new FormData(event.currentTarget);
    const get = (key: string) => String(form.get(key) ?? "").trim();
    const contact = { name: get("name"), email: get("email"), phone: get("phone"), preferredContact: "Email", smsConsent: false };
    const confirmed = form.get("confirmed") === "on";
    const payload = partner ? {
      ...contact, service: "General Question", description: "Repair shop partner application",
      partnerApplication: { shop: get("shop"), location: get("location"), website: get("website"), volume: get("volume"), interest: get("interest"), notes: get("notes"), confirmed },
    } : {
      ...contact, service: get("repairService"), description: "Nationwide mail-in request",
      mailInRequest: { repairService: get("repairService"), requestCode: initialRequestCode, sender, shop: get("shop"), reference: get("reference"), model: get("model"), zip: get("zip"), battery: get("battery"), symptoms: get("symptoms"), confirmed },
    };
    const fields = JSON.stringify(payload);
    if (attempt.current.fields !== fields) attempt.current = { fields, id: crypto.randomUUID() };
    setStatus("submitting"); setError("");
    try {
      const res = await fetch("/api/contact", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ ...payload, contactWebsite, inquiryId: attempt.current.id }) });
      const result = await res.json() as { ok?: boolean; error?: string };
      if (!res.ok || result.ok !== true) { setError(result.error || "We could not send your request. Please try again."); setStatus("error"); return; }
      setStatus("success");
    } catch {
      setError("Unable to send your request. Call " + SITE.phone + " or email " + SITE.email + ".");
      setStatus("error");
    }
  }

  if (status === "success") return <div role="status" className="rounded-xl border border-accent-secondary/40 bg-accent-secondary-muted p-6"><h3 className="text-xl font-bold">{partner ? "Partner application received" : "Mail-in request received"}</h3><p className="mt-2 text-sm leading-relaxed text-muted">{partner ? "We’ll contact you about your shop’s needs, service eligibility and partner pricing. No account has been approved yet." : "We’ll review your device and respond with next steps. Please wait for our confirmation and shipping instructions before sending anything. No work or payment is authorized yet."}</p></div>;

  return (
    <form onSubmit={submit} className="space-y-5">
      <ContactHoneypot />
      {preview && <p className="rounded-lg border border-card-border p-3 text-sm text-muted">Preview only — please do not enter real contact information. Submissions are disabled.</p>}
      <fieldset disabled={sending || preview} className="space-y-5 disabled:opacity-75">
        {!partner && <>
          <div><label htmlFor="sender" className={label}>Who is sending the device?</label><select id="sender" value={sender} onChange={event => setSender(event.target.value)} className={field}>{MAIL_IN_SENDERS.map(option => <option key={option}>{option}</option>)}</select></div>
          <SelectField id="repairService" title="Repair type" options={MAIL_IN_SERVICES} initial={initialService} onChange={setService}/>
          {requested && requested.inquiry === service && <p className="rounded-lg border border-card-border bg-background p-3 text-sm">Requested service: <strong>{requested.label}</strong></p>}
        </>}
        {(partner || sender === MAIL_IN_SENDERS[1]) && <div><label htmlFor="shop" className={label}>Business / repair shop name</label><input id="shop" name="shop" required maxLength={160} autoComplete="organization" className={field}/></div>}
        {partner ? <>
          <div className="grid gap-4 sm:grid-cols-2">
            <div><label htmlFor="location" className={label}>City and state</label><input id="location" name="location" required maxLength={120} placeholder="e.g. Wichita, KS" className={field}/></div>
            <div><label htmlFor="website" className={label}>Website or listing (optional)</label><input id="website" name="website" maxLength={250} placeholder="Website or Google listing" className={field}/></div>
          </div>
          <SelectField id="interest" title="Services you need" options={PARTNER_INTERESTS}/>
          <SelectField id="volume" title="Estimated referral volume" options={PARTNER_VOLUME}/>
        </> : <>
          <div className="grid gap-4 sm:grid-cols-2">
            <div><label htmlFor="model" className={label}>Device make and model</label><input id="model" name="model" required maxLength={120} placeholder="e.g. iPhone 14 Pro, PS5" className={field}/></div>
            <div><label htmlFor="zip" className={label}>Shipping ZIP code</label><input id="zip" name="zip" autoComplete="postal-code" required inputMode="numeric" pattern="[0-9]{5}" maxLength={5} className={field}/></div>
          </div>
          <SelectField id="battery" title="Battery condition" options={BATTERY_CONDITIONS}/>
          {sender === MAIL_IN_SENDERS[1] && <div><label htmlFor="reference" className={label}>Your shop ticket reference (optional)</label><input id="reference" name="reference" maxLength={100} className={field}/></div>}
          <div><label htmlFor="symptoms" className={label}>{recovery ? "What happened and what files do you need recovered?" : "What happened and what do you need fixed?"}</label><textarea id="symptoms" name="symptoms" required minLength={10} maxLength={2400} rows={4} placeholder={recovery ? "Describe the model, symptoms, any backup and file types you need. Do not include passwords or private files." : "Describe symptoms, damage, previous repair attempts and whether recovering data is the priority."} className={field}/></div>
        </>}
        <div className="grid gap-4 sm:grid-cols-2">
          <div><label htmlFor="name" className={label}>Contact name</label><input id="name" name="name" autoComplete="name" required maxLength={120} className={field}/></div>
          <div><label htmlFor="email" className={label}>{partner ? "Business email" : "Email address"}</label><input id="email" name="email" autoComplete="email" type="email" required maxLength={254} className={field}/></div>
        </div>
        <div><label htmlFor="phone" className={label}>{partner ? "Business phone" : "Phone (optional)"}</label><input id="phone" name="phone" type="tel" autoComplete="tel" required={partner} maxLength={30} className={field}/></div>
        {partner && <div><label htmlFor="notes" className={label}>Anything else? (optional)</label><textarea id="notes" name="notes" rows={3} maxLength={1200} placeholder="Specialty jobs, expected volume, white-label arrangements or questions about pricing." className={field}/></div>}
        <p className="text-xs leading-relaxed text-muted">Do not include passwords, passcodes, customer personal information or sensitive files. We use email to follow up. Review our <Link href="/privacy-policy" className="text-accent underline">privacy policy</Link> and <Link href="/terms-of-service" className="text-accent underline">terms of service</Link>.</p>
        <label className="flex items-start gap-3 text-sm leading-relaxed text-muted"><input required type="checkbox" name="confirmed" className="mt-1 accent-accent"/><span>{partner ? "I represent this business and understand that partner pricing and terms must be confirmed by PixelNation." : "I own this device or am authorized to request service and will wait for PixelNation’s confirmation before shipping. I understand this request does not authorize paid work."}</span></label>
      </fieldset>
      {error && <p role="alert" className="rounded-lg border border-red-400/50 p-3 text-sm">{error}</p>}
      <button type="submit" disabled={preview || sending} className="inline-flex min-h-11 w-full items-center justify-center rounded-lg bg-accent px-5 py-3 text-sm font-bold text-background hover:bg-accent-hover disabled:cursor-not-allowed disabled:opacity-50">{sending ? "Sending…" : partner ? "Apply for partnership" : "Request mail-in repair"}</button>
    </form>
  );
}
