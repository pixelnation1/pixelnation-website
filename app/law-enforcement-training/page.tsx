import Image from "next/image";
import Link from "next/link";
import { createPageMetadata } from "@/lib/seo/metadata";
import { PageStructuredData } from "@/components/seo/PageStructuredData";
import { trainingBreadcrumbs } from "@/lib/seo/schema";
import { Section } from "@/components/Section";
import { Button } from "@/components/ui/Button";
import { RepairTrackInstructor } from "@/components/training/RepairTrackInstructor";
import { InvestigatorEnrollmentForm } from "@/components/training/InvestigatorEnrollmentForm";
import { INVESTIGATOR_CAPACITY, INVESTIGATOR_COURSES, INVESTIGATOR_HOURS, INVESTIGATOR_OPTIONS, INVESTIGATOR_POLICY } from "@/lib/investigator-training";
import { centralToday, money } from "@/lib/training-program";
import { SITE } from "@/lib/site";

const PATH = "/law-enforcement-training";
const requestLink = (id: string) => PATH + "?session=" + encodeURIComponent(id) + "#agency-enrollment";
export const metadata = createPageMetadata({
  title: "Law Enforcement & Digital Forensics Hardware Training | PixelNation",
  description: "Restricted hands-on mobile device microsoldering, evidence-preserving board repair and diagnostics for verified law enforcement and government investigators in Emporia, Kansas. 2027 courses from $1,995.",
  path: PATH,
  keywords: ["law enforcement microsoldering training", "digital forensics hardware training", "mobile device board repair training Kansas", "investigator training"],
});

const faqs = [
  { question: "Who is eligible for investigator training?", answer: "Verified law enforcement personnel, government forensic laboratories, government agencies and explicitly authorized government investigative personnel. Agency affiliation and course prerequisites are reviewed before acceptance." },
  { question: "Do you accept government purchase orders?", answer: "Yes, subject to approval. Agencies can request a purchase order arrangement, departmental invoice or individual payment after agency verification. No payment is collected when submitting a request." },
  { question: "Do we need to supply equipment or case devices?", answer: "No. Training equipment and prepared practice devices are provided. Do not bring actual case evidence unless a separate, authorized arrangement is approved in advance. Do not submit confidential case material through the site." },
  { question: "Can PixelNation train an entire agency privately?", answer: "Yes. Submit a private or on-site agency training request with your participant count, training goals and logistical needs. We will discuss availability and provide a custom quote." },
  { question: "Is this forensic certification?", answer: "No. This is hands-on professional hardware training. PixelNation does not represent it as accredited forensic certification, qualification or authorization to access device data." },
];

