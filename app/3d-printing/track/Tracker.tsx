"use client";
import {useState} from "react";
import Link from "next/link";
import type {Stage} from "@/lib/print-lab/jobs";

const messages:Record<Stage,string>={
  Inquiry:"We received your request and will review the details.",
  Quoted:"Your quote is ready. Check your email for next steps.",
  Approved:"Your print is approved for production.",
  Queued:"Your job is waiting for a printer.",
  Printing:"Your print is underway. Please wait for pickup confirmation.",
  Ready:"Ready for pickup at PixelNation in Emporia. Bring your reference.",
  "Picked up":"Your order has been picked up. Thank you!",
  Cancelled:"This order was cancelled. Contact the shop if you have questions."
};
export default function Tracker({preview}:{preview:boolean}){
  const [result,setResult]=useState("");
  const [busy,setBusy]=useState(false);
  const field="block w-full mt-2 rounded-lg bg-background border border-white/20 p-3";
  return <section className="mx-auto max-w-lg px-5 py-16">
    <Link className="text-accent underline" href="/3d-printing">3D Print Lab</Link>
    <h1 className="my-4 text-4xl font-bold">Track your print</h1>
    <p>{preview?"Sample lookup only. Use the prefilled details.":"Enter the full PN reference from your request and the email you used."}</p>
    <form className="my-6 grid gap-5 rounded-2xl bg-card p-5" onChange={()=>setResult("")} onSubmit={async e=>{
      e.preventDefault();
      const body=JSON.stringify(Object.fromEntries(new FormData(e.currentTarget)));
      setBusy(true);setResult("");
      try {
        const r=await fetch("/api/print-status",{method:"POST",headers:{"Content-Type":"application/json"},body});
        if(r.status===404) return setResult("Check your full reference and email address.");
        if(r.status===429) return setResult("Please wait a few minutes before trying again.");
        if(!r.ok) throw Error();
        const {stage}:{stage:Stage}=await r.json();
        setResult(stage+" · "+messages[stage]);
      } catch {setResult("Tracking is unavailable. Please try again later.");}
      finally {setBusy(false);}
    }}>
      <label>Order reference<input className={field} name="reference" disabled={busy} required maxLength={42} defaultValue={preview?"PN-22222222-2222-4222-8222-222222222222":""}/></label>
      <label>Email<input className={field} name="email" type="email" disabled={busy} required maxLength={254} defaultValue={preview?"demo@example.com":""}/></label>
      <button className="rounded-lg bg-accent p-3 font-bold text-background" disabled={busy}>{busy?"Checking…":"Check status"}</button>
    </form>
    <p className="text-lg font-semibold" role="status">{result}</p>
  </section>;
}
