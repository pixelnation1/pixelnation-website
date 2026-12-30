import Image from "next/image";
import Link from "next/link";
import { NationwideRequestForm } from "@/components/contact/NationwideRequestForm";
import { Button } from "@/components/ui/Button";
import { createPageMetadata } from "@/lib/seo/metadata";
import { SITE } from "@/lib/site";

export const metadata = createPageMetadata({
  title: "Repair Shop Partnerships | Nationwide Board Repair & Data Recovery",
  description: "Partner with PixelNation in Emporia, Kansas for nationwide B2B microsoldering, board-level repairs, console repair and data recovery. Apply for a repair shop partnership.",
  path: "/repair-partners",
  titleAbsolute: true,
});

const services = [
  { title: "Microsoldering & board repair", description: "Fine-pitch connectors, damaged pads and traces, charging circuits, power faults and complex logic-board diagnostics.", href: "/board-repair" },
  { title: "Data recovery", description: "Dead phones, failing devices and storage problems when recovering customer files matters more than restoring the device.", href: "/data-recovery" },
  { title: "Console & computer repair", description: "PS5 and Xbox HDMI faults, laptop board diagnostics, no-power and other specialty repairs.", href: "/console-repair" },
];

const steps = [
  { title: "Apply for a partnership", description: "Tell us about your business, the jobs you turn away and your expected volume." },
  { title: "Agree on the workflow", description: "We’ll discuss partner quotes, shipping, communication, diagnostic fees and warranty terms before you send equipment." },
  { title: "Submit jobs as needed", description: "Open a mail-in repair request in your shop’s name with your own job reference. Wait for instructions before shipping." },
  { title: "Get findings and approve the work", description: "We’ll communicate with your designated shop contact, confirm the repair quote and coordinate return shipping after completion." },
];

