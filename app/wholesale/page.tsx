import Link from "next/link";
import { createPageMetadata } from "@/lib/seo/metadata";
import { SITE } from "@/lib/site";

export const metadata = createPageMetadata({
  title: "Wholesale Board Repair for Kansas Repair Shops",
  description:
    "Send motherboard repairs to PixelNation in Emporia. Request a wholesale quote, approve work and track each device under your shop ticket.",
  path: "/wholesale",
});

export default function Wholesale() {
  return (
    <section className="mx-auto max-w-6xl px-5 py-16 lg:py-24">
      <div className="grid items-center gap-10 lg:grid-cols-[1.4fr_1fr]">
        <div>
          <p className="font-mono text-sm uppercase tracking-widest text-accent-secondary">
            Wholesale board repair · Emporia, KS
          </p>
          <h1 className="my-6 text-5xl font-black tracking-tight sm:text-6xl">
            Keep the customer.
            <br />
            <span className="text-accent">Send us the board.</span>
          </h1>
          <p className="max-w-xl text-lg text-muted">
            When a repair goes beyond a parts swap, bring in our microsoldering
            bench. We work directly with your shop. You set the retail price and
            handle the customer conversation.
          </p>
          <div className="mt-8 flex flex-wrap items-center gap-6">
            <Link
              className="rounded-xl bg-accent px-6 py-3 font-bold text-background hover:bg-accent-hover"
              href="/wholesale/portal"
            >
              Apply for shop access →
            </Link>
            <Link
              className="font-semibold underline underline-offset-4"
              href="/wholesale/portal"
            >
              Partner sign in
            </Link>
          </div>
        </div>
        <div className="rounded-3xl border border-white/15 bg-card p-7">
          <h2 className="text-2xl font-bold">What can you send?</h2>
          {[
            ["Phones & tablets", "No power, damaged connectors, torn pads"],
            ["Game consoles", "HDMI damage, charging faults, no video"],
            ["Laptops", "Liquid damage, short circuits, power faults"],
          ].map(([name, desc]) => (
            <div key={name} className="mt-5 border-t border-white/15 pt-5">
              <h3 className="font-bold text-accent-secondary">{name}</h3>
              <p className="text-muted">{desc}</p>
            </div>
          ))}
        </div>
      </div>
      <ol className="mt-16 grid gap-8 border-t border-white/15 pt-8 md:grid-cols-3">
        {[
          [
            "Apply once",
            "Sign in with your business email. We review your shop details before enabling submissions.",
          ],
          [
            "Send a ticket",
            "Use your own reference and tell us what you tested. Wait for shipping or drop-off instructions before sending hardware.",
          ],
          [
            "Approve the quote",
            "Review the price in your portal after diagnosis. Accept or decline, then track the device through return.",
          ],
        ].map(([title, desc], i) => (
          <li key={title}>
            <h2 className="mb-2 text-xl font-bold">
              <span className="mr-3 font-mono text-accent">0{i + 1}</span>
              {title}
            </h2>
            <p className="text-muted">{desc}</p>
          </li>
        ))}
      </ol>
      <p className="mt-12 text-muted">
        Unsure about a board? Call{" "}
        <a className="underline" href={SITE.phoneHref}>
          {SITE.phone}
        </a>
        . Repairing your own device?{" "}
        <Link className="underline" href="/mail-in-repair">
          Start a consumer mail-in repair.
        </Link>
      </p>
    </section>
  );
}
