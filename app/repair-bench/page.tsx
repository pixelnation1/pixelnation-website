import Link from "next/link";
import { BenchPhoto } from "@/components/repair-bench/BenchPhoto";
import { Button } from "@/components/ui/Button";
import { BENCH_BREAKDOWNS } from "@/lib/repair-bench";
import { createPageMetadata } from "@/lib/seo/metadata";

export const metadata = createPageMetadata({
  path: "/repair-bench",
  title: "From the Repair Bench | Electronics Repair Breakdowns | PixelNation",
  description: "Explore illustrated repair scenarios from PixelNation: PS5 HDMI faults, microsoldering, dead-phone data recovery, failing hard drives and board-level diagnostics.",
  titleAbsolute: true,
});

export default function RepairBenchPage() {
  return <article>
    <header className="border-b border-card-border bg-gradient-to-br from-accent-secondary-muted via-background to-card">
      <div className="mx-auto max-w-6xl px-4 py-9 sm:py-14">
        <nav aria-label="Breadcrumb" className="mb-4 text-xs text-muted"><Link href="/" className="hover:text-accent">Home</Link><span className="mx-2">/</span>Repair bench</nav>
        <h1 className="text-4xl font-bold tracking-tight sm:text-5xl">From the repair bench</h1>
        <p className="mt-4 max-w-2xl text-lg leading-relaxed text-muted">What happens when a device has more than a broken screen? Explore common repair scenarios, the questions technicians ask and how an expert assessment can uncover the underlying problem.</p>
        <div className="cta-group mt-6"><Button href="#breakdowns">Explore repair breakdowns</Button><Button href="/advanced-repair-lab" variant="secondary">Advanced Repair Lab</Button><Button href="/mail-in-repair" variant="secondary">Start a mail-in repair</Button></div>
      </div>
    </header>
    <section id="breakdowns" className="mx-auto max-w-6xl scroll-mt-24 px-4 py-8 sm:py-12" aria-labelledby="breakdowns-heading">
      <h2 id="breakdowns-heading" className="text-2xl font-bold tracking-tight sm:text-3xl">Repair breakdowns</h2>
      <p className="mt-2 max-w-3xl text-sm leading-relaxed text-muted">These are educational examples of common faults, not records of completed PixelNation customer repairs. Photos are third-party illustrations, with credits and reuse licenses provided.</p>
      <div className="mt-6 grid items-stretch gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {BENCH_BREAKDOWNS.map(item => <article key={item.slug} className="flex min-w-0 flex-col gap-4 rounded-2xl border border-card-border bg-card p-4 sm:p-5">
          <BenchPhoto photo={item.photo} compact/>
          <div className="flex flex-1 flex-col">
            <p className="text-sm font-semibold text-accent-secondary">{item.category}</p>
            <h3 className="mt-1 text-xl font-bold"><Link href={"/repair-bench/" + item.slug} className="hover:text-accent">{item.title}</Link></h3>
            <p className="mt-2 flex-1 text-sm leading-relaxed text-muted">{item.summary}</p>
            <Link href={"/repair-bench/" + item.slug} className="mt-3 inline-flex min-h-11 items-center font-semibold text-accent underline underline-offset-4">Read the breakdown →</Link>
          </div>
        </article>)}
      </div>
    </section>
    <section className="border-t border-card-border bg-card">
      <div className="mx-auto grid max-w-6xl gap-6 px-4 py-8 sm:grid-cols-3 sm:py-12">
        <div><h2 className="text-xl font-bold">Need help with your device?</h2><p className="mt-2 text-sm text-muted">Get a quote for local or nationwide repair.</p><Link href="/start-repair" className="mt-3 inline-flex min-h-11 items-center font-semibold text-accent underline">Request a repair →</Link></div>
        <div><h2 className="text-xl font-bold">Run a repair shop?</h2><p className="mt-2 text-sm text-muted">Send specialty jobs to PixelNation’s Kansas bench.</p><Link href="/repair-partners" className="mt-3 inline-flex min-h-11 items-center font-semibold text-accent underline">Repair shop partnerships →</Link></div>
        <div><h2 className="text-xl font-bold">Want to learn board repair?</h2><p className="mt-2 text-sm text-muted">Explore our hands-on technician training.</p><Link href="/training-courses" className="mt-3 inline-flex min-h-11 items-center font-semibold text-accent underline">View training dates →</Link><Link href="/technician-resources" className="inline-flex min-h-11 items-center font-semibold text-accent underline">Explore technician tools →</Link></div>
      </div>
    </section>
  </article>;
}
