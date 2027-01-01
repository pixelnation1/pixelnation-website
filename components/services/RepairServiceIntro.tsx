import { PriceFinder } from "@/components/home/PriceFinder";
import { RepairStatusLink } from "@/components/RepairStatusLink";
import Image from "next/image";
import Link from "next/link";
import { Breadcrumbs } from "@/components/seo/Breadcrumbs";
import { Button } from "@/components/ui/Button";
import { REPAIR_CATEGORIES } from "@/lib/repairs-page";
import { repairRequestHref } from "@/lib/repair-request";
import { repairBreadcrumbs } from "@/lib/seo/schema";
import { SITE } from "@/lib/site";

export function RepairServiceIntro({ category }: { category: keyof typeof REPAIR_CATEGORIES }) {
  const service = REPAIR_CATEGORIES[category];
  const lookup = category === "console-repair" || category === "phone-repair";
  return (
    <>
    <header className="border-b border-card-border bg-gradient-to-br from-accent-muted via-background to-card">
      <div className="mx-auto grid max-w-6xl items-center gap-6 px-4 py-7 sm:py-10 lg:grid-cols-[3fr_2fr]">
        <div>
          <Breadcrumbs items={repairBreadcrumbs(service.title, `/${category}`)} />
          <h1 className="text-3xl font-bold tracking-tight sm:text-5xl">{service.title} in Emporia</h1>
          <p className="mt-4 max-w-2xl text-lg text-muted">{service.description}</p>
          <div className="cta-group mt-5">
            <Button href={repairRequestHref(category)}>Request a Repair</Button>
            <Button href={SITE.phoneHref} variant="secondary">Call {SITE.phone}</Button>
            {category !== "appliance-repair" && <Button href={repairRequestHref(category, true)} variant="secondary">Mail in your device</Button>}
          </div>
          {lookup && <a href="#repair-prices" className="inline-flex min-h-11 items-center font-bold text-accent-secondary underline">Check prices by model ↓</a>}
          {category === "board-repair" && <a href="#pricing" className="inline-flex min-h-11 items-center font-bold text-accent-secondary underline">See starting prices ↓</a>}
          {category === "computer-repair" && <p className="mt-4 text-sm text-muted">For a PC or Mac estimate, include the model, symptoms and whether you need files recovered.</p>}
          {(lookup || category === "board-repair" || category === "computer-repair") && <p className="my-2 text-sm"><Link href="/#visit" className="underline">Drop off at 22 E. 5th Ave, Emporia, KS · Hours &amp; directions</Link></p>}
          <RepairStatusLink />
          <nav aria-label="Common repair questions" className="mt-3 flex flex-wrap gap-x-5">
            {service.links.map((link) => (
              <Link key={link.href} href={link.href} className="inline-flex min-h-11 items-center text-sm font-medium text-accent underline underline-offset-4">{link.label}</Link>
            ))}
          </nav>
        </div>
        <Image src={service.image} alt={service.imageAlt} width={640} height={400}
          sizes="(min-width: 1024px) 420px, 100vw" priority
          className="h-36 w-full rounded-2xl border border-card-border object-cover sm:h-52 lg:h-64" />
      </div>
    </header>
    {lookup && <section id="repair-prices" className="mx-auto max-w-6xl scroll-mt-32 px-4 py-8">
      <PriceFinder phone={category === "phone-repair"} />
    </section>}
    </>
  );
}
