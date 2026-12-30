import { ShopHoursToday } from "@/components/ShopHoursToday";
import { PS5_HDMI_QUOTE, PS5_DROP_OFF } from "@/lib/console-hdmi";
import type { ReactNode } from "react";
import Image from "next/image";
import Link from "next/link";

import { FaqSection } from "@/components/faq/FaqSection";
import { Section } from "@/components/Section";
import { Button } from "@/components/ui/Button";
import {
  pageHeroGrid,
  pageHeroImageBox,
  pageHeroMedia,
  pageHeroSection,
  pageHeroTitle,
} from "@/components/layout/responsive";
import { InternalLinksHub, type HubLink } from "@/components/seo/local/InternalLinksHub";
import { LocalStructuredData } from "@/components/seo/local/LocalStructuredData";
import { MailInSection } from "@/components/seo/local/MailInSection";
import { NearbyAreas } from "@/components/seo/local/NearbyAreas";
import { QuickAnswers } from "@/components/seo/local/QuickAnswers";
import { SeoBreadcrumbs } from "@/components/seo/local/SeoBreadcrumbs";
import { SeoFinalCta } from "@/components/seo/local/SeoFinalCta";
import { TestimonialsSection } from "@/components/seo/local/TestimonialsSection";
import { TrustSignals } from "@/components/seo/local/TrustSignals";
import type { CityData } from "@/lib/locations/cities";
import type { ServiceData } from "@/lib/locations/services";
import type { LocalizedPageContent } from "@/lib/locations/content";
import type { BreadcrumbItem } from "@/lib/seo/types";
import { repairRequestHref } from "@/lib/repair-request";
import { SITE } from "@/lib/site";
import { getMailInSpecialty } from "@/lib/seo/mail-in-specialties";

type LocalSeoPageProps = {
  content: LocalizedPageContent;
  breadcrumbs: readonly BreadcrumbItem[];
  city?: CityData;
  service?: ServiceData;
  image: string;
  imageAlt: string;
  primaryLinks: readonly HubLink[];
  secondaryLinks?: readonly HubLink[];
  secondaryLinksTitle?: string;
  knowledgeLinks?: readonly HubLink[];
  showMailIn?: boolean;
  showNearby?: boolean;
  children?: ReactNode;
};

