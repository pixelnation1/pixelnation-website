import { RepairAnswerSection } from "@/components/seo/RepairAnswerCards";
import { REPAIR_ANSWERS } from "@/lib/seo/repair-answers";
import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { notFound } from "next/navigation";
import { Button } from "@/components/ui/Button";
import { PageStructuredData } from "@/components/seo/PageStructuredData";
import { createPageMetadata } from "@/lib/seo/metadata";
import { MAIL_IN_SPECIALTIES, getMailInSpecialty } from "@/lib/seo/mail-in-specialties";
import { repairRequestHref } from "@/lib/repair-request";
import { SITE } from "@/lib/site";

type Props = { params: Promise<{ specialty: string }> };
export function generateStaticParams() {
  return MAIL_IN_SPECIALTIES.map(({ slug }) => ({ specialty: slug }));
}
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const item = getMailInSpecialty((await params).specialty);
  if (!item) notFound();
  return createPageMetadata({ title: item.title, description: item.intro, path: "/mail-in-repair/" + item.slug, ogImage: item.image, ogImageAlt: item.alt });
}
export default async function SpecialtyPage({ params }: Props) {
  const item = getMailInSpecialty((await params).specialty);
  if (!item) notFound();
  const path = "/mail-in-repair/" + item.slug;
  const href = repairRequestHref(item.slug, true);
  const breadcrumbs = [{ name: "Home", path: "/" }, { name: "Mail-in repair", path: "/mail-in-repair" }, { name: item.title, path }];
  return <article className="mx-auto max-w-6xl px-4 py-9 sm:py-14">
    <PageStructuredData breadcrumbs={breadcrumbs} service={{ name: item.title, description: item.intro, serviceType: item.title, path, nationwide: true }} />
    <nav aria-label="Breadcrumb" className="mb-6 text-sm text-muted"><Link href="/">Home</Link> / <Link className="underline" href="/mail-in-repair">Mail-in repair</Link> / {item.title}</nav>
    <header className="grid items-center gap-8 lg:grid-cols-2">
      <div className="min-w-0">
        <p className="text-sm font-semibold text-accent">Nationwide service · Emporia, Kansas</p>
        <h1 className="mt-2 text-3xl font-bold tracking-tight sm:text-5xl">{item.title}</h1>
        <p className="mt-4 text-lg leading-relaxed text-muted">{item.intro}</p>
        <div className="cta-group mt-6"><Button href={href}>Request a mail-in repair</Button><Button href={item.local} variant="secondary">Local repair details</Button></div>
        <p className="mt-4 text-sm text-muted">Wait for approval before shipping. Postage is separate; no repair proceeds without your approval.</p>
      </div>
      <Image src={item.image} alt={item.alt} width={640} height={420} sizes="(min-width: 1024px) 50vw, 100vw" className="w-full rounded-2xl border border-card-border bg-card object-contain" priority />
    </header>
    <div className="mt-10 grid gap-5 md:grid-cols-2">
      <section className="rounded-2xl border border-card-border bg-card p-5 sm:p-7"><h2 className="text-xl font-bold">When to request a diagnosis</h2><ul className="mt-3 list-disc space-y-2 pl-5 text-muted">{item.symptoms.map(symptom => <li key={symptom}>{symptom}</li>)}</ul><p className="mt-4 text-sm text-muted">{item.scope}</p></section>
      <section className="rounded-2xl border border-card-border bg-card p-5 sm:p-7"><h2 className="text-xl font-bold">Before you send anything</h2><p className="mt-3 leading-relaxed text-muted">{item.prep}</p><p className="mt-3 text-sm text-muted">Do not ship a damaged, swollen, leaking or recalled battery. Follow our instructions and your carrier’s requirements.</p><Link href="/mail-in-repair#shipping-guide" className="mt-4 inline-flex min-h-11 items-center text-accent underline">Shipping and packing guide</Link></section>
    </div>
    <section className="mt-10"><h2 className="text-2xl font-bold">How the mail-in process works</h2><ol className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">{["Submit a request and save your private repair number and link.", "Wait for confirmation of eligibility and packing instructions.", "After receipt and diagnosis, review the quote and approve the work.", "We coordinate payment, return shipment and status updates."].map((step,i) => <li key={step} className="rounded-xl border border-card-border p-4"><span className="font-bold text-accent">Step {i+1}</span><p className="mt-2 text-sm text-muted">{step}</p></li>)}</ol></section>
    <RepairAnswerSection items={REPAIR_ANSWERS.filter(answer=>answer.repair===item.slug)} mailIn />
    <section className="mt-10"><h2 className="text-2xl font-bold">Other mail-in repair options</h2><ul className="mt-3 grid gap-3 sm:grid-cols-2">{MAIL_IN_SPECIALTIES.filter(other => other.slug !== item.slug).map(other => <li key={other.slug}><Link className="block rounded-xl border border-card-border p-4 hover:text-accent" href={"/mail-in-repair/"+other.slug}>{other.title}</Link></li>)}</ul></section>
    <section className="mt-10 rounded-2xl border border-card-border bg-card p-6"><h2 className="text-2xl font-bold">Start your repair from anywhere in the U.S.</h2><p className="mt-2 text-muted">Our repair bench is at {SITE.address.singleLine}. For eligibility questions, call {SITE.phone}.</p><div className="cta-group mt-5"><Button href={href}>Request a mail-in repair</Button><Button href={SITE.phoneHref} external variant="secondary">Call PixelNation</Button></div></section>
  </article>;
}
