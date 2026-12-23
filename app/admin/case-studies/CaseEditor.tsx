"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { caseDraft, prompts } from "@/lib/blog/case-study";

const example = {
  title:"Demo console with no video after a port replacement",
  symptom:"The console powered on but the display reported no signal.",
  test:"We checked the display and cable first, then inspected the replacement port under magnification.",
  finding:"One connector pin was sitting above its pad.",
  work:"We corrected the joint and inspected the adjacent pins.",
  result:"The console displayed video on two monitors across three cold starts.",
  lesson:"Check individual pin contact before replacing another connector.",
};
const control = "mt-2 block w-full rounded-lg border border-card-border bg-background p-3 text-base";
const button = "rounded-lg bg-accent px-5 py-3 font-bold text-background disabled:opacity-50";

export function CaseEditor({preview}:{preview:boolean}) {
  const [reference,setReference] = useState("");
  const [family,setFamily] = useState(preview ? "Console" : "");
  const [fields,setFields] = useState<Record<string,string>>(preview ? example : {});
  const [permission,setPermission] = useState(false);
  const [reviewed,setReviewed] = useState(false);
  const [busy,setBusy] = useState(false);
  const [saved,setSaved] = useState(false);
  const [error,setError] = useState("");
  useEffect(() => {
    const ref = window.location.hash.slice(1);
    if (ref) {
      window.history.replaceState(window.history.state,"",window.location.pathname);
      if (!preview && /^[a-z0-9_-]{1,64}$/i.test(ref)) setReference(ref);
    }
  },[preview]);

  async function submit() {
    setBusy(true);
    setError("");
    try {
      if (family) caseDraft(family,fields,reference);
      if (preview) { setSaved(true); return; }
      const response = await fetch("/api/admin/case-studies",{
        method:"POST",headers:{"Content-Type":"application/json"},cache:"no-store",
        body:JSON.stringify(family ? {action:"draft",reference,family,fields,permission,reviewed} : {action:"check",reference}),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || "Request failed.");
      if (result.saved) setSaved(true);
      else setFamily(result.family);
    } catch (e) { setError(e instanceof Error ? e.message : "Check your connection and try again."); }
    finally { setBusy(false); }
  }

  return <main className="mx-auto max-w-3xl space-y-6 px-5 py-12">
    <Link href="/admin/blog" className="text-accent-secondary underline">← Blog dashboard</Link>
    <h1 className="text-4xl font-bold">Repair case study</h1>
    {preview && <p className="rounded-lg border border-card-border p-4">Fictional practice case. No ticket lookup, saving or publishing in preview.</p>}
    {saved ? <section className="space-y-4">
      <h2 className="text-2xl font-bold">{preview ? "Practice draft validated" : "Private draft saved"}</h2>
      <p>{preview ? "Nothing was stored." : "Review the draft in the blog dashboard. Keep the repair-case-study keyword to include it on the lab page when you publish."}</p>
      <Link className="inline-block text-accent-secondary underline" href="/admin/blog">Review drafts →</Link>
      <h3 className="font-bold">Optional social caption · review before sharing</h3>
      <textarea className={control} readOnly rows={6} value={[fields.title,fields.finding,fields.result,"Need a second opinion? www.pixelnation.co/advanced-repair-lab"].join("\n\n")} />
    </section> : <form onSubmit={e=>{e.preventDefault();void submit();}}>
      <fieldset disabled={busy} className="space-y-5">
        {!preview && <label className="block">RepairForge ticket number or ID
          <input required autoComplete="off" maxLength={64} readOnly={!!family} value={reference} onChange={e=>setReference(e.target.value.trim())} className={control}/>
        </label>}
        {family && <>
          <div className="rounded-lg border border-card-border bg-card p-4">
            <p className="font-bold">{family} · {preview ? "Demo" : "Completed ticket verified"}</p>
            <p className="mt-2 text-sm">Write in your own words. Exclude names, addresses, identifiers, passwords, photos and private files. Describe limitations honestly, including unsuccessful outcomes.</p>
            {!preview && <button type="button" className="mt-3 underline" onClick={()=>{setFamily("");setFields({});setPermission(false);setReviewed(false);setError("");}}>Clear form and change ticket</button>}
          </div>
          {prompts.map(([key,label])=><label key={key} className="block font-semibold">{label}
            <textarea required minLength={8} maxLength={key==="title"?90:key==="symptom"?380:1500} rows={key==="title"?2:3} className={control+" font-normal"}
              value={fields[key]||""} onChange={e=>{setFields({...fields,[key]:e.target.value});setReviewed(false);}}/>
          </label>)}
          <label className="block"><input type="checkbox" required checked={permission} onChange={e=>setPermission(e.target.checked)}/> Permission to share this anonymized story is documented on the ticket.</label>
          <label className="block"><input type="checkbox" required checked={reviewed} onChange={e=>setReviewed(e.target.checked)}/> I checked the facts and removed identifying details.</label>
        </>}
        {error && <p role="alert" className="font-semibold">{error}</p>}
        <button className={button}>{busy?"Checking…":preview?"Validate practice draft":family?"Save private draft":"Check completed ticket"}</button>
      </fieldset>
    </form>}
  </main>;
}
