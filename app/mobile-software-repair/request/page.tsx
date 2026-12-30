import Link from "next/link";
import { Breadcrumbs } from "@/components/seo/Breadcrumbs";
import { MobileSoftwareRequestForm } from "@/components/services/MobileSoftwareRequestForm";
import { MOBILE_SOFTWARE_PATH, getMobileSoftwareService, SOFTWARE_PRICING_NOTE } from "@/lib/mobile-software";
import { SITE } from "@/lib/site";
export const metadata = { title: "Request Mobile Software Repair", robots: { index: false, follow: false } };
export default async function RequestPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const service = getMobileSoftwareService((await searchParams).service);
  return (
    <section className="min-h-[75vh] bg-gradient-to-b from-accent-secondary-muted to-background">
      <div className="mx-auto max-w-5xl px-4 py-5 sm:py-10">
        <Breadcrumbs
          items={[
            { name: "Home", path: "/" },
            { name: "Mobile software repair", path: MOBILE_SOFTWARE_PATH },
            { name: "Request service" },
          ]}
        />
        <div className="grid items-start gap-7 lg:grid-cols-[minmax(0,1fr)_16rem] lg:gap-12">
          <div className="min-w-0">
            <h1 className="text-balance text-2xl font-bold tracking-tight sm:text-4xl">
              Request mobile software repair
            </h1>
            <p className="mt-3 leading-relaxed text-muted">
              Choose Emporia drop-off or mail-in service below. We’ll confirm eligibility and final pricing before
              any work. This request does not authorize repairs, data erasure or account changes.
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
            <MobileSoftwareRequestForm
              initialService={service?.slug ?? ""}
              preview={process.env.VERCEL_ENV !== "production"}
            />
          </div>
          <aside className="rounded-2xl border border-card-border bg-card p-5 lg:sticky lg:top-28">
            <h2 className="font-bold">Before your appointment</h2>
            <p className="mt-3 text-sm leading-relaxed text-muted">{SOFTWARE_PRICING_NOTE}</p>
            <p className="mt-3 text-sm text-muted">
              Bring proof of ownership and ID for account-related assistance. Never enter PINs, passwords or
              account recovery codes here.
            </p>
            <Link
              href={MOBILE_SOFTWARE_PATH}
              className="mt-4 inline-flex min-h-11 items-center text-sm text-accent underline"
            >
              View all software services
            </Link>
          </aside>
        </div>
      </div>
    </section>
  );
}
