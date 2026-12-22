"use client";

import { ContactHoneypot } from "@/components/contact/ContactHoneypot";

import Link from "next/link";
import { useState, useRef } from "react";
import { TECHLAB_EXPERIENCE, TECHLAB_TOPICS, TECHLAB_PRICE } from "@/lib/techlab";
import { SITE } from "@/lib/site";

const field = "min-h-11 w-full rounded-lg border border-card-border bg-background px-4 py-2.5 text-base text-foreground focus:border-accent-secondary focus:outline-none focus:ring-1 focus:ring-accent-secondary/40";
const label = "mb-1.5 block text-sm font-semibold";

export function TechLabInterestForm({ preview }: { preview: boolean }) {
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
    const payload = {
      name: get("name"), email: get("email"), phone: "", service: "Training",
      description: "TechLab early-access interest", preferredContact: "Email", smsConsent: false,
      techlabInterest: { experience: get("experience"), topic: get("topic"), shop: get("shop"), notes: get("notes"), confirmed: form.get("confirmed") === "on" },
    };
    const fields = JSON.stringify(payload);
    if (attempt.current.fields !== fields) attempt.current = { fields, id: crypto.randomUUID() };
    setStatus("submitting"); setError("");
    try {
      const res = await fetch("/api/contact", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ ...payload, contactWebsite, inquiryId: attempt.current.id }) });
      const result = await res.json() as { ok?: boolean; error?: string };
      if (!res.ok || result.ok !== true) { setError(result.error || "We could not send your interest request. Please try again."); setStatus("error"); return; }
      setStatus("success");
    } catch {
      setError("Unable to send your request. Email " + SITE.email + " for assistance.");
      setStatus("error");
    }
  }

  if (status === "success") return <div role="status" className="rounded-xl border border-accent-secondary/40 bg-accent-secondary-muted p-6"><h3 className="text-xl font-bold">You're on the early-access list.</h3><p className="mt-2 text-sm leading-relaxed text-muted">Thank you for telling us what you want to learn. We'll contact you about TechLab availability and membership details. You have not been charged or enrolled in a paid subscription.</p><Link href="/technician-resources" className="mt-4 inline-flex min-h-11 items-center font-semibold text-accent underline">Explore the free technician resources →</Link></div>;

  return <form onSubmit={submit} className="space-y-5">
      <ContactHoneypot />
    {preview && <p className="rounded-lg border border-card-border p-3 text-sm text-muted">Preview only — please do not enter real information. Submissions are disabled.</p>}
    <fieldset disabled={sending || preview} className="space-y-5 disabled:opacity-75">
      <div className="grid gap-4 sm:grid-cols-2">
        <div><label htmlFor="techlab-name" className={label}>Your name</label><input id="techlab-name" name="name" required maxLength={120} autoComplete="name" className={field}/></div>
        <div><label htmlFor="techlab-email" className={label}>Email address</label><input id="techlab-email" name="email" type="email" autoComplete="email" required maxLength={254} className={field}/></div>
      </div>
      <div><label htmlFor="techlab-experience" className={label}>Your experience</label><select id="techlab-experience" name="experience" required defaultValue="" className={field}><option value="">Select one</option>{TECHLAB_EXPERIENCE.map(x => <option key={x}>{x}</option>)}</select></div>
      <div><label htmlFor="techlab-topic" className={label}>What do you most want to learn?</label><select id="techlab-topic" name="topic" required defaultValue="" className={field}><option value="">Select one</option>{TECHLAB_TOPICS.map(x => <option key={x}>{x}</option>)}</select></div>
      <div><label htmlFor="techlab-shop" className={label}>Shop or organization (optional)</label><input id="techlab-shop" name="shop" maxLength={120} autoComplete="organization" className={field}/></div>
      <div><label htmlFor="techlab-notes" className={label}>Other learning goals (optional)</label><textarea id="techlab-notes" name="notes" rows={3} maxLength={800} className={field} placeholder="What skills or situations would you like help learning?"/></div>
      <p className="text-xs leading-relaxed text-muted">Do not submit customer information, device passcodes, account credentials or private device data. See our <Link href="/privacy-policy" className="text-accent underline">privacy policy</Link>.</p>
      <label className="flex items-start gap-3 text-sm leading-relaxed text-muted"><input required type="checkbox" name="confirmed" className="mt-1 accent-accent"/><span>I agree to receive email about TechLab's launch. The planned membership price is {TECHLAB_PRICE}/month; this request is free and does not authorize payment or enrollment.</span></label>
    </fieldset>
    {error && <p role="alert" className="rounded-lg border border-red-400/50 p-3 text-sm">{error}</p>}
    <button type="submit" disabled={preview || sending} className="inline-flex min-h-11 w-full items-center justify-center rounded-lg bg-accent px-5 py-3 text-sm font-bold text-background hover:bg-accent-hover disabled:cursor-not-allowed disabled:opacity-50">{sending ? "Sending…" : "Join the free early-access list"}</button>
  </form>;
}
