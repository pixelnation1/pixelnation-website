import Link from "next/link";
import { AcademyGuide } from "@/components/training/AcademyGuide";
import { RepairTrackPolicies } from "@/components/training/RepairTrackPolicies";
import { createPageMetadata } from "@/lib/seo/metadata";
import { PUBLIC_COURSES, ENROLLMENT_OPTIONS, money } from "@/lib/training-program";
import { SITE } from "@/lib/site";

const path = "/training/policies";
export const metadata = createPageMetadata({
  path, title: "Repair Academy payments and refunds",
  description: "Review public course tuition, deposits, remaining balances, cancellations, transfers and travel expenses before requesting a seat.",
});

const bootcamp = ENROLLMENT_OPTIONS.find(option => option.id.startsWith("bootcamp-"));
const prices = [...PUBLIC_COURSES, ...(bootcamp ? [bootcamp] : [])];

export default function Policies() {
  return (
    <AcademyGuide path={path} title="Payments and refunds"
      intro="Review these terms for scheduled public repair classes before requesting a seat. Contact us separately about private or investigator training.">
      <section id="workshops" className="scroll-mt-28">
        <h2 className="text-2xl font-bold">Community workshops</h2>
        <p>We hold an available seat for up to 30 minutes while you pay in full through Square. A waitlist request is free. If a seat opens, the offer lasts up to 24 hours. Holds and offers end when class begins.</p>
        <p>Use the same account or guest email to return to <Link href="/training/workshops" className="underline">your workshop</Link>. You can withdraw an unpaid reservation or ask us to cancel or reschedule a paid booking. Staff will review your request and contact you. A request alone does not change your seat or issue a refund. Call 620-779-7158 for help.</p>
        <p>We store your registration, electronic signature and the release you accepted. For the parent and teen workshop, the signing adult must attend with the teen. Enter gift card details only on Square.</p>
      </section>
      <section>
        <h2 className="mb-4 text-2xl font-bold">Registration and cancellation terms</h2>
        <RepairTrackPolicies />
      </section>
      <section id="balances" className="scroll-mt-28">
        <h2 className="text-2xl font-bold">What remains after a deposit?</h2>
        <p className="mt-2 text-muted">The deposit is part of tuition. Availability depends on your start date.</p>
        <div className="mt-5 grid gap-4 md:grid-cols-2">
          {prices.map(course => (
            <article key={course.id} className="rounded-xl border border-card-border bg-card p-5">
              <h3 className="font-bold">{course.name}</h3>
              <dl className="mt-4 grid grid-cols-3 gap-2">
                {[["Tuition", course.price], ["Deposit", course.deposit], ["Balance", course.price - course.deposit]].map(([label, value]) => (
                  <div key={label}><dt className="text-sm text-muted">{label}</dt><dd className="font-mono font-bold">{money(Number(value))}</dd></div>
                ))}
              </dl>
            </article>
          ))}
        </div>
      </section>
      <section className="max-w-3xl">
        <h2 className="text-2xl font-bold">Need to change a booking?</h2>
        <p className="my-3 leading-relaxed text-muted">Send your name, course, scheduled dates and requested change to <a className="underline" href={SITE.emailHref}>{SITE.email}</a>. Leave out payment card details. Wait for confirmation before changing travel plans.</p>
        <Link className="font-semibold text-accent-secondary underline" href="/privacy-policy#academy">How we handle student information</Link>
      </section>
    </AcademyGuide>
  );
}
