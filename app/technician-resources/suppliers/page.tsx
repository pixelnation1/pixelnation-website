import Link from "next/link";
import { Button } from "@/components/ui/Button";
import { SUPPLIER_GROUPS, RESOURCE_ROOT, RESOURCE_DISCLOSURE } from "@/lib/technician-resources";
import { createPageMetadata } from "@/lib/seo/metadata";

export const metadata = createPageMetadata({
  path: RESOURCE_ROOT + "/suppliers",
  title: "Repair Parts & Equipment Suppliers | PixelNation Technician Resources",
  titleAbsolute: true,
  description: "A directory of electronics repair parts suppliers, component distributors, equipment makers, and independent technical and safety learning references.",
});
export default function SupplierDirectoryPage() {
  return <article>
    <header className="border-b border-card-border bg-gradient-to-br from-accent-secondary-muted via-background to-card">
      <div className="mx-auto max-w-6xl px-4 py-9 sm:py-14">
        <nav className="mb-4 text-xs text-muted" aria-label="Breadcrumb"><Link href={RESOURCE_ROOT} className="hover:text-accent">Technician resources</Link> / Suppliers &amp; learning references</nav>
        <h1 className="text-4xl font-bold tracking-tight sm:text-5xl">Suppliers and learning references</h1>
        <p className="mt-4 max-w-3xl text-lg leading-relaxed text-muted">Compare parts and equipment sources by what you need, from device-specific replacement parts to components and technical documentation.</p>
        <p className="mt-4 max-w-3xl rounded-xl border border-card-border bg-card p-4 text-sm text-muted">Supplier purchase links are not available yet. This directory identifies companies to research, rather than making claims about their pricing, stock, account terms or partnerships.</p>
      </div>
    </header>
    <div className="mx-auto max-w-6xl px-4 py-10 sm:py-14">
      {SUPPLIER_GROUPS.map(group => <section key={group.title} className="mb-8">
        <h2 className="text-2xl font-bold">{group.title}</h2>
        <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{group.items.map(item => <div key={item.name} className="rounded-xl border border-card-border bg-card p-5">
          <h3 className="text-lg font-bold">{item.name}</h3><p className="mt-2 text-sm leading-relaxed text-muted">{item.use}</p>
          {group.title === "Learning and safety references" && <a href={item.href} className="mt-3 inline-flex min-h-11 items-center text-sm font-semibold text-accent underline" target="_blank" rel="noopener noreferrer">Read reference ↗</a>}
        </div>)}</div>
      </section>)}
      <section className="rounded-2xl border border-card-border bg-card p-6">
        <h2 className="text-xl font-bold">Before you order</h2>
        <ul className="mt-3 list-disc space-y-2 pl-5 text-sm text-muted">
          <li>Confirm the exact device model, component dimensions, specifications and revision.</li>
          <li>Compare the total cost including shipping, customs where applicable, returns and minimum orders.</li>
          <li>Check supplier authenticity, parts grade, traceability and warranty terms.</li>
          <li>Make sure you have the correct accessories and safety equipment for the work.</li>
        </ul>
      </section>
      <p className="mt-6 max-w-3xl text-xs leading-relaxed text-muted">{RESOURCE_DISCLOSURE}</p>
      <div className="cta-group mt-6"><Button href={RESOURCE_ROOT}>All technician resources</Button><Button href="/repair-partners" variant="outline">Repair shop partnerships</Button></div>
    </div>
  </article>;
}
