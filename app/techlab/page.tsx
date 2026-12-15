import Image from "next/image";
import Link from "next/link";
import { Button } from "@/components/ui/Button";
import { TechLabInterestForm } from "@/components/techlab/TechLabInterestForm";
import { TECHLAB_PATH, TECHLAB_PRICE, TECHLAB_PLANNED_BENEFITS } from "@/lib/techlab";
import { createPageMetadata } from "@/lib/seo/metadata";
import { SITE } from "@/lib/site";

export const metadata = createPageMetadata({
  title: "PixelNation TechLab | Continuing Education for Repair Technicians",
  titleAbsolute: true,
  path: TECHLAB_PATH,
  description: "Join early access for PixelNation TechLab, a planned $19.99/month practical learning membership for electronics repair and microsoldering technicians.",
});

const audience = [
  { title: "New technicians", body: "Build confidence around tools, intake questions, documentation and the foundations of board repair." },
  { title: "Working repair technicians", body: "Strengthen your diagnostic process and learn how to approach unfamiliar symptoms instead of guessing at parts." },
  { title: "Independent repair shops", body: "Develop stronger bench workflows and identify when it makes sense to refer a specialist repair." },
];

const faqs = [
  { q: "Can I join the early-access list without paying?", a: "Yes. Early access is a free expression of interest, not a subscription. We will contact you when enrollment is ready and explain exactly what is included, the pricing, and how to join or cancel." },
  { q: "How much will TechLab cost?", a: "We plan to offer a membership at $19.99 per month. No payment details are requested and no money will be collected during early access." },
  { q: "Does membership include in-person classes?", a: "No. Hands-on PixelNation courses, private training, tools and repair services are separate. TechLab is designed for continuing education between classes." },
  { q: "Will I be able to get help with a customer device?", a: "TechLab is educational. It is not an on-demand repair service, guaranteed diagnosis or individual support plan. Do not submit confidential customer data, account credentials or device passcodes. For specialist repair, use our repair partner or mail-in service." },
  { q: "When can I access the member library?", a: "The paid member area is not open yet. We will announce access, content availability and any scheduled learning events before requesting payment. You can explore free resources and our sample worksheet today." },
];

