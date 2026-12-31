import { getOffers } from "@/lib/print-lab/public-offers";
export const dynamic = "force-dynamic";
import { CartLink } from "@/components/printing/PrintCart";
import Image from "next/image";
import Link from "next/link";
import { PrintRequestForm } from "@/components/printing/PrintRequestForm";
import { ShopGrid } from "@/components/printing/ShopGrid";
import { services, shop, products } from "@/lib/print-store";
import { createPageMetadata } from "@/lib/seo/metadata";
import { SITE } from "@/lib/site";

const hero = products[0];
export const metadata = createPageMetadata({
  title: "Custom 3D Printing & Print Lab in Emporia, KS",
  description:
    "Browse deck boxes, gaming accessories and gifts. Request custom 3D printing, business displays, prototypes or replacement parts for pickup in Emporia, Kansas.",
  path: "/3d-printing",
  ogImage: hero.image,
  ogImageAlt: hero.alt,
});
const examples = [
  [
    "gear",
    "Moving mechanisms",
    "Helical_planetary_gear_(40069995811).jpg",
    "Robbie Sproule",
    "prototypes",
    "by/2.0",
    "CC BY 2.0",
  ],
  [
    "case",
    "Electronics cases",
    "Raspberry_with_fan_and_case.jpg",
    "Lorenzo Toscano",
    "electronics",
    "by-sa/4.0",
    "CC BY-SA 4.0",
  ],
  [
    "vase",
    "Sculpted decor",
    "3D_Printed_Vase.jpg",
    "D Eaketts",
    "home",
    "by-sa/4.0",
    "CC BY-SA 4.0",
  ],
];
export default async function PrintingPage() {
  return (
    <article className="mx-auto max-w-6xl space-y-12 px-4 pb-14 sm:space-y-16">
      <div>
        <nav
          aria-label="Print Lab"
          className="flex flex-wrap items-center gap-x-5 py-3 text-sm font-semibold text-muted sm:gap-7"
        >
          <a href="#gallery" className="py-2 hover:text-accent">
            Shop prints
          </a>
          <a href="#services" className="py-2 hover:text-accent">
            Services
          </a>
          <Link
            className="py-2 hover:text-accent"
            href={shop + "print-my-file"}
          >
            Upload a file
          </Link>
          <Link
            className="py-2 text-accent-secondary sm:ml-auto"
            href="/3d-printing/track"
          >
            Track your print ↗
          </Link>
          <CartLink />
        </nav>
        <section className="relative isolate overflow-hidden rounded-3xl border border-white/15 bg-card">
          <div className="relative z-10 px-6 pt-8 sm:p-12 md:w-[56%] lg:py-16">
            <p className="text-xs font-bold uppercase tracking-[.18em] text-accent-secondary">
              PixelNation · Emporia, KS
            </p>
            <h1 className="mt-4 text-5xl font-extrabold tracking-tight lg:text-7xl">
              3D Print Lab
            </h1>
            <p className="my-6 max-w-md leading-relaxed text-slate-200 sm:text-lg">
              Pick a design or bring us an idea. We print custom deck boxes,
              business signs, replacement parts and prototypes for local pickup.
            </p>
            <div className="flex flex-wrap gap-3 text-sm font-bold">
              <a
                className="rounded-xl bg-accent px-5 py-4 text-background hover:bg-accent-hover"
                href="#gallery"
              >
                Shop prints ↓
              </a>
              <a
                className="rounded-xl border border-white/40 px-5 py-4 hover:border-accent-secondary"
                href="#quote"
              >
                Get a quote
              </a>
              <Link className="rounded-xl bg-[#81e8ad] px-5 py-4 text-[#052331]" href="/3d-printing/inventor-lab">Inventor Lab →</Link>
            </div>
          </div>
          <Link
            href={shop + hero.slug}
            className="relative block aspect-[16/10] w-full md:absolute md:inset-y-0 md:right-0 md:aspect-auto md:w-[56%]"
          >
            <Image
              src={hero.image}
              fill
              priority
              sizes="(min-width:768px) 640px, 96vw"
              className="object-cover"
              alt={hero.alt}
            />
            <div className="absolute inset-0 bg-linear-to-b from-card via-transparent to-black/20 md:bg-linear-to-r md:from-card md:via-transparent md:to-transparent" />
            <span className="absolute right-4 bottom-4 rounded-full bg-background/90 px-4 py-2 text-sm font-semibold">
              {hero.title} ↗
            </span>
          </Link>
        </section>
      </div>
      <ShopGrid
        offers={await getOffers()}
        preview={process.env.VERCEL_ENV !== "production"}
      />
      <section id="services" className="scroll-mt-24">
        <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">
          What can we make for you?
        </h2>
        <div className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {services.map(([slug, title, , summary]) => (
            <Link
              key={slug}
              href={shop + slug}
              className="rounded-2xl border border-white/15 bg-card p-5 hover:border-accent-secondary"
            >
              <span className="float-right text-accent-secondary">↗</span>
              <h3 className="font-bold">{title}</h3>
              <p className="mt-1 text-sm text-muted">{summary}</p>
            </Link>
          ))}
          <Link
            href="/training"
            className="rounded-2xl border border-white/15 p-5 hover:border-accent-secondary"
          >
            <span className="float-right text-accent-secondary">↗</span>
            <h3 className="font-bold">PixelNation Academy</h3>
            <p className="mt-1 text-sm text-muted">Explore current workshops</p>
          </Link>
        </div>
      </section>
      <section>
        <h2 className="text-3xl font-bold tracking-tight">
          Project inspiration
        </h2>
        <p className="mt-2 text-muted">
          Examples from other makers. We’ll review what’s possible for your own
          design.
        </p>
        <div className="mt-6 grid gap-6 sm:grid-cols-3">
          {examples.map(
            ([file, title, source, author, slug, license, label]) => (
              <figure key={file}>
                <Link href={shop + slug} className="block">
                  <Image
                    src={"/images/prints/inspiration/" + file + ".webp"}
                    width={600}
                    height={400}
                    className="aspect-[3/2] w-full rounded-2xl bg-black/25 object-contain"
                    sizes="(min-width:640px) 350px,90vw"
                    alt={title}
                  />
                  <span className="mt-3 block text-lg font-bold">
                    {title} <span className="text-accent">→</span>
                  </span>
                </Link>
                <figcaption className="mt-1 text-xs leading-relaxed text-muted">
                  <a
                    className="underline"
                    href={"https://commons.wikimedia.org/wiki/File:" + source}
                  >
                    Photo by {author}
                  </a>{" "}
                  ·{" "}
                  <a
                    className="underline"
                    href={
                      "https://creativecommons.org/licenses/" + license + "/"
                    }
                  >
                    {label}
                  </a>{" "}
                  · Resized, WebP
                </figcaption>
              </figure>
            ),
          )}
        </div>
      </section>
      <section
        id="quote"
        className="grid scroll-mt-24 items-start gap-6 border-t border-white/15 pt-8 md:grid-cols-[1fr_1.7fr]"
      >
        <div>
          <h2 className="text-3xl font-bold">Plan your print</h2>
          <p className="mt-3 text-muted">
            A rough idea is enough. Upload your STL or 3MF below, or send a link
            to a model or photo. Please only share designs you have permission
            to print.
          </p>
          <h3 className="mt-6 text-lg font-semibold text-accent-secondary">
            What happens next?
          </h3>
          <p className="mt-2 text-muted">
            We’ll email you to confirm the design, material, price and timing.
            We wait for your approval before printing.
          </p>
          <h3 className="mt-6 text-lg font-semibold text-accent-secondary">
            Local pickup
          </h3>
          <a
            className="mt-2 block text-accent underline"
            href={SITE.maps.directionsUrl}
          >
            {SITE.address.singleLine}
          </a>
          <a
            className="inline-flex min-h-12 items-center font-medium"
            href={SITE.phoneHref}
          >
            Call {SITE.phone}
          </a>
        </div>
        <div className="rounded-2xl border border-white/15 min-w-0 bg-card p-4 sm:p-7">
          <PrintRequestForm
            preview={process.env.VERCEL_ENV !== "production"}
            category="gaming-and-custom-prints"
            lab
          />
        </div>
      </section>
    </article>
  );
}
