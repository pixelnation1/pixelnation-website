"use client";

import { useRef, useState, type FormEvent } from "react";
import { costFields, estimate, example, movementDelta, reasons, type CostInputs, type Stock } from "@/lib/print-lab/costs";
import { money, reference, type Job } from "@/lib/print-lab/jobs";

const input="mt-1 block w-full min-w-0 rounded-lg border border-white/20 bg-background px-3 py-2.5 text-base";
const action="rounded-lg bg-accent px-4 py-3 font-semibold text-background disabled:opacity-50";

export function Inventory({stock,setStock,jobs,preview}:{stock:Stock;setStock:(s:Stock)=>void;jobs:Job[];preview:boolean}) {
  const [adding,setAdding]=useState(!stock.spools.length);
  const [reason,setReason]=useState<string>("Job usage");
  const [busy,setBusy]=useState(false);
  const [notice,setNotice]=useState("");
  const attempt=useRef({fields:"",id:""});
  async function record(e:FormEvent<HTMLFormElement>){
    e.preventDefault();
    if(busy)return;
    const form=e.currentTarget;
    const data=new FormData(form);
    const value=(k:string)=>String(data.get(k)||"").trim();
    const grams=Number(value("grams"));
    setBusy(true);setNotice("");
    try {
      const spool={label:value("label"),grams,kg_cents:Math.round(Number(value("kg"))*100),low_grams:Number(value("threshold"))};
      const move={spool_id:value("spool"),job_id:reason==="Job usage"?value("job"):null,grams,reason};
      const payload=adding?{kind:"spool",...spool}:{kind:"move",...move};
      const fields=JSON.stringify(payload);
      if(attempt.current.fields!==fields)attempt.current={fields,id:crypto.randomUUID()};
      const id=attempt.current.id;
      if(adding&&(!spool.label||stock.spools.some(s=>s.label.toLowerCase()===spool.label.toLowerCase())))throw new Error("Choose a unique spool label.");
      const delta=adding?0:movementDelta(reason,grams);
      const selected=stock.spools.find(s=>s.id===move.spool_id);
      if(!adding&&(!selected||selected.grams+delta<0||selected.grams+delta>1000000))throw new Error("Check the remaining grams on this spool.");
      if(preview){
        setStock(adding?{...stock,spools:[...stock.spools,{...spool,id}]}:{
          spools:stock.spools.map(s=>s.id===move.spool_id?{...s,grams:s.grams+delta}:s),
          moves:[{...move,grams:delta,id,created_at:new Date().toISOString()},...stock.moves].slice(0,50)
        });
      } else {
        const response=await fetch("/api/admin/print-lab/stock",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({...payload,id})});
        const result=await response.json();
        if(!response.ok)throw new Error(result.error||"Refresh to check inventory.");
        setStock(result);
      }
      attempt.current={fields:"",id:""};form.reset();setReason("Job usage");setAdding(false);
      setNotice(adding?"Spool added.":"Stock updated.");
    }catch(e){setNotice(e instanceof Error?e.message:"Check stock before retrying.");}
    finally{setBusy(false);}
  }
  const low=stock.spools.filter(s=>s.grams<=s.low_grams);
  return <section className="mt-6 space-y-5 text-sm">
    <div className="flex flex-wrap items-center justify-between gap-2">
      <h2 className="text-2xl font-bold">Filament inventory</h2>
      <p>{stock.spools.length} spools · {stock.spools.reduce((n,s)=>n+s.grams,0).toLocaleString("en-US")} g remaining · <span className="text-accent">{low.length} low</span></p>
    </div>
    <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">{stock.spools.map(s=><article key={s.id} className="rounded-xl border border-white/15 bg-card p-4">
      <h3 className="break-words font-semibold">{s.label}</h3>
      <p className="my-2 text-xl font-bold">{s.grams} g {s.grams<=s.low_grams&&<span className="text-sm text-accent">· Low stock</span>}</p>
      <p className="text-muted">{money(s.kg_cents)}/kg · Alert at {s.low_grams} g</p>
    </article>)}</div>
    <form onSubmit={record} className="rounded-xl border border-white/15 bg-card p-4">
      <fieldset disabled={busy} className="min-w-0 space-y-4">
        <div className="flex items-center justify-between gap-2"><h3 className="text-lg font-bold">{adding?"New spool":"Record material"}</h3>
        {!!stock.spools.length&&<button type="button" className="min-h-11 text-accent underline" onClick={()=>{setAdding(!adding);setNotice("");}}>{adding?"Record usage":"+ Add spool"}</button>}</div>
        <div key={String(adding)} className="grid gap-3 sm:grid-cols-2">
          {adding?<><label>Spool label<input className={input} name="label" placeholder="Blue PLA+ · 01" maxLength={90} required/></label>
          <label>Cost per kg ($)<input className={input} name="kg" type="number" min="0.01" max="10000" step="0.01" required/></label>
          <label>Low stock alert (g)<input className={input} name="threshold" type="number" min="0" max="100000" defaultValue="150" required/></label></>:<>
          <label>Spool<select name="spool" className={input} required>{stock.spools.map(s=><option key={s.id} value={s.id}>{s.label} · {s.grams} g</option>)}</select></label>
          <label>Action<select name="reason" className={input} value={reason} onChange={e=>setReason(e.target.value)}>{reasons.map(r=><option key={r}>{r}</option>)}</select></label>
          {reason==="Job usage"&&<label>Print job<select name="job" className={input} required><option value="">Choose a job</option>{jobs.map(j=><option key={j.id} value={j.id}>{j.title} · {reference(j.id)}</option>)}</select></label>}
          </>}
          <label>{adding?"Starting grams":"Grams"}<input className={input} name="grams" type="number" min={adding?0:1} max="100000" required/></label>
        </div>
        <p className="text-muted">Record actual grams once per spool, including supports and purge. Estimates and job stage changes never deduct stock.</p>
        <button className={action}>{busy?"Saving…":adding?"Save spool":"Record change"}</button>
      </fieldset>
      <p role="status" className="mt-2 text-accent">{notice}</p>
    </form>
    <h3 className="text-xl font-semibold">Recent changes</h3>
    {!stock.moves.length&&<p>No changes recorded yet.</p>}
    {stock.moves.map(m=><p key={m.id} className="border-b border-white/10 pb-3">
      <strong className="text-accent-secondary">{m.grams>0?"+":""}{m.grams} g</strong> · {stock.spools.find(s=>s.id===m.spool_id)?.label} · {m.reason} {m.job_id&&reference(m.job_id)}
      <span className="block text-xs text-muted">{new Date(m.created_at).toLocaleString("en-US",{timeZone:"America/Chicago"})} CT</span>
    </p>)}
  </section>;
}

