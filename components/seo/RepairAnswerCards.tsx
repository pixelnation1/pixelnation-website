import Link from "next/link";
import { answerText, type RepairAnswer } from "@/lib/seo/repair-answers";
import { repairRequestHref } from "@/lib/repair-request";
export function RepairAnswerCards({items,mailIn=false}:{items:readonly RepairAnswer[];mailIn?:boolean}){
  return <div className="grid gap-4 lg:grid-cols-2">{items.map(item=><article id={item.id} key={item.id} className="min-w-0 scroll-mt-28 rounded-xl border border-card-border bg-card p-5">
    <h3 className="text-lg font-bold">{item.question}</h3><p className="mt-2 leading-relaxed text-muted">{answerText(item)}</p>
    <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-1"><Link className="inline-flex min-h-11 items-center font-semibold text-accent underline" href={item.guide}>Detailed guidance</Link><Link className="inline-flex min-h-11 items-center font-semibold text-accent underline" href={item.group==="Training"?item.href:repairRequestHref(item.repair||undefined,mailIn||item.id==="nationwide-mail"||item.id==="mail-safety")}>{item.group==="Training"?"View training":"Request service"}</Link></div>
  </article>)}</div>;
}
export function RepairAnswerSection({items,mailIn=false}:{items:readonly RepairAnswer[];mailIn?:boolean}){
  return items.length?<section className="mx-auto max-w-6xl px-4 py-8"><h2 className="mb-4 text-2xl font-bold">Answers before you book</h2><RepairAnswerCards items={items} mailIn={mailIn}/><Link href="/repair-answers" className="mt-4 inline-flex min-h-11 items-center font-semibold text-accent underline">Explore all repair answers</Link></section>:null;
}
