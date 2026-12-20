import Link from "next/link";
import Image from "next/image";
import { notFound } from "next/navigation";
import { Button } from "@/components/ui/Button";
import { Breadcrumbs } from "@/components/seo/Breadcrumbs";
import { PageStructuredData } from "@/components/seo/PageStructuredData";
import { APPLIANCE_SERVICES, getApplianceService, APPLIANCE_SERVICE_CALL, APPLIANCE_SERVICE_FEE_COPY, applianceRequestHref } from "@/lib/appliance-services";
import { createPageMetadata } from "@/lib/seo/metadata";
import { SITE } from "@/lib/site";

type Props = { params: Promise<{ category: string }> };

export function generateStaticParams() {
  return APPLIANCE_SERVICES.map(item => ({ category: item.slug }));
}

export async function generateMetadata({ params }: Props) {
  const item = getApplianceService((await params).category);
  if (!item) return {};
  return createPageMetadata({ title: item.name + " Repair in Emporia, KS | PixelNation", description: item.description + " Request on-site appliance service with PixelNation in Emporia, Kansas.", path: "/appliance-repair/" + item.slug, titleAbsolute: true });
}

export default async function ApplianceCategoryPage({ params }: Props) {
  const item = getApplianceService((await params).category);
  if (!item) notFound();
  const name = item.name + " repair";
  const path = "/appliance-repair/" + item.slug;
  const breadcrumbs = [{name:"Home",path:"/"},{name:"Appliance repair",path:"/appliance-repair"},{name,path}];
  const description = item.description + " Request service in Emporia, Kansas.";
  const faq = [
    { question: "How much does a service call cost?", answer: APPLIANCE_SERVICE_FEE_COPY },
    { question: "What information should I provide?", answer: "Include the brand, model number if available, symptoms, any error code, your service address and preferred time. We come to your home or business once your appointment is confirmed." },
    { question: "Is my requested time guaranteed?", answer: "No. We will contact you to confirm the appointment, service location and availability." },
  ];
  return <article>
    <PageStructuredData breadcrumbs={breadcrumbs} service={{name, description, serviceType:"Appliance repair", path}} faq={faq} />
    <header className="border-b border-card-border bg-gradient-to-br from-accent-secondary-muted via-background to-card">
      <div className="mx-auto grid max-w-6xl items-center gap-7 px-4 py-8 sm:py-12 lg:grid-cols-[1.2fr_0.8fr]">
        <div><Breadcrumbs items={breadcrumbs}/><h1 className="text-3xl font-bold tracking-tight sm:text-5xl">{item.name} repair in Emporia, KS</h1><p className="mt-4 max-w-xl text-lg leading-relaxed text-muted">{item.description} We come to your home or business for on-site appliance service.</p><div className="cta-group mt-6"><Button href={applianceRequestHref(item.slug)}>Request {item.short.toLowerCase()} service</Button><Button href={SITE.phoneHref} variant="secondary">Call {SITE.phone}</Button></div></div>
        {"image" in item ? <Image src={item.image} alt={item.imageAlt} width={640} height={420} priority sizes="(min-width: 1024px) 480px, 92vw" className="aspect-[16/10] w-full rounded-2xl border border-card-border object-cover"/> : <div className="rounded-2xl border border-card-border bg-card p-6 sm:p-8"><p className="font-semibold text-muted">On-site service call</p><p className="mt-2 text-5xl font-bold text-accent">${APPLIANCE_SERVICE_CALL}</p><p className="mt-3 text-muted">Parts and repair labor are quoted separately. We confirm your appointment before coming out.</p></div>}
      </div>
    </header>
    <div className="mx-auto grid max-w-6xl gap-8 px-4 py-8 sm:py-12 lg:grid-cols-[minmax(0,1.4fr)_minmax(0,0.8fr)]">
      <div className="min-w-0 space-y-8">
        <section><h2 className="text-2xl font-bold">Common problems we evaluate</h2><ul className="mt-4 grid gap-3 sm:grid-cols-2">{item.symptoms.map(symptom => <li key={symptom} className="rounded-lg border border-card-border bg-card p-4">{symptom}</li>)}</ul></section>
        <section><h2 className="text-2xl font-bold">Our diagnostic approach</h2><p className="mt-3 leading-relaxed text-muted">{item.assessment}</p><p className="mt-3 text-sm text-muted">Tell us what the appliance is doing, what changed, and whether any errors appear. We confirm service eligibility and quote the repair before you authorize work.</p></section>
        <section><h2 className="text-2xl font-bold">Frequently asked questions</h2>{faq.map(q => <details key={q.question} className="border-b border-card-border py-4"><summary className="cursor-pointer font-semibold">{q.question}</summary><p className="mt-2 leading-relaxed text-muted">{q.answer}</p></details>)}</section>
      </div>
      <aside className="space-y-5">
        <div className="rounded-xl border border-card-border bg-card p-5"><h2 className="text-xl font-bold">Request service</h2><p className="mt-2 text-sm leading-relaxed text-muted">{APPLIANCE_SERVICE_FEE_COPY}</p><div className="mt-4"><Button href={applianceRequestHref(item.slug)} className="sm:w-full">Start your request</Button></div></div>
        <div className="rounded-xl border border-card-border bg-card p-5"><h2 className="font-bold">Other appliance services</h2><ul className="mt-2 divide-y divide-card-border">{APPLIANCE_SERVICES.filter(other=>other.slug!==item.slug).map(other=><li key={other.slug}><Link href={"/appliance-repair/"+other.slug} className="block py-3 text-sm text-accent hover:underline">{other.name} repair</Link></li>)}</ul><Link href="/appliance-repair" className="mt-3 inline-flex min-h-11 items-center text-sm font-semibold text-accent underline">All appliance services →</Link></div>
      </aside>
    </div>
  </article>;
}
