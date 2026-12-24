import { getOffers } from "@/lib/print-lab/public-offers";
export const dynamic = "force-dynamic";
import { AddPrint } from "@/components/printing/PrintCart";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { services, products, offer, shop, shopSlugs } from "@/lib/print-store";
import { PRINT_CATEGORIES } from "@/lib/printing";
import { PrintRequestForm } from "@/components/printing/PrintRequestForm";
import { createPageMetadata } from "@/lib/seo/metadata";
import { SITE } from "@/lib/site";

type Props = { params: Promise<{ slug: string }> };
export const generateStaticParams = () => shopSlugs.map((slug) => ({ slug }));
function lookup(slug: string) {
  const product = products.find((p) => p.slug === slug);
  const service = services.find((s) => s[0] === slug);
  if (!product && !service) notFound();
  return {
    product,
    service,
    title: product?.title ?? service![1],
    details: product?.details ?? service![4],
  };
}
export async function generateMetadata({ params }: Props) {
  const { slug } = await params;
  const { title, product, details } = lookup(slug);
  return createPageMetadata({
    path: shop + slug,
    title: title + " | 3D printing in Emporia, KS",
    description:
      "Request a quote for " + title + " at PixelNation in Emporia. " + details,
    ogImage: product?.image ?? products[0].image,
    ogImageAlt: product?.alt ?? products[0].alt,
  });
}
export default async function Page({ params }: Props) {
  const { slug } = await params;
  const { title, details, product, service } = lookup(slug);
  const preview = process.env.VERCEL_ENV !== "production";
  const info = product && offer(product, preview, await getOffers());
  return (
    <article className="mx-auto max-w-6xl px-4 py-8">
      <nav className="mb-7 flex flex-wrap gap-3 text-sm text-accent-secondary">
        <Link href="/3d-printing">← Print Lab</Link>
        {product && (
          <Link href={"/3d-printing/" + product.category}>
            / {PRINT_CATEGORIES[product.category].title}
          </Link>
        )}
      </nav>
      <div className="grid items-start gap-8 lg:grid-cols-2">
        <div>
          {product && (
            <>
              <a
                href={product.image}
                className="block overflow-hidden rounded-2xl bg-black/20"
              >
                <Image
                  src={product.image}
                  alt={product.alt}
                  width={850}
                  height={850}
                  sizes="(min-width:1024px) 530px, 95vw"
                  className="max-h-[45vh] w-full object-contain"
                />
              </a>
              {product.alternate && (
                <a
                  href={product.alternate}
                  className="block py-3 text-accent underline"
                >
                  See inside the box →
                </a>
              )}
            </>
          )}
          <p className="mt-5 text-xs font-bold uppercase tracking-widest text-accent-secondary">
            Emporia, Kansas ·{" "}
            {info?.ready
              ? "Ready for pickup"
              : info?.stocked
                ? "Check availability"
                : "Custom printing"}
          </p>
          <h1 className="my-4 text-4xl font-bold tracking-tight">{title}</h1>
          {info && <p className="mb-3 font-bold text-accent">{info.price}</p>}
          <p className="leading-relaxed text-muted">{details}</p>
          {product && <AddPrint slug={slug} />}
          <p className="my-4 text-muted">
            We’ll email you to confirm availability, cost and timing before
            printing. Pickup at{" "}
            <a className="underline" href={SITE.maps.directionsUrl}>
              {SITE.address.singleLine}
            </a>
            .
          </p>
          <a
            href="#quote"
            className="inline-block py-3 font-bold text-accent lg:hidden"
          >
            Get a quote ↓
          </a>
        </div>
        <section
          id="quote"
          className="min-w-0 scroll-mt-24 rounded-2xl border border-white/15 bg-card p-4 sm:p-7"
        >
          <h2 className="mb-5 text-2xl font-bold">Request a print quote</h2>
          <PrintRequestForm
            key={slug}
            category={product?.category ?? "gaming-and-custom-prints"}
            lab={!product}
            design={product?.title}
            service={service?.[1]}
            initialProject={product?.project ?? service?.[2]}
            preview={preview}
          />
        </section>
      </div>
    </article>
  );
}
