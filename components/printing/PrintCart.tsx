"use client";

import { PickupCheckout } from "./PickupCheckout";
import Link from "next/link";
import Image from "next/image";
import { useState, useSyncExternalStore } from "react";
import { products, shop, type Offers } from "@/lib/print-store";
import { colors, pilotRange } from "@/lib/print-projects";
import { PrintRequestForm } from "./PrintRequestForm";

const key = "pn-print-cart-v1";
const url = "/3d-printing/cart";
const materials = ["Recommend one", "PLA", "PLA+", "PETG"];
const palette = [
  "Recommend one",
  ...colors.map(([name]) => name),
  "Multicolor",
];
type Line = { slug: string; qty: number; material: string; color: string };
const bySlug = new Map(products.map((p) => [p.slug, p]));
const maxLines = 20;
function read() {
  try {
    return localStorage.getItem(key) ?? "[]";
  } catch {
    return "[]";
  }
}
function subscribe(change: () => void) {
  window.addEventListener("storage", change);
  window.addEventListener(key, change);
  return () => {
    window.removeEventListener("storage", change);
    window.removeEventListener(key, change);
  };
}
function parse(raw: string): Line[] {
  try {
    const lines = JSON.parse(raw);
    return Array.isArray(lines)
      ? lines
          .filter(
            (l) =>
              l &&
              bySlug.has(l.slug) &&
              Number.isInteger(l.qty) &&
              l.qty > 0 &&
              l.qty <= 99 &&
              materials.includes(l.material) &&
              palette.includes(l.color),
          )
          .slice(0, maxLines)
      : [];
  } catch {
    return [];
  }
}
function useLines() {
  const raw = useSyncExternalStore(subscribe, read, () => "[]");
  const [error, setError] = useState("");
  const lines = parse(raw);
  const total = lines.reduce((n, l) => n + l.qty, 0);
  function save(next: Line[]) {
    if (next.length > maxLines) {
      setError("Up to 20 selections per request. Send this group first.");
      return false;
    }
    if (raw !== read()) {
      setError("Your cart changed in another tab. Check it and try again.");
      return false;
    }
    try {
      localStorage.setItem(key, JSON.stringify(next));
    } catch {
      setError(
        "This browser cannot save your cart. Request an individual quote instead.",
      );
      return false;
    }
    setError("");
    window.dispatchEvent(new Event(key));
    return true;
  }
  return { lines, total, error, save, raw };
}

export function CartLink() {
  const { total } = useLines();
  return (
    <Link
      href={url}
      className="inline-flex min-h-11 items-center rounded-xl border border-white/25 px-4 font-bold text-accent"
    >
      Print cart ({total})
    </Link>
  );
}

export function AddPrint({ slug }: { slug: string }) {
  const { lines, total, error, save } = useLines();
  const [added, setAdded] = useState(false);
  return (
    <div className="my-5">
      <div className="flex flex-wrap gap-3 text-sm font-bold">
        <button
          type="button"
          className="min-h-12 cursor-pointer rounded-xl bg-accent px-5 text-background hover:bg-accent-hover"
          onClick={() => {
            const same = lines.find(
              (l) =>
                l.slug === slug &&
                l.material === materials[0] &&
                l.color === palette[0] &&
                l.qty < 99,
            );
            const next = same
              ? lines.map((l) => (l === same ? { ...l, qty: l.qty + 1 } : l))
              : [
                  ...lines,
                  { slug, qty: 1, material: materials[0], color: palette[0] },
                ];
            setAdded(save(next));
          }}
        >
          Add to print cart
        </button>
        <Link
          className="flex min-h-12 items-center text-accent underline"
          href={url}
        >
          View cart ({total}) →
        </Link>
      </div>
      <p className="mt-2 text-sm text-muted" role="status">
        {error ||
          (added
            ? "Added. Customize this design in your cart."
            : "For several designs, add each to the cart and choose options there. Use the quote form for a single project.")}
      </p>
    </div>
  );
}

