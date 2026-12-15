import Link from "next/link";
import { BenchChecklist } from "@/components/resources/BenchChecklist";
import { Button } from "@/components/ui/Button";
import { RESOURCE_ROOT } from "@/lib/technician-resources";
import { createPageMetadata } from "@/lib/seo/metadata";

export const metadata = createPageMetadata({
  title: "Free Microsoldering Bench Checklist | PixelNation",
  titleAbsolute: true,
  path: RESOURCE_ROOT + "/bench-checklist",
  description: "Plan your electronics repair and microsoldering equipment with a free interactive, printable bench setup checklist.",
});

export default function BenchChecklistPage() {
  return <article className="mx-auto max-w-5xl px-4 py-9 sm:py-14 print:max-w-none print:bg-white print:p-0 print:text-black">
    <nav className="mb-4 text-xs text-muted print:hidden" aria-label="Breadcrumb"><Link href={RESOURCE_ROOT} className="hover:text-accent">Technician resources</Link> / Bench checklist</nav>
    <p className="mb-2 text-sm font-semibold text-accent-secondary print:text-black">PixelNation · Technician resources</p>
    <h1 className="text-4xl font-bold tracking-tight sm:text-5xl print:text-2xl">Microsoldering bench checklist</h1>
    <p className="mb-6 mt-3 max-w-3xl text-muted print:text-black">Plan the essentials first and add specialty gear only when your work requires it. This is a planning aid, not a certification of workstation safety or repair readiness.</p>
    <BenchChecklist/>
    <p className="mt-6 text-sm text-muted print:text-black">Check the manufacturer instructions, correct compatibility and appropriate safety procedures before working on a device. Scheduled PixelNation public classes include the necessary workstations and practice materials.</p>
    <div className="cta-group mt-6 print:hidden"><Button href="/training-courses">See hands-on courses</Button><Button href={RESOURCE_ROOT} variant="outline">All equipment guides</Button></div>
    <p className="mt-6 text-xs text-muted print:text-black">pixelnation.co/technician-resources/bench-checklist</p>
  </article>;
}
