import Link from "next/link";
import { SaveRepair } from "@/components/contact/RepairExtras";
import {retail} from "@/lib/retail-rates";
import { readRates,repairDetails } from "@/lib/repairforge";
import Image from "next/image";
import { redirect } from "next/navigation";
import { applianceRequestHref } from "@/lib/appliance-services";
import { ContactForm } from "@/components/contact/ContactForm";
import { repairGroups } from "@/components/services/RepairFinder";
import { galaxies, iphones } from "@/lib/phone-prices";
import { getRepairRequest, repairRequestHref, BOOK_REPAIR_HREF } from "@/lib/repair-request";
import { SITE } from "@/lib/site";
import { options, amount, consoles, other } from "@/lib/repair-options";
import { Models } from "./Models";

export const metadata = {
  title: "Repair prices and appointments",
  robots: { index: false },
};

export default async function StartRepair({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const query = await searchParams;
  if (query.category === "mobile-software-repair") redirect("/mobile-software-repair/request");
  if (query.category === "appliance-repair") redirect(applianceRequestHref());
  const group = repairGroups.find((g) => g.service === query.category);
  const category = group?.service ?? "";
  const request = getRepairRequest(category);
  const mobile = category === "phone-repair";
  const brands = [
    "Apple iPhone",
    "Samsung Galaxy",
    "Google Pixel",
    "Tablet",
    "Other phone",
  ];
  const brand = mobile ? brands.find((b) => b === query.brand) : undefined;
  const phones =
    brand === brands[0] ? iphones : brand === brands[1] ? galaxies : [];
  const prefix = brand === brands[0] ? "iPhone " : "Galaxy ";
  const models = phones.length
    ? phones.map((p) => prefix + p.model)
    : category === "console-repair"
      ? consoles
      : [];
  const model = models.find((m) => m === query.model);
  const manual = models.length > 0 && query.model === "other";
  const device = model || (mobile && !models.length ? brand : "") || "";
  // A device family can label a request, but it is not a priced model.
  const catalogModel = model === "Xbox (other model)" ? "" : model || "";
  const rates=catalogModel?await readRates():null;
  const items = [
    ...options(
      category,
      catalogModel,
      phones.find((p) => prefix + p.model === model),
    ).map(o=>retail(o,catalogModel,rates)),
    other,
  ];
  const step = !group
    ? 0
    : mobile && !brand
      ? 1
      : models.length && !model && !manual
        ? 2
        : 3;
  const choice =
    step === 3 ? items.find((item) => item.id === query.issue) : undefined;
  const mailIn = query.intake === "mail-in";
  if (mailIn && !choice && !model) redirect(repairRequestHref(category, true));
  const requestCode = category === "console-repair" && model === "PlayStation 5" && choice?.id === "hdmi"
    ? "ps5-hdmi-repair" : category;
  const details: { available?: boolean; timing?: string } = choice && catalogModel && choice !== other ? await repairDetails(catalogModel + "|" + choice.id) : {};
  const preview = process.env.VERCEL_ENV === "preview";
  const stages = [
    "Device",
    ...(mobile ? ["Brand"] : []),
    ...(models.length ? ["Model"] : []),
    "Repair",
    "Request",
  ];
  const index = choice
    ? stages.length - 1
    : step === 3
      ? stages.length - 2
      : step === 2
        ? stages.length - 3
        : step;
  const fromPixel = query.via === "pixel";
  const root = fromPixel ? "/start-repair?via=pixel" : "/start-repair";
  const categoryBase = root + (fromPixel ? "&" : "?") + "category=";
  const categoryUrl = categoryBase + category;
  const brandUrl =
    categoryUrl + (brand ? "&brand=" + encodeURIComponent(brand) : "");
  const modelBase = brandUrl + "&model=";
  const issueBase = models.length
    ? modelBase + encodeURIComponent(model || "other")
    : brandUrl;
  const issueUrl = issueBase + (mailIn ? "&intake=mail-in" : "");
  const back = choice
    ? issueUrl
    : step === 3 && models.length
      ? brandUrl
      : step > 1 && mobile
        ? categoryUrl
        : root;
  const heading = choice
    ? "Request a repair"
    : [
        "What needs fixing?",
        "Which device do you have?",
        "Choose your model",
        "What needs repair?",
      ][step];
  const card =
    "group flex min-h-16 items-center justify-between gap-3 rounded-xl border border-white/15 bg-card px-4 py-3 hover:border-accent-secondary hover:bg-accent-secondary/10";
  const note = model?.includes("Note ")
    ? "Confirm pricing and parts availability with the shop."
    : "We’ll confirm parts availability and any additional work with you.";
  return (
    <section className="min-h-[75vh] bg-gradient-to-b from-accent-secondary-muted to-background">
      <div className="mx-auto max-w-5xl px-4 py-3 sm:py-8">
        <div className="mb-2 flex items-center sm:mb-5 justify-between text-sm font-semibold">
          <a
            className="inline-flex min-h-11 items-center text-accent hover:underline"
            href={step ? back : "/"}
          >
            ← {step ? "Back" : "Home"}
          </a>
          <span className="text-accent-secondary">
            PixelNation · Emporia, KS
          </span>
        </div>
        <div className="grid items-start gap-4 md:grid-cols-[15rem_minmax(0,1fr)] md:gap-6 lg:gap-12">
          <aside className="overflow-hidden rounded-2xl border border-white/15 bg-card">
            {group && (
              <Image
                alt=""
                width={540}
                height={330}
                style={{ maxWidth: "100%" }}
                src={`/images/repair-photos/${group.image}.webp`}
                className="hidden aspect-video w-full object-cover md:block"
              />
            )}
            <div className="px-4 pb-3 pt-4 sm:p-5">
              <div className="flex gap-1" aria-hidden>
                {stages.map((s, i) => (
                  <span
                    key={s}
                    className={`h-1 flex-1 rounded-full ${i <= index ? "bg-accent" : "bg-white/20"}`}
                  />
                ))}
              </div>
              <div className="mt-1 flex flex-wrap items-center justify-between gap-x-2 text-xs font-semibold uppercase tracking-wider text-muted">
                <span className="inline-flex min-h-9 items-center">{step ? `Step ${index + 1} of ${stages.length} · ${stages[index]}` : "Choose a device"}</span>
                {group && (
                  <a className="inline-flex min-h-11 items-center text-accent underline" href={root}>
                    Start over
                  </a>
                )}
              </div>
              {group && (
                <p className="text-lg font-bold sm:text-xl">
                  {model || (manual ? brand : "") || brand || group.title}
                </p>
              )}
              {choice && (
                <>
                  <p className="text-sm text-muted sm:text-base">{choice.label}</p>
                  <p className="text-2xl font-bold text-accent">
                    {choice.price ? amount(choice) + " + tax" : "Custom quote"}
                  </p>
                  {choice.note && <p className="mt-1 text-sm font-medium text-foreground">{choice.note}</p>}
                  <details className="mt-2 border-t border-white/15">
                    <summary className="min-h-11 cursor-pointer py-3 text-sm font-semibold text-accent-secondary">
                      Parts &amp; estimated turnaround
                    </summary>
                    <p className="text-sm text-muted">{note}</p>
                    <dl className="mt-3 space-y-2 text-sm">
                      <div><dt className="font-semibold">Timing</dt><dd className="text-muted">{details.timing || "We’ll estimate timing after inspection."}</dd></div>
                      <div><dt className="font-semibold">Parts</dt><dd className="text-muted">{details.available === undefined ? "We’ll check availability before confirming." : details.available ? "In stock at last check. No part is reserved." : "No unreserved stock. We’ll check ordering options."}</dd></div>
                    </dl>
                  </details>
                  <SaveRepair path={issueUrl + "&issue=" + choice.id} />
                </>
              )}
              <p className="mt-5 hidden text-sm text-muted md:block">
                Need help choosing?
                <br />
                <a
                  className="font-semibold text-accent-secondary"
                  href={SITE.phoneHref}
                >
                  {SITE.phone}
                </a>
              </p>
            </div>
          </aside>
          <div className="min-w-0">
            <h1 className="mb-3 text-2xl font-bold tracking-tight sm:text-4xl">
              {heading}
            </h1>
            {step === 0 && (
              <div className="grid gap-3">
                <p className="mb-1 text-sm leading-relaxed text-muted">
                  Choose your device for drop-off at our Emporia shop. Appliance visits are on-site.
                  {" "}<Link className="font-semibold text-accent-secondary underline underline-offset-4" href="/mail-in-repair">Need mail-in repair?</Link>
                </p>
                {repairGroups.map((g) => (
                  <a
                    className={card}
                    key={g.service}
                    href={categoryBase + g.service}
                  >
                    <Image
                      alt=""
                      width={84}
                      height={64}
                      src={`/images/repair-photos/${g.image}.webp`}
                      className="h-16 w-20 rounded-lg object-cover"
                    />
                    <span className="flex-1 font-semibold">{g.title}</span>
                    <span className="text-accent">→</span>
                  </a>
                ))}
                <a className={card} href={repairRequestHref("board-repair")}>
                  <span className="font-semibold">Board repair &amp; microsoldering</span>
                  <span aria-hidden="true" className="text-accent">→</span>
                </a>
              </div>
            )}
            {step === 1 && (
              <div className="grid gap-3">
                {brands.map((b) => (
                  <a
                    className={card}
                    key={b}
                    href={categoryUrl + "&brand=" + encodeURIComponent(b)}
                  >
                    <span className="font-semibold">{b}</span>
                    <span className="text-accent">→</span>
                  </a>
                ))}
              </div>
            )}
            {step === 2 && (
              <>
                <a
                  href={modelBase + "other"}
                  className="mb-2 inline-flex min-h-11 items-center text-accent underline"
                >
                  My model isn’t listed
                </a>
                <Models models={models} base={modelBase} />
              </>
            )}
            {step === 3 && !choice && (
              <>
                <p className="mb-4 text-sm leading-relaxed text-muted">
                  Listed prices include labor. Tax is extra. {note}
                </p>
                <div className="grid gap-2">
                  {items.map((item) => (
                    <a
                      key={item.id}
                      href={issueUrl + "&issue=" + item.id}
                      className={card}
                    >
                      <span className="min-w-0 break-words font-semibold">
                        {item.label}
                        {item.note && (
                          <span className="mt-1 block text-xs font-normal text-muted">
                            {item.note}
                          </span>
                        )}
                      </span>
                      <span className="max-w-[47%] shrink-0 text-right font-bold text-accent">
                        {amount(item)} →
                      </span>
                    </a>
                  ))}
                </div>
              </>
            )}
            {choice && request && (
              <p className="mb-4 rounded-lg border-l-2 border-accent-secondary bg-card px-4 py-3 text-sm leading-relaxed">
                We’ll confirm costs, timing and warranty coverage. You approve any work first.
              </p>
            )}
            {choice && request && (
              <>
                {preview && <p className="mb-4 rounded-lg bg-card p-3 text-accent">Preview only. Try the form with sample details. Sending is disabled.</p>}
                <ContactForm
                  rateRevision={rates?.revision}
                  booking
                  fromPixel={fromPixel}
                  preview={preview}
                  mailIn={mailIn}
                  requestCode={requestCode}
                  repairRequest={{ ...request, device: catalogModel }}
                  selection={{
                    category,
                    issue: choice.id,
                    label: [
                      device || brand || group?.title,
                      choice.label,
                      choice.price
                        ? amount(choice) + " plus tax"
                        : "Quote needed",
                      choice.note,
                    ]
                      .filter(Boolean)
                      .join(" · "),
                    needsDetails: choice === other,
                  }}
                />
              </>
            )}
            {!choice && (
              <p className="mt-6 text-sm text-muted">
                Need something else?{" "}
                <a href={BOOK_REPAIR_HREF} className="text-accent underline">
                  Ask the shop
                </a>{" "}
                or{" "}
                <a className="text-accent underline" href={SITE.phoneHref}>
                  call {SITE.phone}
                </a>
                .
              </p>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
