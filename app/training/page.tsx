import { AcademyNav } from "@/components/training/AcademyGuide";
import Image from "next/image";
import Link from "next/link";
import { createPageMetadataFromLegacy } from "@/lib/seo/metadata";
import { TrainingPageFaq } from "@/components/faq/RepairPageFaq";
import { TrainingStructuredData } from "@/components/services/TrainingStructuredData";
import { RepairTrackInstructor } from "@/components/training/RepairTrackInstructor";
import { Section } from "@/components/Section";
import { Button } from "@/components/ui/Button";
import { TRAINING_METADATA, TOOLS_EQUIPMENT, TRAINING_FORMATS } from "@/lib/training-page";
import { PUBLIC_CLASS_CAPACITY, PUBLIC_COURSES, CLASS_HOURS, PUBLIC_INSTRUCTIONAL_HOURS_PER_DAY, money } from "@/lib/training-program";
import { SITE } from "@/lib/site";

export const metadata = createPageMetadataFromLegacy({
  ...TRAINING_METADATA,
  title: "Microsoldering & Board Repair Classes in Emporia, KS | PixelNation",
  description: "Compare course dates, tuition and hands-on training at PixelNation in Emporia. Learn port replacement and circuit board diagnostics with tools provided.",
  titleAbsolute: true,
});