export function CostPanel({stock,job,preview,quote,setQuote}:{stock:Stock;job:Job;preview:boolean;quote:string;setQuote:(v:string)=>void}) {
  const [enabled,setEnabled]=useState(!!job.costs);
  const [values,setValues]=useState<CostInputs>(job.costs||{grams:0,kg:0,hours:0,machine:0,minutes:0,labor:0,other:0,margin:0});
  const result=estimate(values);
  const price=Math.round(Number(quote)*100);
  const moves=stock.moves.filter(m=>m.job_id===job.id);
  return <div className="rounded-xl border border-white/15 p-4 sm:col-span-2">
    <label className="flex min-h-11 items-center gap-2 font-semibold"><input name="costEnabled" type="checkbox" checked={enabled} onChange={e=>setEnabled(e.target.checked)}/>Calculate and save job costs</label>
    {!!moves.length&&<p className="text-muted">Usage in the last 50 inventory changes · {moves.reduce((sum,m)=>sum-m.grams,0)} g</p>}
    {enabled&&<div className="space-y-3">
      <p className="text-muted">Enter totals for the whole order. Include finishing, packaging, fees and reprints in other costs.</p>
      {preview&&<button type="button" className="min-h-11 text-accent underline" onClick={()=>setValues(example)}>Load sample costs</button>}
      <label className="block">Use a spool rate<select className={input} value="" onChange={e=>{const s=stock.spools.find(p=>p.id===e.target.value);if(s)setValues({...values,kg:s.kg_cents/100});}}>
        <option value="">Choose a rate or enter one below</option>{stock.spools.map(s=><option key={s.id} value={s.id}>{s.label} · {money(s.kg_cents)}/kg</option>)}</select></label>
      <div className="grid grid-cols-2 gap-3">{costFields.map(([key,name,max])=><label key={key}>{name}<input className={input} name={"cost_"+key} type="number" required min="0" max={max} step="0.01" value={Number.isFinite(values[key])?values[key]:""} onChange={e=>setValues({...values,[key]:e.target.valueAsNumber})}/></label>)}</div>
      {Number.isFinite(result.total)&&Number.isFinite(result.suggested)&&<div className="space-y-2 rounded-lg bg-background p-3" aria-live="polite">
        <p>Estimated job cost <strong>{money(result.total)}</strong></p>
        <p>Suggested total <strong className="text-accent-secondary">{money(result.suggested)}</strong></p>
        {quote!==""&&<p>Estimated contribution <strong>{money(price-result.total)}</strong> {price>0&&"· "+((price-result.total)/price*100).toFixed(1)+"% margin"}</p>}
        <button type="button" className="min-h-11 text-accent underline" disabled={result.suggested<=0||result.suggested>99999999} onClick={()=>setQuote((result.suggested/100).toFixed(2))}>Use suggested total</button>
      </div>}
    </div>}
  </div>;
}
