import { notFound } from "next/navigation";
import { requireAcademyAdmin } from "@/lib/academy/auth";
import Link from "next/link";
import { AcademyGuide } from "@/components/training/AcademyGuide";
import { createPageMetadata } from "@/lib/seo/metadata";
import { manuals } from "@/lib/academy/manuals/catalog";

export const dynamic = "force-dynamic";
const path = "/training/manuals";
export const metadata = createPageMetadata({path, title:"Private Academy workspace", description:"Administrator access only.", noIndex:true});
const button = "block w-full rounded-xl bg-accent px-4 py-3 text-center font-bold text-background hover:bg-accent-hover";

export default async function Store() {
  await requireAcademyAdmin().catch(() => notFound());
  const cards = manuals.map(item => {
    const api = "/api/academy/manuals?sku=" + item.sku;
    return <section key={item.sku} className="flex flex-col overflow-hidden rounded-2xl border border-card-border bg-card">
      <div className="border-b border-card-border bg-gradient-to-br from-background to-accent-secondary-muted p-7">
        <p className="text-xs font-bold uppercase tracking-widest text-accent-secondary">{item.category} · Vol. 01</p>
        <h2 className="my-4 text-3xl font-bold">{item.title}</h2>
        <p className="font-mono text-lg">{"$"+(item.cents/100).toFixed(2)}</p>
      </div>
      <div className="flex flex-1 flex-col p-7">
        <p className="leading-relaxed">{item.intro}</p>
        <ol className="my-6 flex-1 list-decimal space-y-2 pl-5 text-muted">{item.topics.map(t=><li key={t}>{t}</li>)}</ol>
        <a className={button} href={api} download>Download staff copy</a>
      </div>
    </section>;
  });
  return <AcademyGuide path={path} title="Training manuals" intro="Five short chapters and a printable worksheet in each edition. Open the downloaded HTML file offline or print it to PDF.">
    <p className="font-semibold">Private staff preview · Proposed prices only. Purchases are closed.</p>
    <div className="grid gap-6 md:grid-cols-2">{cards}</div>
    <Link href="/training/downloads" className="underline">Private worksheets</Link>
  </AcademyGuide>;
}
