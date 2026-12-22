"use client";

import { useState, useEffect, useRef, type FormEvent } from "react";
import Link from "next/link";
import { PUBLIC_SESSIONS, PUBLIC_COURSES, PUBLIC_CLASS_CAPACITY, CLASS_HOURS, ENROLLMENT_OPTIONS, balanceDueDate, displayDate } from "@/lib/training-program";
import { STAGES, STAGE_LABELS, SAMPLE_ENROLLMENTS, type Enrollment, type Stage, optionFor, sessionIds, seatCount, balance, paymentStatus, currency, isBalanceDue, summarize, validateEnrollment } from "@/lib/academy/dashboard";

const field = "mt-1 w-full min-w-0 rounded-lg border border-card-border bg-background px-3 py-2 text-foreground focus-visible:outline-2 focus-visible:outline-accent-secondary";
const button = "rounded-lg border border-card-border px-3 py-2 text-sm font-semibold hover:border-accent-secondary focus-visible:outline-2 focus-visible:outline-accent-secondary";
const panel = "rounded-2xl border border-card-border bg-card/70";
const stageStyle: Record<Stage, string> = {
  inquiry: "bg-cyan-400/15 text-cyan-200", invoiced: "bg-amber-400/15 text-amber-200", waitlisted: "bg-orange-400/15 text-orange-200", confirmed: "bg-emerald-400/15 text-emerald-200", completed: "bg-indigo-400/15 text-indigo-200", cancelled: "bg-slate-400/15 text-slate-300",
};

function emptyEnrollment(): Enrollment {
  return { id: "", name: "", optionId: PUBLIC_SESSIONS[0].id, stage: "inquiry", paidCents: 0, preference: "deposit", note: "" };
}

