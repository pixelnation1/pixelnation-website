import Link from "next/link";
import { notFound } from "next/navigation";
import { PrintRequestForm } from "@/components/printing/PrintRequestForm";
import { PRINT_CATEGORIES, isPrintCategory } from "@/lib/printing";
import { createPageMetadata } from "@/lib/seo/metadata";
import { SITE } from "@/lib/site";

type Props = { params: Promise<{ category: string }> };
export function generateStaticParams() {
  return Object.keys(PRINT_CATEGORIES).map(category => ({ category }));
}
export async function generateMetadata({ params }: Props) {
  const { category } = await params;
  if (!isPrintCategory(category)) notFound();
  const item = PRINT_CATEGORIES[category];
  return createPageMetadata({ title: item.title + " | 3D printing in Emporia", description: item.description, path: "/3d-printing/" + category });
}
export default async function PrintCategoryPage({ params }: Props) {
  const { category } = await params;
  if (!isPrintCategory(category)) notFound();
  const item = PRINT_CATEGORIES[category];
  return (
    <article className="mx-auto max-w-3xl px-4 py-7 sm:py-12">
      <Link href="/3d-printing" className="inline-flex min-h-11 items-center text-sm text-accent underline">← All 3D printing</Link>
      <h1 className="mt-1 text-3xl font-bold tracking-tight sm:text-5xl">{item.title}</h1>
      <p className="mt-3 text-lg text-muted">{item.prompt}</p>
      <section className="my-6 rounded-2xl border border-card-border bg-card p-4 sm:p-6">
        <h2 className="mb-2 text-xl font-semibold">Request a print quote</h2>
        <p className="mb-5 text-sm text-muted">We’ll confirm design availability, price, and pickup timing by email.</p>
        <PrintRequestForm category={category} />
      </section>
      <a href={SITE.phoneHref} className="inline-flex min-h-11 items-center text-accent underline">Call PixelNation at {SITE.phone}</a>
    </article>
  );
}
