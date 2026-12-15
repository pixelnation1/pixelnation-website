import Link from "next/link";
import Image from "next/image";
import { notFound } from "next/navigation";
import { Button } from "@/components/ui/Button";
import { RESOURCE_DISCLOSURE, RESOURCE_GUIDES, RESOURCE_ROOT } from "@/lib/technician-resources";
import { createPageMetadata } from "@/lib/seo/metadata";

type Props = { params: Promise<{ slug: string }> };
export function generateStaticParams() {
  return RESOURCE_GUIDES.map(g => ({ slug: g.slug }));
}
export async function generateMetadata({ params }: Props) {
  const { slug } = await params;
  const g = RESOURCE_GUIDES.find(guide => guide.slug === slug);
  if (!g) return {};
  return createPageMetadata({ path: RESOURCE_ROOT + "/" + g.slug, title: g.title + " | PixelNation Technician Resources", titleAbsolute: true, description: g.summary });
}

export default async function TechnicianGuidePage({ params }: Props) {
  const { slug } = await params;
  const guide = RESOURCE_GUIDES.find(g => g.slug === slug);
  if (!guide) notFound();
  const sources = Array.from(new Set([...guide.sources, ...guide.equipment.flatMap(e => e.links ?? [])].map(s => s.label)));
  return <article>
    <header className="border-b border-card-border bg-gradient-to-br from-accent-secondary-muted via-background to-card">
      <div className="mx-auto grid max-w-6xl gap-7 px-4 py-9 sm:py-14 lg:grid-cols-[1.35fr_1fr] lg:items-center">
        <div>
          <nav aria-label="Breadcrumb" className="mb-4 flex flex-wrap gap-2 text-xs text-muted"><Link href="/" className="hover:text-accent">Home</Link><span>/</span><Link href={RESOURCE_ROOT} className="hover:text-accent">Technician resources</Link></nav>
          <h1 className="text-4xl font-bold tracking-tight sm:text-5xl">{guide.title}</h1><p className="mt-4 text-lg leading-relaxed text-muted">{guide.summary}</p>
          <div className="cta-group mt-6"><Button href="#equipment">Compare equipment</Button><Button href={RESOURCE_ROOT + "/bench-checklist"} variant="outline">Bench checklist</Button></div>
        </div>
        <figure className="overflow-hidden rounded-xl border border-card-border bg-card"><Image src={guide.image} alt={guide.imageAlt} width={540} height={330} sizes="(min-width: 1024px) 450px, 92vw" className="aspect-video w-full object-cover"/><figcaption className="px-4 py-3 text-xs text-muted">Illustrative photo, not a product photograph.</figcaption></figure>
      </div>
    </header>
    <div className="mx-auto max-w-6xl px-4 py-9 sm:py-14">
      <p className="max-w-3xl text-lg leading-relaxed text-muted">{guide.intro}</p>
      <section id="equipment" className="mt-8 scroll-mt-24" aria-labelledby="equipment-title">
        <h2 id="equipment-title" className="text-3xl font-bold">What to look for</h2>
        {(["Start here", "Upgrade when needed"] as const).map(priority => <div key={priority} className="mt-6">
          <h3 className="mb-4 text-lg font-semibold text-accent-secondary">{priority}</h3>
          <div className="grid gap-5 md:grid-cols-2">{guide.equipment.filter(e => e.priority === priority).map(e => <section key={e.name} className="rounded-2xl border border-card-border bg-card p-5 sm:p-6">
            <h4 className="text-xl font-bold">{e.name}</h4>
            <p className="mt-2 text-sm leading-relaxed text-muted">{e.why}</p>
            <h5 className="mt-4 text-sm font-semibold">Before you buy</h5><p className="mt-1 text-sm leading-relaxed text-muted">{e.choose}</p>
            {e.example && <div className="mt-4 rounded-lg border border-card-border bg-background p-4"><p className="text-xs font-semibold text-accent-secondary">Researched example</p><p className="mt-2 text-sm leading-relaxed text-muted">{e.example}</p></div>}
          </section>)}</div>
        </div>)}
      </section>
      <section className="mt-10 grid gap-5 lg:grid-cols-2">
        <div className="rounded-2xl border border-card-border bg-card p-6">
          <h2 className="text-xl font-bold">Common buying mistakes</h2>
          <ul className="mt-4 list-disc space-y-3 pl-5 text-sm leading-relaxed text-muted">{guide.mistakes.map(m => <li key={m}>{m}</li>)}</ul>
        </div>
        <div className="rounded-2xl border border-accent-secondary/30 bg-accent-secondary-muted p-6">
          <h2 className="text-xl font-bold">Build skills before you build a full lab.</h2>
          <p className="mt-3 text-sm leading-relaxed text-muted">Suggested training: {guide.course}. Equipment and standard practice materials are provided for scheduled public classes.</p>
          <div className="cta-group mt-4"><Button href="/training-courses">See training dates</Button></div>
        </div>
      </section>
      <section className="mt-8 border-t border-card-border pt-6">
        <h2 className="text-lg font-bold">Research and disclosure</h2><p className="mt-2 max-w-3xl text-sm leading-relaxed text-muted">{RESOURCE_DISCLOSURE}</p>
        <ul className="mt-3 list-disc space-y-1.5 pl-5 text-sm text-muted">{sources.map(label => <li key={label}>{label}</li>)}</ul>
        <p className="mt-3 text-xs text-muted">Research reviewed December 15, 2026. Equipment listings and specifications can change. These guides are for equipment planning; follow manufacturer and qualified safety guidance, and obtain training for advanced rework.</p>
        <Link href={RESOURCE_ROOT + "/suppliers"} className="mt-3 inline-flex min-h-11 items-center font-semibold text-accent underline">See supplier names and safety reference links →</Link>
      </section>
      <section className="mt-8">
        <h2 className="text-xl font-bold">More technician guides</h2>
        <div className="mt-3 flex flex-wrap gap-3">{RESOURCE_GUIDES.filter(g => g.slug !== guide.slug).map(g => <Button key={g.slug} href={RESOURCE_ROOT + "/" + g.slug} variant="outline">{g.title}</Button>)}</div>
      </section>
    </div>
  </article>;
}
