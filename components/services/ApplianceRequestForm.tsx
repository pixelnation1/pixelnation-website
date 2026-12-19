"use client";

import Link from "next/link";
import { useRef, useState } from "react";
import { APPLIANCE_BRANDS, APPLIANCE_SERVICES, getApplianceService, APPLIANCE_SERVICE_CALL } from "@/lib/appliance-services";
import { isValidUsPhone, SMS_CONSENT_DISCLOSURE, SMS_CONSENT_SOURCE_CONTACT } from "@/lib/legal/sms";
import { SITE } from "@/lib/site";

const fieldClass = "min-h-11 w-full rounded-lg border border-card-border bg-background px-4 py-2.5 text-base text-foreground placeholder:text-muted/50 focus:border-accent-secondary focus:outline-none focus:ring-1 focus:ring-accent-secondary/40 sm:text-sm";
const labelClass = "mb-1.5 block text-sm font-semibold text-foreground";

export function ApplianceRequestForm({ initialAppliance, preview }: { initialAppliance: string; preview: boolean }) {
  const [appliance, setAppliance] = useState(initialAppliance);
  const [symptom,setSymptom] = useState("");
  const [method, setMethod] = useState("On-site service");
  const [status,setStatus] = useState<"idle"|"submitting"|"success"|"error">("idle");
  const [error,setError] = useState("");
  const attempt = useRef({ fields:"", id:"" });
  const item = getApplianceService(appliance);

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (preview || status === "submitting") return;
    const data = new FormData(event.currentTarget);
    const value = (key: string) => String(data.get(key) ?? "").trim();
    const phone = value("phone"), smsConsent = data.get("sms") === "on";
    if ((phone && !isValidUsPhone(phone)) || (smsConsent && !phone)) {
      setError("Enter a valid U.S. phone number, or leave it blank and opt out of text messages."); setStatus("error"); return;
    }
    const payload = {
      name: value("name"), email: value("email"), phone,
      service: "Appliance Repair",
      preferredContact: phone ? "Either" : "Email",
      applianceRequest: { appliance, brand: value("brand"), model: value("model"), symptom, details: value("details"), errorCode: value("errorCode"), serviceMethod: method, address: value("address"), city: value("city"), zip: value("zip"), preferredTime: value("preferredTime") },
      smsConsent,
      smsConsentText: smsConsent ? SMS_CONSENT_DISCLOSURE : "",
      smsConsentSource: SMS_CONSENT_SOURCE_CONTACT + " – Appliance Request",
    };
    const fields=JSON.stringify(payload);
    if (attempt.current.fields!==fields) attempt.current={fields,id:crypto.randomUUID()};
    setError(""); setStatus("submitting");
    try {
      const response = await fetch("/api/contact",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({...payload,inquiryId:attempt.current.id,smsConsentTimestamp:smsConsent ? new Date().toISOString() : null})});
      const body = await response.json();
      if (!response.ok || body.ok!==true) {setError(body.error || "Unable to send the request. Please try again.");setStatus("error");return;}
      setStatus("success");
    } catch {setError("Unable to send your request. Please try again or call " + SITE.phone + ".");setStatus("error");}
  }

  if(status==="success") return <div role="status" className="rounded-2xl border border-accent-secondary/40 bg-accent-secondary-muted p-8"><h2 className="text-xl font-bold">Appliance request received</h2><p className="mt-3 text-muted">We’ll contact you during business hours to confirm your next step. Your appointment is not yet booked.</p><Link href="/appliance-repair" className="mt-4 inline-flex min-h-11 items-center text-accent underline">Return to appliance services</Link></div>;

  return <form onSubmit={submit} className="space-y-6">
    {preview && <p role="status" className="rounded-lg border border-accent-secondary/40 bg-card p-4 text-sm">Preview only. You can explore the form; submission is disabled so no live RepairForge requests are created.</p>}
    <fieldset className="space-y-4 rounded-xl border border-card-border bg-card p-4 sm:p-6">
      <legend className="px-2 text-lg font-bold">Appliance details</legend>
      <div><label htmlFor="appliance" className={labelClass}>Appliance type *</label><select id="appliance" name="appliance" className={fieldClass} required value={appliance} onChange={e=>{setAppliance(e.target.value);setSymptom("");}}><option value="">Choose your appliance</option>{APPLIANCE_SERVICES.map(a=><option key={a.slug} value={a.slug}>{a.short}</option>)}</select></div>
      <div className="grid gap-4 sm:grid-cols-2">
        <div><label htmlFor="appliance-brand" className={labelClass}>Brand (if known)</label><input id="appliance-brand" name="brand" list="appliance-brands" className={fieldClass} maxLength={80} placeholder="Choose or type a brand"/><datalist id="appliance-brands">{APPLIANCE_BRANDS.map(brand=><option key={brand} value={brand}/>)}</datalist></div>
        <div><label htmlFor="appliance-model" className={labelClass}>Model number (if known)</label><input id="appliance-model" name="model" className={fieldClass} maxLength={100} placeholder="From the appliance label"/></div>
      </div>
      <div><label htmlFor="appliance-symptom" className={labelClass}>What is wrong? *</label><select id="appliance-symptom" name="symptom" className={fieldClass} required disabled={!item} value={symptom} onChange={e=>setSymptom(e.target.value)}><option value="">Choose a symptom</option>{item?.symptoms.map(s=><option key={s} value={s}>{s}</option>)}<option value="Other / not sure">Other / not sure</option></select></div>
      <div><label htmlFor="appliance-details" className={labelClass}>Describe the problem *</label><textarea id="appliance-details" name="details" required minLength={10} maxLength={1800} rows={4} className={fieldClass} placeholder="What happens when you use it? When did the problem start?"/></div>
      <div><label htmlFor="appliance-error-code" className={labelClass}>Error code (optional)</label><input id="appliance-error-code" name="errorCode" maxLength={80} className={fieldClass} placeholder="If one appears on the display"/></div>
    </fieldset>
    <fieldset className="space-y-4 rounded-xl border border-card-border bg-card p-4 sm:p-6">
      <legend className="px-2 text-lg font-bold">Service request</legend>
      <div><label htmlFor="appliance-method" className={labelClass}>Preferred service *</label><select id="appliance-method" name="serviceMethod" value={method} onChange={e=>setMethod(e.target.value)} className={fieldClass}><option value="On-site service">On-site service call — ${APPLIANCE_SERVICE_CALL}</option><option value="Shop drop-off (by confirmation)">Shop drop-off (confirm first)</option><option value="Not sure">Not sure yet</option></select></div>
      {method==="On-site service" && <>
        <div><label htmlFor="appliance-address" className={labelClass}>Service street address (optional)</label><input id="appliance-address" name="address" maxLength={160} className={fieldClass} autoComplete="street-address" placeholder="You can provide this when we confirm"/></div>
        <div className="grid gap-4 sm:grid-cols-2"><div><label htmlFor="appliance-city" className={labelClass}>Service city *</label><input id="appliance-city" name="city" required maxLength={100} autoComplete="address-level2" className={fieldClass}/></div><div><label htmlFor="appliance-zip" className={labelClass}>ZIP code *</label><input id="appliance-zip" name="zip" required pattern="[0-9]{5}(-[0-9]{4})?" maxLength={10} autoComplete="postal-code" inputMode="numeric" className={fieldClass}/></div></div>
      </>}
      <div><label htmlFor="appliance-time" className={labelClass}>Preferred appointment window (optional)</label><input id="appliance-time" name="preferredTime" maxLength={120} placeholder="e.g. Tuesday afternoon" className={fieldClass}/><p className="mt-2 text-xs text-muted">We’ll confirm the date, time and service area with you.</p></div>
      <p className="text-sm text-muted">On-site service calls are ${APPLIANCE_SERVICE_CALL}. Parts and repair labor are quoted separately; no payment or repair authorization is required to request service.</p>
    </fieldset>
    <fieldset className="space-y-4 rounded-xl border border-card-border bg-card p-4 sm:p-6">
      <legend className="px-2 text-lg font-bold">Your contact information</legend>
      <div className="grid gap-4 sm:grid-cols-2"><div><label htmlFor="appliance-name" className={labelClass}>Your name *</label><input id="appliance-name" name="name" required maxLength={120} autoComplete="name" className={fieldClass}/></div><div><label htmlFor="appliance-email" className={labelClass}>Email *</label><input id="appliance-email" name="email" type="email" required maxLength={254} autoComplete="email" className={fieldClass}/></div></div>
      <div><label htmlFor="appliance-phone" className={labelClass}>Phone (optional)</label><input id="appliance-phone" name="phone" type="tel" autoComplete="tel" maxLength={30} className={fieldClass}/></div>
      <label className="flex items-start gap-3 text-sm leading-relaxed text-muted"><input name="sms" type="checkbox" className="mt-1 h-4 w-4 shrink-0 accent-accent-secondary"/>{SMS_CONSENT_DISCLOSURE}</label>
      <p className="text-xs leading-relaxed text-muted">We use your contact and service details to respond to this request and coordinate repairs. See our <Link href="/privacy-policy" className="text-accent underline">Privacy Policy</Link> and <Link href="/terms-of-service" className="text-accent underline">Terms of Service</Link>.</p>
    </fieldset>
    {status==="error" && <p role="alert" className="text-sm text-accent">{error}</p>}
    <button type="submit" disabled={preview||status==="submitting"} className="inline-flex min-h-11 w-full items-center justify-center rounded-lg bg-accent px-6 py-3 text-sm font-semibold text-background transition hover:bg-accent-hover disabled:opacity-60 sm:w-auto">{status==="submitting"?"Sending…":"Send appliance request"}</button>
  </form>;
}
