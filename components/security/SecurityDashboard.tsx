"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import type { ReviewEntry, SecuritySnapshot, SenderKind } from "@/lib/security/types";
import { normalizeSender } from "@/lib/security/types";
import type { SecurityAction } from "@/lib/security/actions";

const panel="rounded-2xl border border-card-border bg-card";
const button="inline-flex min-h-10 items-center justify-center rounded-lg border border-card-border px-3 py-2 text-sm font-semibold hover:border-accent-secondary disabled:opacity-50";
const primary="inline-flex min-h-10 items-center justify-center rounded-lg bg-accent px-4 py-2 text-sm font-semibold text-background hover:bg-accent-hover disabled:opacity-50";
const field="min-h-11 w-full rounded-lg border border-card-border bg-background px-3 py-2 text-sm text-foreground focus:border-accent-secondary focus:outline-none";
const reasonLabels:Record<string,string>={directed_abuse:"Directed abuse",violent_language:"Threatening language",review_sender:"Restricted sender"};
const auditLabels:Record<string,string>={review:"Marked reviewed",reopen:"Reopened message",add_rule:"Added sender restriction",disable_rule:"Disabled sender restriction"};
function displayDate(value:string){return new Intl.DateTimeFormat("en-US",{dateStyle:"medium",timeStyle:"short",timeZone:"America/Chicago"}).format(new Date(value))+" CT";}
function downloadEvidence(entry:ReviewEntry) {
  const {status,updated_at,...source}=entry;
  const data = new Blob([JSON.stringify({source,review:{status,updated_at:updated_at??null},exported_at:new Date().toISOString(),notice:"Submission metadata is not verified identity."},null,2)],{type:"application/json"});
  const url=URL.createObjectURL(data); const a=document.createElement("a");a.href=url;a.download="pixelnation-evidence-"+entry.id+".json";a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);
}

