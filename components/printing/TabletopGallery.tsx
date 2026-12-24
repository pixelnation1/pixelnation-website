"use client";

import Link from "next/link";
import { shop, slugFor } from "@/lib/print-store";
import Image from "next/image";
import { useState } from "react";
import { PRINT_CATEGORIES } from "@/lib/printing";
import { PrintRequestForm } from "./PrintRequestForm";

const category = "deck-boxes-and-life-counters";
const photos = PRINT_CATEGORIES[category].photos;
const groups = ["Deck boxes", "Life counters"];

export function TabletopGallery({ preview }: { preview: boolean }) {
  const [design, setDesign] = useState("");
  const [open, setOpen] = useState(false);
  return (
    <>
      {groups.map((group, index) => (
        <section key={group} className="mt-6">
          <h2 className="mb-4 text-2xl font-semibold">{group}</h2>
          <div
            className={
              index === 0
                ? "grid gap-4 min-[480px]:grid-cols-2 sm:grid-cols-3"
                : "grid gap-4 min-[480px]:grid-cols-2"
            }
          >
            {photos
              .filter((photo) =>
                photo.caption.endsWith(
                  index === 0 ? "deck box" : "life counter",
                ),
              )
              .map((photo) => {
                const alternate = "alternate" in photo && photo.alternate;
                const showingOpen = alternate && open;
                const src = showingOpen ? alternate : photo.image;
                return (
                  <figure
                    key={photo.image}
                    className="flex flex-col overflow-hidden rounded-xl border border-card-border bg-card"
                  >
                    <a
                      href={src}
                      aria-label={`View larger photo of ${photo.caption}${showingOpen ? " open" : ""}`}
                    >
                      <Image
                        src={src}
                        alt={
                          showingOpen
                            ? "Open yellow Chocobo box beside its white lid"
                            : photo.alt
                        }
                        width={1000}
                        height={750}
                        sizes="(max-width: 479px) 95vw, 360px"
                        className="aspect-[4/3] w-full object-cover"
                      />
                    </a>
                    <figcaption className="px-3 pt-3 font-semibold">
                      <Link className="underline underline-offset-4" href={shop + slugFor(photo.caption)}>{photo.caption}</Link>
                    </figcaption>
                    {alternate && (
                      <button
                        type="button"
                        className="min-h-11 cursor-pointer px-3 text-left text-sm text-accent-secondary underline"
                        onClick={() => setOpen(!open)}
                      >
                        {open ? "Show closed box" : "See inside"}
                      </button>
                    )}
                    <a
                      href="#quote"
                      onClick={() => setDesign(photo.caption)}
                      aria-label={`Request a quote for ${photo.caption}`}
                      className="mt-auto inline-flex min-h-11 items-center px-3 text-sm font-semibold text-accent hover:underline"
                    >
                      Request a quote →
                    </a>
                  </figure>
                );
              })}
          </div>
        </section>
      ))}
      <section
        id="quote"
        className="scroll-mt-24 my-6 rounded-2xl border border-card-border bg-card p-4 sm:p-6"
      >
        <h2 className="mb-2 text-xl font-semibold">Request a print quote</h2>
        <p className="mb-5 text-sm text-muted">
          We’ll confirm availability, price and pickup timing by email.
        </p>
        <label className="mb-4 block font-medium">
          Design
          <select
            className="mt-1 block min-h-11 w-full rounded-lg border border-card-border bg-background px-2 text-base"
            value={design}
            onChange={(e) => setDesign(e.target.value)}
          >
            <option value="">Custom or multiple designs</option>
            {photos.map((photo) => (
              <option key={photo.image}>{photo.caption}</option>
            ))}
          </select>
        </label>
        <PrintRequestForm preview={preview} category={category} design={design} />
      </section>
    </>
  );
}
