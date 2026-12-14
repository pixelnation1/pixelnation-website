import { PreviewNotice } from "@/components/contact/PreviewNotice";
import Image from "next/image";
import { ContactForm } from "@/components/contact/ContactForm";
import { repairGroups } from "@/components/services/RepairFinder";
import { galaxies, iphones, type Phone } from "@/lib/phone-prices";
import { getRepairRequest, BOOK_REPAIR_HREF } from "@/lib/repair-request";
import { SITE } from "@/lib/site";
import { Models } from "./Models";

export const metadata = {
  title: "Repair prices and appointments",
  robots: { index: false },
};

type Option = {
  id: string;
  label: string;
  price?: number | null;
  note?: string;
  from?: boolean;
};
const other: Option = { id: "other", label: "Something else or unsure" };
const consoles = [
  "PlayStation 5",
  "PlayStation 4",
  "Xbox Series X",
  "Xbox Series S",
  "Xbox One",
  "Xbox One X",
  "Xbox One S",
  "Xbox 360",
  "Xbox (original)",
  "Xbox (other model)",
  "Nintendo Switch",
  "Steam Deck",
];

function phoneOptions(p: Phone, samsung: boolean): Option[] {
  const result: Option[] = [];
  if (p.lcd)
    result.push({
      id: "lcd",
      label: "LCD screen",
      price: p.lcd,
      note: !samsung
        ? "Aftermarket LCD / Incell"
        : p.model === "S24 FE"
          ? "Out of stock at last check. Ask about availability."
          : (p.model === "S20" ? "Non-Verizon only. " : "") +
            "Check fingerprint sensor compatibility with us first.",
    });
  if (p.oled)
    result.push({
      id: "oled",
      label: p.panel + " screen",
      price: p.oled,
      note:
        p.model === "S20"
          ? "Verizon 5G UW only"
          : p.panel.includes("Refurbished") || p.panel.includes("Service Pack")
            ? ""
            : "Aftermarket",
    });
  result.push({
    id: "battery",
    label: "Battery replacement",
    price: p.battery,
    note: ["17", "17 Pro Max"].includes(p.model)
      ? "Aftermarket battery availability pending"
      : "",
  });
  if (p.model === "17")
    result.push({
      id: "apple",
      label: "Genuine Apple battery",
      price: 139.99,
      note: "Subject to availability",
    });
  result.push({ id: "port", label: "Charging port", price: p.port });
  if (!/^([67])(S)?( Plus)?$/.test(p.model))
    result.push({ id: "glass", label: "Back glass", price: p.glass });
  return result;
}

function options(category: string, model: string, phone?: Phone): Option[] {
  if (phone) return phoneOptions(phone, model.startsWith("Galaxy"));
  if (category === "data-recovery")
    return [
      {
        id: "files",
        label: "Recover photos or files",
        price: 500,
        from: true,
        note: "Storage costs extra",
      },
    ];
  if (category === "computer-repair")
    return [
      { id: "power", label: "Won’t turn on" },
      { id: "display", label: "Broken display" },
      { id: "slow", label: "Slow or freezing" },
      { id: "board", label: "Board repair", price: 200, from: true },
    ];
  if (category === "console-repair") {
    if (model === "Nintendo Switch")
      return [
        { id: "port", label: "Charging port", price: 99.99 },
        { id: "power", label: "No power", price: 149.99 },
        { id: "battery", label: "Battery replacement", price: 99.99 },
        { id: "screen", label: "LCD screen", price: 119.99 },
      ];
    if (model === "Steam Deck")
      return [{ id: "port", label: "Charging port", price: 129.99 }];
    return [
      {
        id: "hdmi",
        label: "HDMI port",
        price: ["PlayStation 5", "Xbox Series X"].includes(model)
          ? 149.99
          : ["PlayStation 4", "Xbox One", "Xbox One X", "Xbox Series S"].includes(model)
            ? 99.99
            : null,
      },
      {
        id: "power",
        label: "No power",
        price: model.startsWith("Xbox") || ["PlayStation 4", "PlayStation 5"].includes(model)
          ? 149.99
          : null,
      },
      { id: "heat", label: "Overheating" },
    ];
  }
  return [
    { id: "screen", label: "Broken screen" },
    { id: "battery", label: "Battery replacement" },
    { id: "port", label: "Charging port" },
  ];
}

