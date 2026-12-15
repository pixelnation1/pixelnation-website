import Image from "next/image";
import Link from "next/link";
import { Button } from "@/components/ui/Button";
import { PS5_HDMI_PHOTOS } from "@/lib/console-hdmi";
import { BOOK_REPAIR_HREF } from "@/lib/repair-request";
import { createPageMetadata } from "@/lib/seo/metadata";
import { buildCanonical } from "@/lib/seo/site-seo";
import { SITE } from "@/lib/site";
import { REPAIR_TRACK_INSTRUCTOR } from "@/lib/training-courses-page";

export const metadata = createPageMetadata({
  title: "About PixelNation — Meet Nathan Jobe, Founder & Instructor",
  titleAbsolute: true,
  description: "Meet Nathan Jobe and PixelNation, an independent Emporia electronics repair, microsoldering, data recovery and hands-on technical training business.",
  path: "/about",
});

const experience = [
  { title: "Electronics repair", body: "Smartphones, tablets, computers and consoles, from everyday component replacements to complex faults.", href: "/repairs" },
  { title: "Board-level diagnostics", body: "Microscope-guided soldering, connector and pad repair, and evaluation of component-level failures.", href: "/board-repair" },
  { title: "Data recovery", body: "A recovery-first approach when the photos, documents and other files matter more than the device.", href: "/data-recovery" },
  { title: "Hands-on training", body: "Practical instruction for repair technicians and a separate training track for eligible investigators.", href: "/training" },
];

const photo = PS5_HDMI_PHOTOS[0];
const founderSchema = {
  "@context": "https://schema.org",
  "@type": "Person",
  "@id": buildCanonical("/about#founder"),
  name: "Nathan Jobe",
  jobTitle: "Founder and repair instructor",
  url: buildCanonical("/about#founder"),
  worksFor: { "@id": buildCanonical("/#organization") },
  knowsAbout: ["Electronics repair", "Microsoldering", "Board-level diagnostics", "Data recovery", "Technical training"],
};

