"use client";

import Link from "next/link";
import {pixelHeader} from "@/lib/pixel-client";
import { demoKey } from "@/lib/print-lab/quote";
import { ModelField } from "./ModelField";
import { ContactHoneypot } from "@/components/contact/ContactHoneypot";

import { useRef, useState, type FormEvent } from "react";
import { PRINT_CATEGORIES, PRINT_INQUIRY, type PrintCategory } from "@/lib/printing";
import { projects, colors, printSummary, pilotRange } from "@/lib/print-projects";
import { SITE } from "@/lib/site";

const field = "mt-1 block w-full rounded-lg border border-card-border bg-background px-3 py-2.5 text-base text-foreground";

export function PrintRequestForm({ category, design, lab, preview, initialProject, service, cart }: { cart?: {summary:string;total:number;onBusy:(value:boolean)=>void;onSent:()=>void}; category: PrintCategory; initialProject?: typeof projects[number]["label"]; service?: string; design?: string; lab?: boolean; preview: boolean }) {
  const [project, setProject] = useState<string>(initialProject ?? (category === "ornaments-and-decorations" ? "Ornament or personalized gift" : "Custom print"));
  const [material,setMaterial]=useState("Recommend one");
  const [count,setCount]=useState(0);
  const [mesh, setMesh] = useState("");
  const [reading, setReading] = useState(false);
  const [delivery, setDelivery] = useState("");
  const [quantity, setQuantity] = useState("1");
  const selected = design && initialProject ? initialProject : design ? (design.endsWith("life counter") ? "Life counter" : "Deck box") : project;
  const range = preview && pilotRange(selected, Number(quantity));
  const prompt = projects.find(p => p.label === selected)?.hint;
  const [reference,setReference]=useState("");
  const [status, setStatus] = useState<"idle" | "sending" | "sent" | "error">("idle");
  const [error, setError] = useState("");
  const attempt = useRef({ fields: "", id: "" });
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (reading || status === "sending") return;
    const data = new FormData(event.currentTarget);
    if(cart){
      data.set("project","Print cart");
      data.set("quantity",String(cart.total));
      data.set("material","Per item");
      data.set("color","Per item");
      data.set("idea",cart.summary+"\nNotes: "+(data.get("idea")||"None"));
    }
    const value = (key: string) => String(data.get(key) ?? "").trim();
    const contactWebsite = value("contactWebsite");
    let description: string;
    try {
      description = printSummary(data, service ?? (lab ? "3D Print Lab" : PRINT_CATEGORIES[category].title), design);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Please check the details.");
      setStatus("error");
      return;
    }
    if(preview){
      const total=Number(value("modelEstimate"))
      if(!mesh||!total){setError("For a demo, attach a closed model and select a supported material.");setStatus("error");return}
      try{sessionStorage.setItem(demoKey,JSON.stringify({total,quantity:Number(quantity),stage:"Quoted"}));window.location.assign("/3d-printing/track")}catch{setError("Enable session storage for the preview.");setStatus("error")}
      return
    }
    const payload = { pickupEmail:data.has("pickupEmail"), ...(mesh ? { model: mesh, modelRights: data.get("modelRights") === "on" } : {}), service: PRINT_INQUIRY, name: value("name"), email: value("email"), phone: "", preferredContact: "Email", description };
    setStatus("sending"); cart?.onBusy(true);
    try {
      const fields = JSON.stringify(payload);
      if (attempt.current.fields !== fields) attempt.current = { fields, id: crypto.randomUUID() };
      const response = await fetch("/api/contact", { method: "POST", headers: { ...pixelHeader(), "Content-Type": "application/json", ...(mesh ? { "x-pn-model": "1" } : {}) }, body: JSON.stringify({ ...payload, contactWebsite, inquiryId: attempt.current.id }) });
      const result = await response.json();
      if (!response.ok || result.ok !== true) throw new Error(result.error || "Your request could not be sent.");
      if(result.reference) setReference(result.reference);
      if (mesh) setDelivery(result.modelAccepted ? "The shop email includes your model." : "We couldn’t confirm model delivery. Keep your file handy for our follow-up.");
      setMesh(""); attempt.current = { fields: "", id: "" };
      setStatus("sent"); cart?.onSent();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Your request could not be sent.");
      setStatus("error");
    } finally { cart?.onBusy(false); }
  }
  if (status === "sent") return <p role="status" className="rounded-xl border border-card-border p-4">Request received. {delivery} We’ll email you about your print, pricing, and pickup timing.{reference && <span className="mt-3 block break-all">Save this reference <strong>{reference}</strong> · <Link className="underline" href="/3d-printing/track">Track your print</Link></span>}</p>;
  return (
    <form onSubmit={submit} className="space-y-4">
      <ContactHoneypot />
      {preview && <p className="rounded-lg border border-accent/50 p-3 text-sm text-accent">Preview only. Sample estimates are for review. No request is sent. Use sample contact details and a closed model to simulate shop approval.</p>}
      {!cart && <>
      <div className="grid gap-4 sm:grid-cols-[2fr_1fr]">
        <label className="block min-w-0 font-medium">Project
          <select className={field} value={selected} disabled={!!design} onChange={e => setProject(e.target.value)}>
            {projects.map(p => <option key={p.label}>{p.label}</option>)}
          </select>
          <input type="hidden" name="project" value={selected} />
        </label>
        <label className="block font-medium">Quantity<input className={field} type="number" inputMode="numeric" min="1" max="9999" required name="quantity" value={quantity} onChange={e => setQuantity(e.target.value)} /></label>
      </div>
      <p className="text-sm text-muted" aria-live="polite">{prompt}</p>
      {preview && !mesh && <p role="status" className="rounded-lg bg-background p-3 text-sm font-medium text-accent-secondary">{range ? "Sample estimate for " + quantity + " · $" + range + " before tax" : "Custom quote after review"}</p>}
      <div className="grid gap-4 sm:grid-cols-2">
        <label className="block font-medium">Size (optional)<input name="size" className={field} maxLength={100} placeholder="e.g. 6 × 4 × 2 inches" /></label>
        <label className="block font-medium">Material preference<select name="material" value={material} onChange={e=>setMaterial(e.target.value)} className={field}>
          <option>Recommend one</option><option>PLA</option><option>PLA+</option><option>PETG</option><option>Other (describe below)</option>
        </select></label>
      </div>
      <fieldset>
        <legend className="font-medium">Preferred colors (optional)</legend>
        <div className="mt-2 flex flex-wrap gap-2">
          {colors.map(([label, hex]) => <label key={label} className="flex min-h-11 cursor-pointer items-center gap-2 rounded-lg border border-white/20 px-3 text-sm has-checked:border-accent has-checked:bg-accent-muted">
            <input name="color" type="checkbox" onChange={e=>setCount(e.currentTarget.form?.querySelectorAll('input[name="color"]:checked').length??0)} value={label} className="accent-accent" />
            <span aria-hidden="true" className="size-4 rounded-full border border-white/40" style={{ backgroundColor: hex }} />{label}
          </label>)}
        </div>
        <p className="mt-2 text-xs text-muted">Select multiple colors or describe another shade below. We’ll confirm material and color availability.</p>
      </fieldset>
      </>}
      <label className="block font-medium">{cart?"Additional notes (optional)":"What would you like printed?"}
        <textarea name="idea" required={!cart} minLength={cart?0:10} maxLength={cart?600:2600} rows={4} placeholder={cart?"Include card capacity, sizes or color combinations for each design.":lab ? "Describe the design and how you plan to use it." : PRINT_CATEGORIES[category].example} className={field} />
      </label>
      <div className="grid gap-4 sm:grid-cols-2">
        <label className="block font-medium">Your name<input required name="name" autoComplete="name" maxLength={120} className={field} /></label>
        <label className="block font-medium">Email<input required name="email" type="email" maxLength={254} autoComplete="email" className={field} /></label>
      </div>
      {(preview || process.env.NEXT_PUBLIC_PRINT_PICKUP_EMAIL==="enabled") && <label className="block"><input type="checkbox" name="pickupEmail" /> Email me when my print is ready for pickup.</label>}
      {!cart && <>
      <fieldset className="min-w-0" disabled={status === "sending"}>
        <ModelField material={material} qty={Number(quantity)} colors={count} preview={preview} onChange={(value, busy) => { setMesh(value); setReading(busy); }} />
      </fieldset>
      <label className="block font-medium">Model or reference link (optional)
        <input type="url" name="reference" className={field} maxLength={650} placeholder="https://…" pattern="https://.+" />
        <span className="mt-1 block text-xs text-muted">Share a view-only link to a model or photo you have permission to use.</span>
      </label>
      </>}
      <label className="block font-medium">Preferred pickup date (optional)<input type="date" name="date" className={field + " sm:max-w-60"} /></label>
      {status === "error" && <p role="alert">{error} You can also call <a className="underline" href={SITE.phoneHref}>{SITE.phone}</a>.</p>}
      <button disabled={(preview && (!mesh||!!cart)) || reading || status === "sending"} className="min-h-11 rounded-lg bg-accent px-5 py-3 font-semibold text-background disabled:opacity-60">
        {preview ? (cart?"Preview only":"Preview quote approval") : reading ? "Reading model…" : status === "sending" ? "Sending…" : "Request a print quote"}
      </button>
    </form>
  );
}
