"use client";
import Link from "next/link";

import { useRef, useState, type FormEvent } from "react";
import { costFields, demoStock, type Stock, type CostInputs } from "@/lib/print-lab/costs";
import { PrintBilling } from "./PrintBilling";
import { Inventory, CostPanel } from "./PrintCosts";
import { blankJob, closed, money, parseJob, printers, reference, stages, type Job } from "@/lib/print-lab/jobs";

const field="mt-1 block min-h-11 w-full rounded-lg border border-white/20 bg-background px-3 py-2 text-base text-white focus:border-accent";
const button="min-h-11 rounded-xl px-4 py-2 text-sm font-semibold";
const label="text-xs font-semibold uppercase tracking-widest text-muted";
const tones:Record<string,string>={Printing:"bg-cyan-400/15 text-cyan-200",Ready:"bg-emerald-400/15 text-emerald-200",Inquiry:"bg-amber-300/15 text-amber-200"};

export function PrintDashboard({initial,today,preview,initialStock}:{initialStock?:Stock|null;initial:Job[];today:string;preview:boolean}) {
  const [stock,setStock]=useState<Stock|null>(initialStock===undefined&&preview?demoStock:initialStock??null);
  const [view,setView]=useState("jobs");
  const inventory=view==="stock";
  const [quote,setQuote]=useState("");
  const [jobs,setJobs]=useState(initial);
  const [filter,setFilter]=useState("Open");
  const [search,setSearch]=useState("");
  const [selected,setSelected]=useState<Job|null>(null);
  const [busy,setBusy]=useState(false);
  const [error,setError]=useState("");
  const [notice,setNotice]=useState("");
  const dialog=useRef<HTMLDialogElement>(null);
  const open=jobs.filter(j=>!closed(j));
  const late=(j:Job)=>!closed(j)&&j.stage!=="Ready"&&!!j.due&&j.due<today;
  const filters=["Open","Inquiry","Quoted","Approved","Queued","Printing","Ready","Overdue","Picked up","Cancelled","All"];
  const matches=(job:Job,f:string)=>f==="All" || (f==="Open"?!closed(job):f==="Overdue"?late(job):job.stage===f);
  const visible=jobs.filter(j=>matches(j,filter)&&[j.title,j.customer,j.email,j.printer,"PN-"+j.id].join(" ").toLowerCase().includes(search.trim().toLowerCase()))
    .sort((a,b)=>(a.due||"9999").localeCompare(b.due||"9999")||b.created_at.localeCompare(a.created_at));
  function edit(job:Job) {
    setQuote(job.quote_cents===null?"":(job.quote_cents/100).toFixed(2));
    setSelected(job);setError("");setNotice("");
    dialog.current?.showModal();
  }
  async function save(event:FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!selected || busy) return;
    const data=new FormData(event.currentTarget);
    const get=(key:string)=>String(data.get(key)??"").trim();
    const costs=get("costEnabled")?Object.fromEntries(costFields.map(([key])=>[key,Number(get("cost_"+key))])) as CostInputs:null;
    const job:Job={...selected,offer_deposit:get("offer")==="on"&&get("stage")==="Quoted",costs,customer:get("customer"),email:get("email"),title:get("title"),quantity:Number(get("quantity")),
      details:selected.source==="website"?selected.details:get("details"),notes:get("notes"),stage:get("stage") as Job["stage"],
      due:get("due")||null,printer:get("printer"),quote_cents:get("quote")?Math.round(Number(get("quote"))*100):null};
    setError("");setBusy(true);
    try {
      Object.assign(job,parseJob(job));
      if (job.stage==="Printing"&&open.some(j=>j.id!==job.id&&j.stage==="Printing"&&j.printer===job.printer))
        throw new Error(job.printer+" is printing another job. Choose a different printer or queue this job.");
      let saved:Job;
      let pickup="";
      if (preview) saved={...job,id:job.id||crypto.randomUUID(),version:job.version+1,created_at:job.created_at||new Date().toISOString()};
      else {
        const res=await fetch("/api/admin/print-lab",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(job)});
        const result=await res.json();
        if (!res.ok||!result.job) throw new Error(result.error||"Save unconfirmed. Refresh the queue.");
        saved=result.job;
        pickup=result.pickup||"";
      }
      setView("jobs");
      setJobs(prev=>[saved,...prev.filter(j=>j.id!==saved.id)]);
      setNotice(saved.title+" · "+saved.stage+(preview?" · Preview changes only":" · Saved")+(pickup?" · "+pickup:""));
      if (!matches(saved,filter)) setFilter(closed(saved)?saved.stage:"Open");
      setSearch("");dialog.current?.close();
    } catch(e) { setError(e instanceof Error?e.message:"Save failed. Refresh the queue."); }
    finally { setBusy(false); }
  }
  return <div className="mx-auto max-w-6xl px-4 py-8 sm:py-12">
    <header className="flex flex-wrap items-center justify-between gap-4">
      <div><p className={label}>PixelNation · Private workspace</p><h1 className="mt-2 text-4xl font-bold tracking-tight">Print queue</h1></div>
      <div className="flex gap-2">
        <button className={button+" border border-white/20"} onClick={()=>window.location.reload()}>{preview?"Reset demo":"Refresh"}</button>
        <button className={button+" bg-accent text-background"} onClick={()=>edit(blankJob())}>+ New job</button>
      </div>
    </header>
    {preview&&<p className="mt-4 rounded-lg bg-accent-muted p-3 text-sm text-accent">Sample jobs only. Changes reset when you reload.</p>}
    <nav aria-label="Print Lab views" className="mt-5 flex flex-wrap gap-2 border-b border-white/15 pb-3">
      <Link href="/admin/print-lab/production" className={button+" border border-accent/40 text-accent"}>Production</Link>
      <Link href="/admin/print-lab/growth" className={button+" border border-accent/40 text-accent"}>Growth</Link>
      <Link href="/admin/print-lab/products" className={button+" border border-accent/40 text-accent"}>Products &amp; profit</Link>
      <button className={button+(view==="jobs"?" bg-card text-accent":"")} aria-pressed={view==="jobs"} onClick={()=>setView("jobs")}>Jobs</button>
      <button className={button+(inventory?" bg-card text-accent":"")} aria-pressed={inventory} onClick={()=>setView("stock")}>Filament {stock&&"· "+stock.spools.filter(s=>s.grams<=s.low_grams).length+" low"}</button>
      {preview&&<button className={button+(view==="billing"?" bg-card text-accent":"")} aria-pressed={view==="billing"} onClick={()=>setView("billing")}>Billing & revenue</button>}
    </nav>
    {preview&&<div hidden={view!=="billing"}><PrintBilling/></div>}
    {view==="billing" ? null : inventory ? stock ? <Inventory stock={stock} setStock={setStock} jobs={jobs} preview={preview}/> : <p className="mt-6">Inventory unavailable. Refresh to retry.</p> : <>
    <div className="my-6 grid grid-cols-2 gap-3 md:grid-cols-4">
      {(["Inquiry","Printing","Ready","Overdue"] as const).map((key,i)=><button key={key} onClick={()=>{setFilter(key);setSearch("");}}
        className={"rounded-2xl border bg-card p-4 text-left "+(filter===key?"border-accent":"border-white/10 hover:border-accent-secondary")}>
        <span className="block text-sm text-muted">{["New inquiries","Printing now","Ready for pickup","Past due"][i]}</span>
        <span className={"mt-2 block text-3xl font-bold "+(i===3&&jobs.some(late)?"text-orange-300":"")}>{jobs.filter(j=>matches(j,key)).length}</span>
      </button>)}
    </div>
    <section aria-label="Printer assignments" className="grid gap-3 sm:grid-cols-2">
      {printers.map(p=>{
        const active=open.find(j=>j.stage==="Printing"&&j.printer===p);
        return <div key={p} className="min-w-0 rounded-2xl border border-white/10 bg-gradient-to-r from-card to-background p-4">
          <div className="flex items-center justify-between gap-2"><h2 className="font-bold">{p}</h2><span className="text-sm text-muted">{open.filter(j=>j.stage==="Queued"&&j.printer===p).length} queued</span></div>
          {active?<button className="min-h-11 text-left text-sm font-semibold text-accent-secondary underline" onClick={()=>edit(active)}>Printing · {active.title}</button>:<p className="py-3 text-sm text-muted">No active job</p>}
        </div>;
      })}
    </section>
    <p className="mt-2 text-xs text-muted">Printer status reflects job assignments. Update progress manually.</p>
    <div className="mt-8 flex flex-wrap items-end gap-3">
      <label className="min-w-0 flex-1 text-sm">Search jobs<input type="search" placeholder="Project, customer or PN reference" className={field} value={search} onChange={e=>setSearch(e.target.value)}/></label>
      <label className="text-sm">Stage<select className={field} value={filter} onChange={e=>setFilter(e.target.value)}>{filters.map(f=><option key={f}>{f}</option>)}</select></label>
    </div>
    <p role="status" className="my-3 text-sm text-accent-secondary">{notice||visible.length+" matching jobs · Earliest due first"}</p>
    <div className="divide-y divide-white/10 overflow-hidden rounded-2xl border border-white/15 bg-card">
      {!visible.length&&<p className="p-6 text-muted">No matching jobs. Change the filter or add a job.</p>}
      {visible.map(j=><button key={j.id} onClick={()=>edit(j)} className="grid w-full grid-cols-2 items-center gap-3 p-4 text-left hover:bg-white/5 sm:grid-cols-[2fr_1fr_1fr_1fr]">
        <span className="min-w-0"><strong className="block break-words">{j.title} × {j.quantity}</strong><span className="text-sm text-muted">{j.customer} · {reference(j.id)}</span></span>
        <span className={"w-fit rounded-md px-2 py-1 text-sm "+(tones[j.stage]||"bg-white/10")}>{j.stage}</span>
        <span className="text-sm">{j.printer||"Unassigned"}<span className={"block text-xs "+(late(j)?"text-orange-300":"text-muted")}>{j.due?"Due "+j.due:"No due date"}</span></span>
        <span className="text-right font-semibold">{money(j.quote_cents)} <span className="text-accent">›</span></span>
      </button>)}
    </div>
    </>}
    <dialog ref={dialog} aria-labelledby="edit-title" onCancel={e=>{if(busy)e.preventDefault()}} onClose={()=>setSelected(null)} className="fixed inset-0 m-auto max-h-[90dvh] w-[94vw] max-w-2xl overflow-y-auto rounded-2xl border border-white/20 bg-card p-5 text-white backdrop:bg-black/75">
      {selected&&<form key={selected.id} onSubmit={save} className="space-y-4 text-sm">
        <div className="flex items-center justify-between"><h2 id="edit-title" className="text-2xl font-bold">{selected.id?"Job details":"New job"}</h2><button type="button" disabled={busy} className={button} onClick={()=>dialog.current?.close()}>Close</button></div>
        {selected.id&&<p className="break-all text-xs text-muted">{selected.source==="website"?"Website":"Manual"} · PN-{selected.id.toUpperCase()}</p>}
        <fieldset disabled={busy} className="grid min-w-0 gap-3 sm:grid-cols-2">
          <label>Customer<input className={field} required name="customer" maxLength={120} defaultValue={selected.customer}/></label>
          <label>Email<input className={field} type="email" name="email" maxLength={254} defaultValue={selected.email}/></label>
          <label>Project<input className={field} required name="title" maxLength={160} defaultValue={selected.title}/></label>
          <label>Quantity<input className={field} name="quantity" type="number" min={1} max={9999} required defaultValue={selected.quantity}/></label>
          <label>Stage<select name="stage" className={field} defaultValue={selected.stage}>{stages.map(s=><option key={s}>{s}</option>)}</select></label>
          <label>Printer<select name="printer" className={field} defaultValue={selected.printer}><option value="">Unassigned</option>{printers.map(p=><option key={p}>{p}</option>)}</select></label>
          <label>Due date · Central<input name="due" className={field} type="date" defaultValue={selected.due||""}/></label>
          <label>Total quote ($)<input type="number" min={0} max={999999.99} step="0.01" name="quote" className={field} value={quote} onChange={e=>setQuote(e.target.value)}/></label>
          {selected.source==="website"&& !selected.deposit_state && <label className="block sm:col-span-2"><input type="checkbox" name="offer" defaultChecked={selected.offer_deposit}/> Offer a 50% deposit in tracking when saved as Quoted. Confirm slicer costs, total and email first. Minimum $12 and 40% margin. Checkout locks the terms. Send the customer their reference separately.</label>}
          {selected.deposit_state&&<p className="sm:col-span-2 text-accent">{selected.deposit_state==="paid"?"Deposit paid "+money(selected.deposit_cents??null)+" · Remaining "+money((selected.quote_cents||0)-(selected.deposit_cents||0)):"Hold for deposit review in Square"}</p>}
          <CostPanel stock={stock||{spools:[],moves:[]}} job={selected} preview={preview} quote={quote} setQuote={setQuote}/>
          <label className="sm:col-span-2">Request details<textarea readOnly={selected.source==="website"} name="details" rows={5} maxLength={4000} className={field} defaultValue={selected.details}/></label>
          <label className="sm:col-span-2">Private shop notes<textarea name="notes" rows={3} maxLength={2000} className={field} defaultValue={selected.notes}/></label>
        </fieldset>
        {error&&<p role="alert" className="text-orange-200">{error}</p>}
        <p className="text-xs text-muted">Saving updates the queue only. No email, payment or printer command is sent.</p>
        <button disabled={busy} className={button+" w-full bg-accent text-background"}>{busy?"Saving…":"Save job"}</button>
      </form>}
    </dialog>
  </div>;
}

