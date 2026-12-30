import Link from "next/link";
import { Ps5HdmiRepairGallery } from "@/components/services/Ps5HdmiRepairGallery";
import { readTrustShowcases } from "@/lib/repairforge";
import { googleProfileUrl, ReviewLinks } from "@/components/seo/local/TestimonialsSection";
import { Button } from "@/components/ui/Button";
import { BOOK_REPAIR_HREF } from "@/lib/repair-request";
import { createPageMetadata } from "@/lib/seo/metadata";

export const metadata = createPageMetadata({
  title: "Why Choose PixelNation? — Independent Electronics Repair",
  titleAbsolute: true,
  description: "Compare PixelNation's diagnostics, board-level repair expertise, transparent estimates, data-first approach, repair training and warranty information.",
  path: "/why-choose-pixelnation",
});

const reasons = [
  { title: "Diagnose before replacing", body: "A device that won’t charge or power on may have a failed connector or circuit rather than a bad battery or entire motherboard. We assess the fault and explain the options before you approve work.", href: "/board-repair", label: "Board-level repair" },
  { title: "Experience behind the bench", body: "Founder Nathan Jobe brings 20+ years of repair and technical service experience, including hands-on microsoldering and board-repair training.", href: "/about#founder", label: "Meet Nathan" },
  { title: "Your data comes first when it matters", body: "Tell us if the device contains irreplaceable files. Recovery may need a different approach from a standard repair, and not all devices or storage failures are recoverable.", href: "/data-recovery", label: "Data recovery center" },
  { title: "Clear estimates and expectations", body: "We discuss the proposed work, pricing and estimated timing. If additional damage changes the scope, we seek approval beyond the agreed authorization.", href: "/repair-standards", label: "Repair standards & warranty" },
  { title: "See how we approach faults", body: "See the documented removal and replacement of a PS5 HDMI connector, then explore separately labeled educational repair breakdowns.", href: "#repair-evidence", label: "See documented repair photos" },
  { title: "A shop you can actually reach", body: "Visit our downtown Emporia location, discuss a repair by phone, or request nationwide mail-in service. Repair shops can also ask about partner support.", href: "/mail-in-repair", label: "Mail-in and local options" },
];

export const dynamic = "force-dynamic";