export default async function LawEnforcementTrainingPage({ searchParams }: { searchParams: Promise<{ session?: string | string[] }> }) {
  const { session } = await searchParams;
  const today = centralToday();
  const sessions = INVESTIGATOR_OPTIONS.filter(item => item.start > today);
  const initialSession = typeof session === "string" ? session : undefined;
  return (
    <article>
      <PageStructuredData breadcrumbs={trainingBreadcrumbs("Law Enforcement Training", PATH)} faq={faqs} courses={INVESTIGATOR_COURSES.map(course => ({ name: course.name, description: course.summary, path: PATH, price: String(course.price) }))} includeLocalBusiness={false}/>
      <section className="border-b border-card-border bg-gradient-to-b from-accent-secondary-muted via-card to-background py-12 sm:py-16 md:py-20">
        <div className="mx-auto grid max-w-6xl items-center gap-8 px-4 lg:grid-cols-[1.2fr_1fr]">
          <div>
            <nav className="mb-4 text-xs text-muted" aria-label="Breadcrumb"><Link href="/">Home</Link> / <Link href="/training">Training</Link> / Law Enforcement</nav>
            <p className="text-sm font-semibold uppercase tracking-wide text-accent-secondary">Restricted agency training · Emporia, Kansas</p>
            <h1 className="mt-2 text-3xl font-bold tracking-tight sm:text-4xl lg:text-5xl">Law Enforcement &amp; Digital Forensics Hardware Training</h1>
            <p className="mt-4 max-w-2xl text-lg leading-relaxed text-muted">Hands-on mobile device microsoldering, board diagnostics and evidence-preserving repair for verified government investigators and forensic personnel.</p>
            <div className="mt-6 grid max-w-xl grid-cols-3 gap-2 sm:gap-3">
              <div className="rounded-xl border border-card-border bg-card p-3 sm:p-4"><p className="text-xl font-bold text-accent sm:text-2xl">$1,995</p><p className="mt-1 text-xs text-muted">Starting tuition</p></div>
              <div className="rounded-xl border border-card-border bg-card p-3 sm:p-4"><p className="text-xl font-bold text-accent sm:text-2xl">5 days</p><p className="mt-1 text-xs text-muted">35 instructional hours</p></div>
              <div className="rounded-xl border border-card-border bg-card p-3 sm:p-4"><p className="text-xl font-bold text-accent sm:text-2xl">{INVESTIGATOR_CAPACITY}</p><p className="mt-1 text-xs text-muted">Students per group</p></div>
            </div>
            <div className="cta-group mt-7"><Button href="#agency-enrollment">Request agency enrollment</Button><Button href="#investigator-schedule" variant="secondary">View 2027 dates</Button></div>
            <p className="mt-4 text-sm text-muted">Agency affiliation is verified before acceptance. Purchase orders and department invoicing are available subject to approval.</p>
          </div>
          <div className="relative aspect-[4/3] overflow-hidden rounded-2xl border border-card-border bg-card"><Image src="/images/repair-photos/hands-on-soldering.webp" alt="Hands-on circuit board soldering and hardware repair practice" fill sizes="(max-width: 1024px) 100vw, 42vw" className="object-contain" priority/></div>
        </div>
      </section>

      <Section id="eligibility" title="Built for authorized investigators" subtitle="Restricted enrollment; not a general public repair course.">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {["Police departments and sheriff's offices","State and federal investigative agencies","Government digital forensics laboratories","District attorney investigative teams","Authorized government investigative personnel","Private training for verified agency teams"].map(item => <div key={item} className="rounded-xl border border-card-border bg-card p-4 text-sm font-semibold">{item}</div>)}
        </div>
        <p className="mt-5 max-w-3xl text-sm leading-relaxed text-muted">{INVESTIGATOR_POLICY.scope}</p>
        <p className="mt-3 text-sm text-muted">Independent repair technicians? <Link href="/training-courses" className="font-semibold text-accent-secondary hover:underline">Explore our public repair track instead.</Link></p>
      </Section>

      <Section id="investigator-schedule" title="2027 investigator training schedule" subtitle={INVESTIGATOR_HOURS + " · " + SITE.address.singleLine} className="scroll-mt-24" alt>
        {sessions.length ? <div className="grid gap-3">{sessions.map(item => <div key={item.id} className="flex flex-col gap-4 rounded-xl border border-card-border bg-background p-4 sm:flex-row sm:items-center sm:justify-between sm:p-5"><div><p className="text-sm font-semibold text-accent-secondary">{item.dates}</p><Link href={"#" + item.courseId} className="mt-1 block text-lg font-bold hover:text-accent">{item.name}</Link><p className="mt-1 text-sm text-muted">5 days · 35 instructional hours · {INVESTIGATOR_CAPACITY} students maximum</p></div><div className="flex flex-wrap items-center gap-4 sm:justify-end"><p className="font-bold text-accent">{money(item.price)} <span className="text-xs font-normal text-muted">per student</span></p><Button href={requestLink(item.id)} variant="secondary">Request seats</Button></div></div>)}</div> : <p className="text-muted">No future dates are currently listed. Contact us to arrange private agency training.</p>}
        <p className="mt-4 text-sm text-muted">Requests are subject to eligibility review, prerequisites and seat availability. Do not book non-refundable travel until PixelNation confirms your enrollment in writing.</p>
      </Section>

      <Section id="investigator-courses" title="Three levels of investigator training" subtitle="A progressive curriculum designed to strengthen professional hardware assessment and evidence-preserving repair capabilities.">
        <div className="grid items-start gap-5 lg:grid-cols-3">
          {INVESTIGATOR_COURSES.map(course => <article key={course.id} id={course.id} className="scroll-mt-24 rounded-2xl border border-card-border bg-card p-6">
            <p className="text-xs font-semibold uppercase text-accent-secondary">{course.skillLevel} · 5 days</p><h3 className="mt-2 text-xl font-bold leading-tight">{course.name}</h3>
            <div className="mt-4 flex flex-wrap items-baseline gap-2"><p className="text-3xl font-bold text-accent">{money(course.price)}</p><p className="text-xs text-muted">per student</p></div>
            <p className="mt-4 text-sm leading-relaxed text-muted">{course.summary}</p>
            <p className="mt-4 text-sm"><strong>Who should attend:</strong> <span className="text-muted">{course.audience}</span></p>
            <p className="mt-2 text-sm"><strong>Prerequisite:</strong> <span className="text-muted">{course.prerequisite}</span></p>
            <h4 className="mt-5 font-semibold">Learning objectives</h4>
            <ul className="mt-2 space-y-2 text-sm text-muted">{course.outcomes.map(outcome => <li key={outcome} className="flex gap-2"><span aria-hidden className="text-accent">✓</span>{outcome}</li>)}</ul>
            <details className="mt-5 rounded-xl border border-card-border bg-background p-4"><summary className="cursor-pointer font-semibold text-accent-secondary">View 5-day curriculum</summary><div className="mt-4 space-y-4">{course.curriculum.map(([name, topics], i) => <div key={name}><h4 className="text-sm font-semibold">Day {i+1} — {name}</h4><ul className="mt-2 list-disc space-y-1 pl-5 text-sm text-muted">{topics.map(topic => <li key={topic}>{topic}</li>)}</ul></div>)}</div></details>
            <div className="mt-5 space-y-2">{sessions.filter(item => item.courseId === course.id).map(item => <Link key={item.id} href={requestLink(item.id)} className="block rounded-lg border border-card-border p-3 text-sm font-semibold text-accent-secondary hover:border-accent">Request {item.dates} →</Link>)}</div>
          </article>)}
        </div>
        <RepairTrackInstructor/>
      </Section>

      <Section id="private-agency" title="Private and on-site department training" subtitle="For agencies that need focused instruction or a custom schedule." alt>
        <div className="grid gap-5 lg:grid-cols-[1fr_1fr] lg:items-center">
          <div><p className="text-muted leading-relaxed">We can discuss a private course tailored to your team and approved hardware-training objectives, either at PixelNation or on-site where feasible. Group arrangements and tuition are quoted separately.</p><div className="cta-group mt-5"><Button href={requestLink("private-agency")}>Request a private training quote</Button></div></div>
          <div className="rounded-2xl border border-card-border bg-background p-6"><h3 className="font-bold">Training includes</h3><ul className="mt-3 space-y-2 text-sm text-muted">{["Individual workstations for scheduled group courses","Professional microsoldering and diagnostic equipment","Prepared non-evidentiary training boards and materials","Supervised practical exercises and instructor feedback","Evidence-preservation and documentation practices"].map(item => <li key={item} className="flex gap-2"><span aria-hidden className="text-accent">✓</span>{item}</li>)}</ul></div>
        </div>
      </Section>

      <Section id="agency-enrollment" title="Request agency enrollment" subtitle="Request seats, an agency purchase order or a private training quote. We verify agency eligibility before accepting payment." className="scroll-mt-24">
        <div className="grid gap-6 lg:grid-cols-[1.2fr_0.8fr] lg:items-start">
          <InvestigatorEnrollmentForm key={initialSession ?? "new"} today={today} initialSession={initialSession} preview={process.env.VERCEL_ENV === "preview"}/>
          <aside className="rounded-2xl border border-card-border bg-card p-6"><h3 className="text-lg font-bold">Agency enrollment process</h3><ol className="mt-4 list-decimal space-y-4 pl-5 text-sm text-muted"><li>Submit your agency, role, dates, participant count and payment preference.</li><li>PixelNation verifies professional eligibility and course prerequisites and confirms seat availability.</li><li>We arrange a department invoice, approved purchase order or verified individual payment.</li><li>After acceptance and payment or approved agency arrangement, we provide written enrollment confirmation and travel information.</li></ol><div className="mt-5 border-t border-card-border pt-4 text-sm text-muted"><p className="font-semibold text-foreground">Agency questions</p><p className="mt-2"><a className="text-accent-secondary hover:underline" href={SITE.phoneHref}>{SITE.phone}</a></p><p><a className="text-accent-secondary hover:underline" href={SITE.emailHref}>{SITE.email}</a></p></div></aside>
        </div>
      </Section>

      <Section id="agency-policies" title="Agency registration policies" subtitle="Please review before requesting an enrollment." className="scroll-mt-24" alt>
        <div className="grid gap-4 lg:grid-cols-2">
          {[["Eligibility and acceptance",INVESTIGATOR_POLICY.registration],["Payment arrangements",INVESTIGATOR_POLICY.payment],["Cancellation and rescheduling",INVESTIGATOR_POLICY.cancellation],["Travel and equipment",INVESTIGATOR_POLICY.travel]].map(([title,body]) => <article key={title} className="rounded-xl border border-card-border bg-background p-5"><h3 className="font-bold">{title}</h3><p className="mt-2 text-sm leading-relaxed text-muted">{body}</p></article>)}
        </div>
      </Section>

      <Section id="agency-faq" title="Frequently asked questions">
        <div className="space-y-3">{faqs.map(item => <details key={item.question} className="rounded-xl border border-card-border bg-card p-5"><summary className="cursor-pointer font-semibold text-foreground">{item.question}</summary><p className="mt-3 text-sm leading-relaxed text-muted">{item.answer}</p></details>)}</div>
        <div className="cta-group mt-6"><Button href="#agency-enrollment">Request agency enrollment</Button><Button href="/training" variant="outline">All training options</Button></div>
      </Section>
    </article>
  );
}
