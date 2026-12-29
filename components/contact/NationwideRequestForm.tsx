"use client";

import { ContactHoneypot } from "@/components/contact/ContactHoneypot";

import { clearChoice } from "./RepairExtras";
import { MailPaperwork } from "./MailPaperwork";
import Link from "next/link";
import { useRef, useState } from "react";
import { BATTERY_CONDITIONS, MAIL_IN_SENDERS, MAIL_IN_SERVICES, PARTNER_INTERESTS, PARTNER_VOLUME } from "@/lib/nationwide-repair";
import { SMS_CONSENT_DISCLOSURE } from "@/lib/legal/sms";
import { SITE } from "@/lib/site";
import { getRepairRequest } from "@/lib/repair-request";

const field = "min-h-11 w-full rounded-lg border border-card-border bg-background px-4 py-2.5 text-base text-foreground focus:border-accent-secondary focus:outline-none focus:ring-1 focus:ring-accent-secondary/40";
const label = "mb-1.5 block text-sm font-semibold";

function SelectField({ id, title, options, initial = "", onChange }: { id: string; title: string; options: readonly string[]; initial?: string; onChange?: (value: string) => void }) {
  return <div><label htmlFor={id} className={label}>{title}</label><select name={id} id={id} required defaultValue={initial} onChange={event => onChange?.(event.target.value)} className={field}><option value="">Choose an option</option>{options.map(option => <option key={option}>{option}</option>)}</select></div>;
}

export type MailDraft = {
 name:string;email:string;phone:string;model:string;symptoms:string;photo:string;smsConsent:boolean;offerCode:string;selectionLabel:string;
 service?:string;selectionCategory?:string;selectionIssue?:string;lockModel?:boolean;street?:string;city?:string;state?:string;zip?:string;
 battery?:string;shop?:string;reference?:string;sender?:string;software?:Record<string,string|boolean>;
};

