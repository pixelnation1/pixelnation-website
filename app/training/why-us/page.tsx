import Link from "next/link";
import { AcademyGuide } from "@/components/training/AcademyGuide";
import { createPageMetadata } from "@/lib/seo/metadata";
import { PUBLIC_COURSES, money } from "@/lib/training-program";

const path = "/training/why-us";
export const metadata = createPageMetadata({
  path, title: "Why train at PixelNation Repair Academy?",
  description: "Try a no-video console diagnosis and compare hands-on courses by experience, prerequisites and tuition.",
});

export default function WhyAcademy() {
  return (
    <AcademyGuide path={path} title="Would you quote the HDMI port?"
      intro="A console slipped off a shelf. It still powers on, but the TV says “No signal.” Try this sample exercise before choosing a course.">
      <section className="rounded-2xl border border-card-border bg-card p-6 sm:p-8">
        <h2 className="text-2xl font-bold">Two consoles. Same symptom.</h2>
        <p className="my-3 text-muted">Decide what you would tell each customer, then reveal the instructor’s reasoning.</p>
        {[
          ["A", "A different cable restores the picture. The original cable fails on another working console.", "The failure follows the cable. Repeat the test and explain the result before quoting any board work. If the picture drops again with the replacement, reopen the diagnosis."],
          ["B", "A verified cable and display still give no picture. Under magnification, the connector has displaced contacts.", "A connector estimate is reasonable. Explain that the fall may also have damaged the board. Agree on the scope before proceeding, then check picture and sound and document any remaining fault."],
        ].map(([id, clue, answer]) => (
          <div key={id} className="border-t border-card-border py-5">
            <h3 className="font-bold">Console {id}</h3>
            <p className="mt-2 max-w-3xl">{clue}</p>
            <details><summary className="cursor-pointer py-3 font-semibold text-accent-secondary">What would we do with console {id}?</summary>
              <p className="max-w-3xl leading-relaxed text-muted">{answer}</p>
            </details>
          </div>
        ))}
      </section>
      <section>
        <h2 className="text-2xl font-bold">Which skill do you want to practice?</h2>
        <p className="mt-2 text-muted">Each student works at an individual station with instructor feedback. Choose a course to see the daily exercises.</p>
        <div className="mt-5 grid gap-4 md:grid-cols-2">
          {PUBLIC_COURSES.map(course => (
            <Link key={course.id} href={"/training-courses#" + course.id} className="rounded-xl border border-card-border p-5 hover:border-accent">
              <h3 className="text-lg font-bold">{course.shortName} →</h3>
              <p className="my-2 text-sm font-semibold text-accent-secondary">{course.days} days · {money(course.price)}</p>
              <p className="text-sm leading-relaxed text-muted">{course.summary}</p>
              <p className="mt-4 text-sm"><strong>Prerequisite</strong> · {course.prerequisite}</p>
            </Link>
          ))}
        </div>
      </section>
      <p>Training a team? <Link className="underline" href="/training-courses#custom-training">Discuss a private session</Link> or <Link className="underline" href="/technician-resources">explore free bench resources</Link>.</p>
    </AcademyGuide>
  );
}
