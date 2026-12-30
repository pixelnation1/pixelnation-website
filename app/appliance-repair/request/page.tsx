import Link from "next/link";
import { ApplianceRequestForm } from "@/components/services/ApplianceRequestForm";
import { Breadcrumbs } from "@/components/seo/Breadcrumbs";
import { APPLIANCE_SERVICE_CALL, APPLIANCE_SERVICE_FEE_COPY, getApplianceService } from "@/lib/appliance-services";
import { SITE } from "@/lib/site";

export const metadata = { title: "Request Appliance Repair", robots: { index: false, follow: false } };

export default async function ApplianceRequestPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const query = await searchParams;
  const appliance = getApplianceService(query.appliance);
  return (
    <section className="min-h-[75vh] bg-gradient-to-b from-accent-secondary-muted to-background">
      <div className="mx-auto max-w-5xl px-4 py-5 sm:py-10">
        <Breadcrumbs
          items={[
            { name: "Home", path: "/" },
            { name: "Appliance repair", path: "/appliance-repair" },
            { name: "Request service" },
          ]}
        />
        <div className="grid items-start gap-7 lg:grid-cols-[minmax(0,1fr)_16rem] lg:gap-12">
          <div className="min-w-0">
            <h1 className="text-balance text-2xl font-bold tracking-tight sm:text-4xl">
              Request appliance service
            </h1>
            <p className="mt-3 leading-relaxed text-muted">
              <strong className="text-foreground">${APPLIANCE_SERVICE_CALL} on-site service call.</strong> We visit
              your home or business and quote parts and repair labor separately. We’ll confirm availability and
              timing before your visit.
            </p>
            <div className="mb-4 mt-1 flex flex-wrap items-center justify-between gap-x-4 text-sm">
              <span className="text-muted">* Required fields</span>
              <a
                href={SITE.phoneHref}
                className="inline-flex min-h-11 items-center font-semibold text-accent underline underline-offset-4"
              >
                Call {SITE.phone}
              </a>
            </div>
            <ApplianceRequestForm
              initialAppliance={appliance?.slug ?? ""}
              preview={process.env.VERCEL_ENV !== "production"}
            />
          </div>
          <aside className="rounded-2xl border border-card-border bg-card p-5 lg:sticky lg:top-28">
            <h2 className="font-bold">Before your appointment</h2>
            <p className="mt-3 text-sm leading-relaxed text-muted">{APPLIANCE_SERVICE_FEE_COPY}</p>
            <p className="mt-3 text-sm text-muted">
              Leave the appliance at your location. We’ll come to you once your appointment is confirmed.
            </p>
            <Link
              href="/appliance-repair"
              className="mt-4 inline-flex min-h-11 items-center text-sm text-accent underline"
            >
              View appliance services
            </Link>
          </aside>
        </div>
      </div>
    </section>
  );
}
