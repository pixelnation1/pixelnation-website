import Link from "next/link";
import type { Metadata } from "next";
import { SITE } from "@/lib/site";

export const metadata: Metadata = {
  title: "PixelNationTCG | Trading Cards in Emporia",
  description: "Explore Pokémon and Magic: The Gathering at PixelNationTCG. Ask about sealed product special orders for pickup in Emporia, Kansas.",
  alternates: { canonical: "/tcg" },
};

export default function TradingCardsPage() {
  return (
    <section className="mx-auto max-w-4xl px-4 py-16 sm:py-24">
      <p className="text-sm font-semibold uppercase tracking-wide text-accent">Trading cards in Emporia, Kansas</p>
      <h1 className="mt-3 text-4xl font-bold text-foreground sm:text-6xl">PixelNationTCG</h1>
      <p className="mt-5 max-w-2xl text-lg text-muted">
        Looking for a Pokémon Elite Trainer Box or a Magic: The Gathering Commander deck?
        Contact the shop about sealed products for pickup in downtown Emporia.
        We confirm availability, price, and an estimated pickup date before sending an invoice.
      </p>
      <div className="mt-8 flex flex-wrap gap-3">
        <Link href="/arcade" className="rounded-lg border border-accent-secondary px-5 py-3 font-semibold text-accent-secondary">Play Card Arcade →</Link>
        <a href="/collector-hub" className="rounded-lg border border-accent px-5 py-3 font-semibold text-accent">Collector Hub · My collection & local trades →</a>
        <a href={`${SITE.emailHref}?subject=Trading%20card%20special%20order`} className="rounded-lg bg-accent px-5 py-3 font-semibold text-background hover:bg-accent-hover">
          Ask about a preorder
        </a>
      </div>
      <p className="mt-7 text-sm text-muted">Local pickup · {SITE.address.singleLine}</p>
    </section>
  );
}
