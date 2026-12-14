import { ShopHoursToday } from "@/components/ShopHoursToday";
import { RepairStatusLink } from "@/components/RepairStatusLink";
import Image from "next/image";
import Link from "next/link";
import { repairGroups } from "@/components/services/RepairFinder";
import { PS5_HDMI_PHOTOS } from "@/lib/console-hdmi";
import { BOOK_REPAIR_HREF, repairRequestHref } from "@/lib/repair-request";
import { PS5_HDMI_PATH, SITE } from "@/lib/site";

export function HeroSection() {
  const photo = PS5_HDMI_PHOTOS[1];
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
          <div className="mt-6 grid grid-cols-2 gap-3 text-left sm:mt-8 sm:gap-5 lg:grid-cols-4">
            {repairGroups.map(({ title, service, image, symptom }) => (
              <div key={service} className="flex flex-col overflow-hidden rounded-2xl border border-white/15 bg-card shadow-md hover:border-accent-secondary">
                <a
                  href={`/start-repair?category=${service}`}
                  aria-label={`${title} — Start repair`}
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
                      Start repair <span aria-hidden="true">→</span>
                    </span>
                  </div>
                </a>
                <Link href={`/${service}`} className="mx-3 flex min-h-11 items-center border-t border-white/15 text-sm text-muted hover:underline sm:mx-5" aria-label={`${title} service details`}>
                  Service details
                </Link>
              </div>
            ))}
          </div>
          <nav aria-label="More repair options" className="mt-4 flex flex-wrap justify-center gap-x-6 text-sm font-medium text-accent underline underline-offset-4">
            <Link className="py-3" href={BOOK_REPAIR_HREF}>Other device or issue</Link>
            <Link className="py-3" href="/repairs">All repair services</Link>
            <Link className="py-3" href="#visit">Hours &amp; directions</Link>
          </nav>
        </div>
      </section>
      <section id="visit" aria-labelledby="visit-heading" className="scroll-mt-24 border-y border-white/15 bg-card">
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
            <RepairStatusLink />
            <p className="mt-3 text-sm text-muted">
              Please call before bringing in an <Link href="/appliance-repair" className="text-accent underline">appliance</Link>.
            </p>
          </div>
          <figure className="mx-auto w-full max-w-md">
            <Image src={photo.src} width={photo.width} height={photo.height} alt={photo.alt} sizes="(max-width: 480px) 95vw, 448px" className="w-full rounded-xl border border-card-border" />
            <figcaption className="mt-2 text-sm text-muted">From our bench · <Link className="text-accent underline" href={PS5_HDMI_PATH}>PS5 HDMI port replacement</Link></figcaption>
          </figure>
        </div>
      </section>
    </>
  );
}
