"use client";
import { useState } from "react";
import { money } from "@/lib/print-lab/jobs";
import { plan, report, sampleQuotes, type Bill } from "@/lib/print-lab/billing";

const button="rounded-lg bg-accent px-4 py-3 font-bold text-background disabled:opacity-50";
const field="block mt-2 w-full rounded-lg border border-white/20 p-3 bg-background";
export function PrintBilling(){
  const [bills,setBills]=useState<Record<number,Bill>>({});
  const [index,setIndex]=useState(0);
  const [amount,setAmount]=useState("0");
  const [status,setStatus]=useState("");
  const [busy,setBusy]=useState(false);
  const b=bills[index], total=sampleQuotes[index];
  const sums=report(Object.values(bills));
  function save(next:Bill){setBills({...bills,[index]:next});setStatus("");}
  async function sandbox(){
    setBusy(true);
    try {
      const response=await fetch("/api/admin/print-lab/sandbox",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({index,deposit:b.deposit})});
      setStatus((await response.json()).message);
    } catch {setStatus("Check Square sandbox to confirm the draft.");}
    finally {setBusy(false);}
  }
  return <section className="py-6">
    <h2 className="text-2xl font-bold">Print revenue</h2>
    <p className="my-3 text-muted">Training examples only · This session · USD before fees and taxes. Sandbox drafts stay separate from simulated payments.</p>
    <dl className="grid grid-cols-2 gap-3 md:grid-cols-5">
      {Object.entries({"Net collected":sums.net,Payments:sums.collected,Refunds:sums.refunds,Outstanding:sums.outstanding,"Unsent drafts":sums.drafts}).map(([key,value])=>
        <div key={key} className="rounded-xl bg-card p-4"><dt className="text-sm">{key}</dt><dd className="text-xl font-bold text-accent">{money(value)}</dd></div>)}
    </dl>
    <div className="mt-6 max-w-lg space-y-5 rounded-xl bg-card p-5">
      <h3 className="text-xl font-bold">Square invoice preview</h3>
      <label className="block">Sample quote<select disabled={busy} className={field} value={index} onChange={e=>{setIndex(Number(e.target.value));setStatus("");setAmount("0");}}>
        {sampleQuotes.map((price,i)=><option key={price} value={i}>{["Forest deck box","Controller stands","Life counter"][i]} · {money(price)}</option>)}
      </select></label>
      {!b?<form className="space-y-4" onSubmit={e=>{
        e.preventDefault();
        try {save(plan(total,Math.round(Number(amount)*100)));} catch {setStatus("Deposit must be less than the quote.");}
      }}>
        <label className="block">Deposit today ($) · Zero for a single payment<input required type="number" min="0" step="0.01" className={field} value={amount} onChange={e=>setAmount(e.target.value)}/></label>
        <button className={button}>Preview draft</button>
      </form>:<>
        <p>{b.deposit>0?"Deposit today "+money(b.deposit)+" · ":""}Balance in 7 days {money(b.total-b.deposit)}</p>
        <div className="flex flex-wrap gap-3">
          {!b.issued?<><button disabled={busy} className={button} onClick={()=>save({...b,issued:true})}>Simulate issue</button>
            <button disabled={busy} className="underline" onClick={sandbox}>{busy?"Creating…":"Create Square sandbox draft"}</button>
            <button disabled={busy} className="underline" onClick={()=>{const next={...bills};delete next[index];setBills(next);setStatus("");}}>Edit sample</button></>:
            b.paid<b.total?<button className={button} onClick={()=>save({...b,paid:b.paid||!b.deposit?total:b.deposit})}>{b.deposit&&!b.paid?"Simulate deposit":"Simulate balance"}</button>:
            b.refunded?<p>Refunded</p>:<button className="underline" onClick={()=>save({...b,refunded:total})}>Simulate full refund</button>}
        </div>
      </>}
      <p role="status" className="break-words">{status}</p>
    </div>
  </section>;
}
