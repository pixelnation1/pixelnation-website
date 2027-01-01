import { TestimonialsSection } from "@/components/seo/local/TestimonialsSection";
import Image from "next/image";
import Link from "next/link";
import { RepairPageFaq } from "@/components/faq/RepairPageFaq";
import { RepairExpectations } from "@/components/services/RepairExpectations";
import { RepairsStructuredData } from "@/components/services/RepairsStructuredData";
import { Section } from "@/components/Section";
import { Button } from "@/components/ui/Button";
import { repairRequestHref } from "@/lib/repair-request";
import { REPAIR_CATEGORIES, REPAIRS_METADATA } from "@/lib/repairs-page";
import { createPageMetadata } from "@/lib/seo/metadata";
import { SITE } from "@/lib/site";

export const metadata = createPageMetadata({ 
  ...REPAIRS_METADATA,
  title: "Phone, Computer & Console Repair in Emporia, KS | PixelNation",
  description: "Check phone and console repair prices, request a computer estimate or arrange board repair. Visit 22 E. 5th Ave in Emporia or start a mail-in repair.",
  titleAbsolute: true,
 });

export default function RepairsPage() {
  return (
    <article>
      <RepairsStructuredData />
      <section id="find-a-repair" className="mx-auto max-w-6xl px-4 py-8 sm:py-12">
        <h1 className="text-3xl font-bold tracking-tight sm:text-5xl">Repair services in Emporia</h1>
        <p className="mt-3 text-lg text-muted">Drop off your device at 22 E. 5th Ave in Emporia, KS. Choose a service below for a repair estimate.</p>
        <Link className="inline-flex min-h-11 items-center font-bold text-accent-secondary underline" href="/#find-a-repair">Check phone and console repair prices →</Link>
        <div id="services" className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {Object.entries(REPAIR_CATEGORIES).map(([slug, service]) => (
            <article key={slug} className="overflow-hidden rounded-2xl border border-card-border bg-card">
              <Link href={`/${slug}`} className="group block focus-visible:outline-inset">
                <Image src={service.image} alt="" width={480} height={220} sizes="(min-width: 1024px) 350px, (min-width: 640px) 50vw, 100vw"
                  className="h-28 w-full object-cover sm:h-36" />
                <h2 className="px-4 pt-4 text-xl font-semibold group-hover:text-accent">{service.title} <span aria-hidden="true" className="text-accent">→</span></h2>
              </Link>
              <ul className="px-4 pb-2 pt-1">
                {service.links.map((link) => (
                  <li key={link.href}><Link href={link.href} className="inline-flex min-h-11 items-center text-sm text-accent-secondary underline underline-offset-4">{link.label}</Link></li>
                ))}
              </ul>
            </article>
          ))}
        </div>
        <div className="mt-8 rounded-xl border border-card-border p-5">
          <h2 className="text-xl font-semibold">Unsure what needs fixing?</h2>
          <p className="mt-1 text-muted">Tell us what happened. For appliance repair, we come to your home or business. Call before shipping electronics.</p>
          <div className="cta-group mt-4">
            <Button href={SITE.phoneHref}>Call {SITE.phone}</Button>
            <Button href="/start-repair" variant="secondary">Request a Repair</Button>
            <Button href={repairRequestHref(undefined, true)} variant="outline">Mail in a device</Button>
          </div>
        </div>
      </section>
      <section className="mx-auto max-w-6xl px-4 py-5"><Link href="/repair-answers" className="inline-flex min-h-11 items-center font-semibold text-accent underline">Repair questions, prices and diagnostic answers</Link></section>
      <RepairExpectations />
      <TestimonialsSection />
      <Section id="faq" title="Repair questions"><RepairPageFaq page="repairs" /></Section>
    </article>
  );
}
