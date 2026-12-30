import Link from "next/link";
import { Button } from "@/components/ui/Button";
import { RepairAnswerCards } from "@/components/seo/RepairAnswerCards";
import { PageStructuredData } from "@/components/seo/PageStructuredData";
import { REPAIR_ANSWERS } from "@/lib/seo/repair-answers";
import { createPageMetadata } from "@/lib/seo/metadata";
import { SITE } from "@/lib/site";
export const metadata=createPageMetadata({title:"Electronics repair questions & answers",description:"Practical answers about PS5 HDMI repair, phone charging, board repair, data recovery, local Emporia service and nationwide mail-in repair.",path:"/repair-answers"});
const groups=[...new Set(REPAIR_ANSWERS.map(x=>x.group))];
const groupId=(group:string)=>group.toLowerCase().replaceAll(" ","-");
export default function Page(){return <article className="mx-auto max-w-6xl px-4 py-9 sm:py-14">
  <PageStructuredData breadcrumbs={[{name:"Home",path:"/"},{name:"Repair answers",path:"/repair-answers"}]} />
  <nav aria-label="Breadcrumb" className="mb-5 text-sm text-muted"><Link href="/">Home</Link> / Repair answers</nav>
  <header className="max-w-3xl"><p className="text-sm font-semibold text-accent">PixelNation repair resources</p><h1 className="mt-2 text-3xl font-bold tracking-tight sm:text-5xl">Electronics repair questions, answered.</h1><p className="mt-4 text-lg leading-relaxed text-muted">Understand the symptom, the likely repair path and what to do next. Guidance from PixelNation’s published service information and repair knowledge resources. Diagnosis is needed before confirming a fault or estimate.</p><p className="mt-3 text-sm text-muted">Published December 30, 2026 · <Link href="/about#founder" className="underline text-accent">Meet the founder & instructor</Link> · <Link href="/repair-standards" className="underline text-accent">Repair standards</Link></p></header>
  <nav aria-label="Repair answer categories" className="mt-6 flex flex-wrap gap-2">{groups.map(group=><a key={group} href={"#"+groupId(group)} className="inline-flex min-h-11 items-center rounded-full border border-card-border px-4 text-sm font-semibold hover:text-accent">{group}</a>)}</nav>
  {groups.map(group=><section key={group} id={groupId(group)} className="mt-10 scroll-mt-28"><h2 className="mb-4 text-2xl font-bold">{group}</h2><RepairAnswerCards items={REPAIR_ANSWERS.filter(x=>x.group===group)}/></section>)}
  <section className="mt-10 rounded-2xl border border-card-border bg-card p-5 sm:p-8"><h2 className="text-2xl font-bold">Real repair evidence, not guarantees</h2><p className="mt-3 text-muted">See documented PS5 HDMI connector replacement photos and separate educational repair breakdowns. Individual outcomes vary. Our only shop is at {SITE.address.singleLine}; eligible electronics can be mailed in after approval.</p><div className="cta-group mt-5"><Button href="/why-choose-pixelnation#repair-evidence">Documented repair photos</Button><Button href="/repair-bench" variant="secondary">Educational breakdowns</Button><Button href="/mail-in-repair" variant="secondary">Mail-in repair</Button></div></section>
</article>;}