function amount(item: Option) {
  return item.price
    ? (item.from ? "From " : "") + "$" + item.price.toFixed(2)
    : "Get quote";
}

export default async function StartRepair({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const query = await searchParams;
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
  const items = [
    ...options(
      category,
      device,
      phones.find((p) => prefix + p.model === model),
    ),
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
  const root = "/start-repair";
  const categoryUrl = root + "?category=" + category;
  const brandUrl =
    categoryUrl + (brand ? "&brand=" + encodeURIComponent(brand) : "");
  const modelBase = brandUrl + "&model=";
  const issueUrl = models.length
    ? modelBase + encodeURIComponent(model || "other")
    : brandUrl;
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
      <div className="mx-auto max-w-5xl px-4 py-6 sm:py-12">
        <div className="mb-5 flex items-center justify-between text-sm font-semibold">
          <a
            className="py-2 text-accent hover:underline"
            href={step ? back : "/"}
          >
            ← {step ? "Back" : "Home"}
          </a>
          <span className="text-accent-secondary">
            PixelNation · Emporia, KS
          </span>
        </div>
        <div className="grid items-start gap-6 md:grid-cols-[16rem_1fr] lg:gap-12">
          <aside className="overflow-hidden rounded-2xl border border-white/15 bg-card">
            {group && (
              <Image
                alt=""
                width={540}
                height={330}
                src={`/images/repair-photos/${group.image}.webp`}
                className="hidden aspect-video w-full object-cover md:block"
              />
            )}
            <div className="p-4 sm:p-5">
              <div className="flex gap-1" aria-hidden>
                {stages.map((s, i) => (
                  <span
                    key={s}
                    className={`h-1 flex-1 rounded-full ${i <= index ? "bg-accent" : "bg-white/20"}`}
                  />
                ))}
              </div>
              <div className="mt-3 flex items-center justify-between text-xs font-semibold uppercase tracking-wider text-muted">
                {stages[index]}{" "}
                {group && (
                  <a className="text-accent underline" href={root}>
                    Start over
                  </a>
                )}
              </div>
              {group && (
                <p className="mt-2 text-xl font-bold">
                  {model || (manual ? brand : "") || brand || group.title}
                </p>
              )}
              {choice && (
                <>
                  <p className="mt-2">{choice.label}</p>
                  <p className="text-2xl font-bold text-accent">
                    {choice.price ? amount(choice) + " + tax" : "Custom quote"}
                  </p>
                  <p className="mt-1 text-sm text-muted">
                    {choice.note && <span className="mb-2 block font-medium text-foreground">{choice.note}</span>}{note}
                  </p>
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
          <div>
            <h1 className="mb-4 text-3xl font-bold tracking-tight sm:text-4xl">
              {heading}
            </h1>
            {step === 0 && (
              <div className="grid gap-3">
                {repairGroups.map((g) => (
                  <a
                    className={card}
                    key={g.service}
                    href={root + "?category=" + g.service}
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
                  className="mb-4 inline-block text-accent underline"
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
                      <span className="font-semibold">
                        {item.label}
                        {item.note && (
                          <span className="mt-1 block text-xs font-normal text-muted">
                            {item.note}
                          </span>
                        )}
                      </span>
                      <span className="shrink-0 font-bold text-accent">
                        {amount(item)} →
                      </span>
                    </a>
                  ))}
                </div>
              </>
            )}
            {choice && request && (process.env.VERCEL_ENV === "preview" ? (
              <PreviewNotice path={issueUrl + "&issue=" + choice.id} />
            ) : (
              <>
                <p className="mb-5 text-muted">
                  Choose a preferred drop-off time or mail your device. We’ll
                  contact you to confirm before you visit or ship.
                </p>
                <ContactForm
                  booking
                  repairRequest={{ ...request, device: model === "Xbox (other model)" ? "" : model || "" }}
                  selection={{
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
            ))}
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