export function AcademyDashboard({ today }: { today: string }) {
  const [rows, setRows] = useState<Enrollment[]>(() => SAMPLE_ENROLLMENTS.map(e => ({ ...e })));
  const [tab, setTab] = useState<"overview" | "enrollments" | "payments">("overview");
  const [query, setQuery] = useState("");
  const [stage, setStage] = useState("all");
  const [session, setSession] = useState("all");
  const [editing, setEditing] = useState<Enrollment | null>(null);
  const [paid, setPaid] = useState("0.00");
  const [message, setMessage] = useState("");
  const editPanel = useRef<HTMLElement>(null);
  const editingId = editing?.id;
  useEffect(() => { if (editingId !== undefined) editPanel.current?.scrollIntoView({ block: "start" }); }, [editingId]);
  const [error, setError] = useState("");
  const stats = summarize(rows, today);
  const selectedOption = editing ? optionFor(editing.optionId) : undefined;
  const visibleRows = rows.filter(e => (stage === "all" || e.stage === stage) && (session === "all" || sessionIds(e.optionId).includes(session)) && (e.name + " " + (optionFor(e.optionId)?.name || "")).toLowerCase().includes(query.toLowerCase().trim()));
  const paymentRows = rows.filter(e => e.stage !== "cancelled" && e.stage !== "inquiry" && e.stage !== "waitlisted").sort((a,b) => (optionFor(a.optionId)?.starts ?? "").localeCompare(optionFor(b.optionId)?.starts ?? ""));
  function open(row = emptyEnrollment()) { setEditing({ ...row }); setPaid((row.paidCents/100).toFixed(2)); setError(""); setMessage(""); }
  function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!editing) return;
    const formatted = paid.trim();
    const cents = /^\d{1,7}(\.\d{1,2})?$/.test(formatted) ? Math.round(Number(formatted) * 100) : NaN;
    const next = { ...editing, name: editing.name.trim(), paidCents: cents, id: editing.id || crypto.randomUUID() };
    const issue = validateEnrollment(next, rows, today);
    if (issue) { setError(issue); return; }
    setRows(prev => prev.some(r => r.id === next.id) ? prev.map(r => r.id === next.id ? next : r) : [...prev, next]);
    setEditing(null); setError(""); setMessage("Sample enrollment updated. Nothing was saved to a live system."); setTab("enrollments"); setQuery(""); setStage("all"); setSession("all");
  }
  return <main className="mx-auto max-w-[1440px] px-4 py-8 sm:px-6 lg:px-8">
    <div className="flex flex-wrap items-start justify-between gap-4">
      <div><p className="text-sm font-semibold text-accent-secondary">PixelNation · Repair Academy</p><h1 className="mt-1 text-3xl font-bold tracking-tight sm:text-4xl">Academy management</h1><p className="mt-2 text-sm text-muted">Class calendar, enrollments and tuition tracking.</p></div>
      <div className="flex flex-wrap gap-2"><Link href="/training-courses" className={button}>Public classes ↗</Link><button onClick={() => open()} className="rounded-lg bg-accent px-4 py-2 text-sm font-bold text-background hover:bg-accent-hover">+ Add sample enrollment</button></div>
    </div>
    <div role="status" className="mt-6 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-amber-400/35 bg-amber-400/10 px-4 py-3 text-sm text-amber-100"><div><strong>Preview · Sample data only.</strong> The calendar is real; roster and payment figures are fictional. Do not enter real student information. Changes reset on refresh and do not send invoices or charge cards.</div><button className={button} onClick={() => { setRows(SAMPLE_ENROLLMENTS.map(e => ({...e}))); setEditing(null); setError(""); setMessage("Sample data reset."); }}>Reset samples</button></div>
    <div className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
      {[
        ["Upcoming classes", String(stats.sessions), CLASS_HOURS],
        ["Booked seats · sample", stats.occupied + " / " + stats.capacity, stats.confirmed + " confirmed learners; bootcamps count in both sessions"],
        ["Outstanding tuition · sample", currency(stats.outstanding), "Confirmed and completed enrollments"],
        ["Follow-ups · sample", String(stats.followUps), "Inquiries, invoices, waitlist and balances due"]
      ].map(([label,value,detail]) => <div key={label} className={panel+" p-4"}><p className="text-sm text-muted">{label}</p><p className="mt-2 text-3xl font-bold tabular-nums">{value}</p><p className="mt-2 text-xs leading-relaxed text-muted">{detail}</p></div>)}
    </div>
    <nav aria-label="Academy views" className="mt-7 flex flex-wrap gap-2 border-b border-card-border pb-3">
      {(["overview","enrollments","payments"] as const).map(item => <button key={item} aria-current={item === tab ? "page" : undefined} onClick={() => setTab(item)} className={"rounded-lg px-4 py-2 text-sm font-semibold " + (item === tab ? "bg-accent text-background" : "text-muted hover:bg-card hover:text-foreground")}>{item === "overview" ? "Class calendar" : item === "enrollments" ? "Student enrollments" : "Tuition & deposits"}</button>)}
    </nav>
    {message && <p role="status" className="mt-4 rounded-lg bg-emerald-400/10 p-3 text-sm text-emerald-200">{message}</p>}
    {tab === "overview" && <div className="mt-6 grid gap-6 xl:grid-cols-[1.7fr_1fr]">
      <section className={panel+" p-4 sm:p-6"}><div className="flex flex-wrap items-center justify-between gap-3"><h2 className="text-xl font-bold">2027 class schedule</h2><p className="text-xs text-muted">{PUBLIC_CLASS_CAPACITY} workstations per class · Central time</p></div>
        <div className="mt-4 divide-y divide-card-border">{PUBLIC_SESSIONS.map(s => {
          const course = PUBLIC_COURSES.find(c => c.id === s.courseId)!;
          const filled = seatCount(rows,s.id); const available = Math.max(0,PUBLIC_CLASS_CAPACITY-filled);
          return <article key={s.id} className="grid items-center gap-3 py-4 sm:grid-cols-[105px_1fr_120px]">
            <div><p className="text-sm font-bold text-accent-secondary">{s.dates.split(",")[0]}</p><p className="mt-1 text-xs text-muted">9 AM–3 PM</p></div>
            <div><h3 className="font-semibold">{course.shortName}</h3><p className="mt-1 text-xs text-muted">{course.days} days · {currency(course.price*100)} · {currency(course.deposit*100)} deposit</p><div className="mt-2 h-2 overflow-hidden rounded-full bg-background" role="progressbar" aria-label={course.shortName + " sample seats occupied"} aria-valuemin={0} aria-valuemax={PUBLIC_CLASS_CAPACITY} aria-valuenow={filled}><div className="h-full rounded-full bg-accent-secondary" style={{width: (filled/PUBLIC_CLASS_CAPACITY*100)+"%"}} /></div></div>
            <div className="flex items-center justify-between gap-2 sm:flex-col sm:items-end"><p className="text-sm font-semibold">{available} sample seats left</p><button className={button} onClick={() => {setTab("enrollments");setSession(s.id);setStage("all");setQuery("");}}>View roster</button></div>
          </article>;
        })}</div>
      </section>
      <section className={panel+" self-start p-4 sm:p-6"}><h2 className="text-xl font-bold">Follow-up queue</h2><p className="mt-1 text-sm text-muted">Prioritize sample students who need a response.</p><div className="mt-4 divide-y divide-card-border">
        {rows.filter(e => ["inquiry","invoiced","waitlisted"].includes(e.stage) || isBalanceDue(e,today)).map(e => <div key={e.id} className="flex items-start justify-between gap-3 py-4"><div><p className="font-semibold">{e.name}</p><p className="mt-1 text-sm text-muted">{optionFor(e.optionId)?.name}</p><p className="mt-1 text-xs text-amber-200">{isBalanceDue(e,today) ? "Balance due" : e.stage === "invoiced" ? "Awaiting payment" : e.stage === "waitlisted" ? "Check availability" : "Review inquiry"}</p></div><button className={button} onClick={() => open(e)}>Open</button></div>)}
        {stats.followUps === 0 && <p className="py-4 text-sm text-muted">No sample follow-ups.</p>}
      </div></section>
    </div>}
    {tab === "enrollments" && <section className={panel+" mt-6 p-4 sm:p-6"}>
      <div className="flex flex-wrap items-center justify-between gap-3"><h2 className="text-xl font-bold">Student enrollments</h2><p className="text-sm text-muted">{visibleRows.length} sample records</p></div>
      <div className="mt-4 grid gap-3 md:grid-cols-3">
        <label className="text-sm text-muted">Search sample learners<input className={field} value={query} onChange={e => setQuery(e.target.value)} placeholder="Search learner or course" /></label>
        <label className="text-sm text-muted">Enrollment stage<select className={field} value={stage} onChange={e => setStage(e.target.value)}><option value="all">All stages</option>{STAGES.map(s => <option key={s} value={s}>{STAGE_LABELS[s]}</option>)}</select></label>
        <label className="text-sm text-muted">Class session<select className={field} value={session} onChange={e => setSession(e.target.value)}><option value="all">All sessions</option>{PUBLIC_SESSIONS.map(s => <option key={s.id} value={s.id}>{s.dates} · {PUBLIC_COURSES.find(c => c.id===s.courseId)?.shortName}</option>)}</select></label>
      </div>
      <div className="mt-5 overflow-x-auto"><table className="w-full text-left text-sm"><thead className="border-b border-card-border text-xs text-muted"><tr>{["Learner","Course / dates","Stage","Recorded paid","Balance",""].map((h,i)=><th key={i} scope="col" className="px-3 py-3">{h || "Actions"}</th>)}</tr></thead><tbody className="divide-y divide-card-border">{visibleRows.map(e => <tr key={e.id}><td className="whitespace-nowrap px-3 py-4 font-semibold">{e.name}</td><td className="min-w-44 px-3 py-4">{optionFor(e.optionId)?.name}<span className="mt-1 block text-xs text-muted">{optionFor(e.optionId)?.dates}</span></td><td className="px-3 py-4"><span className={"whitespace-nowrap rounded-full px-2 py-1 text-xs font-semibold "+stageStyle[e.stage]}>{STAGE_LABELS[e.stage]}</span></td><td className="whitespace-nowrap px-3 py-4 tabular-nums">{currency(e.paidCents)}</td><td className="whitespace-nowrap px-3 py-4 tabular-nums">{currency(balance(e))}</td><td className="px-3 py-4"><button className={button} onClick={() => open(e)}>Edit</button></td></tr>)}</tbody></table>{visibleRows.length === 0 && <p className="py-10 text-center text-sm text-muted">No sample enrollments match these filters.</p>}</div>
    </section>}
    {tab === "payments" && <section className={panel+" mt-6 p-4 sm:p-6"}>
      <div className="flex flex-wrap items-center justify-between gap-3"><h2 className="text-xl font-bold">Tuition & deposits</h2><p className="text-sm text-muted">Recorded sample payments (non-cancelled): <strong className="text-foreground">{currency(stats.recorded)}</strong></p></div><p className="mt-2 text-sm text-muted">Balance is due 14 days before the first class. This is a manual simulation; no Square payment activity is connected.</p>
      <div className="mt-5 overflow-x-auto"><table className="w-full text-left text-sm"><thead className="border-b border-card-border text-xs text-muted"><tr>{["Learner","Tuition","Paid","Remaining","Balance due","Payment status",""].map((h,i)=><th key={i} className="px-3 py-3" scope="col">{h || "Actions"}</th>)}</tr></thead><tbody className="divide-y divide-card-border">{paymentRows.map(e => {const o = optionFor(e.optionId)!; return <tr key={e.id}><td className="min-w-40 px-3 py-4 font-semibold">{e.name}<span className="mt-1 block text-xs font-normal text-muted">{o.name}</span></td><td className="px-3 py-4">{currency(o.price*100)}</td><td className="px-3 py-4">{currency(e.paidCents)}</td><td className="px-3 py-4">{currency(balance(e))}</td><td className="whitespace-nowrap px-3 py-4">{displayDate(balanceDueDate(o.starts))}</td><td className="px-3 py-4">{isBalanceDue(e,today) ? <span className="text-amber-200">Balance due</span> : paymentStatus(e)}</td><td className="px-3 py-4"><button className={button} onClick={() => open(e)}>Update</button></td></tr>})}</tbody></table>{paymentRows.length === 0 && <p className="py-8 text-center text-sm text-muted">No sample invoices or confirmed enrollments.</p>}</div>
    </section>}
    {editing && <section ref={editPanel} className={panel+" mt-6 scroll-mt-20 border-accent/40 p-4 sm:p-6"} aria-labelledby="edit-heading">
      <div className="flex flex-wrap items-center justify-between gap-3"><h2 id="edit-heading" className="text-xl font-bold">{editing.id ? "Edit sample enrollment" : "New sample enrollment"}</h2><button className={button} onClick={() => {setEditing(null);setError("");}}>Close</button></div>
      <form onSubmit={save} className="mt-4 grid gap-4 md:grid-cols-2">
        <label className="text-sm text-muted">Sample learner label<input required maxLength={80} className={field} value={editing.name} onChange={e=>setEditing({...editing,name:e.target.value})} placeholder="Demo Learner E" autoFocus /></label>
        <label className="text-sm text-muted">Course / bootcamp<select className={field} value={editing.optionId} onChange={e=>setEditing({...editing,optionId:e.target.value})}>{ENROLLMENT_OPTIONS.map(o=><option key={o.id} value={o.id}>{o.name} · {o.dates}</option>)}</select></label>
        <label className="text-sm text-muted">Status<select className={field} value={editing.stage} onChange={e=>setEditing({...editing,stage:e.target.value as Stage})}>{STAGES.map(s=><option key={s} value={s}>{STAGE_LABELS[s]}</option>)}</select></label>
        <label className="text-sm text-muted">Payment preference<select className={field} value={editing.preference} onChange={e=>setEditing({...editing,preference:e.target.value as Enrollment["preference"]})}><option value="deposit">Deposit, then balance</option><option value="full">Full tuition</option></select></label>
        <label className="text-sm text-muted">Recorded paid (USD)<input required inputMode="decimal" className={field} value={paid} onChange={e=>setPaid(e.target.value)} /></label>
        <div className="rounded-lg bg-background/70 p-3 text-sm"><p className="text-muted">Tuition · minimum deposit</p><p className="mt-1 font-bold">{currency((selectedOption?.price ?? 0)*100)} · {currency((selectedOption?.deposit ?? 0)*100)}</p>{selectedOption && <p className="mt-1 text-xs text-muted">Balance due {displayDate(balanceDueDate(selectedOption.starts))}</p>}</div>
        <label className="text-sm text-muted md:col-span-2">Sample notes<textarea rows={3} maxLength={500} className={field} value={editing.note} onChange={e=>setEditing({...editing,note:e.target.value})} placeholder="Fictional test notes only" /></label>
        {error && <p role="alert" className="rounded-lg bg-red-400/10 p-3 text-sm text-red-200 md:col-span-2">{error}</p>}
        <div className="flex gap-3 md:col-span-2"><button type="submit" className="rounded-lg bg-accent px-4 py-2 text-sm font-bold text-background">Save sample</button><button type="button" className={button} onClick={()=>setEditing(null)}>Cancel</button></div>
      </form>
    </section>}
  </main>;
}
