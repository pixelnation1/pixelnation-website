import Image from "next/image";
import Link from "next/link";
import { RepairStatusLink } from "@/components/RepairStatusLink";
import { ApplianceRepairStructuredData } from "@/components/services/ApplianceRepairStructuredData";
import { Button } from "@/components/ui/Button";
import { Breadcrumbs } from "@/components/seo/Breadcrumbs";
import { FaqSection } from "@/components/faq/FaqSection";
import { APPLIANCE_REPAIR_METADATA, APPLIANCE_FAQ } from "@/lib/appliance-repair";
import { APPLIANCE_SERVICES, APPLIANCE_SERVICE_CALL, APPLIANCE_SERVICE_FEE_COPY, applianceRequestHref } from "@/lib/appliance-services";
import { createPageMetadataFromLegacy } from "@/lib/seo/metadata";
import { repairBreadcrumbs } from "@/lib/seo/schema";
import { SITE } from "@/lib/site";

export const metadata = createPageMetadataFromLegacy(APPLIANCE_REPAIR_METADATA);

export default function ApplianceRepairPage() {
  return (
    <article>
      <ApplianceRepairStructuredData />
      <header className="border-b border-card-border bg-gradient-to-br from-accent-muted via-background to-card">
        <div className="mx-auto grid max-w-6xl items-center gap-6 px-4 py-8 sm:py-12 lg:grid-cols-[3fr_2fr]">
          <div>
            <Breadcrumbs items={repairBreadcrumbs("Appliance Repair", "/appliance-repair")} />
            <h1 className="text-3xl font-bold tracking-tight sm:text-5xl">Appliance Repair in Emporia, KS</h1>
            <p className="mt-4 max-w-2xl text-lg leading-relaxed text-muted">Refrigerator not cooling? Dryer not heating? We come to your home or business to diagnose mechanical and electronic appliance problems, explain your options and confirm repair costs before work begins.</p>
            <div className="mt-5 flex items-center gap-3"><span className="text-3xl font-bold text-accent">${APPLIANCE_SERVICE_CALL}</span><span className="text-sm text-muted">On-site service call<br />Parts and repair labor quoted separately</span></div>
            <div className="cta-group mt-5"><Button href={applianceRequestHref()}>Request appliance service</Button><Button href={SITE.phoneHref} variant="secondary">Call {SITE.phone}</Button></div>
            <RepairStatusLink appliance />
          </div>
          <Image src="/images/repair-photos/appliance-technician.webp" alt="Technician inspecting an opened appliance" width={640} height={420} priority sizes="(min-width: 1024px) 420px, 92vw" className="aspect-[16/10] w-full rounded-2xl border border-card-border object-cover" />
        </div>
      </header>
      <div className="mx-auto max-w-6xl space-y-10 px-4 py-8 sm:py-12">
        <section id="appliances" className="scroll-mt-24">
          <h2 className="text-2xl font-bold tracking-tight sm:text-3xl">What needs fixing?</h2>
          <p className="mt-2 text-muted">Choose your appliance to see common problems and request service.</p>
          <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {APPLIANCE_SERVICES.map(item => (
              <Link key={item.slug} href={"/appliance-repair/" + item.slug} className="group flex min-h-28 items-center justify-between gap-3 rounded-xl border border-card-border bg-card p-5 transition hover:border-accent-secondary">
                <div><h3 className="font-semibold group-hover:text-accent">{item.name} repair</h3><p className="mt-2 text-sm leading-relaxed text-muted">{item.description}</p></div><span className="shrink-0 text-xl text-accent" aria-hidden>→</span>
              </Link>
            ))}
          </div>
        </section>
        <section id="common-problems" className="grid gap-5 sm:grid-cols-[1fr_1fr]">
          <div className="rounded-2xl border border-card-border bg-card p-6"><h2 className="text-2xl font-bold">How appliance service works</h2><ol className="mt-4 list-decimal space-y-3 pl-5 text-muted"><li>Select the appliance, describe the symptoms and provide your service address.</li><li>We confirm availability, the service location and a preferred time.</li><li>We come to you, diagnose the problem and discuss repair costs.</li><li>Once you approve, we arrange the repair and verification.</li></ol></div>
          <div className="rounded-2xl border border-card-border bg-background p-6"><h2 className="text-2xl font-bold">Service-call pricing</h2><p className="mt-3 text-3xl font-bold text-accent">${APPLIANCE_SERVICE_CALL}</p><p className="mt-3 leading-relaxed text-muted">{APPLIANCE_SERVICE_FEE_COPY}</p><p className="mt-3 text-sm text-muted">All appliance repairs are handled at your location; please do not bring appliances to the shop. Service outside Emporia is subject to confirmation.</p><div className="mt-5"><Button href={applianceRequestHref()}>Request a service call</Button></div></div>
        </section>
        <FaqSection id="appliance-repair-faq" title="Appliance repair questions" items={APPLIANCE_FAQ} initialVisible={4} />
      </div>
    </article>
  );
}
