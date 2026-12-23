"use client";

import {useState} from "react";
import Link from "next/link";
import {INVOICE_FIXTURES} from "@/lib/academy/invoice-fixtures";
import {currency,optionFor,sessionIds,seatCount,type Enrollment} from "@/lib/academy/dashboard";
import {buildInvoicePlan,invoiceRequests,reconcileVerifiedInvoice,type InvoicePlan,type InvoiceHold,type Reconciliation,type ProviderInvoice,type ProviderPayment} from "@/lib/academy/invoice-plan";
import {PUBLIC_SESSIONS,PUBLIC_COURSES,PUBLIC_CLASS_CAPACITY,displayDate} from "@/lib/training-program";

const panel="rounded-2xl border border-card-border bg-card/70 p-4 sm:p-6";
const primary="rounded-lg bg-accent px-4 py-2 text-sm font-bold text-background disabled:opacity-45";
const secondary="rounded-lg border border-card-border px-4 py-2 text-sm font-semibold hover:border-accent-secondary disabled:opacity-45";
type Attempt={id:string;plan:InvoicePlan;stage:"draft"|"sent"|"cancelled";paid:number;result?:Reconciliation;sandboxDraft?:string};

function resultFor(attempt:Attempt,cents:number,status:string,refund=0,today:string):Reconciliation{
  const p=attempt.plan;
  const binding={invoiceId:"sim-invoice-"+attempt.id,orderId:"sim-order-"+attempt.id,locationId:"demo-location",customerId:"demo-customer"};
  const requests=invoiceRequests(p).map((r,i)=>({
    request_type:r.request_type,due_date:r.due_date,automatic_payment_source:"NONE",tipping_enabled:false,
    computed_amount_money:{amount:p.remainingCents?(i===0?p.firstPaymentCents:p.remainingCents):p.tuitionCents,currency:"USD"},
    total_completed_amount_money:{amount:i===0?Math.min(cents,p.firstPaymentCents):Math.max(0,cents-p.firstPaymentCents),currency:"USD"}
  }));
  const invoice:ProviderInvoice={id:binding.invoiceId,order_id:binding.orderId,location_id:binding.locationId,status,primary_recipient:{customer_id:binding.customerId},payment_requests:requests};
  const payments:ProviderPayment[]=cents?[{id:"sim-payment-"+attempt.id,order_id:binding.orderId,location_id:binding.locationId,status:"COMPLETED",amount_money:{amount:cents,currency:"USD"},refunded_money:{amount:refund,currency:"USD"}}]:[];
  return reconcileVerifiedInvoice(p,binding,invoice,payments,today);
}
export function AcademyInvoicePreview({today,sandboxReady}:{today:string;sandboxReady:boolean}){
  const [rows,setRows]=useState<Enrollment[]>(()=>INVOICE_FIXTURES.map(r=>({...r})));
  const [attempts,setAttempts]=useState<Attempt[]>([]);
  const [selected,setSelected]=useState("invoice-demo-jan");
  const [preference,setPreference]=useState<"deposit"|"full">("deposit");
  const [sandboxBusy,setSandboxBusy]=useState(false);
  const [notice,setNotice]=useState("");
  const current=rows.find(r=>r.id===selected)!;
  const attempt=attempts.find(a=>a.plan.enrollmentId===selected&&a.stage!=="cancelled");
  const holds:InvoiceHold[]=attempts.filter(a=>a.stage!=="cancelled").map(a=>({enrollmentId:a.plan.enrollmentId,sessionIds:a.plan.sessions,active:true}));
  const planned=buildInvoicePlan({...current,preference},today,rows,holds);
  const plan=attempt?.plan??(planned.ok?planned.plan:null);
  function select(id:string){if(sandboxBusy)return;setSelected(id);setPreference(rows.find(r=>r.id===id)?.preference??"deposit");setNotice("");}
  function approve(){
    if(!planned.ok||attempt)return;
    setAttempts(prev=>[...prev,{id:crypto.randomUUID(),plan:planned.plan,stage:"draft",paid:0}]);
    setNotice("Simulated approval recorded. All required workstations are held. No Square call was made.");
  }
  function publish(){
    if(!attempt||attempt.stage!=="draft")return;
    setAttempts(prev=>prev.map(a=>a.id===attempt.id?{...a,stage:"sent"}:a));
    setRows(prev=>prev.map(r=>r.id===selected?{...r,stage:"invoiced",preference:attempt.plan.preference}:r));
    setNotice("Simulated invoice sent. No email, card charge or Square publication occurred.");
  }
  function simulate(amount:number,refund=0){
    if(!attempt||attempt.stage!=="sent")return;
    const status=refund?"PARTIALLY_REFUNDED":amount===attempt.plan.tuitionCents?"PAID":amount>0?"PARTIALLY_PAID":"UNPAID";
    const result=resultFor(attempt,amount,status,refund,today);
    setAttempts(prev=>prev.map(a=>a.id===attempt.id?{...a,paid:amount,result}:a));
    setRows(prev=>prev.map(r=>r.id!==selected?r:{...r,paidCents:result.paidCents,stage:result.state==="confirmed"||result.state==="paid"?"confirmed":r.stage}));
    setNotice(result.reason+" (Simulation.)");
  }
  function cancel(){
    if(!attempt||attempt.paid>0||attempt.sandboxDraft)return;
    setAttempts(prev=>prev.map(a=>a.id===attempt.id?{...a,stage:"cancelled"}:a));
    setRows(prev=>prev.map(r=>r.id===selected?{...r,stage:"waitlisted"}:r));
    setNotice("Simulated cancellation verified. The invoice hold was released.");
  }
  async function sandbox(){
    if(!sandboxReady||!attempt||attempt.stage!=="draft"||sandboxBusy||attempt.sandboxDraft)return;
    setSandboxBusy(true);setNotice("");
    try{
      const r=await fetch("/api/admin/academy/invoice-sandbox",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({fixtureId:attempt.plan.enrollmentId,attemptId:attempt.id,preference:attempt.plan.requestedPreference,today,confirm:"CREATE_SANDBOX_DRAFT"})});
      const data=await r.json();
      if(!r.ok||!data.draft?.invoiceId)throw new Error(data.error??"Sandbox draft not verified");
      setAttempts(prev=>prev.map(a=>a.id===attempt.id?{...a,sandboxDraft:data.draft.invoiceId}:a));setNotice("Square Sandbox created a draft. It has not been published.");
    }catch(e){setNotice(e instanceof Error?e.message:"Sandbox draft not verified. Retry the same attempt.");}
    finally{setSandboxBusy(false);}
  }
  return <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
    <div className="flex flex-wrap items-start justify-between gap-3"><div><Link href="/admin/academy" className="text-sm text-accent-secondary underline">Academy dashboard</Link><h1 className="mt-3 text-3xl font-bold sm:text-4xl">Enrollment & invoice approval</h1><p className="mt-2 text-sm text-muted">Review class capacity, tuition and payment verification before confirming a learner.</p></div><button className={secondary} disabled={sandboxBusy} onClick={()=>{setRows(INVOICE_FIXTURES.map(r=>({...r})));setAttempts([]);setSelected("invoice-demo-jan");setPreference("deposit");setNotice("Simulation reset.");}}>Reset simulation</button></div>
    <div className="mt-6 rounded-xl border border-amber-400/35 bg-amber-400/10 p-4 text-sm text-amber-100"><strong>Preview only.</strong> All learners, payments and records on this page are fictional. No production invoices, automatic card charges, seat reservations, or database changes are made. {sandboxReady?"Dedicated sandbox draft testing is available below.":"Dedicated Square Sandbox credentials are not configured; the simulation runs without a Square connection."}</div>
    <div className="mt-6 grid gap-4 sm:grid-cols-3">
      {[["Applications to review",rows.filter(r=>r.stage==="inquiry"||r.stage==="waitlisted").length],["Active invoice approvals",attempts.filter(a=>a.stage!=="cancelled").length],["Simulated paid tuition",currency(attempts.filter(a=>a.stage!=="cancelled").reduce((n,a)=>n+(a.result?.paidCents??0),0))]].map(([label,value])=><div key={label} className={panel}><p className="text-sm text-muted">{label}</p><p className="mt-2 text-2xl font-bold tabular-nums">{value}</p></div>)}
    </div>
    {notice&&<p role="status" className="mt-4 rounded-lg bg-accent-secondary/10 p-3 text-sm text-foreground">{notice}</p>}
    <div className="mt-6 grid gap-6 lg:grid-cols-[1fr_1.6fr]">
      <section className={panel}><h2 className="text-xl font-bold">Approval queue</h2><p className="mt-2 text-sm text-muted">Choose a fictional applicant to review.</p><div className="mt-4 space-y-2">{rows.filter(r=>r.id.startsWith("invoice-demo")||r.id==="demo-4").map(r=>{const a=attempts.find(x=>x.plan.enrollmentId===r.id&&x.stage!=="cancelled");return <button key={r.id} disabled={sandboxBusy} onClick={()=>select(r.id)} aria-pressed={selected===r.id} className={"w-full rounded-xl border p-4 text-left "+(selected===r.id?"border-accent bg-accent/10":"border-card-border hover:border-accent-secondary")}><p className="font-semibold">{r.name}</p><p className="mt-1 text-xs text-muted">{optionFor(r.optionId)?.name}</p><p className="mt-2 text-xs font-semibold text-accent-secondary">{a?.result?.state==="review"?"Owner review required":a?.result?.state==="paid"?"Paid":r.stage==="confirmed"?"Confirmed":a?.stage==="draft"?"Draft approved":a?.stage==="sent"?"Invoice sent":r.stage==="waitlisted"?"Waitlisted":"New inquiry"}</p></button>})}</div></section>
      <section className={panel}><h2 className="text-xl font-bold">{current.name}</h2><p className="mt-1 text-muted">{optionFor(current.optionId)?.name} · {optionFor(current.optionId)?.dates}</p>
        {!attempt&&<fieldset className="mt-5 flex flex-wrap gap-4"><legend className="mb-2 text-sm font-semibold">Payment schedule</legend><label className="flex items-center gap-2"><input type="radio" checked={preference==="deposit"} onChange={()=>setPreference("deposit")}/> Deposit + balance</label><label className="flex items-center gap-2"><input type="radio" checked={preference==="full"} onChange={()=>setPreference("full")}/> Full tuition</label></fieldset>}
        {plan?<><div className="mt-5 grid gap-3 sm:grid-cols-3"><div className="rounded-xl bg-background p-3"><p className="text-xs text-muted">Tuition</p><p className="mt-1 text-xl font-bold">{currency(plan.tuitionCents)}</p></div><div className="rounded-xl bg-background p-3"><p className="text-xs text-muted">Due on approval</p><p className="mt-1 text-xl font-bold">{currency(plan.firstPaymentCents)}</p><p className="text-xs text-muted">{displayDate(plan.firstDue)}</p></div><div className="rounded-xl bg-background p-3"><p className="text-xs text-muted">Remaining balance</p><p className="mt-1 text-xl font-bold">{currency(plan.remainingCents)}</p>{plan.remainingCents>0&&<p className="text-xs text-muted">{displayDate(plan.balanceDue)}</p>}</div></div>
          {plan.requestedPreference!==plan.preference&&<p className="mt-3 text-sm text-amber-200">The balance deadline has arrived. Full tuition is required; review this change before approval.</p>}
          <dl className="mt-5 grid gap-3 text-sm sm:grid-cols-2"><div><dt className="text-muted">Delivery</dt><dd>Email invoice via Square (future live activation)</dd></div><div><dt className="text-muted">Payment method</dt><dd>Customer pays on Square; no automatic charge</dd></div><div><dt className="text-muted">Workstation holds</dt><dd>{plan.sessions.length} required session{plan.sessions.length>1?"s":""}</dd></div><div><dt className="text-muted">Invoice state</dt><dd>{attempt?.result?.state??attempt?.stage??"Not approved"}</dd></div></dl>
          {attempt?.result&&<div className="mt-4 rounded-xl border border-card-border p-3"><p className="font-semibold">Verified sample amount: {currency(attempt.result.paidCents)}</p><p className="mt-1 text-sm text-muted">{attempt.result.reason}</p></div>}
          <div className="mt-5 flex flex-wrap gap-2">
            {!attempt&&<button className={primary} onClick={approve}>Approve & hold seats (simulate)</button>}
            {attempt?.stage==="draft"&&<button className={primary} disabled={sandboxBusy} onClick={publish}>Simulate sending invoice</button>}
            {attempt?.stage==="sent"&&attempt.result?.state!=="review"&&<><button className={secondary} disabled={attempt.paid>=plan.firstPaymentCents} onClick={()=>simulate(plan.firstPaymentCents)}>Simulate initial payment</button><button className={primary} disabled={attempt.paid>=plan.tuitionCents} onClick={()=>simulate(plan.tuitionCents)}>Simulate full payment</button></>}
            {attempt?.stage==="sent"&&attempt.paid>0&&attempt.result?.state!=="review"&&<button className={secondary} onClick={()=>simulate(attempt.paid,Math.min(attempt.paid,10000))}>Simulate refund review</button>}
            {attempt&&attempt.paid===0&&!attempt.sandboxDraft&&<button className={secondary} disabled={sandboxBusy} onClick={cancel}>Simulate cancellation</button>}
          </div>
          {attempt?.stage==="draft"&&<div className="mt-5 rounded-lg border border-card-border p-3"><p className="font-semibold text-sm">Optional Square Sandbox draft</p><p className="mt-1 text-xs text-muted">A dedicated test customer only. Never publishes, never charges, and never uses a real student.</p><button className={secondary+" mt-3"} disabled={!sandboxReady||sandboxBusy||!!attempt.sandboxDraft} onClick={sandbox}>{sandboxBusy?"Creating sandbox draft…":attempt.sandboxDraft?"Sandbox draft verified":"Create sandbox draft (test only)"}</button></div>}
        </>:<p className="mt-5 rounded-lg bg-amber-400/10 p-3 text-sm text-amber-100">{!planned.ok?planned.error:"No valid invoice plan."}</p>}
      </section>
    </div>
    <section className={panel+" mt-6"}><h2 className="text-xl font-bold">Seat availability · sample roster</h2><p className="mt-2 text-sm text-muted">Approved unpaid invoices hold a workstation until verified cancellation. A bootcamp holds both sessions.</p><div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">{PUBLIC_SESSIONS.map(s=>{const reserved=seatCount(rows,s.id);const pending=new Set(holds.filter(h=>h.sessionIds.includes(s.id)&&!rows.some(r=>r.id===h.enrollmentId&&["confirmed","completed"].includes(r.stage)&&sessionIds(r.optionId).includes(s.id))).map(h=>h.enrollmentId)).size;const left=PUBLIC_CLASS_CAPACITY-reserved-pending;return <div key={s.id} className="rounded-lg border border-card-border bg-background/70 p-3"><p className="text-xs text-accent-secondary">{s.dates}</p><p className="mt-1 text-sm font-semibold">{PUBLIC_COURSES.find(c=>c.id===s.courseId)?.shortName}</p><p className="mt-1 text-xs text-muted">{reserved} confirmed · {pending} held</p><p className="mt-2 font-bold">{left} / 6 unallocated</p><div role="progressbar" aria-label="Sample occupied seats" aria-valuemax={6} aria-valuemin={0} aria-valuenow={reserved+pending} className="mt-2 h-2 overflow-hidden rounded-full bg-card"><div className="flex h-full"><div className="bg-accent-secondary" style={{width:reserved/6*100+"%"}}/><div className="bg-accent" style={{width:pending/6*100+"%"}}/></div></div></div>})}</div></section>
  </main>;
}
