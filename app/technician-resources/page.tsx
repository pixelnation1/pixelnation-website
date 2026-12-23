import Image from "next/image";
import Link from "next/link";
import { Button } from "@/components/ui/Button";
import { RESOURCE_DISCLOSURE, RESOURCE_GUIDES, RESOURCE_ROOT } from "@/lib/technician-resources";
import { createPageMetadata } from "@/lib/seo/metadata";

export const metadata = createPageMetadata({
  title: "Microsoldering Tools & Technician Resources | PixelNation",
  titleAbsolute: true,
  description: "PixelNation's independent technician resource center: equipment selection, diagnostic gear, soldering tools, parts suppliers, and a free printable bench checklist.",
  path: RESOURCE_ROOT,
});

export default function TechnicianResourcesPage() {
  return <article>
    <header className="border-b border-card-border bg-gradient-to-br from-accent-secondary-muted via-background to-card">
      <div className="mx-auto grid max-w-6xl items-center gap-7 px-4 py-9 sm:py-14 lg:grid-cols-[1.15fr_1fr]">
        <div>
          <nav aria-label="Breadcrumb" className="mb-4 text-xs text-muted"><Link href="/" className="hover:text-accent">Home</Link> / Technician resources</nav>
          <h1 className="text-4xl font-bold tracking-tight sm:text-5xl">Build a better repair bench.</h1>
          <p className="mt-4 max-w-2xl text-lg leading-relaxed text-muted">The right tools make a difference. Explore equipment recommendations, learn what you actually need to get started and build your bench in stages without buying every specialty tool at once.</p>
          <div className="cta-group mt-6"><Button href="#tool-guides">Explore tool guides</Button><Button href={RESOURCE_ROOT + "/bench-checklist"} variant="outline">Free bench checklist</Button><Button href="/training/downloads" variant="secondary">Free worksheets and calculator</Button></div>
        </div>
        <figure className="overflow-hidden rounded-2xl border border-card-border bg-card">
          <Image src="/images/repair-photos/microscope-repair-bench.webp" width={540} height={330} alt="Illustrative electronics microscope workbench" sizes="(min-width: 1024px) 520px, 92vw" className="aspect-[16/10] w-full object-cover"/>
          <figcaption className="px-4 py-3 text-xs text-muted">Illustrative photo of a repair workstation.</figcaption>
        </figure>
      </div>
    </header>
    <section id="tool-guides" className="mx-auto max-w-6xl scroll-mt-24 px-4 py-10 sm:py-14">
      <h2 className="text-3xl font-bold tracking-tight">Equipment guides</h2>
      <p className="mt-3 max-w-3xl text-muted">From a first microsoldering station to advanced board diagnostics. Choose the guide that fits your current work.</p>
      <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {RESOURCE_GUIDES.map(g => <Link key={g.slug} href={RESOURCE_ROOT + "/" + g.slug} className="group flex flex-col overflow-hidden rounded-2xl border border-card-border bg-card hover:border-accent-secondary">
          <Image src={g.image} width={540} height={330} alt={g.imageAlt} sizes="(min-width: 1024px) 360px, 92vw" className="aspect-[16/9] w-full object-cover"/>
          <div className="flex flex-1 flex-col p-5">
            <h3 className="text-xl font-bold">{g.title}</h3><p className="mt-3 flex-1 text-sm leading-relaxed text-muted">{g.summary}</p>
            <span className="mt-5 inline-block text-sm font-semibold text-accent group-hover:underline">View gear and selection tips →</span>
          </div>
        </Link>)}
      </div>
      <p className="mt-5 text-xs leading-relaxed text-muted">Equipment illustrations do not identify the exact recommended products.</p>
    </section>
    <section className="border-y border-card-border bg-card">
      <div className="mx-auto grid max-w-6xl gap-5 px-4 py-10 sm:grid-cols-2 sm:py-14">
        <Link href={RESOURCE_ROOT + "/bench-checklist"} className="rounded-2xl border border-card-border bg-background p-6 hover:border-accent-secondary">
          <h2 className="text-xl font-bold">Build your bench checklist</h2><p className="mt-3 text-sm leading-relaxed text-muted">Check off your essential equipment, plan future upgrades and print a copy or save it as a PDF. No account required.</p><span className="mt-4 inline-block font-semibold text-accent">Open checklist →</span>
        </Link>
        <Link href={RESOURCE_ROOT + "/suppliers"} className="rounded-2xl border border-card-border bg-background p-6 hover:border-accent-secondary">
          <h2 className="text-xl font-bold">Suppliers &amp; learning references</h2><p className="mt-3 text-sm leading-relaxed text-muted">Explore sources for repair parts, electronic components, manuals and safety education. Supplier purchase links will be added when available.</p><span className="mt-4 inline-block font-semibold text-accent">Explore the directory →</span>
        </Link>
      </div>
    </section>
    <section className="mx-auto max-w-6xl px-4 pt-8"><div className="rounded-2xl border border-accent-secondary/40 bg-accent-secondary-muted p-5 sm:p-7"><h2 className="text-2xl font-bold">PixelNation TechLab</h2><p className="mt-3 max-w-2xl text-sm leading-relaxed text-muted">Want continuing education beyond the free resource center? Explore our planned $19.99/month learning membership and join the free early-access list.</p><div className="cta-group mt-5"><Button href="/techlab">Explore TechLab</Button><Button href="/techlab/sample" variant="outline">Try a sample worksheet</Button></div></div></section>
    <section className="mx-auto grid max-w-6xl gap-8 px-4 py-10 sm:py-14 lg:grid-cols-[1.4fr_1fr]">
      <div>
        <h2 className="text-2xl font-bold">Equipment is only half of the equation.</h2>
        <p className="mt-4 leading-relaxed text-muted">Learn the techniques to make tools useful. PixelNation provides six individually equipped workstations, practice materials and instructor-guided exercises during scheduled public classes. You don't need to buy a full bench before attending.</p>
        <div className="cta-group mt-6"><Button href="/training-courses">Find a training class</Button><Button href="/repair-bench" variant="outline">See repair breakdowns</Button></div>
        <p className="mt-4 text-sm text-muted">Complex job beyond your current capabilities? <Link href="/repair-partners" className="text-accent underline">Work with our repair partner bench.</Link></p>
      </div>
      <aside className="rounded-2xl border border-card-border bg-card p-5 sm:p-6">
        <h2 className="text-lg font-bold">How recommendations are selected</h2>
        <p className="mt-3 text-sm leading-relaxed text-muted">{RESOURCE_DISCLOSURE}</p>
        <p className="mt-3 text-xs text-muted">Research reviewed December 15, 2026. Verify current models, availability, compatibility, safety documentation and terms before buying.</p>
        <Link href="/about#founder" className="mt-3 inline-flex min-h-11 items-center font-semibold text-accent underline">Meet our founder and instructor</Link>
      </aside>
    </section>
  </article>;
}