export default function TechLabPage() {
  return <article>
    <header className="border-b border-card-border bg-gradient-to-br from-accent-secondary-muted via-background to-card">
      <div className="mx-auto grid max-w-6xl gap-9 px-4 py-10 sm:py-16 lg:grid-cols-[1.2fr_1fr] lg:items-center">
        <div>
          <nav aria-label="Breadcrumb" className="mb-4 text-xs text-muted"><Link href="/" className="hover:text-accent">Home</Link> / TechLab</nav>
          <p className="text-sm font-semibold text-accent-secondary">PixelNation TechLab · Early access</p>
          <h1 className="mt-3 text-4xl font-bold tracking-tight sm:text-5xl">Keep learning, long after class.</h1>
          <p className="mt-5 max-w-xl text-lg leading-relaxed text-muted">A new continuing-education membership for electronics repair technicians. We're building a practical learning library around board repair, diagnostic thinking, troubleshooting and stronger shop workflows.</p>
          <div className="cta-group mt-6"><Button href="#early-access">Join early access — free</Button><Button href="/techlab/sample" variant="outline">Try a free sample</Button></div>
          <p className="mt-4 text-sm text-muted">Planned membership: <strong className="text-foreground">{TECHLAB_PRICE}/month.</strong> No charges or subscription today.</p>
        </div>
        <figure className="overflow-hidden rounded-2xl border border-card-border bg-card">
          <Image src="/images/repair-photos/circuit-board-microsoldering.webp" alt="Illustrative magnified electronics board repair" width={540} height={330} sizes="(min-width:1024px) 520px, 92vw" className="aspect-[16/10] w-full object-cover"/>
          <figcaption className="px-4 py-3 text-xs text-muted">Illustrative repair photo.</figcaption>
        </figure>
      </div>
    </header>
    <section className="mx-auto max-w-6xl px-4 py-10 sm:py-14">
      <h2 className="text-3xl font-bold tracking-tight">What we're building</h2>
      <p className="mt-3 max-w-3xl text-muted">A focused membership that supports your development at the bench, not another generic course catalog.</p>
      <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">{TECHLAB_PLANNED_BENEFITS.map(b => <div key={b.title} className="rounded-2xl border border-card-border bg-card p-5"><h3 className="font-bold">{b.title}</h3><p className="mt-3 text-sm leading-relaxed text-muted">{b.description}</p></div>)}</div>
      <p className="mt-5 text-sm leading-relaxed text-muted">These are planned membership benefits, not a promise that content or events are currently accessible. The final inclusions will be confirmed before paid enrollment.</p>
    </section>
    <section className="border-y border-card-border bg-card">
      <div className="mx-auto grid max-w-6xl gap-8 px-4 py-10 sm:py-14 lg:grid-cols-[1.2fr_1fr] lg:items-center">
        <div>
          <h2 className="text-2xl font-bold">Try a sample before you join.</h2>
          <p className="mt-3 leading-relaxed text-muted">Use a free diagnostic intake and decision worksheet to organize symptoms, previous attempts, approvals, assessment and results. Print it or save it as a PDF. No account or payment required.</p>
          <div className="cta-group mt-5"><Button href="/techlab/sample">Open sample worksheet</Button><Button href="/technician-resources" variant="outline">Free technician resources</Button></div>
        </div>
        <div className="rounded-xl border border-card-border bg-background p-5 sm:p-6">
          <p className="text-sm font-semibold text-accent-secondary">Planned learning membership</p>
          <div className="mt-2 flex items-baseline gap-2"><p className="text-4xl font-bold text-accent">{TECHLAB_PRICE}</p><span className="text-muted">/ month</span></div>
          <p className="mt-3 text-sm leading-relaxed text-muted">Designed to be accessible to independent technicians. Final content, payment and cancellation details will be shared before collecting payment.</p>
          <div className="mt-4"><Button href="#early-access">Get early-access updates</Button></div>
          <p className="mt-3 text-xs text-muted">Free sign-up. No card required.</p>
        </div>
      </div>
    </section>
    <section className="mx-auto max-w-6xl px-4 py-10 sm:py-14">
      <h2 className="text-2xl font-bold">Who TechLab is for</h2>
      <div className="mt-5 grid gap-4 md:grid-cols-3">{audience.map(a => <div key={a.title} className="rounded-xl border border-card-border bg-card p-5"><h3 className="font-bold">{a.title}</h3><p className="mt-2 text-sm leading-relaxed text-muted">{a.body}</p></div>)}</div>
      <p className="mt-5 text-sm text-muted">Built from PixelNation's hands-on repair and training approach. <Link href="/about#founder" className="font-semibold text-accent underline">Meet our founder and instructor Nathan Jobe.</Link></p>
    </section>
    <section id="early-access" className="scroll-mt-24 border-y border-card-border bg-card">
      <div className="mx-auto grid max-w-6xl items-start gap-8 px-4 py-10 sm:py-14 lg:grid-cols-[0.85fr_1.15fr]">
        <div>
          <h2 className="text-3xl font-bold tracking-tight">Help shape TechLab.</h2>
          <p className="mt-4 max-w-lg leading-relaxed text-muted">Tell us what you want to learn. We'll use your feedback to prioritize the resources technicians actually need, and email you with launch details.</p>
          <ul className="mt-5 list-disc space-y-2 pl-5 text-sm text-muted"><li>Free to join the interest list</li><li>No credit card or payment</li><li>No automatic enrollment</li></ul>
          <p className="mt-5 text-sm text-muted">Questions? <a href={SITE.emailHref} className="text-accent underline">{SITE.email}</a></p>
        </div>
        <div className="min-w-0 rounded-2xl border border-card-border bg-background p-5 sm:p-7"><h3 className="mb-5 text-xl font-bold">Request early-access updates</h3><TechLabInterestForm preview={process.env.VERCEL_ENV !== "production"}/></div>
      </div>
    </section>
    <section className="mx-auto max-w-6xl px-4 py-10 sm:py-14">
      <h2 className="text-2xl font-bold">TechLab FAQs</h2>
      <div className="mt-5 divide-y divide-card-border rounded-xl border border-card-border bg-card px-5">{faqs.map(f => <details key={f.q} className="py-1"><summary className="cursor-pointer py-4 font-semibold">{f.q}</summary><p className="pb-5 text-sm leading-relaxed text-muted">{f.a}</p></details>)}</div>
      <div className="cta-group mt-6"><Button href="/training-courses" variant="outline">View scheduled hands-on training</Button><Button href="/repair-partners" variant="outline">Repair shop partnerships</Button></div>
    </section>
  </article>;
}