export default function Page() {
  return (
    <article>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(founderSchema).replace(/</g, "\\u003c") }} />
      <section className="border-b border-card-border bg-gradient-to-b from-accent-secondary-muted to-background">
        <div className="mx-auto grid max-w-6xl items-center gap-8 px-4 py-12 sm:py-16 lg:grid-cols-2">
          <div>
            <p className="text-sm font-semibold text-accent-secondary">Independent repair in Emporia, Kansas</p>
            <h1 className="mt-3 text-4xl font-bold tracking-tight sm:text-5xl">Meet the people behind your repair.</h1>
            <p className="mt-5 max-w-xl text-lg leading-relaxed text-muted">
              PixelNation grew out of hands-on electronics work dating back to 2007. Today we repair devices, tackle board-level faults, recover important files and train technicians right here in downtown Emporia.
            </p>
            <p className="mt-4 text-lg font-semibold">Founded by Nathan Jobe, with 20+ years of experience across repair and technical service.</p>
            <div className="cta-group mt-6"><Button href={BOOK_REPAIR_HREF}>Start a repair</Button><Button href="#founder" variant="outline">Meet Nathan</Button></div>
          </div>
          <figure className="overflow-hidden rounded-2xl border border-card-border bg-card">
            <Image src={photo.src} alt={photo.alt} width={photo.width} height={photo.height} sizes="(min-width: 1024px) 540px, 92vw" className="w-full bg-black object-contain" />
            <figcaption className="px-4 py-3 text-sm text-muted">{photo.caption} <Link href="/repair-bench" className="font-semibold text-accent underline">Explore the repair bench.</Link></figcaption>
          </figure>
        </div>
      </section>
      <section id="founder" className="mx-auto max-w-6xl scroll-mt-24 px-4 py-12 sm:py-16" aria-labelledby="founder-heading">
        <div className="grid gap-8 lg:grid-cols-[1.3fr_1fr]">
          <div>
            <p className="text-sm font-semibold text-accent-secondary">Founder &amp; instructor</p>
            <h2 id="founder-heading" className="mt-2 text-3xl font-bold tracking-tight">{REPAIR_TRACK_INSTRUCTOR.name}</h2>
            <div className="mt-5 space-y-4 leading-relaxed text-muted">
              <p>Repair is about understanding why something failed, not just swapping a part. Nathan brings experience from electronics and appliance service to PixelNation, with a focus on diagnosing difficult faults, repairing at the component level when appropriate, and helping customers understand their options.</p>
              <p>{REPAIR_TRACK_INSTRUCTOR.paragraphs[1]}</p>
              <p>{REPAIR_TRACK_INSTRUCTOR.paragraphs[2]}</p>
              <p>That same practical approach shapes PixelNation’s small-group repair courses, where students work at individual stations and learn through guided practice.</p>
              <p className="text-xs">{REPAIR_TRACK_INSTRUCTOR.disclaimer}</p>
            </div>
          </div>
          <aside className="self-start rounded-2xl border border-card-border bg-card p-6 sm:p-8">
            <h3 className="text-xl font-bold">Train at an active repair shop</h3>
            <ul className="mt-4 space-y-3 text-sm leading-relaxed text-muted">
              <li>Step-by-step practical instruction, from soldering fundamentals to advanced diagnostics</li>
              <li>Practice boards and supervised exercises</li>
              <li>Dedicated courses for repair professionals and eligible investigators</li>
              <li>Six individual student workstations for scheduled group classes</li>
            </ul>
            <div className="cta-group mt-6"><Button href="/training">View repair training</Button><Button href="/law-enforcement-training" variant="outline">Investigator training</Button></div>
          </aside>
        </div>
      </section>
      <section className="border-y border-card-border bg-card">
        <div className="mx-auto max-w-6xl px-4 py-12 sm:py-16">
          <h2 className="text-3xl font-bold tracking-tight">What we work on</h2>
          <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {experience.map(({ title, body, href }) => (
              <Link key={href} href={href} className="rounded-xl border border-card-border bg-background p-5 hover:border-accent-secondary">
                <h3 className="font-bold text-foreground">{title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-muted">{body}</p>
                <span className="mt-4 inline-block text-sm font-semibold text-accent">Explore →</span>
              </Link>
            ))}
          </div>
          <p className="mt-6 max-w-3xl text-sm leading-relaxed text-muted">We also accept repair inquiries from other shops and customers across the country. Service is subject to evaluation, parts availability and device condition.</p>
          <div className="cta-group mt-5"><Button href="/repair-partners" variant="outline">Repair shop partners</Button><Button href="/mail-in-repair" variant="outline">Nationwide mail-in</Button></div>
        </div>
      </section>
      <section className="mx-auto grid max-w-6xl gap-6 px-4 py-12 sm:py-16 lg:grid-cols-2">
        <div>
          <h2 className="text-2xl font-bold">Visit our shop</h2>
          <address className="mt-3 not-italic text-muted">{SITE.address.singleLine}</address>
          <p className="mt-2 text-muted">Have questions about a device or class? Talk with us directly.</p>
          <p className="mt-3"><a className="text-accent underline" href={SITE.phoneHref}>{SITE.phone}</a></p>
          <div className="cta-group mt-5"><Button href="/contact">Hours &amp; directions</Button></div>
        </div>
        <div className="rounded-2xl border border-card-border bg-card p-6">
          <h2 className="text-xl font-bold">Know what to expect before you leave a device with us.</h2>
          <p className="mt-3 text-sm leading-relaxed text-muted">Learn how we evaluate faults, discuss pricing, handle repair authorization and explain any applicable warranty.</p>
          <div className="mt-4 flex flex-wrap gap-x-5 gap-y-2 text-sm font-semibold text-accent">
            <Link href="/why-choose-pixelnation" className="inline-flex min-h-11 items-center underline">Why PixelNation?</Link>
            <Link href="/repair-standards" className="inline-flex min-h-11 items-center underline">Repair standards &amp; warranty</Link>
            <Link href="/#reviews" className="inline-flex min-h-11 items-center underline">Customer reviews</Link>
          </div>
        </div>
      </section>
    </article>
  );
}
