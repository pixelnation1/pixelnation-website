import "server-only";
import type { Booking, Session } from "./catalog";
import { validCheckout } from "@/lib/academy/manuals/square";
export async function square(path: string, method = "GET", body?: object) {
  const r = await fetch("https://connect.squareup.com/v2/" + path, {
    method,
    cache: "no-store",
    redirect: "error",
    signal: AbortSignal.timeout(7500),
    headers: {
      Authorization: "Bearer " + process.env.SQUARE_ACCESS_TOKEN,
      "Square-Version": "2026-12-16",
      "Content-Type": "application/json",
    },
    body: body ? JSON.stringify(body) : undefined,
  });
  if (!r.ok) {
    const err = await r.json().catch(() => ({}));
    throw Error(
      "Square " +
        r.status +
        " " +
        (err.errors?.[0]?.code || "") +
        " " +
        (err.errors?.[0]?.field || "") +
        " " +
        String(err.errors?.[0]?.detail || "")
          .replaceAll(process.env.SQUARE_ACCESS_TOKEN || "unused", "[redacted]")
          .replaceAll(
            process.env.WORKSHOP_SQUARE_LOCATION_ID || "unused",
            "[location]",
          )
          .slice(0, 170),
    );
  }
  return r.status === 204 ? {} : r.json();
}
export const links = "online-checkout/payment-links";

export async function makeLink(b: Pick<Booking, "id" | "cents">, s: Session) {
  const { payment_link: l } = await square(links, "POST", {
    idempotency_key: b.id,
    order: {
      location_id: process.env.WORKSHOP_SQUARE_LOCATION_ID,
      reference_id: b.id,
      line_items: [
        {
          name: s.name + " • " + s.date,
          quantity: "1",
          base_price_money: { amount: b.cents, currency: "USD" },
        },
      ],
    },
    checkout_options: {
      allow_tipping: false,
      ask_for_shipping_address: false,
      redirect_url:
        "https://www.pixelnation.co/training/workshops?returning=" + s.id,
    },
  });
  if (!l?.order_id || !l.id || !validCheckout(l.url))
    throw Error("Invalid link");

  return l;
}
