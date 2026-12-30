import "server-only";
import { createSupabaseAdminClient as db } from "@/lib/supabase/admin";
import { sessions, when, type Booking } from "./catalog";
import { validCheckout } from "@/lib/academy/manuals/square";
export const live = () => process.env.VERCEL_ENV === "production";
export const payments = () =>
  !!(
    live() &&
    process.env.SQUARE_ACCESS_TOKEN &&
    process.env.SQUARE_LOCATION_ID
  );
const table = () => db().from("workshop_bookings");
export const session = (b: Booking) =>
  sessions.find((x) => x.id === b.workshop)!;
export async function rows(buyer?: string): Promise<Booking[]> {
  const q = table().select("*").neq("state", "closed").order("created_at");
  const { data, error } = await (buyer ? q.eq("buyer", buyer) : q);
  if (error) throw error;
  return data as Booking[];
}
export async function inventory() {
  const [s, b] = await Promise.all([
    db().from("workshop_sessions").select("*"),
    table()
      .select("workshop,state")
      .in("state", ["wait", "hold", "paid", "review"]),
  ]);
  if (s.error || b.error || s.data.length !== sessions.length)
    throw Error("Offline");
  return s.data.map((x) => {
    const group = b.data.filter((y) => y.workshop === x.id);
    return {
      id: String(x.id),
      paused: Boolean(x.paused),
      costs: Number(x.costs),
      left: group.some((y) => y.state === "wait")
        ? 0
        : Math.max(0, x.capacity - group.length),
    };
  });
}
async function change(b: Booking, fields: Partial<Booking>) {
  const { data, error } = await table()
    .update(fields)
    .eq("id", b.id)
    .eq("state", b.state)
    .select()
    .single();
  if (error) throw error;
  return data as Booking;
}
async function square(path: string, method = "GET", body?: object) {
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
  if (!r.ok) throw Error("Square " + r.status);
  return r.json();
}
const links = "online-checkout/payment-links";
export async function checkout(b: Booking) {
  if (!payments() || b.state !== "hold" || Date.parse(b.expires) <= Date.now())
    throw Error("Not available");
  if (b.checkout_url) return b;
  const s = session(b);
  const { payment_link: l } = await square(links, "POST", {
    idempotency_key: b.id,
    order: {
      location_id: process.env.SQUARE_LOCATION_ID,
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
  return change(b, {
    order_id: l.order_id,
    link_id: l.id,
    checkout_url: l.url,
  });
}
export async function reconcile(b: Booking, release = false) {
  if (!payments() || !["paid", "hold", "review"].includes(b.state)) return b;
  const expire =
    b.state === "hold" && (release || Date.parse(b.expires) <= Date.now());
  if (!b.order_id) return expire ? change(b, { state: "closed" }) : b;
  const { order: o } = await square("orders/" + encodeURIComponent(b.order_id));
  const location = process.env.SQUARE_LOCATION_ID;
  if (
    !o ||
    o.location_id !== location ||
    o.id !== b.order_id ||
    o.reference_id !== b.id
  )
    return change(b, { state: "review" });
  if (!o.tenders?.length && b.state === "hold") {
    if (o.state === "CANCELED") return change(b, { state: "closed" });
    if (!expire) return b;
    if (!b.link_id) throw Error("Check Square");
    const deleted = await square(
      links + "/" + encodeURIComponent(b.link_id),
      "DELETE",
    );
    if (
      deleted.cancelled_order_id !== b.order_id &&
      deleted.canceled_order_id !== b.order_id
    )
      throw Error("Check Square");
    return change(b, { state: "closed" });
  }
  const id = o.tenders?.[0]?.payment_id || o.tenders?.[0]?.id;
  if (!id || o.tenders.length !== 1) return change(b, { state: "review" });
  const { payment: p } = await square("payments/" + encodeURIComponent(id));
  if (
    p?.id !== id ||
    p.order_id !== o.id ||
    p.location_id !== location ||
    p.amount_money?.amount !== b.cents ||
    p.amount_money?.currency !== "USD"
  )
    return change(b, { state: "review" });
  if (["PENDING", "APPROVED"].includes(p.status)) return b;
  const refund = p.refunded_money?.amount || 0;
  const state =
    refund === b.cents
      ? "refunded"
      : p.status === "COMPLETED" && o.state !== "CANCELED"
        ? "paid"
        : "review";
  return b.state === state && b.refund === refund
    ? b
    : change(b, { state, refund });
}
export async function notices(b: Booking) {
  const key = process.env.PIXELNATION_CONTACT_KEY;
  if (!key) throw Error("Mailer missing");
  const s = session(b),
    delta = Date.parse(s.start) - Date.now();
  if (delta <= 0) return;
  const types =
    b.state === "paid"
      ? [
          "confirmed",
          ...(delta <= 48 * 3600000 &&
          !(!b.notices.confirmed && delta < 3600000)
            ? ["reminder"]
            : []),
        ]
      : b.state === "wait"
        ? ["waitlisted"]
        : b.state === "hold" && b.notices.offer
          ? ["offer"]
          : [];
  for (const kind of types) {
    if (b.notices[kind] && b.notices[kind] !== "due") continue;
    const mark = { ...b.notices, [kind]: "sending" };
    const lock = await table()
      .update({ notices: mark })
      .eq("id", b.id)
      .eq("state", b.state)
      .eq("notices", JSON.stringify(b.notices))
      .select("id");
    if (lock.error) throw lock.error;
    if (!lock.data?.length) return;
    let sent = false;
    try {
      const expires =
        kind === "offer"
          ? " • Pay by " +
            new Date(b.expires).toLocaleString("en-US", {
              timeZone: "America/Chicago",
            }) +
            " CT"
          : "";
      const res = await fetch(
        "https://systemarc-assistant.vercel.app/api/pixelnation-contact",
        {
          method: "POST",
          signal: AbortSignal.timeout(15000),
          redirect: "error",
          headers: {
            Authorization: "Bearer " + key,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            academy: {
              stage: kind === "waitlisted" ? "waitlisted" : "confirmed",
              workshop: kind,
              address: b.email,
              reference: "PN-" + b.id.toUpperCase(),
              course: "Workshop | " + s.name,
              dates: when(s) + expires,
              due: s.date,
              balance: 0,
            },
          }),
        },
      );
      sent =
        res.status === 202 && res.headers.get("x-pn-academy") === "accepted";
    } finally {
      b.notices[kind] = sent ? "accepted" : "check delivery";
      const { error } = await table()
        .update({ notices: b.notices })
        .eq("id", b.id)
        .eq("notices", JSON.stringify(mark));
      if (error) throw error;
    }
    break;
  }
}
export async function promote(w: string) {
  const { error } = await db().rpc("workshop_promote", { w });
  if (error) throw error;
}
