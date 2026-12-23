import Link from "next/link";
import { AcademyGuide } from "@/components/training/AcademyGuide";
import { createPageMetadata } from "@/lib/seo/metadata";
import { Payback } from "./Payback";

const path = "/training/downloads";
export const metadata = createPageMetadata({
  path, title: "Free repair worksheets and training cost calculator",
  description: "Download a console diagnosis exercise, bench inspection sheet and outsourced repair log. Estimate how many repairs could cover your training costs.",
});
const resources = [
  ["No-video console lab", "Compare two consoles with identical symptoms. Make your call before revealing the instructor notes.", "no-video-lab.html", "Printable HTML"],
  ["Bench inspection sheet", "Record the symptom, evidence, permission to proceed and verification results on a practice job.", "bench-inspection.html", "Printable HTML"],
  ["Outsourced repair log", "Track costs and volume by job type in Excel or Sheets. Replace the example row before using your numbers.", "outsourced-repairs.csv", "CSV"],
];

export default function Downloads() {
  return (
    <AcademyGuide path={path} title="Free repair worksheets"
      intro="Practice a diagnosis, document a job or work out what training could save your shop. No signup required.">
      <div className="grid gap-5 md:grid-cols-3">
        {resources.map(([name, description, file, format]) => (
          <article key={file} className="flex flex-col rounded-2xl border border-card-border bg-card p-6">
            <p className="text-sm font-semibold text-accent-secondary">{format} · Free</p>
            <h2 className="mt-3 text-xl font-bold">{name}</h2>
            <p className="mb-6 mt-3 flex-1 leading-relaxed text-muted">{description}</p>
            <a download href={"/academy/" + file} aria-label={"Download " + name} className="rounded-xl bg-accent px-4 py-3 text-center font-bold text-background hover:bg-accent-hover">Download ↓</a>
          </article>
        ))}
      </div>
      <p>Open either HTML file in a browser to print it or save it as a PDF. For equipment planning, try our <Link className="underline" href="/technician-resources/bench-checklist">bench checklist</Link>.</p>
      <Payback />
      <Link className="inline-block font-semibold underline" href="/training/manuals">Explore the training manuals →</Link>
    </AcademyGuide>
  );
}
