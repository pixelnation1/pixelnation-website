import Link from "next/link";
import { AcademyGuide } from "@/components/training/AcademyGuide";
import { RepairTrackInstructor } from "@/components/training/RepairTrackInstructor";
import { createPageMetadata } from "@/lib/seo/metadata";
import { SITE } from "@/lib/site";
import { CLASS_HOURS, PUBLIC_CLASS_CAPACITY } from "@/lib/training-program";

const path = "/training/about";
export const metadata = createPageMetadata({
  path, title: "About PixelNation Repair Academy",
  description: "Meet Nathan Jobe and see how students practice board repair, connector work and diagnostics at our shop in Emporia, Kansas.",
});

export default function AboutAcademy() {
  return (
    <AcademyGuide path={path} title="Inside our Emporia repair shop"
      intro="A customer can tell us when a device stopped working. At the bench, we have to figure out why. That’s the part of repair we teach.">
      <div className="grid gap-8 lg:grid-cols-2">
        <section>
          <h2 className="text-2xl font-bold">How a lesson works</h2>
          <ol className="mt-5 space-y-6">
            {[
              ["Start with the symptom", "Examine a practice board at your own station. Describe what you see under the microscope and what you still need to check."],
              ["Choose your next move", "Work through a guided exercise. Explain the evidence for your decision before you remove a component."],
              ["Check the result", "Inspect your work, compare your findings and explain the result in language a customer could understand."],
            ].map(([heading, copy], i) => (
              <li key={heading} className="flex gap-4">
                <span className="font-mono text-accent-secondary">0{i + 1}</span>
                <div><h3 className="font-bold">{heading}</h3><p className="mt-1 leading-relaxed text-muted">{copy}</p></div>
              </li>
            ))}
          </ol>
        </section>
        <aside className="rounded-2xl border border-card-border bg-card p-6">
          <h2 className="text-2xl font-bold">Plan your visit</h2>
          <p className="mt-4">{SITE.address.singleLine}</p>
          <p className="mt-2">{CLASS_HOURS}</p>
          <p className="my-5 text-muted">Up to {PUBLIC_CLASS_CAPACITY} students per public class. We supply equipment, practice boards and standard materials. Wait for your written confirmation before booking travel.</p>
          <a href={SITE.maps.directionsUrl} className="font-semibold text-accent-secondary underline">Get directions</a>
        </aside>
      </div>
      <section>
        <h2 className="text-2xl font-bold">Meet your instructor</h2>
        <RepairTrackInstructor />
      </section>
      <Link href="/training/why-us" className="inline-block font-bold text-accent-secondary underline">Try a sample console diagnosis →</Link>
    </AcademyGuide>
  );
}
