import Link from "next/link";
import { notFound } from "next/navigation";
import { BenchPhoto } from "@/components/repair-bench/BenchPhoto";
import { Button } from "@/components/ui/Button";
import { BENCH_BREAKDOWNS, findBenchBreakdown } from "@/lib/repair-bench";
import { createPageMetadata } from "@/lib/seo/metadata";
import { repairRequestHref } from "@/lib/repair-request";

type Props = { params: Promise<{ slug: string }> };

export function generateStaticParams() {
  return BENCH_BREAKDOWNS.map(item => ({ slug: item.slug }));
}

export async function generateMetadata({ params }: Props) {
  const item = findBenchBreakdown((await params).slug);
  if (!item) return {};
  return createPageMetadata({ title: item.title + " | PixelNation Repair Bench", description: item.summary, path: "/repair-bench/" + item.slug, titleAbsolute: true });
}

export default async function BenchBreakdownPage({ params }: Props) {
  const item = findBenchBreakdown((await params).slug);
  if (!item) notFound();
  const related = BENCH_BREAKDOWNS.filter(other => other.slug !== item.slug).slice(0, 3);
  return <article>
    <header className="border-b border-card-border bg-gradient-to-br from-accent-secondary-muted via-background to-card">
      <div className="mx-auto max-w-6xl px-4 py-8 sm:py-12">
        <nav aria-label="Breadcrumb" className="mb-4 flex flex-wrap gap-2 text-xs text-muted"><Link href="/" className="hover:text-accent">Home</Link><span>/</span><Link href="/repair-bench" className="hover:text-accent">Repair bench</Link><span>/</span><span>{item.category}</span></nav>
        <p className="text-sm font-semibold text-accent-secondary">{item.category} · Educational repair scenario</p>
        <h1 className="mt-2 max-w-4xl text-3xl font-bold tracking-tight sm:text-5xl">{item.title}</h1>
        <p className="mt-4 max-w-3xl text-lg leading-relaxed text-muted">{item.summary}</p>
      </div>
    </header>
    <div className="mx-auto grid max-w-6xl items-start gap-8 px-4 py-8 sm:py-12 lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
      <div className="min-w-0 space-y-7">
        <p className="rounded-lg border-l-4 border-accent-secondary bg-card px-4 py-3 text-sm leading-relaxed text-muted">This is an educational example of a possible repair situation, not a completed customer repair or a promise of a particular result. The photograph is an independently sourced illustration.</p>
        <BenchPhoto photo={item.photo}/>
        <section><h2 className="text-2xl font-bold">The reported problem</h2><p className="mt-3 leading-relaxed text-muted">{item.scenario}</p></section>
        <section><h2 className="text-2xl font-bold">What a technician would assess</h2><ul className="mt-4 list-disc space-y-3 pl-5 leading-relaxed text-muted">{item.assessment.map(line => <li key={line}>{line}</li>)}</ul></section>
        <section><h2 className="text-2xl font-bold">Possible repair or recovery paths</h2><ul className="mt-4 list-disc space-y-3 pl-5 leading-relaxed text-muted">{item.options.map(line => <li key={line}>{line}</li>)}</ul></section>
        <section className="rounded-xl border border-card-border bg-card p-5"><h2 className="text-xl font-bold">Before you attempt a repair</h2><p className="mt-2 leading-relaxed text-muted">{item.advice}</p></section>
        <section><h2 className="text-xl font-bold">Further reading</h2><ul className="mt-3 space-y-3 text-sm">
          <li><Link href={item.guide.href} className="text-accent underline">{item.guide.label}</Link></li>
          {item.references.map(ref => <li key={ref.url}><a href={ref.url} target="_blank" rel="noopener noreferrer" className="text-accent underline">{ref.label}</a></li>)}
        </ul></section>
      </div>
      <aside className="min-w-0 space-y-5 lg:sticky lg:top-24">
        <div className="rounded-xl border border-card-border bg-card p-5 sm:p-6">
          <h2 className="text-xl font-bold">Dealing with this problem?</h2>
          <p className="mt-2 text-sm leading-relaxed text-muted">Tell us your device model and symptoms. We can assess your options, confirm pricing and explain any limitations before authorized work begins.</p>
          <div className="mt-5 grid gap-3"><Button href={repairRequestHref(item.request)} className="sm:w-full">Request repair</Button><Button href={repairRequestHref(item.request,true)} variant="secondary" className="sm:w-full">Mail in a device</Button></div>
          <Link href={item.service} className="mt-3 inline-flex min-h-11 items-center text-sm text-accent underline">View service details</Link>
        </div>
        <div className="rounded-xl border border-card-border bg-card p-5 sm:p-6"><h2 className="font-bold">For technicians and repair shops</h2><p className="mt-2 text-sm text-muted">Learn specialty repair skills or send us complex jobs.</p><Link href="/training" className="mt-2 block py-2 text-sm font-semibold text-accent underline">Hands-on training</Link><Link href="/repair-partners" className="block py-2 text-sm font-semibold text-accent underline">Repair shop partnership</Link></div>
        <div className="rounded-xl border border-card-border bg-card p-5"><h2 className="font-bold">More repair breakdowns</h2><ul className="mt-2 divide-y divide-card-border">{related.map(other => <li key={other.slug}><Link href={"/repair-bench/" + other.slug} className="block py-3 text-sm text-accent underline">{other.title}</Link></li>)}</ul><Link href="/repair-bench" className="mt-3 inline-flex min-h-11 items-center font-semibold text-accent underline">All breakdowns →</Link></div>
      </aside>
    </div>
  </article>;
}