export function SecurityDashboard({snapshot,preview}:{snapshot:SecuritySnapshot;preview:boolean}) {
  const router=useRouter();
  const [search,setSearch]=useState("");
  const [filter,setFilter]=useState<"all"|"new"|"reviewed">("all");
  const [selected,setSelected]=useState<string|null>(snapshot.reviews[0]?.id??null);
  const [kind,setKind]=useState<SenderKind>("email");
  const [value,setValue]=useState("");
  const [busy,setBusy]=useState(false);
  const [notice,setNotice]=useState("");
  const [error,setError]=useState("");
  const [botResult,setBotResult]=useState("");
  const filtered=useMemo(()=>snapshot.reviews.filter(e=>(filter==="all"||filter===e.status) && (e.name+" "+e.email+" "+e.phone+" "+e.service+" "+e.message+" "+e.inquiry_id).toLowerCase().includes(search.toLowerCase().trim())),[snapshot.reviews,filter,search]);
  const entry=filtered.find(e=>e.id===selected)??filtered[0];
  const newCount=snapshot.reviews.filter(e=>e.status==="new").length;
  const activeRules=snapshot.rules.filter(r=>r.active);
  async function action(payload:SecurityAction) {
    if(busy)return;
    setNotice("");setError("");
    if(preview){setNotice("Sample view: no production records were changed.");return;}
    setBusy(true);
    try {
      const response=await fetch("/api/admin/security",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(payload),cache:"no-store"});
      const data=await response.json();
      if(!response.ok||!data.ok)throw new Error(data.error||"Unable to save the change.");
      if(payload.action==="add_rule")setValue("");
      setNotice("Change saved. Original evidence has been preserved.");router.refresh();
    } catch(err){setError(err instanceof Error?err.message:"Could not save. Try again.");}
    finally{setBusy(false);}
  }
  async function testCaptcha() {
    setBotResult("Checking browser verification…");
    try {
      const res=await fetch("/api/security-check",{method:"POST",headers:{"Content-Type":"application/json"},body:"{}"});
      const data=await res.json();
      setBotResult(data.result==="passed"?"Browser verification passed. No live inquiry created.":data.result==="blocked"?"Verification rejected this request. Reload and retry.":"Verification unavailable. Retry before publishing.");
    }catch{setBotResult("Could not reach verification. Retry before publishing.");}
  }
  const stats=[{label:"Needs review",value:newCount,note:"Latest 100 messages"},{label:"Reviewed",value:snapshot.reviews.length-newCount,note:"Latest 100 messages"},{label:"Active sender rules",value:activeRules.length,note:"Exact-match review routing"}];
  return <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 sm:py-12">
    <div className="flex flex-wrap items-center justify-between gap-4">
      <div><Link href="/account" className="text-sm font-medium text-accent-secondary hover:underline">← Your account</Link><h1 className="mt-3 text-3xl font-bold tracking-tight sm:text-4xl">Security Center</h1><p className="mt-2 text-sm leading-relaxed text-muted">Private message review and sender controls.</p></div>
      <button onClick={()=>router.refresh()} className={button}>Refresh records</button>
    </div>
    {preview && <div className="mt-6 rounded-xl border border-accent-secondary/40 bg-accent-secondary-muted p-4 text-sm">Preview • Synthetic data only. Production records and controls are not connected.</div>}
    <div className="mt-6 grid gap-3 sm:grid-cols-3">{stats.map(stat=><section className={panel+" p-5"} key={stat.label}><h2 className="text-sm text-muted">{stat.label}</h2><p className="mt-2 text-3xl font-bold tabular-nums">{stat.value}</p><p className="mt-1 text-xs text-muted">{stat.note}</p></section>)}</div>
    <section className={panel+" mt-5 p-5"}><h2 className="text-lg font-bold">Website protection</h2>
      <div className="mt-4 grid gap-4 sm:grid-cols-3">
        <div><p className="text-sm font-semibold text-accent-secondary">Message filter & rate limit</p><p className="mt-1 text-xs text-muted">Existing server-side protection.</p></div>
        <div><p className="text-sm font-semibold text-accent-secondary">Invisible CAPTCHA</p><p className="mt-1 text-xs text-muted">Vercel BotID • Basic mode</p></div>
        <div><p className="text-sm font-semibold">Edge firewall</p><p className="mt-1 text-xs text-muted">Managed separately in Vercel. Status is not verified by this dashboard.</p></div>
      </div>
      {preview&&<div className="mt-4 flex flex-wrap items-center gap-3"><button className={button} onClick={testCaptcha}>Test browser verification</button><span className="text-sm text-muted" role="status">{botResult}</span></div>}
    </section>
    {(notice||error)&&<div className="mt-5 rounded-xl border border-card-border p-3 text-sm" role={error?"alert":"status"}>{error||notice}</div>}
    <section className="mt-9">
      <h2 className="text-xl font-bold">Held messages</h2>
      <p className="mt-1 text-sm text-muted">Review messages before contacting a sender. Submitted contact details and IP addresses are not proof of identity.</p>
      <div className="mt-4 grid gap-4 lg:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)]">
        <div className={panel+" min-w-0 p-4"}>
          <label className="text-sm font-medium" htmlFor="security-search">Search messages</label><input id="security-search" className={field+" mt-2"} placeholder="Name, email, message or reference" value={search} onChange={e=>setSearch(e.target.value)}/>
          <div className="mt-3 flex flex-wrap gap-2">{(["all","new","reviewed"] as const).map(item=><button aria-pressed={filter===item} key={item} className={filter===item?primary:button} onClick={()=>setFilter(item)}>{item==="all"?"All":item==="new"?"Needs review":"Reviewed"}</button>)}</div>
          <div className="mt-4 max-h-[610px] space-y-2 overflow-y-auto">
            {filtered.length===0&&<p className="rounded-lg border border-dashed border-card-border p-5 text-center text-sm text-muted">No matching messages.</p>}
            {filtered.map(row=><button key={row.id} onClick={()=>setSelected(row.id)} aria-pressed={entry?.id===row.id} className={"w-full rounded-xl border p-3 text-left "+(entry?.id===row.id?"border-accent-secondary bg-accent-secondary-muted":"border-card-border hover:border-accent-secondary")}>
              <div className="flex items-start justify-between gap-2"><span className="min-w-0 break-words font-semibold">{row.name||"Unknown sender"}</span><span className="shrink-0 rounded-full border border-card-border px-2 py-0.5 text-xs">{row.status==="new"?"New":"Reviewed"}</span></div>
              <p className="mt-1 break-all text-xs text-muted">{row.email}</p><p className="mt-2 line-clamp-2 text-sm">{row.message}</p><p className="mt-2 text-xs text-muted">{reasonLabels[row.reason]||row.reason} · {displayDate(row.received_at)}</p>
            </button>)}
          </div>
        </div>
        <div className={panel+" min-w-0 p-5 sm:p-6"}>
        {entry?<><div className="flex flex-wrap items-start justify-between gap-2"><div><p className="text-xs text-accent-secondary">{reasonLabels[entry.reason]||entry.reason}</p><h3 className="mt-1 break-words text-xl font-bold">{entry.name}</h3><p className="mt-1 text-xs text-muted">{displayDate(entry.received_at)}</p></div><button className={button} onClick={()=>downloadEvidence(entry)}>Export evidence</button></div>
          <div className="mt-5 rounded-xl border border-card-border bg-background p-4"><h4 className="text-xs font-semibold text-muted">Original message</h4><p className="mt-3 whitespace-pre-wrap break-words text-sm leading-relaxed">{entry.message}</p></div>
          <dl className="mt-5 grid gap-4 text-sm sm:grid-cols-2">{[["Submitted email",entry.email],["Submitted phone",entry.phone||"Not provided"],["Inquiry type",entry.service],["Network IP",entry.client_ip||"Not captured"],["Inquiry reference",entry.inquiry_id],["Browser information",entry.user_agent||"Not captured"]].map(([label,detail])=><div key={label} className="min-w-0"><dt className="text-xs text-muted">{label}</dt><dd className="mt-1 break-all">{detail}</dd></div>)}</dl>
          <div className="mt-6 flex flex-wrap gap-2"><button disabled={busy} onClick={()=>action({action:entry.status==="new"?"review":"reopen",id:entry.id})} className={primary}>{entry.status==="new"?"Mark reviewed":"Reopen"}</button>
            <button className={button} onClick={()=>{setKind("email");setValue(entry.email);document.getElementById("sender-controls")?.scrollIntoView({behavior:"smooth"});}}>Review future emails</button>
            {entry.phone&&<button className={button} onClick={()=>{setKind("phone");setValue(entry.phone);document.getElementById("sender-controls")?.scrollIntoView({behavior:"smooth"});}}>Review future phone matches</button>}
          </div>
        </>:<div className="flex min-h-52 items-center justify-center text-sm text-muted">Select a message to view its evidence.</div>}
        </div>
      </div>
    </section>
    <section id="sender-controls" className={panel+" mt-8 scroll-mt-24 p-5 sm:p-6"}><h2 className="text-xl font-bold">Sender restrictions</h2><p className="mt-1 text-sm text-muted">An exact email or phone match sends future inquiries to review. No message is deleted or automatically answered.</p>
      <form className="mt-5 grid gap-3 sm:grid-cols-[150px_1fr_auto] sm:items-end" onSubmit={e=>{e.preventDefault();const normalized=normalizeSender(kind,value);if(!normalized){setError("Enter a valid email address or U.S. phone number.");return;}void action({action:"add_rule",kind,value:normalized});}}>
        <div><label htmlFor="rule-kind" className="text-sm font-medium">Match type</label><select id="rule-kind" className={field+" mt-1"} value={kind} onChange={e=>{setKind(e.target.value as SenderKind);setValue("");}}><option value="email">Email address</option><option value="phone">Phone number</option></select></div>
        <div><label htmlFor="rule-value" className="text-sm font-medium">Exact sender value</label><input id="rule-value" className={field+" mt-1"} maxLength={254} placeholder={kind==="email"?"sender@example.com":"620-555-0100"} value={value} onChange={e=>setValue(e.target.value)} required/></div>
        <button className={primary} disabled={busy}>Add review rule</button>
      </form>
      <div className="mt-5 divide-y divide-card-border">{snapshot.rules.length===0?<p className="py-3 text-sm text-muted">No sender rules yet.</p>:snapshot.rules.map(rule=><div key={rule.id} className="flex flex-wrap items-center justify-between gap-3 py-3"><div className="min-w-0"><p className="break-all text-sm font-semibold">{rule.value}</p><p className="mt-1 text-xs text-muted">{rule.kind==="email"?"Email":"Phone"} · {rule.active?"Active":"Disabled"}</p></div>{rule.active?<button className={button} disabled={busy} onClick={()=>action({action:"disable_rule",id:rule.id})}>Disable</button>:<button className={button} disabled={busy} onClick={()=>action({action:"add_rule",kind:rule.kind,value:rule.value})}>Re-enable</button>}</div>)}</div>
    </section>
    <section className={panel+" mt-5 p-5 sm:p-6"}><h2 className="text-lg font-bold">Recent activity</h2><div className="mt-3 divide-y divide-card-border">{snapshot.audit.length===0?<p className="text-sm text-muted">No review activity yet.</p>:snapshot.audit.map(item=><div key={item.id} className="flex flex-wrap justify-between gap-2 py-3 text-sm"><span>{auditLabels[item.action]||item.action}</span><span className="text-xs text-muted">{displayDate(item.occurred_at)}</span></div>)}</div></section>
  </div>
}
