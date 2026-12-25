"use client";
import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { products, shop, offer, type Offers } from "@/lib/print-store";
import { SITE } from "@/lib/site";

const picks = [
  "Dwarf King deck box",
  "Jolteon figure",
  "Vault-Tec life counter",
  "Winter train scene",
];
export function ShopGrid({
  preview,
  offers,
}: {
  preview: boolean;
  offers: Offers;
}) {
  const [filter, setFilter] = useState("Featured");
  const groups = [
    "Featured",
    "All designs",
    "Deck boxes",
    "Life counters",
    "Gaming",
    "Gifts",
    "Ready for pickup",
  ];
  const featured = products.filter((p) => offers[p.slug]?.featured);
  const shown =
    filter === "Featured"
      ? featured.length
        ? featured
        : picks.map((name) => products.find((p) => p.title === name)!)
      : products.filter(
          (p) =>
            filter === "All designs" ||
            filter === p.group ||
            (filter === "Ready for pickup" && offer(p, preview, offers).ready),
        );
  return (
    <section id="gallery" className="scroll-mt-24">
      <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">
        Shop the designs
      </h2>
      <div
        className="my-5 flex flex-wrap gap-2"
        role="group"
        aria-label="Filter prints"
      >
        {groups.map((group) => (
          <button
            key={group}
            type="button"
            aria-pressed={filter === group}
            onClick={() => setFilter(group)}
            className="cursor-pointer rounded-full border border-white/25 px-3.5 py-2.5 text-sm font-semibold hover:border-accent-secondary aria-pressed:border-accent-secondary aria-pressed:bg-accent-secondary aria-pressed:text-background"
          >
            {group}
          </button>
        ))}
      </div>
      <p role="status" className="sr-only">
        {shown.length} designs
      </p>
      <div className="grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-4">
        {shown.map((p) => {
          const { price, ready, stocked } = offer(p, preview, offers);
          return (
            <Link
              href={shop + p.slug}
              key={p.slug}
              className="group flex flex-col overflow-hidden rounded-2xl border border-white/15 bg-card hover:border-accent-secondary"
            >
              <div className="relative aspect-square overflow-hidden bg-black/30">
                <Image
                  fill
                  src={p.image}
                  alt={p.alt}
                  sizes="(min-width: 1024px) 280px, 46vw"
                  className="object-cover motion-safe:transition-transform motion-safe:group-hover:scale-105"
                />
              </div>
              <div className="flex grow flex-col gap-1 p-3 sm:p-4">
                <span className="text-xs font-medium text-muted">
                  {ready
                    ? "Ready for pickup"
                    : stocked
                      ? "Check availability"
                      : "Made to order"}
                </span>
                <h3 className="mb-1 font-bold sm:text-lg">{p.title}</h3>
                <span className="mt-auto text-sm font-semibold text-accent">
                  {price} →
                </span>
              </div>
            </Link>
          );
        })}
      </div>
      {!shown.length && (
        <div className="rounded-xl border border-white/20 bg-card p-6">
          No finished prints are listed for pickup right now.{" "}
          <a className="text-accent underline" href={SITE.phoneHref}>
            Call {SITE.phone} to check the shelf
          </a>{" "}
          or{" "}
          <button
            className="cursor-pointer text-accent underline"
            onClick={() => setFilter("All designs")}
          >
            browse all designs
          </button>
          .
        </div>
      )}
    </section>
  );
}
