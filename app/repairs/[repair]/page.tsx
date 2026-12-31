import {retail} from "@/lib/retail-rates";
import {readRates} from "@/lib/repairforge";
import { ReviewLinks } from "@/components/seo/local/TestimonialsSection";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Breadcrumbs } from "@/components/seo/Breadcrumbs";
import { PageStructuredData } from "@/components/seo/PageStructuredData";
import { guides, guideLinks } from "@/lib/repair-guides";
import { galaxies, iphones, type Phone } from "@/lib/phone-prices";
import { amount, consoles, options } from "@/lib/repair-options";
import { repairRequestHref } from "@/lib/repair-request";
import { createPageMetadata } from "@/lib/seo/metadata";
import { repairBreadcrumbs } from "@/lib/seo/schema";
import { SITE, PS5_HDMI_PATH } from "@/lib/site";
import { Prices } from "./Prices";

type Props = { params: Promise<{ repair: string }> };
export function generateStaticParams() {
  return guides.map((g) => ({ repair: g.slug }));
}
export const dynamicParams = false;
export const dynamic = "force-dynamic";

async function lookup({ params }: Props) {
  const { repair } = await params;
  const g = guides.find((item) => item.slug === repair);
  if (!g) notFound();
  return {
    ...g,
    path: "/repairs/" + repair,
    photo: "/images/repair-photos/" + g.image + ".webp",
  };
}

export async function generateMetadata(props: Props) {
  const g = await lookup(props);
  return createPageMetadata({
    title: g.title + " in Emporia, KS",
    description: g.description,
    path: g.path,
    ogImage: g.photo,
  });
}

export default async function RepairGuide(props: Props) {
  const g = await lookup(props);
  const rates=await readRates();
  const apple = g.kind === "iphone";
  const mobile = apple || g.kind === "galaxy";
  const category = mobile ? "phone-repair" : "console-repair";
  const breadcrumbs = repairBreadcrumbs(g.title, g.path);
  const faq = g.questions.map(([question, answer]) => ({ question, answer }));
  const related = guideLinks(mobile).filter((link) => link.href !== g.path);
  if (!mobile) related.push({ label: "PS5 HDMI repair", href: PS5_HDMI_PATH });

  function row(model: string, p?: Phone) {
    const params = new URLSearchParams({ category, model });
    if (mobile) params.set("brand", apple ? "Apple iPhone" : "Samsung Galaxy");
    const repairs = options(category, model, p)
      .filter((o) => g.issues.includes(o.id))
      .map((o) => ({
        label: o.label,
        price: amount(retail(o,model,rates)),
        note: o.note,
        href: "/start-repair?" + params + "&issue=" + o.id,
      }));
    return { model, repairs };
  }
  const rows = mobile
    ? (apple ? iphones : galaxies).map((p) =>
        row((apple ? "iPhone " : "Galaxy ") + p.model, p),
      )
    : consoles
        .filter((model) =>
          g.kind === "switch"
            ? model === "Nintendo Switch"
            : model.startsWith("Xbox") ||
              (g.kind === "power" && model.startsWith("PlayStation")),
        )
        .map((model) => row(model));
  const title = g.kind === "switch" ? "Choose a repair" : "Find your model";
  return (
    <article>
      <PageStructuredData
        breadcrumbs={breadcrumbs}
        faq={faq}
        service={{
          name: g.title,
          serviceType: g.title,
          description: g.description,
          path: g.path,
        }}
      />
      <header className="border-b border-white/10 bg-gradient-to-br from-accent-secondary-muted to-background">
        <div className="mx-auto grid max-w-6xl items-center gap-6 px-4 py-7 sm:py-10 lg:grid-cols-[3fr_2fr]">
          <div>
            <Breadcrumbs items={breadcrumbs} />
            <h1 className="max-w-2xl text-3xl font-bold tracking-tight sm:text-5xl">
              {g.title} in Emporia, KS
            </h1>
            <p className="mt-4 max-w-xl leading-relaxed text-muted sm:text-lg">
              {g.description}
            </p>
            <div className="mt-5 flex flex-wrap items-center gap-x-6 gap-y-2">
              <a
                className="rounded-lg bg-accent px-5 py-3 font-semibold text-background hover:bg-accent-hover"
                href="#prices"
              >
                See prices ↓
              </a>
              <a
                className="py-3 font-semibold text-accent-secondary"
                href={SITE.phoneHref}
              >
                {SITE.phone}
              </a>
            </div>
          </div>
          <Image
            src={g.photo}
            alt=""
            width={640}
            height={400}
            sizes="(min-width:1024px) 440px, 100vw"
            priority
            className="h-36 w-full rounded-2xl object-cover sm:h-56 lg:h-64"
          />
        </div>
      </header>
      <div className="mx-auto grid max-w-6xl items-start gap-8 px-4 py-8 lg:grid-cols-[3fr_2fr] lg:gap-12">
        <section id="prices" className="min-w-0 scroll-mt-24">
          <h2 className="text-2xl font-bold">{title}</h2>
          <p className="mb-4 mt-2 text-sm leading-relaxed text-muted">
            Select a repair to request a drop-off or mail-in. Prices include
            labor. Tax is extra. We’ll confirm parts and any additional work
            before proceeding.
          </p>
          {g.kind === "switch" && (
            <p className="mb-3 text-sm text-accent">
              Standard Switch only. Request a quote for Lite, OLED or Switch 2.
            </p>
          )}
          {g.kind === "galaxy" && (
            <p className="mb-3 text-sm text-accent">
              For Galaxy Note models, confirm pricing and availability with the
              shop.
            </p>
          )}
          <Prices rows={rows} />
          <a
            href={repairRequestHref(category)}
            className="inline-block py-3 text-accent underline"
          >
            Other model or problem? Request a quote
          </a>
        </section>
        <aside className="grid gap-6">
          <section className="rounded-2xl border border-white/15 bg-card p-5">
            <h2 className="text-xl font-bold">Visit PixelNation</h2>
            <a
              href={SITE.maps.directionsUrl}
              className="mt-2 block text-accent-secondary underline"
            >
              {SITE.address.singleLine}
            </a>
            <dl className="my-4 space-y-2 text-sm text-muted">
              {SITE.businessHours.map((h) => (
                <div
                  key={h.days}
                  className="flex flex-wrap justify-between gap-x-2"
                >
                  <dt>{h.days}</dt>
                  <dd>{h.display}</dd>
                </div>
              ))}
            </dl>
            <a href={SITE.phoneHref} className="font-semibold text-accent">
              Call {SITE.phone}
            </a>
            <div className="mt-4"><ReviewLinks /></div>
          </section>
          <section>
            <h2 className="text-xl font-bold">Before you visit</h2>
            {faq.map(({ question, answer }) => (
              <details key={question} className="border-b border-white/15 py-4">
                <summary className="cursor-pointer font-medium">
                  {question}
                </summary>
                <p className="mt-2 leading-relaxed text-muted">{answer}</p>
              </details>
            ))}
          </section>
          <nav aria-label="Related repairs" className="grid">
            <h2 className="mb-2 text-xl font-bold">Related repairs</h2>
            {related.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className="py-2.5 text-accent-secondary hover:underline"
              >
                {link.label} →
              </Link>
            ))}
            <Link
              href={"/" + category}
              className="py-2.5 text-accent underline"
            >
              All {mobile ? "phone" : "console"} repairs
            </Link>
          </nav>
        </aside>
      </div>
    </article>
  );
}