export default function TrainingPage() {
  return (
    <article>
      <TrainingStructuredData />
      <section className="border-b border-card-border bg-gradient-to-br from-card via-background to-accent-secondary-muted py-12 sm:py-16 md:py-20">
        <div className="mx-auto grid max-w-6xl items-center gap-9 px-4 lg:grid-cols-[1.15fr_1fr]">
          <div>
            <nav className="mb-4 text-xs text-muted" aria-label="Breadcrumb"><Link href="/">Home</Link> / Repair Academy</nav>
            <p className="text-sm font-semibold uppercase text-accent">Hands-on professional training · Emporia, Kansas</p>
            <h1 className="mt-3 text-4xl font-bold leading-tight tracking-tight sm:text-5xl lg:text-6xl">PixelNation <span className="block text-accent">Repair Academy</span></h1>
            <p className="mt-4 text-lg leading-relaxed text-muted">Real skills. Real repairs. Hands-on training. Build practical microsoldering, diagnostics and board-level repair skills with instructor-guided bench work at our downtown Emporia shop.</p>
            <div className="mt-6 grid max-w-md grid-cols-2 gap-3 sm:grid-cols-3">
              <div className="rounded-xl border border-card-border bg-card p-3"><p className="text-xl font-bold text-accent">$599</p><p className="text-xs text-muted">Courses from</p></div>
              <div className="rounded-xl border border-card-border bg-card p-3"><p className="text-xl font-bold text-accent">{PUBLIC_CLASS_CAPACITY}</p><p className="text-xs text-muted">Students per class</p></div>
              <div className="rounded-xl border border-card-border bg-card p-3"><p className="text-xl font-bold text-accent">3–5 days</p><p className="text-xs text-muted">Focused training</p></div>
            </div>
            <div className="cta-group mt-7"><Button href="/training-courses#schedule">View 2027 dates &amp; pricing</Button><Button href="/training-courses#enrollment" variant="secondary">Request enrollment</Button><Button href="/training/workshops" variant="secondary">Community workshops</Button></div><p className="mt-4 text-sm text-muted">Law enforcement or government agency? <Link href="/law-enforcement-training" className="font-semibold text-accent-secondary hover:underline">View restricted investigator training →</Link></p>
          </div>
          <figure className="overflow-hidden rounded-2xl border border-card-border bg-card shadow-2xl shadow-background/50">
            <div className="relative aspect-[4/3] overflow-hidden"><Image src="/images/repair-photos/hands-on-soldering.webp" alt="A person practicing soldering on a circuit board" fill sizes="(max-width: 1024px) 100vw, 42vw" className="object-cover" priority/></div>
            <figcaption className="border-t border-card-border px-4 py-3 text-xs text-muted">Illustrative soldering practice. Individual workstations and standard training materials are provided for public courses.</figcaption>
          </figure>
        </div>
      </section>
      <AcademyNav />
      <Section id="course-options" title="Build your skills, one course at a time" subtitle="Start with Level 1, progress to Level 2, or specialize in console repair and authorized mobile data recovery.">
        <div className="grid gap-5 sm:grid-cols-2">
          {PUBLIC_COURSES.map(course => (
            <article key={course.id} className="flex flex-col rounded-2xl border border-card-border bg-card p-6">
              <p className="text-xs font-semibold text-accent-secondary">{course.skillLevel} · {course.days} days / {course.days * PUBLIC_INSTRUCTIONAL_HOURS_PER_DAY} hours</p>
              <h3 className="mt-2 text-xl font-bold">{course.name}</h3>
              <p className="mt-3 flex-1 text-sm leading-relaxed text-muted">{course.summary}</p>
              <p className="mt-5 text-2xl font-bold text-accent">{money(course.price)} <span className="text-sm font-normal text-muted">· {money(course.deposit)} deposit option</span></p>
              <Link href={"/training-courses#" + course.id} className="mt-4 font-semibold text-accent-secondary hover:underline">Course details &amp; curriculum →</Link>
            </article>
          ))}
        </div>
        <div className="mt-6 rounded-2xl border border-accent/40 bg-accent-muted p-6">
          <h3 className="text-xl font-bold">Level 1 + Level 2 Bootcamp — $1,699</h3><p className="mt-2 text-sm text-muted">Eight days of training across two scheduled sessions, with a $425 deposit option.</p><div className="cta-group mt-4"><Button href="/training-courses#repair-track" variant="secondary">See bootcamp options</Button></div>
        </div>
      </Section>
      <Section id="workshop" title="At the workbench, not just in the classroom" subtitle={CLASS_HOURS + " for public classes."} alt>
        <div className="grid gap-5 lg:grid-cols-2">
          <div className="rounded-xl border border-card-border bg-background p-6"><h3 className="text-lg font-bold">What is included</h3><ul className="mt-4 space-y-2 text-sm text-muted">{["Individual workstation for each student","Practice boards and repair materials","Instructor-guided practical exercises","Prepared fault scenarios and hands-on evaluation"].map(item => <li key={item} className="flex gap-2"><span aria-hidden className="text-accent">✓</span>{item}</li>)}</ul></div>
          <div className="rounded-xl border border-card-border bg-background p-6"><h3 className="text-lg font-bold">Professional equipment</h3><ul className="mt-4 grid grid-cols-2 gap-3 text-sm text-muted">{TOOLS_EQUIPMENT.map(item => <li key={item}>{item}</li>)}</ul><p className="mt-4 text-sm text-muted">No need to bring your own tools for scheduled public classes.</p></div>
        </div>
        <RepairTrackInstructor />
        <div className="mt-6 rounded-xl border border-card-border bg-background p-5"><h3 className="text-lg font-bold">Build your own bench after training</h3><p className="mt-2 text-sm leading-relaxed text-muted">Explore researched equipment examples, selection tips and a free printable bench checklist. No equipment purchase is required for scheduled public classes.</p><Link href="/technician-resources" className="mt-3 inline-flex min-h-11 items-center font-semibold text-accent underline">Technician resource center →</Link></div>
      </Section>
      <Section id="continuing-education" title="Keep learning after training"><div className="rounded-xl border border-card-border bg-card p-5"><h3 className="text-xl font-bold">PixelNation TechLab</h3><p className="mt-2 text-sm text-muted">Our planned continuing-education membership starts with practical guides and diagnostic resources. Join early access free; no payment is required.</p><div className="cta-group mt-4"><Button href="/techlab" variant="secondary">Explore TechLab</Button></div></div></Section>
      <Section id="registration" title="Training that works for your budget" subtitle="Request a seat and select a deposit or full tuition. We confirm availability and invoice through Square.">
        <div className="grid gap-4 md:grid-cols-3">
          {["Choose a course and scheduled date.", "We verify availability and send a Square invoice.", "Pay the deposit to secure your seat; the balance is due 14 days before training."].map((item,i) => <div key={item} className="rounded-xl border border-card-border bg-card p-5"><p className="text-sm font-bold text-accent-secondary">Step {i+1}</p><p className="mt-2 text-sm text-muted">{item}</p></div>)}
        </div>
        <div className="cta-group mt-6"><Button href="/training-courses#enrollment">Request enrollment</Button><Button href="/training/policies" variant="outline">Registration policies</Button></div>
      </Section>
      <Section id="training-formats" title="Private, shop and investigator training" subtitle="Custom options for working technicians, teams and authorized agencies." alt>
        <div className="grid gap-4 sm:grid-cols-2">{TRAINING_FORMATS.filter(item => item.title !== "Small group classes").map(item => <article key={item.title} className="rounded-xl border border-card-border bg-background p-5"><h3 className="font-bold">{item.title}</h3><p className="mt-2 text-sm text-muted">{item.description}</p></article>)}<article className="rounded-xl border border-card-border bg-background p-5"><h3 className="font-bold">Investigator track</h3><p className="mt-2 text-sm text-muted">Restricted enrollment for verified law enforcement and government investigative personnel. Three five-day courses from $1,995, with agency payment arrangements.</p><Link href="/law-enforcement-training" className="mt-3 block text-sm font-semibold text-accent-secondary">Law enforcement course dates &amp; enrollment →</Link></article></div>
        <div className="cta-group mt-6"><Button href="/contact" variant="secondary">Ask about custom training</Button></div>
      </Section>
      <Section id="travel" title="Plan your training trip" subtitle={SITE.address.singleLine}>
        <p className="max-w-3xl text-muted">Classes take place at our downtown Emporia repair shop. Equipment and training materials are provided; arrange your own travel, lodging and meals. Wait for written enrollment confirmation before booking non-refundable travel. Contact us if you need help planning your arrival.</p>
        <div className="cta-group mt-5"><Button href={SITE.maps.directionsUrl} external variant="secondary">Get directions</Button><Button href={SITE.phoneHref} external variant="outline">Call {SITE.phone}</Button></div>
      </Section>
      <Section id="faq" title="Training FAQs" alt><TrainingPageFaq title="Training questions"/><Link className="mt-5 inline-block font-semibold text-accent-secondary underline" href="/training/faq">See all student questions →</Link></Section>
    </article>
  );
}
