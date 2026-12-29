"use client";

import { ContactHoneypot } from "@/components/contact/ContactHoneypot";
import Link from "next/link";
import { NationwideRequestForm, type MailDraft } from "@/components/contact/NationwideRequestForm";
import { validateMobileSoftwareIntake } from "@/lib/mobile-software-intake";
import { useState, useRef } from "react";
import { MOBILE_SOFTWARE_PATH, MOBILE_SOFTWARE_SERVICES, MOBILE_SOFTWARE_BRANDS, INTAKE_METHODS, DATA_PREFERENCES, SOFTWARE_PRICING_NOTE, getMobileSoftwareService, servicePriceLabel } from "@/lib/mobile-software";
import { isValidUsPhone, SMS_CONSENT_DISCLOSURE, SMS_CONSENT_SOURCE_CONTACT } from "@/lib/legal/sms";
import { SITE } from "@/lib/site";
const field="min-h-11 w-full rounded-lg border border-card-border bg-background px-4 py-2.5 text-base text-foreground focus:border-accent-secondary focus:outline-none focus:ring-1 focus:ring-accent-secondary/40 sm:text-sm";
const label="mb-1.5 block text-sm font-semibold text-foreground";
export function MobileSoftwareRequestForm({initialService,preview}:{initialService:string;preview:boolean}){
 const [service,setService]=useState(initialService),[status,setStatus]=useState<"idle"|"sending"|"success"|"error">("idle"),[error,setError]=useState("");
 const [simulation,setSimulation]=useState<{device_type:string;brand:string;model:string;issue:string}|null>(null);
 const active=useRef(false), attempt=useRef({fields:"",id:""});const item=getMobileSoftwareService(service);
 const [method, setMethod] = useState<string>(INTAKE_METHODS[0]);
 const [draft, setDraft] = useState<Partial<MailDraft>>();
 const [shipping, setShipping] = useState(false);
 const isMail = method === INTAKE_METHODS[1];
 const mailHeading = useRef<HTMLHeadingElement>(null);
 const originalForm = useRef<HTMLFormElement>(null);
 const previous = (name: string, fallback = "") => String(draft?.software?.[name] ?? fallback);

 function backToService(next: MailDraft) {
   setDraft(prev => ({ ...prev, ...next, software: prev?.software }));
   setShipping(false);
   requestAnimationFrame(() => originalForm.current?.querySelector("select")?.focus());
 }

 async function submit(e:React.FormEvent<HTMLFormElement>){e.preventDefault();
    const contactWebsite = String(new FormData(e.currentTarget).get("contactWebsite") ?? "");if(active.current)return;const form=new FormData(e.currentTarget);const read=(k:string)=>String(form.get(k)??"").trim();const phone=read("phone"),smsConsent=form.get("sms")==="on";
  if ((phone&&!isValidUsPhone(phone))||(smsConsent&&!phone)){setError("Enter a valid U.S. phone number, or leave it blank and opt out of text messages.");setStatus("error");return;}
  const payload={name:read("name"),email:read("email"),phone,service:"Phone Repair",preferredContact:phone?"Either":"Email",smsConsent,smsConsentText:smsConsent?SMS_CONSENT_DISCLOSURE:"",smsConsentSource:SMS_CONSENT_SOURCE_CONTACT+" – Mobile Software Repair",mobileSoftwareRequest:{service,brand:read("brand"),model:read("model"),deviceType:read("deviceType"),firmware:read("firmware"),carrier:read("carrier"),details:read("details"),method:read("method"),dataPreference:read("dataPreference"),ownership:form.get("ownership")==="on",consent:form.get("consent")==="on"}};
  // Collect ownership and data preferences first. Only the nationwide form
  // submits a mail-in, so the software step cannot also create a local quote.
  if (payload.mobileSoftwareRequest.method === INTAKE_METHODS[1]) {
    const checked = validateMobileSoftwareIntake(payload.mobileSoftwareRequest);
    if (contactWebsite.trim() || !checked || !item) {
      setError("Check your device, service, ownership and data preferences.");
      setStatus("error");
      return;
    }
    setDraft({
      ...draft, service: "Phone Repair", name: payload.name, email: payload.email,
      phone, smsConsent, model: checked.device, symptoms: payload.mobileSoftwareRequest.details,
      selectionLabel: item.name + " · " + servicePriceLabel(item),
      software: payload.mobileSoftwareRequest,
    });
    setStatus("idle");
    setError("");
    setShipping(true);
    requestAnimationFrame(() => {
      mailHeading.current?.focus({ preventScroll: true });
      mailHeading.current?.scrollIntoView({ block: "start" });
    });
    return;
  }
  const fields=JSON.stringify(payload);if(attempt.current.fields!==fields)attempt.current={fields,id:crypto.randomUUID()};active.current=true;setStatus("sending");setError("");
  try {const res=await fetch("/api/contact",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({ ...payload, contactWebsite, inquiryId:attempt.current.id,smsConsentTimestamp:smsConsent?new Date().toISOString():null})});const body=await res.json();if(!res.ok||body.ok!==true||(preview&&body.preview!==true)){setStatus("error");setError(body.error||"Unable to send the request. Try again.");return;}if(preview)setSimulation(body.quote);setStatus("success");}catch{setStatus("error");setError("Could not send the request. Try again or call "+SITE.phone+".");}finally{active.current=false;}
 }
 if(status==="success")return <div className="space-y-4 rounded-2xl border border-accent-secondary/40 bg-card p-6" role="status"><h2 className="text-xl font-bold">{preview?"Preview validation passed":"Request received"}</h2><p className="text-muted">{preview?"This is a simulation of the RepairForge quote. No live request, ticket or email was created.":"We will contact you to confirm next steps, eligibility and final pricing. Your repair has not yet been authorized."}</p>{simulation&&<div className="rounded-xl border border-card-border bg-background p-4"><h3 className="font-semibold">RepairForge quote preview</h3><dl className="mt-3 space-y-2 text-sm"><div><dt className="text-muted">Device type</dt><dd>{simulation.device_type}</dd></div><div><dt className="text-muted">Brand / model</dt><dd>{simulation.brand} · {simulation.model}</dd></div><div><dt className="text-muted">Issue & intake notes</dt><dd className="mt-1 whitespace-pre-wrap break-words">{simulation.issue}</dd></div></dl></div>}<div className="flex flex-wrap gap-4"><Link href={MOBILE_SOFTWARE_PATH} className="text-accent underline">Return to services</Link>{preview&&<button className="text-accent underline" onClick={()=>{setStatus("idle");setSimulation(null);attempt.current={fields:"",id:""};}}>Try another sample</button>}</div></div>;
 if (shipping && draft) return (
   <section className="min-w-0 space-y-4" aria-labelledby="software-shipping">
     <h2 ref={mailHeading} tabIndex={-1} className="scroll-mt-24 text-xl font-bold" id="software-shipping">Finish your mail-in request</h2>
     <p className="text-sm text-muted">Wait for approval and packing instructions before shipping. Shipping is quoted separately.</p>
     <NationwideRequestForm mode="mail-in" preview={preview} initialService="Phone Repair"
       initialRequestCode="phone-repair" initialDraft={draft} onReturnToDropOff={backToService} />
   </section>
 );
 return <form ref={originalForm} method="post" onSubmit={submit} className="space-y-6">
      <ContactHoneypot />
  {preview&&<p className="rounded-lg border border-accent-secondary/40 bg-card p-4 text-sm" role="status"><strong>Preview only.</strong> Use fictional contact and device details. Test submission runs validation and shows the proposed RepairForge quote without sending emails or writing to live systems.</p>}
  <fieldset className="space-y-4 rounded-xl border border-card-border bg-card p-4 sm:p-6"><legend className="px-2 text-lg font-bold">Device & service</legend>
   <div><label htmlFor="ms-service" className={label}>Requested service *</label><select id="ms-service" name="service" className={field} required value={service} onChange={e=>setService(e.target.value)}><option value="">Choose a service</option>{MOBILE_SOFTWARE_SERVICES.map(s=><option key={s.slug} value={s.slug}>{s.name} — {servicePriceLabel(s)}</option>)}</select>{item&&<p className="mt-2 text-sm font-semibold text-accent">{servicePriceLabel(item)}{item.price === null ? " — final price after evaluation" : " + applicable tax"}</p>}</div>
   <div className="grid gap-4 sm:grid-cols-2"><div><label htmlFor="ms-type" className={label}>Device type *</label><select id="ms-type" name="deviceType" defaultValue={previous("deviceType", "Phone")} className={field}><option>Phone</option><option>Tablet</option></select></div><div><label htmlFor="ms-brand" className={label}>Brand *</label><select id="ms-brand" name="brand" defaultValue={previous("brand")} required className={field}><option value="">Select brand</option>{MOBILE_SOFTWARE_BRANDS.map(b=><option key={b}>{b}</option>)}</select></div></div>
   <div><label htmlFor="ms-model" className={label}>Phone or tablet model (if known)</label><input name="model" defaultValue={previous("model")} id="ms-model" className={field} maxLength={100} placeholder="e.g. Galaxy S24, SM-S921U"/></div>
   <div className="grid gap-4 sm:grid-cols-2"><div><label htmlFor="ms-firmware" className={label}>Android version (optional)</label><input name="firmware" defaultValue={previous("firmware")} id="ms-firmware" className={field} maxLength={100} placeholder="e.g. Android 15"/></div><div><label htmlFor="ms-carrier" className={label}>Cell phone provider (if known)</label><input name="carrier" defaultValue={previous("carrier")} id="ms-carrier" className={field} maxLength={80}/></div></div>
   <div><label htmlFor="ms-details" className={label}>Describe the issue *</label><textarea id="ms-details" name="details" defaultValue={draft?.symptoms} className={field} rows={4} required minLength={10} maxLength={1800} placeholder="What happened, when did it begin, and does the phone turn on?"/><p className="mt-2 text-xs text-muted">Do not include any passwords, PINs, account recovery codes, IMEI or payment information.</p></div>
  </fieldset><fieldset className="space-y-4 rounded-xl border border-card-border bg-card p-4 sm:p-6"><legend className="px-2 text-lg font-bold">Data & service preferences</legend>
   <div><label htmlFor="ms-data" className={label}>Data preservation *</label><select id="ms-data" name="dataPreference" className={field} defaultValue={previous("dataPreference", DATA_PREFERENCES[0])}>{DATA_PREFERENCES.map(p=><option key={p}>{p}</option>)}</select></div>
   <div><label htmlFor="ms-method" className={label}>Preferred intake *</label><select id="ms-method" name="method" value={method} disabled={status==="sending"} onChange={e=>setMethod(e.target.value)} className={field}>{INTAKE_METHODS.map(m=><option key={m}>{m}</option>)}</select></div>
   <label className="flex items-start gap-3 text-sm"><input type="checkbox" name="ownership" required className="mt-1 h-4 w-4 shrink-0 accent-accent-secondary"/>I own this device or am authorized to request service and can show proof of ownership.</label>
   <label className="flex items-start gap-3 text-sm"><input type="checkbox" name="consent" required className="mt-1 h-4 w-4 shrink-0 accent-accent-secondary"/>I understand the final quote and eligibility must be confirmed. I know that sending this form does not approve repairs, account changes or erasing my data.</label>
   <p className="text-sm text-muted">{SOFTWARE_PRICING_NOTE}</p>
  </fieldset><fieldset className="space-y-4 rounded-xl border border-card-border bg-card p-4 sm:p-6"><legend className="px-2 text-lg font-bold">Contact information</legend><div className="grid gap-4 sm:grid-cols-2"><div><label htmlFor="ms-name" className={label}>Name *</label><input id="ms-name" name="name" required maxLength={120} autoComplete="name" className={field} defaultValue={draft?.name ?? (preview?"Preview Customer":"")}/></div><div><label htmlFor="ms-email" className={label}>Email *</label><input name="email" id="ms-email" type="email" required maxLength={254} autoComplete="email" className={field} defaultValue={draft?.email ?? (preview?"preview@example.com":"")}/></div></div><div><label htmlFor="ms-phone" className={label}>Phone (optional)</label><input id="ms-phone" name="phone" defaultValue={draft?.phone} type="tel" maxLength={30} autoComplete="tel" className={field}/></div><label className="flex items-start gap-3 text-sm leading-relaxed text-muted"><input name="sms" defaultChecked={draft?.smsConsent} type="checkbox" className="mt-1 h-4 w-4 shrink-0 accent-accent-secondary"/>{SMS_CONSENT_DISCLOSURE}</label><p className="text-xs text-muted">See our <Link className="text-accent underline" href="/privacy-policy">Privacy Policy</Link> and <Link className="text-accent underline" href="/terms-of-service">Terms of Service</Link>.</p></fieldset>
  {isMail && <p className="text-sm text-muted">Next, add your return address and battery condition. Nothing is sent until you finish the mail-in form.</p>}
  {status==="error"&&<p role="alert" className="text-sm text-accent">{error}</p>}<button type="submit" disabled={status==="sending"} className="inline-flex min-h-11 w-full items-center justify-center rounded-lg bg-accent px-6 py-3 text-sm font-semibold text-background hover:bg-accent-hover disabled:opacity-60 sm:w-auto">{status==="sending"?"Validating…":isMail?"Continue to mail-in details":preview?"Test preview request":"Send repair request"}</button>
 </form>;
}
