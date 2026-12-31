"use client";
import { useSyncExternalStore, useState, useRef, type FormEvent } from "react";
import Link from "next/link";
import Image from "next/image";
import { money, type Item } from "@/lib/commerce/catalog";
import { galleries, photoUrl } from "./photos";

const key = "pn-tcg-basket-1";
const event = "pn-tcg-change";
function snapshot() {
  try {
    return localStorage.getItem(key) || "[]";
  } catch {
    return "[]";
  }
}
function subscribe(fn: () => void) {
  window.addEventListener("storage", fn);
  window.addEventListener(event, fn);
  return () => {
    window.removeEventListener("storage", fn);
    window.removeEventListener(event, fn);
  };
}
type Row = { slug: string; variant: number; qty: number };
function read(value: string): Row[] {
  try {
    const a = JSON.parse(value);
    if (Array.isArray(a))
      return a
        .filter(
          (r) =>
            r &&
            typeof r.slug === "string" &&
            /^[a-z0-9-]{1,90}$/.test(r.slug) &&
            Number.isInteger(r.variant) &&
            r.variant >= 0 &&
            Number.isInteger(r.qty) &&
            r.qty >= 1 &&
            r.qty <= 99,
        )
        .slice(0, 20);
  } catch {}
  return [];
}
export function useBasket(items: Item[]) {
  const raw = useSyncExternalStore(subscribe, snapshot, () => "[]");
  const [error, warn] = useState("");
  const rows = read(raw);
  const lines = rows.flatMap((r, index) => {
    const product = items.find((x) => x.slug === r.slug && x.kind !== "banner");
    if (!product) return [];
    const options = galleries[product.slug];
    if (r.variant > 0 && !options?.[r.variant]) return [];
    const photo = options?.[r.variant];
    return [
      {
        ...r,
        index,
        product,
        src: product.image || (photo && photoUrl(photo.id)),
        label: product.title + (options?.length > 1 ? " — " + photo.label : ""),
      },
    ];
  });
  function save(next: Row[]) {
    try {
      localStorage.setItem(key, JSON.stringify(next));
      window.dispatchEvent(new Event(event));
      warn("");
      return true;
    } catch {
      warn(
        "Cart storage is unavailable in this browser. Email or call the shop instead.",
      );
      return false;
    }
  }
  function add(x: Item, variant = 0) {
    const next = lines.map(({ slug, qty, variant }) => ({
      slug,
      qty,
      variant,
    }));
    const match = next.find((r) => r.slug === x.slug && r.variant === variant);
    if (match) {
      if (match.qty >= 99) {
        warn("Maximum 99 per option.");
        return false;
      }
      match.qty++;
    } else if (next.length >= 20) {
      warn("Your cart holds up to 20 different items.");
      return false;
    } else next.push({ slug: x.slug, variant, qty: 1 });
    return save(next);
  }
  function change(index: number, qty: number) {
    return save(
      rows
        .map((r, i) => (i === index ? { ...r, qty } : r))
        .filter((r) => r.qty > 0),
    );
  }
  return {
    lines,
    add,
    change,
    error,
    raw,
    save,
    removed: lines.length !== rows.length,
    count: lines.reduce((n, l) => n + l.qty, 0),
  };
}
export type BasketState = ReturnType<typeof useBasket>;
export default function Basket({ cart }: { cart: BasketState }) {
  const [pending, busy] = useState(false),
    [error, warn] = useState(""),
    [done, finish] = useState("");
  const attempt = useRef({ body: "", id: "" });
  const { lines, count } = cart;
  const total = lines.reduce((n, l) => n + (l.product.cents || 0) * l.qty, 0);
  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (pending || !lines.length) return;
    const form = new FormData(e.currentTarget);
    const summary = lines.map((l) => l.qty + " × " + l.label).join("\n");
    const body = JSON.stringify({
      name: form.get("name"),
      email: form.get("email"),
      phone: form.get("phone"),
      service: "General Question",
      preferredContact: "Email",
      smsConsent: false,
      contactWebsite: form.get("website"),
      description:
        "PixelNationTCG — Emporia pickup request\n" +
        summary +
        "\nPlease confirm price and availability.\n" +
        String(form.get("notes") || ""),
    });
    if (body !== attempt.current.body)
      attempt.current = { body, id: crypto.randomUUID() };
    warn("");
    busy(true);
    try {
      const response = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...JSON.parse(body),
          inquiryId: attempt.current.id,
        }),
      });
      const data = await response.json();
      if (!response.ok || data.ok !== true) {
        warn(
          data.error || "We couldn’t confirm delivery. Please call the shop.",
        );
        return;
      }
      if (snapshot() === cart.raw) cart.save([]);
      finish(summary);
    } catch {
      warn(
        "Delivery could not be confirmed. Call (620) 779-7158 before resending.",
      );
    } finally {
      busy(false);
    }
  }
  return (
    <>
      <h1>Request cart</h1>
      <Link href="/tcg">← Continue browsing</Link>
      {cart.removed && (
        <p>Some items are no longer listed and won’t be sent.</p>
      )}
      {done ? (
        <section className="requestBox" role="status">
          <h3>Request received</h3>
          <p style={{ whiteSpace: "pre-line" }}>{done}</p>We’ll follow up by
          email during business hours. No payment or reservation has been made.
        </section>
      ) : !count ? (
        <p>Your cart is empty. Choose an item to request a pickup quote.</p>
      ) : (
        <div className="requestLayout">
          <section>
            {lines.map((l) => (
              <div className="requestLine" key={l.index}>
                {l.src && <Image width={85} height={100} src={l.src} alt="" />}
                <div>
                  <Link href={"/tcg/product/" + l.slug}>{l.label}</Link>
                  <p>{money(l.product.cents)}</p>
                  <div className="stepper">
                    <button
                      disabled={pending || l.qty === 1}
                      aria-label={"Decrease " + l.label}
                      onClick={() => cart.change(l.index, l.qty - 1)}
                    >
                      −
                    </button>
                    {l.qty}
                    <button
                      disabled={pending || l.qty >= 99}
                      aria-label={"Increase " + l.label}
                      onClick={() => cart.change(l.index, l.qty + 1)}
                    >
                      +
                    </button>
                    <button
                      disabled={pending}
                      onClick={() => cart.change(l.index, 0)}
                    >
                      Remove
                    </button>
                  </div>
                </div>
              </div>
            ))}
            <h3>
              {count} {count === 1 ? "item" : "items"} ·{" "}
              {lines.every((l) => l.product.cents)
                ? money(total) + " before tax"
                : "Quote required"}
            </h3>
            <p>
              Pickup at 22 E. 5th Ave, Emporia. This cart stays in this browser.
              We’ll check stock, pricing and timing before invoicing. No charge
              or reservation today.
            </p>
          </section>
          <form className="requestBox" onSubmit={submit}>
            <h3>Get a pickup quote</h3>
            <label>
              Full name
              <input required name="name" autoComplete="name" maxLength={120} />
            </label>
            <label>
              Email for your quote
              <input
                required
                type="email"
                name="email"
                autoComplete="email"
                maxLength={254}
              />
            </label>
            <label>
              US phone number
              <input
                required
                type="tel"
                name="phone"
                autoComplete="tel"
                maxLength={30}
              />
            </label>
            <input type="hidden" name="website" value="" />
            <label>
              Set, printing or other details (optional)
              <textarea name="notes" rows={3} maxLength={850} />
            </label>
            {error && <p role="alert">{error}</p>}
            <button className="cta" disabled={pending}>
              {pending ? "Sending…" : "Send pickup request →"}
            </button>
            <p>
              Questions? <a href="tel:+16207797158">Call (620) 779-7158</a>
            </p>
          </form>
        </div>
      )}
    </>
  );
}
