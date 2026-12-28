import { ResumeRepair } from "@/components/contact/RepairExtras";
import { PriceFinder } from "./PriceFinder";
import { ShopHoursToday } from "@/components/ShopHoursToday";
import { RepairStatusActions } from "@/components/RepairStatusLink";
import Image from "next/image";
import Link from "next/link";
import { repairGroups } from "@/components/services/RepairFinder";
import { RepairPhotos } from "@/components/home/RepairPhotos";
import { RepairPromises } from "@/components/services/RepairPromises";
import { TestimonialsSection } from "@/components/seo/local/TestimonialsSection";
import { BOOK_REPAIR_HREF, repairRequestHref } from "@/lib/repair-request";
import { SITE } from "@/lib/site";

export function HeroSection() {
  return (
    <>
      <section id="find-a-repair" aria-labelledby="hero-heading" className="scroll-mt-24 bg-gradient-to-b from-accent-secondary-muted to-background">
        <div className="mx-auto max-w-6xl px-4 py-7 text-center sm:py-12">
          <p className="text-sm font-semibold text-accent-secondary">Phone, computer &amp; console repair in Emporia, KS</p>
          <h1 id="hero-heading" className="mt-2 text-4xl font-bold tracking-tight sm:text-6xl">
            What needs fixing?
          </h1>
          <p className="mt-3 text-muted sm:text-lg">
            Choose a service to check pricing or <a href={SITE.phoneHref} className="whitespace-nowrap font-semibold text-accent underline underline-offset-4">call {SITE.phone}</a>.
          </p>
          <ResumeRepair />
          <PriceFinder />
          <div className="mt-6 grid grid-cols-2 gap-3 text-left sm:mt-8 sm:gap-5 lg:grid-cols-3">
            {repairGroups.map(({ title, service, image, symptom }) => (
              <div key={service} className="flex flex-col overflow-hidden rounded-2xl border border-white/15 bg-card shadow-md hover:border-accent-secondary">
                <a
                  href={service === "data-recovery" ? "/data-recovery" : `/start-repair?category=${service}`}
                  aria-label={service === "data-recovery" ? "Data recovery center" : `${title} — Start repair`}
                  className="group flex-1 focus-visible:outline-offset-[-3px]"
                >
                  <Image
                    src={`/images/repair-photos/${image}.webp`}
                    alt=""
                    width={540}
                    height={330}
                    sizes="(min-width: 1152px) 265px, (min-width: 1024px) 24vw, 48vw"
                    className="aspect-[1.65] w-full object-cover"
                  />
                  <div className="px-3 pt-3 sm:px-5 sm:pt-5">
                    <h2 className="text-base font-bold tracking-tight sm:text-xl">{title}</h2>
                    <p className="mt-1 hidden text-sm text-muted sm:block">{symptom}</p>
                    <span className="inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-accent group-hover:underline">
                      {service === "data-recovery" ? "Recovery options" : "Start repair"} <span aria-hidden="true">→</span>
                    </span>
                  </div>
                </a>
                <Link href={service === "data-recovery" ? repairRequestHref("data-recovery") : `/${service}`} className="mx-3 flex min-h-11 items-center border-t border-white/15 text-sm text-muted hover:underline sm:mx-5" aria-label={service === "data-recovery" ? "Request data recovery" : `${title} service details`}>
                  {service === "data-recovery" ? "Request recovery" : "Service details"}
                </Link>
              </div>
            ))}
          </div>
          <nav aria-label="More repair options" className="mt-4 flex flex-wrap justify-center gap-x-6 text-sm font-medium text-accent underline underline-offset-4">
            <Link className="py-3" href={BOOK_REPAIR_HREF}>Other device or issue</Link>
            <Link className="py-3" href="/repairs">All repair services</Link>
            <Link className="py-3" href="/mail-in-repair">Nationwide mail-in repair</Link>
            <Link className="py-3" href="/repair-partners">For repair shops</Link>
            <Link className="py-3" href="#visit">Hours &amp; directions</Link>
            <a className="py-3" href="#track-repair">Track a repair</a>
            <Link className="py-3" href="#reviews">Customer reviews</Link>
          </nav>
        </div>
      </section>
      <RepairPromises />
      <section aria-label="PixelNation Collector Hub" className="mx-auto max-w-6xl px-4 py-6">
        <Link href="/collector-hub" className="grid overflow-hidden rounded-3xl border border-cyan-300/30 bg-[#10052b] text-white transition hover:border-cyan-300 sm:grid-cols-[42%_1fr] sm:items-center">
          <img src="/collector-hub-beta.jpg" width="1200" height="630" alt="Collector Hub beta" className="w-full" />
          <div className="p-6 sm:p-8"><p className="text-xs font-bold uppercase tracking-widest text-teal-300">Collector Hub · Beta</p>
          <h2 className="mt-2 text-2xl font-bold sm:text-3xl">What’s missing from your binder?</h2>
          <p className="mt-2 text-slate-200">Explore PixelDex, track your cards and look for local trades in Emporia.</p>
          <span className="mt-4 inline-block rounded-xl bg-teal-200 px-5 py-3 font-bold text-slate-950">Explore Collector Hub →</span></div>
        </Link>
      </section>
      <section aria-label="About our repair experience" className="border-b border-card-border">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-x-6 gap-y-1 px-4 py-5">
          <div>
            <h2 className="font-bold">20+ years of repair and technical service experience</h2>
            <p className="mt-1 text-sm text-muted">Independent shop. Hands-on board-level expertise. Founder-led training.</p>
          </div>
          <div className="flex flex-wrap gap-x-5 text-sm font-semibold text-accent">
            <Link href="/about#founder" className="inline-flex min-h-11 items-center underline underline-offset-4">Meet our founder</Link>
            <Link href="/why-choose-pixelnation" className="inline-flex min-h-11 items-center underline underline-offset-4">Why choose us?</Link>
            <Link href="/repair-standards" className="inline-flex min-h-11 items-center underline underline-offset-4">Repair &amp; warranty standards</Link>
          </div>
        </div>
      </section>
      <RepairPhotos />
      <TestimonialsSection />
      <section aria-labelledby="shop-more" className="border-b border-white/15">
        <div className="mx-auto max-w-6xl px-4 py-9">
          <h2 id="shop-more" className="text-2xl font-bold">More at PixelNation</h2>
          <div className="mt-5 grid gap-4 md:grid-cols-3">
            {[
              ["/3d-printing", "3D Print Lab", "Request a custom print or browse deck boxes and life counters for local pickup.", "Explore prints"],
              ["/training-courses#schedule", "Repair Academy", "Learn microsoldering and board repair at your own bench in a class of up to six.", "View dates and tuition"],
              ["/tcg", "Trading cards", "Ask about sealed Pokémon and Magic products for pickup in Emporia.", "Check preorder options"],
            ].map(([href, title, description, action]) => (
              <Link key={href} href={href} className="flex flex-col rounded-2xl border border-white/15 bg-card p-5 hover:border-accent">
                <h3 className="text-lg font-bold">{title}</h3>
                <p className="my-3 flex-1 text-sm leading-relaxed text-muted">{description}</p>
                <span className="font-semibold text-accent">{action} →</span>
              </Link>
            ))}
          </div>
        </div>
      </section>
      <section id="visit" aria-labelledby="visit-heading" className="scroll-mt-24 border-b border-white/15">
        <div className="mx-auto grid max-w-6xl items-center gap-8 px-4 py-8 sm:py-12 lg:grid-cols-2">
          <div>
            <h2 id="visit-heading" className="text-2xl font-bold tracking-tight sm:text-3xl">Visit our Emporia shop</h2>
            <p className="mt-3 font-semibold">Walk-ins welcome during shop hours</p>
            <address className="mt-1 not-italic">{SITE.address.singleLine}</address>
            <ShopHoursToday />
            <div className="flex flex-wrap items-start gap-x-5 text-sm">
              <a className="inline-flex min-h-11 items-center text-accent underline" href={SITE.maps.directionsUrl}>Get directions</a>
              <details>
                <summary className="cursor-pointer py-3 font-medium text-accent">Shop hours</summary>
                <dl>{SITE.businessHours.map(({ days, display }) => (
                  <div key={days} className="flex justify-between gap-4 py-1"><dt>{days}</dt><dd>{display}</dd></div>
                ))}</dl>
              </details>
              <Link className="inline-flex min-h-11 items-center text-accent underline" href={repairRequestHref(undefined, true)}>Mail in a device</Link>
            </div>
            <p className="text-sm text-muted">Need <Link href="/appliance-repair" className="text-accent underline">appliance repair</Link>? We come to you.</p>
          </div>
          <div id="track-repair" className="scroll-mt-24 rounded-2xl border border-white/15 bg-card p-5 sm:p-7">
            <h2 className="text-xl font-bold">Track your repair</h2>
            <RepairStatusActions />
          </div>
        </div>
      </section>
    </>
  );
}