export function NationwideRequestForm({mode,preview,initialService,initialShop,initialRequestCode,initialDraft:d,onReturnToDropOff}:{
 mode:"partner"|"mail-in";preview:boolean;initialService?:string;initialShop?:boolean;initialRequestCode?:string;
 initialDraft?:Partial<MailDraft>;onReturnToDropOff?:(draft:MailDraft)=>void;
}) {
  const fixed=Boolean(d?.selectionLabel||d?.software);
  const formRef=useRef<HTMLFormElement>(null);
  const inFlight=useRef(false);
  const partner = mode === "partner";
  const [service, setService] = useState(d?.service || initialService || "");
  const requested = getRepairRequest(initialRequestCode);
  const recovery = service === "Data Recovery";
  const [sender, setSender] = useState<string>(d?.sender === MAIL_IN_SENDERS[1] || initialShop ? MAIL_IN_SENDERS[1] : MAIL_IN_SENDERS[0]);
  const [status, setStatus] = useState<"idle" | "submitting" | "success" | "error">("idle");
  const [error, setError] = useState("");
  const attempt = useRef({ fields: "", id: "" });
  const sending = status === "submitting";

  const [receipt,setReceipt]=useState<{reference?:string;updates?:string[];mail?:{number?:string;token?:string;duplicate?:boolean}}>()
  const [photo,setPhoto]=useState(d?.photo||"")
  const [busy,setBusy]=useState(false)
  async function choose(file?:File){
    setPhoto("");setError("");if(!file)return
    setBusy(true)
    try{
      if(!["image/jpeg","image/png","image/webp"].includes(file.type)||file.size>12000000)throw Error()
      const image=await createImageBitmap(file)
      const canvas=document.createElement("canvas"),scale=Math.min(1,1000/Math.max(image.width,image.height))
      canvas.width=Math.round(image.width*scale);canvas.height=Math.round(image.height*scale)
      canvas.getContext("2d")!.drawImage(image,0,0,canvas.width,canvas.height);image.close()
      const data=canvas.toDataURL("image/jpeg",0.73).split(",")[1]
      if(!data||data.length>700000)throw Error()
      setPhoto(data)
    }catch{setError("Photo not attached. Try a smaller JPG, PNG or WebP or continue without a photo.")}finally{setBusy(false)}
  }
  function goBack(){
    if(!onReturnToDropOff||!formRef.current||inFlight.current||busy)return;
    const form=new FormData(formRef.current);
    const get=(key:string)=>String(form.get(key)??"");
    onReturnToDropOff({...d,service,sender,name:get("name"),email:get("email"),phone:get("phone"),model:get("model"),
      symptoms:get("symptoms"),photo,smsConsent:form.has("sms"),offerCode:get("offerCode"),selectionLabel:d?.selectionLabel||"",
      street:get("street"),city:get("city"),state:get("state"),zip:get("zip"),battery:get("battery"),shop:get("shop"),reference:get("reference")});
  }
  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const contactWebsite = String(new FormData(event.currentTarget).get("contactWebsite") ?? "");
    if (preview || sending || busy || inFlight.current) return;
    const form = new FormData(event.currentTarget);
    const get = (key: string) => String(form.get(key) ?? "").trim();
    const contact = { name: get("name"), email: get("email"), phone: get("phone"), preferredContact: "Email", smsConsent: false };
    const confirmed = form.get("confirmed") === "on";
    const payload = partner ? {
      ...contact, service: "General Question", description: "Repair shop partner application",
      partnerApplication: { shop: get("shop"), location: get("location"), website: get("website"), volume: get("volume"), interest: get("interest"), notes: get("notes"), confirmed },
    } : {
      ...contact, offerCode:get("offerCode").toUpperCase()||undefined,service, description: "Nationwide mail-in request",
      smsConsent:form.has("sms"),receiptRequested:true,devicePhoto:photo||undefined,
      mailInRequest: {street:get("street"),city:get("city"),state:get("state"), repairService:service,requestCode:requested?.inquiry===service ? initialRequestCode : undefined,selectionCategory:d?.selectionCategory,selectionIssue:d?.selectionIssue,software:d?.software, sender, shop: get("shop"), reference: get("reference"), model: get("model"), zip: get("zip"), battery: get("battery"), symptoms: get("symptoms"), confirmed },
    };
    const fields = JSON.stringify(payload);
    if (attempt.current.fields !== fields) attempt.current = { fields, id: crypto.randomUUID() };
    inFlight.current=true;setStatus("submitting"); setError("");
    try {
      const res = await fetch("/api/contact", { method: "POST", headers: { "Content-Type": "application/json",...(photo?{"x-pn-photo":"1"}:{}) }, body: JSON.stringify({ ...payload, contactWebsite, inquiryId: attempt.current.id }) });
      const result = await res.json() as { ok?: boolean; error?: string };
      if (!res.ok || result.ok !== true) { setError(result.error || "We could not send your request. Please try again."); setStatus("error"); return; }
      if (!partner&&d?.selectionLabel)clearChoice();
      setReceipt(result as typeof receipt);setStatus("success");
    } catch {
      setError("Unable to send your request. Call " + SITE.phone + " or email " + SITE.email + ".");
      setStatus("error");
    }finally{inFlight.current=false}
  }

  if (status === "success") return <div role="status" className="rounded-xl border border-accent-secondary/40 bg-accent-secondary-muted p-6"><h3 className="text-xl font-bold">{partner ? "Partner application received" : "Mail-in request received"}</h3><p className="mt-2 text-sm leading-relaxed text-muted">{partner ? "We’ll contact you about your shop’s needs, service eligibility and partner pricing. No account has been approved yet." : "We’ll review your device and respond with next steps. Please wait for our confirmation and shipping instructions before sending anything. No work or payment is authorized yet."}</p>
    {!partner&&<div className="mt-4 space-y-3 break-words text-sm">
    {receipt?.mail?.number?<strong className="text-lg">Repair {receipt.mail.number}</strong>:receipt?.mail?.duplicate?<p>A matching request is already on file. Use your original link or contact the shop.</p>:<p>Ticket creation has not been confirmed. Please wait for shop review.</p>}
    {receipt?.reference&&!receipt.mail?.duplicate&&<p>Website reference {receipt.reference}</p>}
    {receipt?.mail?.number&&receipt.mail.duplicate&&<p>This request is already on file. Use the original private link or contact us with your repair number.</p>}
    {receipt?.mail?.token&&receipt.mail.number&&<MailPaperwork token={receipt.mail.token} number={receipt.mail.number}/>}
    {receipt?.mail?.token&&<><a referrerPolicy="no-referrer" className="block rounded-xl bg-accent p-3 text-center font-bold text-background" href={"https://www.getrepairforge.com/portal/"+receipt.mail.token}>Open private repair timeline →</a><p>Bookmark your private link and keep it safe. Anyone with the link can view this repair.</p></>}
    {receipt?.updates?.map(u=><p key={u}>{u}</p>)}</div>}</div>;

  return (
    <form method="post" ref={formRef} onSubmit={submit} className="min-w-0 space-y-5">
      {onReturnToDropOff&&<button type="button" onClick={goBack} disabled={sending||busy} className="min-h-11 font-semibold text-accent underline">{d?.software?"Back to service details":"Switch to Emporia drop-off"}</button>}
      <ContactHoneypot />
      {preview && <p className="rounded-lg border border-card-border p-3 text-sm text-muted">Preview only — please do not enter real contact information. Submissions are disabled.</p>}
      <fieldset disabled={sending || preview} className="min-w-0 space-y-5 disabled:opacity-75">
        {!partner && <>
          <div><label htmlFor="sender" className={label}>Who is sending the device?</label><select id="sender" value={sender} onChange={event => setSender(event.target.value)} className={field}>{MAIL_IN_SENDERS.map(option => <option key={option}>{option}</option>)}</select></div>
          {fixed?<p className="break-words rounded-lg border border-card-border bg-background p-3 text-sm"><strong>{d?.selectionLabel||service}</strong></p>:<SelectField id="repairService" title="Repair type" options={MAIL_IN_SERVICES} initial={service} onChange={setService}/>}
          {!fixed && requested && requested.inquiry === service && <p className="rounded-lg border border-card-border bg-background p-3 text-sm">Requested service: <strong>{requested.label}</strong></p>}
        </>}
        {(partner || sender === MAIL_IN_SENDERS[1]) && <div><label htmlFor="shop" className={label}>Business / repair shop name</label><input id="shop" name="shop" defaultValue={d?.shop} required maxLength={160} autoComplete="organization" className={field}/></div>}
        {partner ? <>
          <div className="grid gap-4 sm:grid-cols-2">
            <div><label htmlFor="location" className={label}>City and state</label><input id="location" name="location" required maxLength={120} placeholder="e.g. Wichita, KS" className={field}/></div>
            <div><label htmlFor="website" className={label}>Website or listing (optional)</label><input id="website" name="website" maxLength={250} placeholder="Website or Google listing" className={field}/></div>
          </div>
          <SelectField id="interest" title="Services you need" options={PARTNER_INTERESTS}/>
          <SelectField id="volume" title="Estimated referral volume" options={PARTNER_VOLUME}/>
        </> : <>
          <div className="grid gap-4 sm:grid-cols-2">
            <div><label htmlFor="model" className={label}>Device make and model</label><input id="model" name="model" defaultValue={d?.model||requested?.device||""} readOnly={Boolean(d?.model && (d.lockModel || d.software))} required maxLength={120} placeholder="e.g. iPhone 14 Pro, PS5" className={field}/></div>
            <div><label htmlFor="zip" className={label}>Shipping ZIP code</label><input id="zip" name="zip" defaultValue={d?.zip} autoComplete="postal-code" required inputMode="numeric" pattern="[0-9]{5}" maxLength={5} className={field}/></div>
          </div>
          <label className="block">Return street address including unit<input name="street" defaultValue={d?.street} required minLength={4} maxLength={140} autoComplete="street-address" className={field}/></label>
          <div className="grid grid-cols-[1fr_6rem] gap-3"><label>City<input required name="city" defaultValue={d?.city} maxLength={80} autoComplete="address-level2" className={field}/></label><label>State<input required name="state" defaultValue={d?.state} maxLength={2} pattern="[A-Za-z]{2}" autoComplete="address-level1" placeholder="KS" className={field}/></label></div>
          <label className="block">Device photo (optional)<input type="file" accept="image/jpeg,image/png,image/webp" className={field+" min-w-0 max-w-full"} disabled={busy} onChange={e=>void choose(e.target.files?.[0])}/></label>
          {busy?"Preparing photo…":photo?<button type="button" onClick={()=>{setPhoto("");const input=formRef.current?.querySelector('input[type=file]') as HTMLInputElement|null;if(input)input.value=""}} className="min-h-11 text-sm underline">Remove attached photo</button>:null}
          <SelectField id="battery" title="Battery condition" options={BATTERY_CONDITIONS} initial={d?.battery}/>
          {sender === MAIL_IN_SENDERS[1] && <div><label htmlFor="reference" className={label}>Your shop ticket reference (optional)</label><input id="reference" name="reference" defaultValue={d?.reference} maxLength={100} className={field}/></div>}
          <div><label htmlFor="symptoms" className={label}>{recovery ? "What happened and what files do you need recovered?" : "What happened and what do you need fixed?"}</label><textarea id="symptoms" name="symptoms" defaultValue={d?.symptoms} required minLength={10} maxLength={d?.software?1800:2400} rows={4} placeholder={recovery ? "Describe the model, symptoms, any backup and file types you need. Do not include passwords or private files." : "Describe symptoms, damage, previous repair attempts and whether recovering data is the priority."} className={field}/></div>
        </>}
        <div className="grid gap-4 sm:grid-cols-2">
          <div><label htmlFor="name" className={label}>Contact name</label><input id="name" name="name" defaultValue={d?.name} autoComplete="name" required maxLength={120} className={field}/></div>
          <div><label htmlFor="email" className={label}>{partner ? "Business email" : "Email address"}</label><input id="email" name="email" defaultValue={d?.email} autoComplete="email" type="email" required maxLength={254} className={field}/></div>
        </div>
        <div><label htmlFor="phone" className={label}>{partner ? "Business phone" : "Phone (optional)"}</label><input id="phone" name="phone" defaultValue={d?.phone} type="tel" autoComplete="tel" required={partner} maxLength={30} className={field}/></div>
        {!partner&&<label className="block text-sm">Repair discount code (optional)<input name="offerCode" defaultValue={d?.offerCode} autoComplete="off" maxLength={15} className={field}/><span className="text-xs text-muted">Use the email that received your code. Eligibility is confirmed at checkout.</span></label>}
        {!partner&&<label className="flex items-start gap-3 text-xs leading-relaxed text-muted"><input type="checkbox" name="sms" defaultChecked={d?.smsConsent} className="mt-1"/>{SMS_CONSENT_DISCLOSURE}</label>}
        {partner && <div><label htmlFor="notes" className={label}>Anything else? (optional)</label><textarea id="notes" name="notes" rows={3} maxLength={1200} placeholder="Specialty jobs, expected volume, white-label arrangements or questions about pricing." className={field}/></div>}
        <p className="text-xs leading-relaxed text-muted">Do not include passwords, passcodes, customer personal information or sensitive files. We use email to follow up. Review our <Link href="/privacy-policy" className="text-accent underline">privacy policy</Link> and <Link href="/terms-of-service" className="text-accent underline">terms of service</Link>.</p>
        <label className="flex items-start gap-3 text-sm leading-relaxed text-muted"><input required type="checkbox" name="confirmed" className="mt-1 accent-accent"/><span>{partner ? "I represent this business and understand that partner pricing and terms must be confirmed by PixelNation." : "I own this device or am authorized to request service and will wait for PixelNation’s confirmation before shipping. I understand this request does not authorize paid work."}</span></label>
      </fieldset>
      {error && <p role="alert" className="rounded-lg border border-red-400/50 p-3 text-sm">{error}</p>}
      <button type="submit" disabled={preview || sending || busy} className="inline-flex min-h-11 w-full items-center justify-center rounded-lg bg-accent px-5 py-3 text-sm font-bold text-background hover:bg-accent-hover disabled:cursor-not-allowed disabled:opacity-50">{sending ? "Sending…" : partner ? "Apply for partnership" : "Request mail-in repair"}</button>
    </form>
  );
}
