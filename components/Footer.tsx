import Image from "next/image";
import Link from "next/link";
import { FOOTER_LEGAL_LINKS, SITE } from "@/lib/site";
import { GOOGLE_MAPS_LINK } from "@/lib/contact-page";

const footerGroups = [
  {
    title: "Explore",
    links: [
      { label: "Repair services", href: "/repairs" },
      { label: "Board repair", href: "/board-repair" },
      { label: "Wholesale repair portal", href: "/wholesale" },
      { label: "Data recovery center", href: "/data-recovery" },
      { label: "Nationwide mail-in repair", href: "/mail-in-repair" },
      { label: "Repair bench", href: "/repair-bench" },
      { label: "3D printing & custom orders", href: "/3d-printing" },
      { label: "Trading cards in Emporia", href: "/trading-cards" },
      { label: "Shop trading cards", href: "/tcg" },
      { label: "Community gaming & events", href: "/gaming" },
    ],
  },
  {
    title: "PixelNation",
    links: [
      { label: "About Us", href: "/about" },
      { label: "Blog", href: "/blog" },
      { label: "Knowledge Hub", href: "/knowledge" },
      { label: "Why choose PixelNation?", href: "/why-choose-pixelnation" },
      { label: "Repair standards & warranty", href: "/repair-standards" },
      { label: "Training", href: "/training" },
      { label: "Technician resources", href: "/technician-resources" },
      { label: "TechLab membership", href: "/techlab" },
      { label: "For repair shops", href: "/repair-partners" },
      { label: "Software & Websites", href: "/software-development" },
    ],
  },
] as const;

export function Footer() {
  return (
    <footer className="border-t border-card-border bg-card print:hidden">
      <div className="mx-auto max-w-6xl px-4 py-10 sm:py-12">
        <div className="grid min-w-0 grid-cols-2 gap-x-6 gap-y-8 lg:grid-cols-[1fr_0.8fr_0.8fr_1.4fr] lg:gap-8">
          <div className="col-span-2 min-w-0 lg:col-span-1">
            <Image
              src="/images/pixellogo.png"
              alt={`${SITE.name} logo`}
              width={160}
              height={48}
              className="mb-4 h-10 w-auto"
            />
            <p className="max-w-sm text-sm leading-relaxed text-muted">
              Electronics repair and data recovery in downtown Emporia.
            </p>
            <Link
              href="/contact"
              className="mt-5 inline-flex min-h-11 items-center justify-center rounded-lg bg-accent px-5 py-2.5 text-sm font-semibold text-background hover:bg-accent-hover"
            >
              Contact Us
            </Link>
          </div>

          {footerGroups.map((group) => (
            <nav key={group.title} aria-label={`Footer ${group.title}`} className="min-w-0">
              <h2 className="mb-2 text-sm font-semibold uppercase tracking-wide text-foreground">
                {group.title}
              </h2>
              <ul className="text-sm text-muted">
                {group.links.map((link) => (
                  <li key={link.href}>
                    <Link href={link.href} className="inline-flex min-h-11 items-center py-2 hover:text-accent-secondary">
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
          ))}

          <div className="col-span-2 min-w-0 lg:col-span-1">
            <h2 className="mb-3 text-sm font-semibold uppercase tracking-wide text-foreground">Visit Us</h2>
            <address className="text-sm not-italic leading-relaxed text-muted">
              {SITE.address.streetLine1}<br />{SITE.address.cityStateZip}
              <div className="mt-2">
                <a href={SITE.phoneHref} className="inline-flex min-h-11 items-center hover:text-accent-secondary">{SITE.phone}</a>
                <br />
                <a href={SITE.emailHref} className="inline-flex min-h-11 items-center break-all hover:text-accent-secondary">{SITE.email}</a>
              </div>
            </address>
            <dl className="mt-3 space-y-2 text-sm text-muted">
              {SITE.businessHours.map(({ days, display }) => (
                <div key={days} className="flex flex-wrap justify-between gap-x-3 gap-y-1">
                  <dt>{days}</dt><dd>{display}</dd>
                </div>
              ))}
            </dl>
            <a href={GOOGLE_MAPS_LINK} target="_blank" rel="noopener noreferrer" className="mt-3 inline-flex min-h-11 items-center text-sm font-medium text-accent-secondary hover:underline">
              Get Directions
            </a>
          </div>
        </div>

        <div className="mt-8 flex flex-col items-center gap-3 border-t border-card-border pt-5 text-center text-xs text-muted sm:flex-row sm:justify-between">
          <p>© {new Date().getFullYear()} {SITE.name}. All rights reserved.{" "}<a href="https://hqxholdings.com/" className="inline-flex min-h-11 items-center underline underline-offset-4">An HQX Holdings company</a></p>
          <ul className="flex flex-wrap items-center justify-center gap-x-4">
            {FOOTER_LEGAL_LINKS.filter((link) => link.href !== "/contact").map((link) => (
              <li key={link.href}>
                <Link href={link.href} className="inline-flex min-h-11 items-center hover:text-accent-secondary">{link.label}</Link>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </footer>
  );
}
