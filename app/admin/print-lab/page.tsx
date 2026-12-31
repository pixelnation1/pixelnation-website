import Link from "next/link";
import { redirect } from "next/navigation";
import { AuthError } from "@/lib/communities/auth";
import { requirePrintAdmin } from "@/lib/print-lab/auth";
import { demoStock } from "@/lib/print-lab/costs";
import { getStock, getPrintJobs } from "@/lib/print-lab/store";
import { blankJob, type Job } from "@/lib/print-lab/jobs";
import { centralToday } from "@/lib/training-program";
import { PrintDashboard } from "@/components/printing/PrintDashboard";

export const dynamic = "force-dynamic";
export const metadata = { title:"Print Lab management", robots:{index:false,follow:false} };

function examples(today:string): Job[] {
  return [
    {title:"Countertop QR displays",quantity:6,stage:"Inquiry",source:"website",details:"Six two-color stands for pickup."},
    {title:"Forest deck box",stage:"Printing",printer:"Kobra X",due:today,quote_cents:2900},
    {title:"Controller stands",stage:"Queued",printer:"Printer 2",quantity:2,quote_cents:3200},
    {title:"Life counter",stage:"Ready",quote_cents:1200},
  ].map((item,i)=>({...blankJob(),customer:"Demo customer "+(i+1),...item,version:1,id:crypto.randomUUID(),created_at:new Date().toISOString()} as Job));
}

export default async function PrintLabAdmin() {
  try { await requirePrintAdmin(); }
  catch (e) {
    if (e instanceof AuthError && e.reason==="unauthenticated") redirect("/login?next=%2Fadmin%2Fprint-lab");
    return <h1 className="mx-auto max-w-xl px-5 py-16 text-2xl">Print Lab administrator access required</h1>;
  }
  const preview=process.env.VERCEL_ENV!=="production";
  const today=centralToday();
  try {
    const jobs=preview ? examples(today) : await getPrintJobs();
    const stock=preview?demoStock:await getStock().catch(()=>null);
    return <><Link className="mx-auto block max-w-6xl p-4 text-accent underline" href="/admin/print-lab/inquiries">Inventor Lab inquiries →</Link><PrintDashboard initialStock={stock} initial={jobs} today={today} preview={preview} /></>;
  } catch {
    return <div className="mx-auto max-w-xl px-5 py-16">Print queue unavailable. <a href="/admin/print-lab" className="text-accent underline">Retry</a></div>;
  }
}