export default async function Page() {
  const cases = await readTrustShowcases();
  return (
    <article>
      <section className="border-b border-card-border bg-gradient-to-b from-accent-secondary-muted to-background">
        <div className="mx-auto max-w-6xl px-4 py-12 sm:py-16">
          <p className="text-sm font-semibold text-accent-secondary">Why PixelNation?</p>
          <h1 className="mt-3 max-w-3xl text-4xl font-bold tracking-tight sm:text-5xl">Know who’s repairing your device.</h1>
          <p className="mt-5 max-w-2xl text-lg leading-relaxed text-muted">Independent repair should be straightforward. We combine hands-on technical experience with clear communication so you can make the right decision for your device and your budget.</p>
          <div className="cta-group mt-6"><Button href={BOOK_REPAIR_HREF}>Start a repair</Button><Button href="/repair-standards" variant="outline">What to expect</Button></div>
        </div>
      </section>
      <section className="mx-auto max-w-6xl px-4 py-12 sm:py-16">
        <h2 className="text-3xl font-bold tracking-tight">How we approach your repair</h2>
        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {reasons.map(({ title, body, href, label }) => (
            <div key={title} className="flex flex-col rounded-2xl border border-card-border bg-card p-6">
              <h3 className="text-xl font-bold">{title}</h3>
              <p className="mt-3 flex-1 text-sm leading-relaxed text-muted">{body}</p>
              <Link href={href} className="mt-4 inline-flex min-h-11 items-center text-sm font-semibold text-accent underline underline-offset-4">{label} →</Link>
            </div>
          ))}
        </div>
      </section>
      <section id="repair-evidence" className="mx-auto max-w-6xl scroll-mt-24 px-4 pb-12 sm:pb-16" aria-labelledby="case-heading">
        <div className="rounded-2xl border border-card-border bg-card p-5 sm:p-8">
          <p className="text-sm font-semibold text-accent-secondary">Documented bench work</p>
          <h2 id="case-heading" className="mt-2 text-2xl font-bold sm:text-3xl">PS5 HDMI connector replacement</h2>
          <dl className="mt-5 grid gap-4 sm:grid-cols-3">
            <div><dt className="font-bold">Reported issue</dt><dd className="mt-2 text-sm leading-relaxed text-muted">The console came in with no picture and a damaged HDMI port.</dd></div>
            <div><dt className="font-bold">Work documented</dt><dd className="mt-2 text-sm leading-relaxed text-muted">The old connector was removed, pads prepared, and a replacement soldered in place.</dd></div>
            <div><dt className="font-bold">What the photos show</dt><dd className="mt-2 text-sm leading-relaxed text-muted">Physical replacement of the connector. The photos alone do not establish a functional test result or guarantee a similar outcome.</dd></div>
          </dl>
          <div className="mt-3"><Ps5HdmiRepairGallery /></div>
          <div className="cta-group mt-4"><Button href="/console-repair">Console repair options</Button><Button href="/repair-bench" variant="outline">Educational repair examples</Button></div>
        </div>
      </section>
      {cases.length > 0 && <section className="mx-auto max-w-6xl px-4 pb-12" aria-labelledby="approved-cases">
        <h2 id="approved-cases" className="text-3xl font-bold">Documented customer repairs</h2>
        <p className="mt-2 text-sm text-muted">Published with permission after owner review. Results are specific to each device.</p>
        <div className="mt-5 grid gap-4 lg:grid-cols-2">{cases.map((item,i)=><article key={i} className="min-w-0 break-words rounded-xl border border-card-border bg-card p-5"><h3 className="text-xl font-bold">{item.title}</h3><dl className="mt-4 space-y-3"><div><dt className="font-semibold">Reported problem</dt><dd className="mt-1 text-muted">{item.problem}</dd></div><div><dt className="font-semibold">Work documented</dt><dd className="mt-1 text-muted">{item.work}</dd></div><div><dt className="font-semibold">Verified outcome</dt><dd className="mt-1 text-muted">{item.outcome}</dd></div></dl></article>)}</div>
      </section>}
      <section className="border-y border-card-border bg-card">
        <div className="mx-auto grid max-w-6xl gap-6 px-4 py-10 sm:py-14 lg:grid-cols-2">
          <div>
            <h2 className="text-2xl font-bold">Ask before you authorize a repair.</h2>
            <ul className="mt-4 list-disc space-y-2 pl-5 text-muted">
              <li>What failed and what work is recommended?</li>
              <li>What will the repair cost, and when can I expect an update?</li>
              <li>Is my data at risk, or is recovery the priority?</li>
              <li>What warranty, if any, applies to this specific work?</li>
            </ul>
            <p className="mt-4"><Link href="/repair-standards" className="font-semibold text-accent underline">Read our repair standards and warranty guide.</Link></p>
          </div>
          <div className="rounded-xl border border-card-border bg-background p-6">
            <h2 className="text-2xl font-bold">Hear from customers</h2>
            <p className="mt-3 text-muted">Read the full range of public feedback on Google or share your own honest experience. No particular rating is requested.</p>
            <div className="cta-group mt-5"><a href={googleProfileUrl} data-review-link="true" target="_blank" rel="noopener noreferrer" className="inline-flex min-h-11 items-center rounded-lg border border-card-border px-4 font-semibold text-accent underline">Read reviews on Google</a><ReviewLinks /></div>
            <p className="mt-4 text-sm text-muted">Other repair shops? <Link href="/repair-partners" className="text-accent underline">Learn about working with our bench.</Link></p>
          </div>
        </div>
      </section>
      <section className="mx-auto max-w-6xl px-4 py-12 sm:py-16" aria-labelledby="mail-confidence">
        <h2 id="mail-confidence" className="text-3xl font-bold tracking-tight">Sending a device from outside Emporia?</h2>
        <p className="mt-3 max-w-3xl text-muted">You can request an evaluation from anywhere in the United States. A request is not permission to ship or perform paid work.</p>
        <ol className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[["Request","Tell us the model and symptoms. Save your private repair link."],["Wait for approval","Wait for shipping approval and check the latest packing instructions. Postage is separate."],["Review the estimate","We evaluate the device and explain the scope, pricing, data risks and applicable warranty before authorized work."],["Follow the repair","Use the private repair tracker for updates and contact us with questions about return arrangements."]].map(([title,body],i)=><li key={title} className="rounded-xl border border-card-border bg-card p-5"><h3 className="font-bold">{i+1}. {title}</h3><p className="mt-2 text-sm leading-relaxed text-muted">{body}</p></li>)}
        </ol>
        <div className="cta-group mt-6"><Button href="/mail-in-repair">Start a mail-in request</Button><Button href="/track-repair" variant="outline">Track existing repair</Button><Button href="/repair-standards" variant="outline">Warranty and repair terms</Button></div>
      </section>
    </article>
  );
}
