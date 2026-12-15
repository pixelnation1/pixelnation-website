import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Button } from "@/components/ui/Button";
import { RecoveryPricing } from "@/components/services/RecoveryPricing";
import { PageStructuredData } from "@/components/seo/PageStructuredData";
import { getRecoveryCategory, RECOVERY_CATEGORIES, RECOVERY_PRICE } from "@/lib/data-recovery-center";
import { repairRequestHref } from "@/lib/repair-request";
import { createPageMetadata } from "@/lib/seo/metadata";
import { SITE } from "@/lib/site";

type Props = { params: Promise<{ category: string }> };

export function generateStaticParams() {
  return RECOVERY_CATEGORIES.map(item => ({ category: item.slug }));
}

export async function generateMetadata({ params }: Props) {
  const item = getRecoveryCategory((await params).category);
  if (!item) return {};
  return createPageMetadata({ title: item.name + " | Emporia KS & Nationwide | PixelNation", description: item.description, path: "/data-recovery/" + item.slug, titleAbsolute: true, ...(item.image ? { ogImage: item.image, ogImageAlt: item.imageAlt } : {}) });
}

export default async function RecoveryCategoryPage({ params }: Props) {
  const item = getRecoveryCategory((await params).category);
  if (!item) notFound();
  const path = "/data-recovery/"+item.slug;
  const faq = [
    {question:"How much does " + item.name.toLowerCase() + " cost?",answer: RECOVERY_PRICE.faq},
    {question:"Can every failed device be recovered?",answer:item.limits},
    {question:"Can I send my device by mail?",answer:"Yes, for eligible devices. Submit a mail-in recovery request and wait for confirmation and device-specific shipping instructions before sending anything."},
  ];
  return <article>
    <PageStructuredData breadcrumbs={[{name:"Home",path:"/"},{name:"Data recovery",path:"/data-recovery"},{name:item.name,path}]} service={{name:item.name,description:item.description,serviceType:"Data recovery",path}} faq={faq}/>
    <header className="border-b border-card-border bg-gradient-to-br from-accent-secondary-muted via-background to-card">
      <div className="mx-auto grid max-w-6xl items-center gap-7 px-4 py-8 sm:py-12 lg:grid-cols-[1.17fr_0.83fr]">
        <div>
          <nav aria-label="Breadcrumb" className="mb-4 flex flex-wrap gap-2 text-xs text-muted"><Link href="/" className="hover:text-accent">Home</Link><span>/</span><Link href="/data-recovery" className="hover:text-accent">Data recovery</Link><span>/</span><span>{item.card}</span></nav>
          <p className="text-sm font-semibold text-accent-secondary">Emporia, Kansas · Nationwide mail-in</p>
          <h1 className="mt-2 text-4xl font-bold tracking-tight sm:text-5xl">{item.name}</h1>
          <p className="mt-4 max-w-xl text-lg leading-relaxed text-muted">{item.intro}</p>
          <div className="cta-group mt-6"><Button href={repairRequestHref(item.request)}>Request local evaluation</Button><Button href={repairRequestHref(item.request,true)} variant="secondary">Request mail-in recovery</Button></div>
          <p className="mt-4 text-sm text-muted">Questions? Call <a href={SITE.phoneHref} className="font-semibold text-accent underline">{SITE.phone}</a>.</p>
        </div>
        {item.image ? <Image src={item.image} alt={item.imageAlt} width={640} height={420} priority sizes="(min-width: 1024px) 480px, 92vw" className="aspect-[16/10] w-full rounded-2xl border border-card-border object-cover"/> : <RecoveryPricing/>}
      </div>
    </header>
    <div className="mx-auto grid max-w-6xl items-start gap-8 px-4 py-8 sm:py-12 lg:grid-cols-[minmax(0,1.4fr)_minmax(0,0.8fr)]">
      <div className="min-w-0 space-y-8">
        <section aria-labelledby="symptoms"><h2 id="symptoms" className="text-2xl font-bold">Common situations we evaluate</h2><ul className="mt-4 list-disc space-y-2 pl-5 leading-relaxed text-muted">{item.symptoms.map(line=><li key={line}>{line}</li>)}</ul></section>
        <section><h2 className="text-2xl font-bold">Our assessment approach</h2><ol className="mt-4 list-decimal space-y-3 pl-5 leading-relaxed text-muted">{item.evaluation.map(line=><li key={line}>{line}</li>)}</ol></section>
        <section className="rounded-xl border-l-4 border-accent-secondary bg-card p-5"><h2 className="text-xl font-bold">Protect your data before service</h2><p className="mt-2 leading-relaxed text-muted">{item.protect}</p></section>
        <section><h2 className="text-2xl font-bold">What determines recovery success?</h2><p className="mt-3 leading-relaxed text-muted">{item.limits}</p><p className="mt-3 text-sm leading-relaxed text-muted">Do not send passwords, passcodes or private files in the website form. Service is only for an authorized owner or representative.</p></section>
        <section><h2 className="text-xl font-bold">Questions about this recovery</h2>{faq.map(question=><details key={question.question} className="border-b border-card-border py-4"><summary className="cursor-pointer font-semibold">{question.question}</summary><p className="mt-2 text-sm leading-relaxed text-muted">{question.answer}</p></details>)}</section>
        <section><h2 className="text-xl font-bold">Learn more</h2><ul className="mt-3 space-y-3 text-sm"><li><Link href={item.related} className="text-accent underline">Explore an educational repair breakdown</Link></li>{item.refs.map(ref=><li key={ref.href}><a className="text-accent underline" href={ref.href} target="_blank" rel="noopener noreferrer">{ref.label}</a></li>)}</ul></section>
      </div>
      <aside className="min-w-0 space-y-5 lg:sticky lg:top-24">
        {item.image && <RecoveryPricing/>}
        <div className="rounded-xl border border-card-border bg-card p-5 sm:p-6">
          <h2 className="text-xl font-bold">Start a recovery request</h2><p className="mt-2 text-sm leading-relaxed text-muted">Tell us the model, what happened, whether there is a backup, and which types of data matter most. We'll confirm eligibility and the next step.</p>
          <div className="mt-4 grid gap-3"><Button href={repairRequestHref(item.request)} className="sm:w-full">Local recovery request</Button><Button href={repairRequestHref(item.request,true)} variant="secondary" className="sm:w-full">Mail-in recovery request</Button></div>
          <Link href="/data-recovery#privacy-data" className="mt-3 inline-flex min-h-11 items-center text-sm text-accent underline">Privacy and authorization</Link>
        </div>
        <div className="rounded-xl border border-card-border bg-card p-5"><h2 className="font-bold">Other data recovery services</h2><ul className="mt-2 divide-y divide-card-border">{RECOVERY_CATEGORIES.filter(other=>other.slug!==item.slug).map(other=><li key={other.slug}><Link href={"/data-recovery/"+other.slug} className="block py-3 text-sm text-accent hover:underline">{other.card}</Link></li>)}</ul><Link href="/data-recovery" className="mt-3 inline-flex min-h-11 items-center font-semibold text-accent underline">All recovery services →</Link></div>
      </aside>
    </div>
  </article>;
}