export function PrintCart({
  preview,
  offers,
}: {
  preview: boolean;
  offers: Offers;
}) {
  const { lines, total, error, save, raw } = useLines();
  const standard =
    lines.length > 0 &&
    new Set(lines.map((l) => l.slug)).size === lines.length &&
    lines.every(
      (l) =>
        offers[l.slug]?.checkout &&
        l.color === palette[0] &&
        l.material === materials[0],
    );
  const [sent, setSent] = useState(false);
  const [busy, setBusy] = useState(false);
  const [retained, setRetained] = useState(false);
  const update = (index: number, changes: Partial<Line>) =>
    save(lines.map((l, i) => (i === index ? { ...l, ...changes } : l)));
  const summary = lines
    .map(
      (l, i) =>
        i +
        1 +
        ". " +
        l.qty +
        " × " +
        bySlug.get(l.slug)!.title +
        " | Material: " +
        l.material +
        " | Color: " +
        l.color,
    )
    .join("\n");
  return (
    <article className="mx-auto max-w-4xl px-4 py-8">
      <Link
        className="inline-block py-3 text-accent-secondary"
        href="/3d-printing#gallery"
      >
        ← Browse designs
      </Link>
      <h1 className="mt-2 text-4xl font-bold">Your print cart</h1>
      <p className="my-4 text-muted">
        Request one quote for Emporia pickup. We’ll confirm colors,
        availability, pricing and timing by email before you approve the job.{" "}
        {standard
          ? "For standard in-stock prints, you can also pay below."
          : "No payment is taken for quotes."}
      </p>
      {error && <p role="alert">{error}</p>}
      {!sent && lines.length > 0 && (
        <fieldset disabled={busy} className="min-w-0 space-y-4">
          <legend className="mb-3 font-bold">
            {total} {total === 1 ? "print" : "prints"}
          </legend>
          {lines.map((l, i) => {
            const product = bySlug.get(l.slug)!;
            const listing = offers[l.slug];
            const sample = preview && pilotRange(product.project, l.qty);
            return (
              <div
                key={i + "-" + l.slug}
                className="rounded-2xl border border-white/15 bg-card p-4"
              >
                <div className="flex items-center gap-3">
                  <Image
                    width={76}
                    height={76}
                    src={product.image}
                    alt={product.alt}
                    className="size-16 rounded-lg object-cover"
                  />
                  <div className="min-w-0">
                    <Link
                      className="font-bold hover:underline"
                      href={shop + l.slug}
                    >
                      {product.title}
                    </Link>
                    <p className="text-sm text-muted">
                      {listing
                        ? "Base estimate $" +
                          ((listing.cents * l.qty) / 100).toFixed(2) +
                          " before tax"
                        : sample
                          ? "Sample $" + sample
                          : "Quoted by the shop"}
                    </p>
                  </div>
                  <button
                    type="button"
                    className="ml-auto min-h-11 cursor-pointer text-sm text-accent underline"
                    aria-label={"Remove " + product.title}
                    onClick={() => save(lines.filter((_, j) => j !== i))}
                  >
                    Remove
                  </button>
                </div>
                <div className="mt-3 grid gap-3 sm:grid-cols-3">
                  <div>
                    <span className="text-sm">Quantity</span>
                    <div className="mt-1 flex items-center gap-3">
                      <button
                        className="size-11 rounded-lg border border-white/25 disabled:opacity-40"
                        disabled={l.qty === 1}
                        aria-label={"Decrease " + product.title}
                        onClick={() => update(i, { qty: l.qty - 1 })}
                      >
                        −
                      </button>
                      <output>{l.qty}</output>
                      <button
                        className="size-11 rounded-lg border border-white/25 disabled:opacity-40"
                        disabled={l.qty === 99}
                        aria-label={"Increase " + product.title}
                        onClick={() => update(i, { qty: l.qty + 1 })}
                      >
                        +
                      </button>
                    </div>
                  </div>
                  {(["material", "color"] as const).map((k) => (
                    <label className="text-sm capitalize" key={k}>
                      {k}
                      <select
                        className="mt-1 block min-h-11 w-full rounded-lg border border-white/25 bg-background px-3 text-base"
                        value={l[k]}
                        onChange={(e) => update(i, { [k]: e.target.value })}
                      >
                        {(k === "material" ? materials : palette).map(
                          (choice) => (
                            <option key={choice}>{choice}</option>
                          ),
                        )}
                      </select>
                    </label>
                  ))}
                </div>
              </div>
            );
          })}
          <Link
            className="inline-block py-3 text-accent underline"
            href="/3d-printing#gallery"
          >
            Add another design →
          </Link>
        </fieldset>
      )}
      {!busy && !sent && standard && (
        <PickupCheckout
          preview={preview}
          snapshot={raw}
          lines={lines.map((l) => ({
            slug: l.slug,
            qty: l.qty,
            cents: offers[l.slug]!.cents,
          }))}
        />
      )}
      <section
        id="quote"
        className="mt-5 scroll-mt-24 rounded-2xl border border-white/15 bg-card p-5"
      >
        {sent || busy || lines.length > 0 ? (
          <>
            <h2 className="mb-4 text-2xl font-bold">
              {sent ? "Quote requested" : "Request your quote"}
            </h2>
            <PrintRequestForm
              preview={preview}
              lab
              category="gaming-and-custom-prints"
              cart={{
                summary,
                total,
                onBusy: setBusy,
                onSent: () => {
                  setSent(true);
                  setRetained(!save([]));
                },
              }}
            />
            {retained && (
              <p>Check your cart before ordering again. It was not cleared.</p>
            )}
          </>
        ) : (
          <p>
            Your cart is empty.{" "}
            <Link href="/3d-printing#gallery" className="text-accent underline">
              Choose a design
            </Link>
          </p>
        )}
      </section>
    </article>
  );
}
