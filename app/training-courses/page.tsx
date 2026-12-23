import { AcademyNav } from "@/components/training/AcademyGuide";
import Image from "next/image";
import Link from "next/link";
import { createPageMetadataFromLegacy } from "@/lib/seo/metadata";
import { TrainingPageFaq } from "@/components/faq/RepairPageFaq";
import { TrainingCoursesStructuredData } from "@/components/services/TrainingCoursesStructuredData";
import { RepairTrackInstructor } from "@/components/training/RepairTrackInstructor";
import { RepairTrackPolicies } from "@/components/training/RepairTrackPolicies";
import { TrainingEnrollmentForm } from "@/components/training/TrainingEnrollmentForm";
import { Section } from "@/components/Section";
import { Button } from "@/components/ui/Button";
import { INVESTIGATOR_TRACK_COURSES, TRAINING_COURSES_METADATA } from "@/lib/training-courses-page";
import { getPublicSeats } from "@/lib/academy/store";
import { ENROLLMENT_OPTIONS, CLASS_HOURS, PUBLIC_INSTRUCTIONAL_HOURS_PER_DAY, PUBLIC_CLASS_CAPACITY, PUBLIC_COURSES, PUBLIC_SESSIONS, centralToday, money } from "@/lib/training-program";
import { SITE } from "@/lib/site";

export const metadata = createPageMetadataFromLegacy(TRAINING_COURSES_METADATA);
const requestLink = (id: string) => "/training-courses?session=" + encodeURIComponent(id) + "#enrollment";

