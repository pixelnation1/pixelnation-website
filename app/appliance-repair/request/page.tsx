import Link from "next/link";
import { ApplianceRequestForm } from "@/components/services/ApplianceRequestForm";
import { Breadcrumbs } from "@/components/seo/Breadcrumbs";
import { APPLIANCE_SERVICE_FEE_COPY, getApplianceService } from "@/lib/appliance-services";
import { SITE } from "@/lib/site";

export const metadata = { title: "Request Appliance Repair", robots: { index: false, follow: false } };

export default async function ApplianceRequestPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const query = await searchParams;
  const appliance = getApplianceService(query.appliance);
  return <section className="min-h-[75vh] bg-gradient-to-b from-accent-secondary-muted to-background">
    <div className="mx-auto max-w-5xl px-4 py-8 sm:py-12">
      <Breadcrumbs items={[{name:"Home",path:"/"},{name:"Appliance repair",path:"/appliance-repair"},{name:"Request service"}]}/>
      <div className="grid items-start gap-7 md:grid-cols-[minmax(0,1fr)_16rem] lg:gap-12">
        <div><h1 className="text-3xl font-bold tracking-tight sm:text-4xl">Request appliance service</h1><p className="mb-6 mt-3 text-muted">Tell us what needs fixing and where you need service. We come to your home or business and will contact you to confirm eligibility, timing and pricing. This request does not authorize a repair.</p><ApplianceRequestForm initialAppliance={appliance?.slug ?? ""} preview={process.env.VERCEL_ENV !== "production"}/></div>
        <aside className="rounded-2xl border border-card-border bg-card p-5 md:sticky md:top-24"><h2 className="font-bold">Before your appointment</h2><p className="mt-3 text-sm leading-relaxed text-muted">{APPLIANCE_SERVICE_FEE_COPY}</p><p className="mt-3 text-sm text-muted">Leave the appliance at your location. We’ll come to you once your appointment is confirmed.</p><Link href="/appliance-repair" className="mt-4 inline-flex min-h-11 items-center text-sm text-accent underline">View appliance services</Link><p className="mt-3 text-sm">Need help? <a href={SITE.phoneHref} className="font-semibold text-accent underline">{SITE.phone}</a></p></aside>
      </div>
    </div>
  </section>;
}
