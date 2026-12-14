import Image from "next/image";
import Link from "next/link";
import { PRINT_CATEGORIES } from "@/lib/printing";
import { createPageMetadata } from "@/lib/seo/metadata";
import { SITE } from "@/lib/site";

export const metadata = createPageMetadata({ title: "3D Printing in Emporia, KS", description: "Explore deck boxes, life counters, ornaments, gaming prints, and custom 3D printing at PixelNation. Request a quote for local pickup in Emporia.", path: "/3d-printing" });

export default function PrintingPage() {
  return (
    <article className="mx-auto max-w-5xl px-4 py-8 sm:py-14">
      <h1 className="text-4xl font-bold tracking-tight sm:text-6xl">3D printing in Emporia</h1>
      <p className="mt-4 max-w-2xl text-lg text-muted">Browse deck boxes, life counters, gaming figures and ornaments. Choose a category to request a quote for local pickup.</p>
      <div className="my-7 grid gap-4 sm:grid-cols-3">
        {Object.entries(PRINT_CATEGORIES).map(([slug, item]) => (
          <Link key={slug} href={`/3d-printing/${slug}`} className="group rounded-2xl border border-card-border bg-card p-4 hover:border-accent-secondary">
            <Image src={item.photos[0].image} alt={item.photos[0].alt} width={800} height={800} sizes="(min-width: 640px) 310px, 90vw" className="mb-4 aspect-[4/3] w-full rounded-lg object-contain bg-background" />
            <h2 className="text-2xl font-semibold group-hover:text-accent">{item.title} <span aria-hidden="true" className="text-accent">→</span></h2>
            <p className="mt-3 text-muted">{item.description}</p>
          </Link>
        ))}
      </div>
      <h2 className="text-xl font-semibold">Local pickup</h2>
      <p className="mt-2 max-w-2xl text-muted">We’ll confirm the design, price, and timing with you before printing. Picking up in Emporia? Find us at <a href={SITE.maps.directionsUrl} className="text-accent underline">{SITE.address.singleLine}</a>.</p>
    </article>
  );
}
