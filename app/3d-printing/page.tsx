import Image from "next/image";
import Link from "next/link";
import { PrintRequestForm } from "@/components/printing/PrintRequestForm";
import { PRINT_CATEGORIES } from "@/lib/printing";
import { createPageMetadata } from "@/lib/seo/metadata";
import { SITE } from "@/lib/site";

export const metadata = createPageMetadata({
  title: "3D Print Lab in Emporia, KS",
  description: "Browse local 3D prints, plan a custom gaming accessory, or request a quote for business displays, bulk orders and prototypes in Emporia.",
  path: "/3d-printing",
});

export default function PrintingPage() {
  const hero = PRINT_CATEGORIES["deck-boxes-and-life-counters"].photos[0];
  return (
    <article className="mx-auto max-w-6xl px-4 py-7 sm:py-12">
      <section className="grid items-center gap-6 overflow-hidden rounded-3xl border border-white/15 bg-card md:grid-cols-[1.2fr_1fr]">
        <div className="px-6 pt-7 md:py-10 md:pl-10">
          <p className="text-sm font-bold uppercase tracking-widest text-accent-secondary">PixelNation · Emporia, KS</p>
          <h1 className="mt-3 text-5xl font-bold tracking-tight sm:text-6xl">3D Print Lab</h1>
          <p className="mt-4 max-w-lg text-lg leading-relaxed text-muted">A deck box that fits your sleeves. A sign for your checkout counter. A prototype you can hold. Tell us what you need and we’ll help you choose the size, material and colors.</p>
          <div className="mt-6 flex flex-wrap items-center gap-4">
            <a href="#quote" className="rounded-xl bg-accent px-5 py-3 font-bold text-background hover:bg-accent-hover">Plan a custom print</a>
            <a href="#gallery" className="py-3 font-semibold text-accent-secondary underline underline-offset-4">Browse designs</a>
            <Link href="/3d-printing/track" className="py-3 font-semibold underline">Track your print</Link>
          </div>
        </div>
        <figure className="relative bg-background">
          <Image priority src={hero.image} alt={hero.alt} width={800} height={800} sizes="(min-width: 768px) 460px, 95vw" className="aspect-[4/3] w-full object-contain md:aspect-square" />
          <figcaption className="absolute bottom-3 left-3 rounded-lg bg-background/95 px-3 py-2 text-sm">{hero.caption}</figcaption>
        </figure>
      </section>
      <section id="gallery" className="scroll-mt-24 py-10">
        <h2 className="text-3xl font-bold">From our print bench</h2>
        <div className="mt-5 grid gap-4 sm:grid-cols-3">
          {Object.entries(PRINT_CATEGORIES).map(([slug, item], i) => {
            const image = i === 0 ? item.photos[1] : item.photos[0];
            return <Link key={slug} href={`/3d-printing/${slug}`} className="group rounded-2xl border border-white/15 bg-card p-4 hover:border-accent-secondary">
              <Image src={image.image} alt={image.alt} width={800} height={800} sizes="(min-width: 640px) 330px, 90vw" className="mb-4 aspect-[4/3] w-full rounded-lg bg-background object-contain" />
              <h3 className="text-xl font-bold group-hover:text-accent">{item.title} <span aria-hidden="true" className="text-accent">→</span></h3>
              <p className="mt-2 text-muted">{item.description}</p>
            </Link>;
          })}
        </div>
      </section>
      <section id="quote" className="grid scroll-mt-24 items-start gap-6 border-t border-white/15 pt-8 md:grid-cols-[1fr_1.7fr]">
        <div>
          <h2 className="text-3xl font-bold">Plan your print</h2>
          <p className="mt-3 text-muted">A rough idea is enough. If you have a design file, include a share link to your STL or 3MF. Please only share designs you have permission to print.</p>
          <h3 className="mt-6 text-lg font-semibold text-accent-secondary">What happens next?</h3>
          <p className="mt-2 text-muted">We’ll email you to confirm the design, material, price and timing. We wait for your approval before printing.</p>
          <h3 className="mt-6 text-lg font-semibold text-accent-secondary">Local pickup</h3>
          <a className="mt-2 block text-accent underline" href={SITE.maps.directionsUrl}>{SITE.address.singleLine}</a>
          <a className="inline-flex min-h-12 items-center font-medium" href={SITE.phoneHref}>Call {SITE.phone}</a>
        </div>
        <div className="rounded-2xl border border-white/15 bg-card p-5 sm:p-7">
          <PrintRequestForm preview={process.env.VERCEL_ENV !== "production"} category="gaming-and-custom-prints" lab />
        </div>
      </section>
    </article>
  );
}