export default async function TrainingCoursesPage({ searchParams }: { searchParams: Promise<{ session?: string | string[] }> }) {
  const { session } = await searchParams;
  const today = centralToday();
  const seats = await getPublicSeats();
  const fullIds: string[] = ENROLLMENT_OPTIONS.filter(item => seats?.[item.id] === 0).map(item => item.id);
  function action(id: string, label: string) {
    const option = ENROLLMENT_OPTIONS.find(item => item.id === id);
    if (!option || option.starts <= today) return null;
    if (fullIds.includes(id)) {
      const subject = encodeURIComponent("Waitlist request — " + option.name + " " + option.dates);
      return <a className="font-semibold text-accent underline" href={SITE.emailHref + "?subject=" + subject}>Fully booked · Email for waitlist ({option.dates})</a>;
    }
    const remaining = seats?.[id];
    return <div>
      {remaining !== undefined && remaining <= 2 && <p className="text-sm font-semibold">{remaining} {remaining === 1 ? "seat" : "seats"} remaining</p>}
      <Button href={requestLink(id)} variant="secondary">{label}</Button>
    </div>;
  }
  const sessions = PUBLIC_SESSIONS.filter(item => item.start > today);
  const initialSession = typeof session === "string" ? session : undefined;

  return (
    <article>
      <TrainingCoursesStructuredData />
      <section className="border-b border-card-border bg-gradient-to-br from-card via-background to-accent-secondary-muted py-12 sm:py-16">
        <div className="mx-auto grid max-w-6xl items-center gap-9 px-4 lg:grid-cols-[1.2fr_1fr]">
          <div>
            <nav className="mb-4 text-xs text-muted" aria-label="Breadcrumb"><Link href="/">Home</Link> / <Link href="/training">Repair Academy</Link> / Courses</nav>
            <p className="text-sm font-semibold uppercase text-accent">PixelNation Repair Academy · Emporia, Kansas</p>
            <h1 className="mt-2 text-3xl font-bold tracking-tight sm:text-4xl lg:text-5xl">2027 Repair Academy courses &amp; schedule</h1>
            <p className="mt-4 max-w-xl text-lg leading-relaxed text-muted">Choose your next step in microsoldering, board-level diagnostics or specialist repair. Public courses start at $599 with a deposit option, instructor-led practical work and a six-student limit.</p>
            <div className="mt-6 flex flex-wrap gap-2 text-sm font-medium"><span className="rounded-lg border border-card-border px-3 py-2">{PUBLIC_CLASS_CAPACITY} students per class</span><span className="rounded-lg border border-card-border px-3 py-2">Equipment provided</span><span className="rounded-lg border border-card-border px-3 py-2">{3 * PUBLIC_INSTRUCTIONAL_HOURS_PER_DAY}–{5 * PUBLIC_INSTRUCTIONAL_HOURS_PER_DAY} instructional hours</span></div>
            <div className="cta-group mt-7"><Button href="#schedule">See 2027 dates</Button><Button href="#enrollment" variant="secondary">Request enrollment</Button></div>
          </div>
          <figure className="overflow-hidden rounded-2xl border border-card-border bg-card shadow-2xl shadow-background/50">
            <div className="relative aspect-[4/3] overflow-hidden"><Image src="/images/repair-photos/hands-on-soldering.webp" alt="Hands-on soldering practice on a circuit board" fill sizes="(max-width: 1024px) 100vw, 40vw" className="object-cover" priority/></div>
            <figcaption className="border-t border-card-border px-4 py-3 text-xs text-muted">Illustrative soldering practice.</figcaption>
          </figure>
        </div>
      </section>
      <AcademyNav />

      <Section id="schedule" title="2027 training dates" subtitle={CLASS_HOURS + " · " + SITE.address.singleLine + ". Requests are subject to seat availability."} className="scroll-mt-24">
        {sessions.length ? <div className="grid gap-3">
          {sessions.map(item => {
            const course = PUBLIC_COURSES.find(c => c.id === item.courseId)!;
            return <div key={item.id} className="flex flex-col gap-4 rounded-xl border border-card-border bg-card p-4 sm:flex-row sm:items-center sm:justify-between sm:p-5">
              <div className="min-w-0"><p className="text-sm font-semibold text-accent-secondary">{item.dates}</p><Link href={"#" + course.id} className="mt-1 block font-bold text-foreground hover:text-accent">{course.name}</Link><p className="mt-1 text-sm text-muted">{course.days} days · {course.days * PUBLIC_INSTRUCTIONAL_HOURS_PER_DAY} instructional hours</p></div>
              <div className="flex flex-wrap items-center gap-4 sm:justify-end"><div><p className="font-bold text-foreground">{money(course.price)}</p><p className="text-xs text-muted">{money(course.deposit)} deposit option</p></div>{action(item.id, seats ? "Request a seat" : "Check availability")}</div>
            </div>;
          })}
        </div> : <p className="text-muted">No future public dates are currently listed. <Link className="text-accent underline" href="/contact">Ask about upcoming classes.</Link></p>}
        <p className="mt-4 text-sm text-muted">We confirm availability before invoicing. Public classes have six individual workstations; no payment is collected when you submit a request.</p>
      </Section>

      <Section id="repair-track" title="Repair technician courses" subtitle="Choose the right starting point for your experience. Expand each curriculum for a day-by-day breakdown." alt>
        <div className="grid items-start gap-5 md:grid-cols-2">
          {PUBLIC_COURSES.map(course => (
            <article key={course.id} id={course.id} className="scroll-mt-24 rounded-2xl border border-card-border bg-background p-5 sm:p-7">
              <p className="text-xs font-semibold text-accent-secondary">{course.skillLevel} · {course.days} days / {course.days * PUBLIC_INSTRUCTIONAL_HOURS_PER_DAY} hours</p>
              <h3 className="mt-2 text-2xl font-bold">{course.name}</h3>
              <div className="mt-4 flex flex-wrap items-baseline gap-3"><p className="text-3xl font-bold text-accent">{money(course.price)}</p><p className="text-sm text-muted">per student · {money(course.deposit)} deposit option</p></div>
              <p className="mt-4 text-sm leading-relaxed text-muted">{course.summary}</p>
              <p className="mt-4 text-sm"><strong>Who should attend:</strong> <span className="text-muted">{course.audience}</span></p>
              <p className="mt-2 text-sm"><strong>Prerequisite:</strong> <span className="text-muted">{course.prerequisite}</span></p>
              <h4 className="mt-5 font-semibold">Learning objectives</h4>
              <ul className="mt-2 space-y-2 text-sm text-muted">{course.outcomes.map(outcome => <li key={outcome} className="flex gap-2"><span aria-hidden className="text-accent">✓</span>{outcome}</li>)}</ul>
              <details className="mt-5 rounded-xl border border-card-border p-4">
                <summary className="cursor-pointer font-semibold text-accent-secondary">View full day-by-day curriculum</summary>
                <div className="mt-4 space-y-4">{course.curriculum.map(([title, topics], index) => <div key={title}><h4 className="font-semibold">Day {index + 1} — {title}</h4><ul className="mt-2 list-disc space-y-1 pl-5 text-sm text-muted">{topics.map(topic => <li key={topic}>{topic}</li>)}</ul></div>)}</div>
              </details>
              <div className="mt-5 space-y-2">{sessions.filter(item => item.courseId === course.id).map(item => <div key={item.id}>{action(item.id, (seats ? "Request " : "Check availability for ") + item.dates)}</div>)}</div>
            </article>
          ))}
        </div>
        <div className="mt-6 rounded-2xl border border-accent/50 bg-accent-muted p-6 sm:p-8">
          <div className="grid gap-5 lg:grid-cols-[1.5fr_1fr] lg:items-center">
            <div><h3 className="text-2xl font-bold">Board Repair Bootcamp</h3><p className="mt-2 text-muted">Level 1 + Level 2 · 8 days · {8 * PUBLIC_INSTRUCTIONAL_HOURS_PER_DAY} instructional hours. Take both courses for $1,699, a $199 saving compared with registering separately.</p><p className="mt-3 text-sm text-muted">$425 deposit option · $1,274 remaining, due 14 days before the first session. Both dates must be confirmed.</p></div>
            <div><p className="text-3xl font-bold text-accent">$1,699</p><div className="mt-3 flex flex-col gap-2">{action("bootcamp-spring", "Feb + Mar bootcamp")}{action("bootcamp-summer", "Apr + Jun bootcamp")}</div></div>
          </div>
        </div>
        <RepairTrackInstructor />
        <p className="mt-4 text-sm text-muted">Planning a bench of your own? <Link href="/technician-resources" className="font-semibold text-accent underline">Explore our equipment guides and free bench checklist</Link>.</p>
      </Section>

      <Section id="continuing-education" title="Continuing learning after class" alt><p className="max-w-3xl text-sm text-muted">Explore PixelNation TechLab, a planned $19.99/month membership for repair technicians. Joining the early-access list is free and separate from course enrollment.</p><div className="cta-group mt-4"><Button href="/techlab" variant="secondary">Explore TechLab</Button></div></Section>
      <Section id="enrollment" title="Request your seat" subtitle="Choose a course and payment preference. We will confirm space and email your Square invoice." className="scroll-mt-24">
        <div className="grid gap-6 lg:grid-cols-[1.2fr_0.8fr] lg:items-start">
          {initialSession && fullIds.includes(initialSession) && <div className="mb-4">{action(initialSession, "")}</div>}
          <TrainingEnrollmentForm fullIds={fullIds} key={initialSession ?? "new"} today={today} initialSession={initialSession} preview={process.env.VERCEL_ENV === "preview"} />
          <aside className="rounded-2xl border border-card-border bg-card p-5 sm:p-7">
            <h3 className="text-lg font-bold">How enrollment works</h3>
            <ol className="mt-4 list-decimal space-y-4 pl-5 text-sm text-muted">
              <li>Submit a request for one student and your preferred dates.</li>
              <li>We review availability and prerequisites, then send a Square invoice.</li>
              <li>Pay the deposit or full tuition to secure your confirmed seat. Your deposit is credited toward the total.</li>
              <li>If you choose a deposit, pay your remaining balance 14 days before class.</li>
            </ol>
            <p className="mt-4 border-t border-card-border pt-4 text-sm text-muted">Questions about experience, travel or private training? Call <a className="text-accent-secondary font-semibold" href={SITE.phoneHref}>{SITE.phone}</a>.</p>
          </aside>
        </div>
      </Section>
      <Section id="repair-registration-policies" title="Registration &amp; course policies" subtitle="Public repair track. Please review before requesting enrollment." alt className="scroll-mt-24"><RepairTrackPolicies /></Section>

      <Section id="investigator-track" title="Law enforcement & digital forensics training" subtitle="A separate, restricted professional track for verified law enforcement and authorized government personnel." className="scroll-mt-24">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {INVESTIGATOR_TRACK_COURSES.map(course => <article key={course.id} id={course.id} className="scroll-mt-24 rounded-xl border border-card-border bg-card p-5"><p className="text-xs font-semibold text-accent-secondary">5 days · 35 instructional hours</p><h3 className="mt-2 text-lg font-bold">{course.name}</h3><p className="mt-3 text-2xl font-bold text-accent">{course.priceDisplay}</p><p className="mt-2 text-sm text-muted">{course.summary}</p><Link href={"/law-enforcement-training#" + course.id} className="mt-4 block font-semibold text-accent-secondary hover:underline">View investigator course →</Link></article>)}
        </div>
        <p className="mt-5 text-sm text-muted">Agency verification is required; government purchase orders and department invoices are available subject to approval. Scheduled group classes are limited to six students.</p>
        <div className="cta-group mt-5"><Button href="/law-enforcement-training">View law enforcement training &amp; dates</Button><Button href="/law-enforcement-training#agency-enrollment" variant="secondary">Request agency enrollment</Button></div>
      </Section>
      <Section id="custom-training" title="Private and custom training" subtitle="Training designed around your team's goals, skill level and shop workflow." alt><div className="cta-group"><Button href="/contact">Request custom training</Button><Button href="/training" variant="secondary">Academy overview</Button></div></Section>
      <Section id="faq" title="Training FAQs"><TrainingPageFaq title="Enrollment and training questions"/><Link className="mt-5 inline-block font-semibold text-accent-secondary underline" href="/training/faq">See all student questions →</Link></Section>
    </article>
  );
}