export function LocalSeoPage({
  content,
  breadcrumbs,
  city,
  service,
  image,
  imageAlt,
  primaryLinks,
  secondaryLinks,
  secondaryLinksTitle = "More repair services",
  knowledgeLinks,
  showMailIn = true,
  showNearby = true,
  children,
}: LocalSeoPageProps) {
  const areaServed = city
    ? { cityName: city.name, stateName: city.state }
    : { cityName: SITE.address.city, stateName: "Kansas" };

  const schemaService = service
    ? {
        name: content.h1,
        serviceType: service.serviceType,
        description: content.intro,
        path: content.path,
        areaServed,
        offers: service.capabilities.slice(0, 4).map((cap) => ({
          name: cap,
          description: cap,
        })),
      }
    : undefined;

  const specialty = service && getMailInSpecialty(service.slug);
  const regional = Boolean(city && !city.isPrimaryLocation);
  const schemaFaqs = content.faqs;

  return (
    <article>
      <LocalStructuredData
        breadcrumbs={breadcrumbs}
        faqs={schemaFaqs}
        areaServed={areaServed}
        keywords={service?.keywords ?? city?.geoKeywords}
        service={schemaService}
      />

      <section
        className={pageHeroSection}
        aria-labelledby="local-seo-heading"
      >
        <div className={pageHeroGrid}>
          <div className="min-w-0 order-1">
            <SeoBreadcrumbs items={breadcrumbs} />
            <p className="mb-2 text-sm font-semibold uppercase tracking-wide text-accent">
              {content.eyebrow}
            </p>
            <h1 id="local-seo-heading" className={pageHeroTitle}>
              {content.h1}
            </h1>
            <p className="mt-4 text-lg leading-relaxed text-muted">{content.intro}</p>
            {!regional && service?.slug === "ps5-hdmi-repair" && (
              <div className="mt-4 rounded-xl border border-card-border bg-card p-4">
                <p className="font-semibold">{PS5_HDMI_QUOTE}</p>
                <p className="mt-1 text-sm">{PS5_DROP_OFF}</p>
                <ShopHoursToday />
                <a href={SITE.maps.directionsUrl} className="inline-flex min-h-11 items-center text-sm text-accent underline">Directions to {SITE.address.streetLine1}, Emporia</a>
              </div>
            )}
            {regional && <p className="mt-4 rounded-xl border border-card-border bg-card p-4 text-sm">Our only physical shop is at {SITE.address.singleLine}. There is no PixelNation branch in {city?.name}. Request approval before shipping; postage is separate.</p>}
            <ul className="mt-6 space-y-2 text-sm text-muted">
              {content.heroBullets.map((item) => (
                <li key={item} className="flex gap-2">
                  <span
                    className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-accent"
                    aria-hidden
                  />
                  {item}
                </li>
              ))}
            </ul>
            <div className="cta-group mt-8">
              <Button href={repairRequestHref(service?.slug, regional)}>{regional ? "Start a Mail-in Request" : "Request a Repair Estimate"}</Button>
              <Button href={SITE.phoneHref} variant="secondary" external>
                Call {SITE.phone}
              </Button>
            </div>
            {specialty && <p className="mt-4 text-sm"><Link className="text-accent underline" href={"/mail-in-repair/"+specialty.slug}>Nationwide {specialty.title.toLowerCase()} details</Link></p>}
            {service?.canonicalPath ? (
              <p className="mt-4 text-sm text-muted">
                Also see our{" "}
                <Link href={service.canonicalPath} className="text-accent hover:underline">
                  {service.name} overview
                </Link>
                .
              </p>
            ) : null}
          </div>
          <div className={pageHeroMedia}>
            <div className={pageHeroImageBox}>
              <Image
                src={image}
                alt={imageAlt}
                fill
                className="object-contain object-center"
                sizes="(max-width: 1024px) 100vw, 50vw"
                priority
              />
            </div>
          </div>
        </div>
      </section>

      <QuickAnswers items={content.quickAnswers} />
      <div className="mx-auto max-w-6xl px-4 py-3"><Link href="/repair-answers#local-and-mail-in" className="inline-flex min-h-11 items-center text-accent underline">Local and mail-in repair questions</Link></div>
      {children}

      <Section
        id="why-pixelnation"
        title={content.sections.whyTitle}
        subtitle="Diagnostics-first repair with clear communication."
      >
        <p className="-mt-6 max-w-3xl leading-relaxed text-muted">
          {content.sections.whyBody}
        </p>
        {service ? (
          <ul className="mt-8 grid gap-4 sm:grid-cols-2">
            {service.capabilities.map((cap) => (
              <li
                key={cap}
                className="rounded-xl border border-card-border bg-card px-4 py-3 text-sm text-muted"
              >
                {cap}
              </li>
            ))}
          </ul>
        ) : null}
      </Section>

      <Section
        id="process"
        title={content.sections.processTitle}
        subtitle="A clear path from intake to finished repair."
        alt
      >
        <ol className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {content.sections.processSteps.map((step, i) => (
            <li
              key={step}
              className="rounded-xl border border-card-border bg-card p-4"
            >
              <span className="text-sm font-semibold text-accent">Step {i + 1}</span>
              <p className="mt-2 text-sm text-muted">{step}</p>
            </li>
          ))}
        </ol>
      </Section>

      {showMailIn && city ? <MailInSection city={city} serviceName={service?.name} requestHref={repairRequestHref(service?.slug, true)} /> : null}

      <TrustSignals cityName={city?.name} />

      <TestimonialsSection />

      <InternalLinksHub
        title={service ? `Other services for ${city?.name ?? "Kansas"} customers` : "Repair services in this area"}
        links={primaryLinks}
      />

      {secondaryLinks && secondaryLinks.length > 0 ? (
        <InternalLinksHub title={secondaryLinksTitle} links={secondaryLinks} />
      ) : null}

      {knowledgeLinks && knowledgeLinks.length > 0 ? (
        <InternalLinksHub
          title="Repair knowledge & resources"
          subtitle="Guides, related repairs, and training."
          links={knowledgeLinks}
        />
      ) : null}

      {showNearby && city ? (
        <NearbyAreas city={city} serviceSlug={service?.slug} />
      ) : null}

      {content.faqs.length > 0 && (
        <Section id="faq" title="Frequently asked questions" alt>
          <FaqSection
            items={content.faqs}
            id="local-faq"
            showPeopleAlsoAsk={Boolean(service)}
            initialVisible={6}
          />
        </Section>
      )}

      <SeoFinalCta
        requestHref={repairRequestHref(service?.slug, regional)}
        headline={
          service && city
            ? `Ready for ${service.name.toLowerCase()} from ${city.name}?`
            : city
              ? `Start your repair from ${city.name}`
              : `Start your ${service?.name.toLowerCase() ?? "repair"} today`
        }
        subtext={`Contact PixelNation in ${SITE.address.region} or request mail-in repair online.`}
      />
    </article>
  );
}