export default function RepairPartnersPage() {
  return (
    <article>
      <header className="border-b border-card-border bg-gradient-to-br from-accent-muted via-background to-card">
        <div className="mx-auto grid max-w-6xl items-center gap-8 px-4 py-9 sm:py-14 lg:grid-cols-[1.15fr_1fr]">
          <div>
            <nav aria-label="Breadcrumb" className="mb-4 text-xs text-muted"><Link href="/" className="hover:text-accent">Home</Link><span className="mx-2">/</span>Repair shop partnerships</nav>
            <p className="text-sm font-semibold text-accent-secondary">Nationwide B2B repair • Emporia, Kansas</p>
            <h1 className="mt-2 text-4xl font-bold tracking-tight sm:text-5xl">Keep your customer.<br className="hidden sm:block"/> Send us the hard repairs.</h1>
            <p className="mt-4 max-w-xl text-lg leading-relaxed text-muted">Give your repair shop access to advanced board work, microsoldering and data recovery without investing in a second bench. We help you take on jobs that would otherwise walk out the door.</p>
            <div className="cta-group mt-6"><Button href="#partner-application">Become a repair partner</Button><Button href="/mail-in-repair?sender=shop#mail-in-request" variant="secondary">Submit a shop repair</Button></div>
            <p className="mt-4 text-sm text-muted">Independent repair shops, IT service providers and electronics repair businesses are welcome to apply.</p>
          </div>
          <Image src="/images/repair-photos/microscope-repair-bench.webp" alt="Microscope and precision repair bench" width={640} height={480} sizes="(min-width: 1024px) 500px, 100vw" priority className="aspect-[4/3] w-full rounded-2xl border border-card-border object-cover"/>
        </div>
      </header>
      <section aria-labelledby="partner-services" className="border-b border-card-border">
        <div className="mx-auto max-w-6xl px-4 py-9 sm:py-12">
          <h2 id="partner-services" className="text-2xl font-bold tracking-tight sm:text-3xl">Specialty work for your shop</h2>
          <div className="mt-5 grid gap-4 sm:grid-cols-3">{services.map(service => <Link key={service.href} href={service.href} className="rounded-xl border border-card-border bg-card p-5 hover:border-accent-secondary"><h3 className="font-bold">{service.title}</h3><p className="mt-2 text-sm leading-relaxed text-muted">{service.description}</p><span className="mt-3 inline-block text-sm font-semibold text-accent">Service details →</span></Link>)}</div>
          <div className="mt-6 grid gap-4 sm:grid-cols-3">
            <div><h3 className="font-bold text-accent-secondary">Your customer relationship</h3><p className="mt-1 text-sm leading-relaxed text-muted">Submit work through your own business contact. Discuss white-label arrangements and customer communication during onboarding.</p></div>
            <div><h3 className="font-bold text-accent-secondary">Business pricing</h3><p className="mt-1 text-sm leading-relaxed text-muted">Request partner pricing based on the repair type, condition and volume. Approve quotes before specialty work begins.</p></div>
            <div><h3 className="font-bold text-accent-secondary">Repair status</h3><p className="mt-1 text-sm leading-relaxed text-muted">Use your PixelNation ticket code to track an accepted job online when tracking is enabled. No new software account required.</p></div>
          </div>
        </div>
      </section>
      <section aria-labelledby="application-heading" className="scroll-mt-24">
        <div className="mx-auto grid max-w-6xl items-start gap-8 px-4 py-9 sm:py-12 lg:grid-cols-[minmax(0,0.85fr)_minmax(0,1.15fr)] lg:gap-12">
          <div id="partner-application" className="min-w-0 scroll-mt-28 rounded-2xl border border-white/20 bg-card p-4 sm:p-7 lg:col-start-2 lg:row-start-1">
            <h2 id="application-heading" className="text-2xl font-bold">Partner application</h2>
            <p className="mb-6 mt-2 text-sm leading-relaxed text-muted">Tell us about your shop. We’ll follow up to review eligibility, pricing and the workflow. There is no payment or commitment on this form.</p>
            <NationwideRequestForm mode="partner" preview={process.env.VERCEL_ENV !== "production"}/>
          </div>
          <div className="min-w-0 lg:col-start-1 lg:row-start-1">
            <h2 className="text-2xl font-bold tracking-tight sm:text-3xl">How the partnership works</h2>
            <ol className="mt-6 space-y-5">{steps.map((step, i) => <li key={step.title} className="flex gap-4"><span aria-hidden="true" className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-accent-secondary/40 bg-accent-secondary-muted font-bold text-accent-secondary">{i+1}</span><div><h3 className="font-semibold">{step.title}</h3><p className="mt-1 text-sm leading-relaxed text-muted">{step.description}</p></div></li>)}</ol>
            <div className="mt-7 rounded-xl border border-card-border bg-card p-5">
              <h3 className="font-bold">Already have a job to send?</h3><p className="mt-2 text-sm text-muted">No partnership approval is required to request an individual quote. Select the business option so we can contact your shop directly.</p>
              <Link className="mt-3 inline-flex min-h-11 items-center font-semibold text-accent underline" href="/mail-in-repair?sender=shop#mail-in-request">Start a shop mail-in request →</Link>
            </div>
          </div>
        </div>
      </section>
      <section className="mx-auto max-w-6xl px-4 py-7"><h2 className="text-xl font-bold">Grow your in-house capabilities</h2><p className="mt-2 text-sm text-muted">Explore our equipment guides and training before investing in an advanced board repair bench.</p><div className="mt-3 flex flex-wrap gap-x-5 text-sm font-semibold text-accent"><Link href="/technician-resources" className="inline-flex min-h-11 items-center underline">Technician resources</Link><Link href="/training-courses" className="inline-flex min-h-11 items-center underline">Hands-on courses</Link></div></section>
      <section aria-labelledby="partner-faq" className="border-t border-card-border bg-card">
        <div className="mx-auto max-w-6xl px-4 py-8 sm:py-12">
          <h2 id="partner-faq" className="text-2xl font-bold">Repair partner questions</h2>
          {[
            ["Can I send one repair without signing up?", "Yes. Request an individual quote through the mail-in center. For recurring work, apply to discuss business pricing and terms."],
            ["Will PixelNation contact my customer?", "List your shop as the contact when submitting a job. We’ll coordinate with that designated contact; discuss white-label service and any exceptions during onboarding."],
            ["Do you guarantee pricing or turnaround times?", "We confirm eligibility, estimated turnaround, diagnostic or shipping fees and any applicable warranty for each job. Complex repairs and data recovery are not guaranteed."],
            ["Can we send just a board?", "Ask first. Some jobs require the original device or related parts for diagnostics and verification. We’ll confirm what to ship."],
          ].map(([question, answer]) => <details key={question} className="border-b border-card-border py-4"><summary className="cursor-pointer font-semibold">{question}</summary><p className="mt-3 max-w-3xl text-sm leading-relaxed text-muted">{answer}</p></details>)}
          <p className="mt-5 text-sm text-muted">Have a question about a partnership? <a href={SITE.phoneHref} className="font-medium text-accent underline">{SITE.phone}</a> · <a href={SITE.emailHref} className="font-medium text-accent underline">{SITE.email}</a></p>
        </div>
      </section>
    </article>
  );
}
