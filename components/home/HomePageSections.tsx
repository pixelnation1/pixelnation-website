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
import { HERO_ANSWER, HERO_HEADLINE, HERO_SUPPORT } from "@/lib/homepage";
import { SITE } from "@/lib/site";

const featured = [
  "phone-repair",
  "console-repair",
  "computer-repair",
  "board-repair",
  "data-recovery",
  "appliance-repair",
].map((service) =>
  service === "board-repair"
    ? {
        title: "Board repair",
        service,
        image: "circuit-board-soldering",
        symptom: "Microsoldering, damaged ports and power faults",
      }
    : repairGroups.find((g) => g.service === service)!,
);

function StartHere() {
  return (
    <section aria-labelledby="hero-heading" className="pn-intro relative isolate overflow-hidden">
      <div className="absolute inset-y-0 right-0 -z-20 w-full md:w-[64%]">
        <Image
          src="/images/repair-photos/phone-disassembly.webp"
          alt=""
          fill
          sizes="(min-width: 768px) 64vw, 100vw"
          fetchPriority="high"
          loading="eager"
          className="pn-bench object-cover"
        />
      </div>
      <div className="mx-auto max-w-7xl px-5 py-9 sm:px-8 sm:py-14 lg:py-16">
        <div className="max-w-[42rem]">
          <p className="flex items-center gap-2 text-[10px] font-bold uppercase tracking-[.085em] min-[360px]:text-[11px] sm:tracking-[.13em] text-accent-secondary sm:text-xs">
            <span aria-hidden="true" className="h-[2px] w-6 bg-accent-secondary" />
            Emporia, KS · Nationwide mail-in
          </p>
          <h1
            id="hero-heading"
            className="mt-4 text-[clamp(1.625rem,7.7vw,3rem)] font-extrabold leading-[1.06] tracking-[-.045em] sm:text-[clamp(2.75rem,5vw,3.75rem)]"
          >
            {HERO_HEADLINE} <span className="block text-accent">{HERO_ANSWER}</span>
          </h1>
          <p className="mt-4 max-w-[32rem] text-base leading-relaxed text-slate-100 sm:text-lg">
            {HERO_SUPPORT}
          </p>
          <div className="mt-6 flex flex-col gap-3 min-[480px]:flex-row">
            <Link
              href="/start-repair"
              className="inline-flex min-h-[52px] items-center justify-center gap-2.5 rounded-xl bg-accent px-5 font-bold text-background transition-colors hover:bg-accent-hover"
            >
              <svg
                aria-hidden="true"
                width="20"
                height="20"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
              >
                <path d="M20 10c0 5-8 12-8 12s-8-7-8-12a8 8 0 1 1 16 0Z" />
                <circle cx="12" cy="10" r="3" />
              </svg>
              Start Local Repair
            </Link>
            <Link
              href="/mail-in-repair"
              className="inline-flex min-h-[52px] items-center justify-center gap-2.5 rounded-xl border border-accent-secondary bg-background/80 px-5 font-bold text-white transition-colors hover:bg-card"
            >
              <svg
                aria-hidden="true"
                width="21"
                height="21"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.7"
                strokeLinejoin="round"
                className="text-accent-secondary"
              >
                <path d="m12 2 9 5v10l-9 5-9-5V7ZM3 7l9 5 9-5m-9 5v10M7.5 4.5l9 5v4" />
              </svg>
              Mail In Your Device
            </Link>
          </div>
          <div className="mt-3 flex flex-wrap gap-x-5 text-sm font-bold text-accent-secondary">
            <Link href="/tcg" className="inline-flex min-h-11 items-center hover:underline">Shop trading cards →</Link>
            <Link href="/gaming" className="inline-flex min-h-11 items-center hover:underline">Gaming &amp; events →</Link>
          </div>
          <div className="mt-3 flex flex-wrap items-center gap-x-5 text-sm font-semibold text-muted lg:hidden">
            <a href="#visit" className="inline-flex min-h-11 items-center hover:text-white hover:underline">
              Hours &amp; directions
            </a>
            <a
              href={SITE.phoneHref}
              className="inline-flex min-h-11 items-center hover:text-white hover:underline"
            >
              Call {SITE.phone}
            </a>
          </div>
          <div className="mt-4 hidden min-h-10 items-center gap-5 text-sm font-medium text-muted lg:flex">
            <span className="inline-flex items-center gap-2">
              <svg
                aria-hidden="true"
                width="18"
                height="18"
                viewBox="0 0 24 24"
                stroke="currentColor"
                strokeWidth="1.8"
                fill="none"
                className="text-accent-secondary"
              >
                <path d="M12 2 4 5v6q0 7 8 11 8-4 8-11V5ZM8 12l3 3 5-6" />
              </svg>
              20+ years of repair experience
            </span>
            <a
              href="#reviews"
              className="inline-flex min-h-11 items-center gap-1 underline underline-offset-4 hover:text-white"
            >
              Customer reviews
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}

export function HeroSection() {
  return (
    <>
      <StartHere />
      <section
        id="find-a-repair"
        aria-label="Find a repair"
        className="scroll-mt-28 border-y border-white/15 bg-card"
      >
        <div className="mx-auto max-w-7xl px-5 py-6 sm:px-8 sm:py-8">
          <ResumeRepair />
          <PriceFinder />
        </div>
      </section>
      <section aria-labelledby="devices-heading" className="mx-auto max-w-7xl px-5 py-8 sm:px-8 sm:py-12">
        <div className="flex flex-wrap items-center justify-between gap-x-4">
          <h2 id="devices-heading" className="text-2xl font-bold tracking-tight sm:text-3xl">
            What needs fixing?
          </h2>
          <Link
            className="inline-flex min-h-11 items-center text-sm font-semibold text-accent-secondary hover:underline"
            href="/repairs"
          >
            All repair services →
          </Link>
        </div>
        <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3 lg:gap-4">
          {featured.map(({ title, service, image, symptom }) => {
            const onsite = service === "appliance-repair";
            const custom = service === "data-recovery" || service === "board-repair";
            const start = custom || onsite ? repairRequestHref(service) : "/start-repair?category=" + service;
            return (
              <article
                key={service}
                className="flex min-w-0 overflow-hidden rounded-2xl border border-white/15 bg-card"
              >
                <div className="relative w-[29%] shrink-0 bg-background">
                  <Image
                    src={`/images/repair-photos/${image}.webp`}
                    alt=""
                    fill
                    sizes="(min-width: 1024px) 116px, (min-width:640px) 15vw, 28vw"
                    className="object-cover"
                  />
                </div>
                <div className="flex flex-1 flex-col px-4 pb-1 pt-4">
                  <h3 className="text-lg font-bold leading-tight">
                    <Link href={`/${service}`} className="hover:underline">
                      {title}
                    </Link>
                  </h3>
                  <p className="mt-1 flex-1 text-sm leading-relaxed text-muted">
                    {onsite ? "On-site visits for washers, dryers, refrigerators and more" : symptom}
                  </p>
                  <div className="flex flex-wrap gap-x-4 text-sm font-semibold">
                    <Link
                      href={start}
                      className="inline-flex min-h-11 items-center text-accent hover:underline"
                      aria-label={title + " — " + (onsite ? "Request a visit" : "Start repair")}
                    >
                      {onsite ? "Request a visit" : "Start repair"} →
                    </Link>
                    <Link
                      href={`/${service}`}
                      aria-label={title + " details"}
                      className="inline-flex min-h-11 items-center text-muted hover:underline"
                    >
                      Details
                    </Link>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
        <nav
          aria-label="More repair options"
          className="mt-4 flex flex-wrap items-center gap-x-6 text-sm font-semibold text-accent-secondary"
        >
          <Link className="py-3 hover:underline" href="/mobile-software-repair/request">
            Request Android software repair
          </Link>
          <Link className="py-3 hover:underline" href={BOOK_REPAIR_HREF}>
            Other device or issue
          </Link>
          <Link className="py-3 hover:underline" href="/repair-partners">
            For repair shops
          </Link>
        </nav>
      </section>
      <section
        aria-labelledby="nationwide-heading"
        className="border-t border-white/10 bg-gradient-to-br from-card to-background"
      >
        <div className="mx-auto grid max-w-7xl gap-6 px-5 py-9 sm:px-8 sm:py-12 md:grid-cols-2 md:items-center md:gap-14">
          <div>
            <p className="text-xs font-bold uppercase tracking-widest text-accent-secondary">
              Nationwide mail-in repair
            </p>
            <h2 id="nationwide-heading" className="mt-2 text-3xl font-bold tracking-tight">
              Too far to drive to Emporia?
            </h2>
            <p className="mt-3 leading-relaxed text-muted">
              Tell us what happened and save your private repair link. Wait for shipping approval, then print
              the latest packing slip and put it inside the box. Postage is separate.
            </p>
            <a
              href="/mail-in-repair"
              className="mt-4 inline-flex min-h-11 items-center font-bold text-accent hover:underline"
            >
              How mail-in repair works →
            </a>
          </div>
          <div>
            <h3 className="font-semibold">Start a mail-in request</h3>
            <ul className="mt-2 divide-y divide-white/15 border-y border-white/15">
              {[
                ["ps5-hdmi-repair", "PS5 HDMI port replacement"],
                ["xbox-repair", "Xbox Series X/S HDMI repair"],
                ["board-repair", "Microsoldering & board repair"],
                ["data-recovery", "Data recovery"],
              ].map(([code, title]) => (
                <li key={code}>
                  <Link
                    href={repairRequestHref(code, true)}
                    className="flex min-h-12 items-center justify-between gap-2 py-2 text-sm font-medium hover:text-accent-secondary"
                  >
                    {title}
                    <span aria-hidden="true" className="text-accent-secondary">
                      →
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>
      <RepairPromises />
      <section aria-label="About our repair experience" className="border-b border-card-border">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-x-6 gap-y-1 px-4 py-5">
          <div>
            <h2 className="font-bold">20+ years of repair and technical service experience</h2>
            <p className="mt-1 text-sm text-muted">
              Independent shop. Hands-on board-level expertise. Founder-led training.
            </p>
          </div>
          <div className="flex flex-wrap gap-x-5 text-sm font-semibold text-accent">
            <Link
              href="/about#founder"
              className="inline-flex min-h-11 items-center underline underline-offset-4"
            >
              Meet our founder
            </Link>
            <a href="#reviews" className="inline-flex min-h-11 items-center underline underline-offset-4">
              Customer reviews
            </a>
            <Link
              href="/why-choose-pixelnation"
              className="inline-flex min-h-11 items-center underline underline-offset-4"
            >
              Why choose us?
            </Link>
            <Link
              href="/repair-standards"
              className="inline-flex min-h-11 items-center underline underline-offset-4"
            >
              Repair &amp; warranty standards
            </Link>
          </div>
        </div>
      </section>
      <RepairPhotos />
      <TestimonialsSection />
      <section className="mx-auto max-w-6xl px-4 pt-8">
        <h2 className="text-2xl font-bold text-white">Play Magic and trade Pokémon cards in Emporia</h2>
        <p className="mt-2 text-slate-300">Bring a deck to Friday Night Magic, meet other collectors at Pokémon Trade Night or ask us about selling your collection.</p>
        <Link className="inline-flex min-h-11 items-center font-bold text-accent-secondary hover:underline" href="/gaming#events">See the in-store gaming calendar →</Link>
      </section>
      <section aria-label="PixelNation Collector Hub" className="mx-auto max-w-6xl px-4 py-6">
        <Link
          href="/collector-hub"
          className="grid overflow-hidden rounded-3xl border border-cyan-300/30 bg-[#10052b] text-white transition hover:border-cyan-300 sm:grid-cols-[42%_1fr] sm:items-center"
        >
          <Image
            src="/collector-hub-beta.jpg"
            width={1200}
            height={630}
            sizes="(min-width:768px) 460px, 96vw"
            alt=""
            className="w-full"
          />
          <div className="p-6 sm:p-8">
            <p className="text-xs font-bold uppercase tracking-widest text-teal-300">Collector Hub · Beta</p>
            <h2 className="mt-2 text-2xl font-bold sm:text-3xl">What’s missing from your binder?</h2>
            <p className="mt-2 text-slate-200">
              Explore PixelDex, track your cards and look for local trades in Emporia.
            </p>
            <span className="mt-4 inline-block rounded-xl bg-teal-200 px-5 py-3 font-bold text-slate-950">
              Explore Collector Hub →
            </span>
          </div>
        </Link>
      </section>
      <section aria-labelledby="shop-more" className="border-b border-white/15">
        <div className="mx-auto max-w-6xl px-4 py-9">
          <h2 id="shop-more" className="text-2xl font-bold">
            More at PixelNation
          </h2>
          <div className="mt-5 grid gap-4 md:grid-cols-3">
            {[
              [
                "/3d-printing",
                "3D Print Lab",
                "Request a custom print or browse deck boxes and life counters for local pickup.",
                "Explore prints",
              ],
              [
                "/training-courses#schedule",
                "Repair Academy",
                "Learn microsoldering and board repair at your own bench in a class of up to six.",
                "View dates and tuition",
              ],
              [
                "/tcg",
                "Trading cards",
                "Browse sealed products, singles and custom deck boxes for pickup in Emporia.",
                "Browse the card shop",
              ],
            ].map(([href, title, description, action]) => (
              <Link
                key={href}
                href={href}
                className="flex flex-col rounded-2xl border border-white/15 bg-card p-5 hover:border-accent"
              >
                <h3 className="text-lg font-bold">{title}</h3>
                <p className="my-3 flex-1 text-sm leading-relaxed text-muted">{description}</p>
                <span className="font-semibold text-accent">{action} →</span>
              </Link>
            ))}
          </div>
        </div>
      </section>
      <section id="visit" aria-labelledby="visit-heading" className="scroll-mt-28 border-b border-white/15">
        <div className="mx-auto grid max-w-6xl items-center gap-8 px-4 py-8 sm:py-12 lg:grid-cols-2">
          <div>
            <h2 id="visit-heading" className="text-2xl font-bold tracking-tight sm:text-3xl">
              Visit our Emporia shop
            </h2>
            <p className="mt-3 font-semibold">Walk-ins welcome during shop hours</p>
            <address className="mt-1 not-italic">{SITE.address.singleLine}</address>
            <ShopHoursToday />
            <div className="flex flex-wrap items-start gap-x-5 text-sm">
              <a
                className="inline-flex min-h-11 items-center text-accent underline"
                href={SITE.maps.directionsUrl}
              >
                Get directions
              </a>
              <details>
                <summary className="cursor-pointer py-3 font-medium text-accent">Shop hours</summary>
                <dl>
                  {SITE.businessHours.map(({ days, display }) => (
                    <div key={days} className="flex justify-between gap-4 py-1">
                      <dt>{days}</dt>
                      <dd>{display}</dd>
                    </div>
                  ))}
                </dl>
              </details>
              <Link
                className="inline-flex min-h-11 items-center text-accent underline"
                href={repairRequestHref(undefined, true)}
              >
                Mail in a device
              </Link>
            </div>
            <p className="text-sm text-muted">
              Need{" "}
              <Link href="/appliance-repair" className="text-accent underline">
                appliance repair
              </Link>
              ? We come to you.
            </p>
          </div>
          <div
            id="track-repair"
            className="scroll-mt-28 rounded-2xl border border-white/15 bg-card p-5 sm:p-7"
          >
            <h2 className="text-xl font-bold">Track your repair</h2>
            <a
              href="/mail-in-repair#track-mail-in"
              className="my-4 flex min-h-12 items-center justify-between gap-2 rounded-xl border border-accent-secondary/40 p-3 font-semibold text-accent-secondary hover:underline"
            >
              Mail-in timeline &amp; printable form <span aria-hidden="true">→</span>
            </a>
            <h3 className="border-t border-white/15 pt-4 font-semibold">
              In-store repair or appliance work order
            </h3>
            <RepairStatusActions />
          </div>
        </div>
      </section>
    </>
  );
}
