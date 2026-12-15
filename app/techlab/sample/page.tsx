import Link from "next/link";
import { PrintWorksheetButton } from "@/components/techlab/PrintWorksheetButton";
import { Button } from "@/components/ui/Button";
import { createPageMetadata } from "@/lib/seo/metadata";

export const metadata = createPageMetadata({
  title: "Free Diagnostic Intake Worksheet | PixelNation TechLab",
  titleAbsolute: true,
  path: "/techlab/sample",
  description: "Free printable PixelNation TechLab worksheet for documenting device symptoms, repair scope, assessment, and diagnostic decisions.",
});

const groups = [
  { title: "1. Intake and objective", prompts: ["Device model / internal job reference:", "Reported fault and when it occurs:", "Customer's priority (restore function, preserve data, or assess only):"] },
  { title: "2. Device condition and history", prompts: ["Visible damage or signs of prior work:", "Known-good accessories or tests already tried:", "Known safety concerns or limitations:"] },
  { title: "3. Assessment plan", prompts: ["What can be verified without changing device state?", "Relevant manufacturer guidance or model reference:", "Hypothesis and evidence needed to distinguish it from other faults:"] },
  { title: "4. Pause and authorize", prompts: ["What work has been approved? What remains outside scope?", "If the data or device is at risk, what is the appropriate stop / referral decision?", "Estimate and next update agreed with customer:"] },
  { title: "5. Results and handoff", prompts: ["Findings and work performed:", "Functions verified / outstanding limitations:", "Disposition, next steps, and applicable invoice-specific warranty:"] },
];

export default function SampleWorksheetPage() {
  return <article className="mx-auto max-w-4xl px-4 py-9 sm:py-14 print:max-w-none print:bg-white print:p-0 print:text-black">
    <nav className="mb-4 text-xs text-muted print:hidden" aria-label="Breadcrumb"><Link href="/techlab" className="hover:text-accent">PixelNation TechLab</Link> / Free sample</nav>
    <p className="text-sm font-semibold text-accent-secondary print:text-black">PixelNation TechLab · Sample resource</p>
    <h1 className="mt-2 text-3xl font-bold tracking-tight sm:text-4xl print:text-2xl">Diagnostic intake &amp; decision worksheet</h1>
    <p className="mt-3 text-muted print:text-black">Use this blank template to document a repair at your own authorized bench. Record observations and approval before deciding on further work. Keep the completed worksheet securely with your internal ticket; do not publish private customer information.</p>
    <div className="cta-group mt-5 print:hidden"><PrintWorksheetButton/><Button href="/techlab#early-access" variant="outline">Join free early access</Button></div>
    <div className="mt-6 grid gap-4 sm:grid-cols-2 print:block">
      {groups.map(g => <section key={g.title} className="rounded-xl border border-card-border bg-card p-5 print:mb-3 print:break-inside-avoid print:border-gray-500 print:bg-white print:p-3">
        <h2 className="text-lg font-bold print:text-sm">{g.title}</h2>
        <div className="mt-3 space-y-3 print:mt-1 print:space-y-1">{g.prompts.map(p => <div key={p}><p className="text-sm leading-relaxed print:text-xs">{p}</p><div aria-hidden="true" className="mt-1 h-6 border-b border-dashed border-card-border print:h-4 print:border-gray-500"/><div aria-hidden="true" className="h-6 border-b border-dashed border-card-border print:h-4 print:border-gray-500"/></div>)}</div>
      </section>)}
    </div>
    <p className="mt-5 text-xs leading-relaxed text-muted print:text-black">Educational planning aid, not device-specific instructions or a guarantee of safety, successful diagnosis, repair or data recovery. Stop if the job exceeds your training, if there is hazardous damage, or if authorization is unclear. Use appropriate manufacturer guidance and safety practices.</p>
    <div className="mt-5 border-t border-card-border pt-5 print:hidden"><h2 className="text-xl font-bold">Want more resources like this?</h2><p className="mt-2 text-sm text-muted">TechLab is being built for repair technicians who want practical continuing education between hands-on training courses.</p><Link href="/techlab#early-access" className="mt-3 inline-flex min-h-11 items-center font-semibold text-accent underline">Request early-access updates →</Link></div>
    <p className="mt-5 text-xs text-muted print:text-black">pixelnation.co/techlab/sample</p>
  </article>;
}
