import { ShopHoursToday } from "@/components/ShopHoursToday";
import { RepairStatusLink } from "@/components/RepairStatusLink";
import Image from "next/image";
import Link from "next/link";
import { Button } from "@/components/ui/Button";
import { PS5_HDMI_PHOTOS } from "@/lib/console-hdmi";
import { BOOK_REPAIR_HREF, repairRequestHref } from "@/lib/repair-request";
import { PS5_HDMI_PATH, SITE } from "@/lib/site";

export function HeroSection() {
  const photo = PS5_HDMI_PHOTOS[1];
  return (
    <section aria-labelledby="hero-heading" className="border-b border-card-border bg-gradient-to-br from-accent-muted via-background to-accent-secondary-muted">
      <div className="mx-auto grid max-w-6xl items-center gap-8 px-4 py-8 sm:py-12 lg:grid-cols-[1.3fr_1fr]">
        <div>
          <h1 id="hero-heading" className="text-4xl font-bold leading-tight tracking-tight sm:text-5xl">
            Phone, computer &amp; game console repair in Emporia
          </h1>
          <p className="mt-3 text-lg text-muted">From cracked screens to lost photos and PS5 HDMI ports, we do the repair work right here in our shop.</p>
          <div className="cta-group mt-5">
            <Button href={SITE.phoneHref}>Call {SITE.phone}</Button>
            <Button href={BOOK_REPAIR_HREF} variant="secondary">Request a Repair</Button>
          </div>
          <RepairStatusLink />
          <div id="visit" className="mt-6 scroll-mt-24">
            <p className="font-semibold">Walk-ins welcome during shop hours</p>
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
          </div>
        </div>
        <figure className="mx-auto w-full max-w-md">
          <Image src={photo.src} width={photo.width} height={photo.height} alt={photo.alt} sizes="(max-width: 480px) 95vw, 448px" className="w-full rounded-xl border border-card-border" />
          <figcaption className="mt-2 text-sm text-muted">From our bench · <Link className="text-accent underline" href={PS5_HDMI_PATH}>PS5 HDMI port replacement</Link></figcaption>
        </figure>
      </div>
    </section>
  );
}
