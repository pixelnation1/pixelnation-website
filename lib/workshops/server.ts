import "server-only";
import { createSupabaseAdminClient as db } from "@/lib/supabase/admin";
import { due, low, recommend, type Stock } from "./outreach";
import {
  slug,
  resolveSession,
  scheduleFor,
  type Session,
  sessions,
  when,
  type Booking,
} from "./catalog";
import { square, links, makeLink } from "./square";
export const live = () => process.env.VERCEL_ENV === "production";
export const payments = () =>
  !!(
    live() &&
    process.env.SQUARE_ACCESS_TOKEN &&
    process.env.WORKSHOP_SQUARE_LOCATION_ID
  );
const table = () => db().from("workshop_bookings");
export const session = (b: Booking) => resolveSession(b.workshop)!;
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
  if (
    s.error ||
    b.error ||
    !sessions.every((t) => s.data.some((x) => x.id === t.id))
  )
    throw Error("Offline");
  return s.data.map((x) => {
    const slot = resolveSession(x.id);
    if (
      !slot ||
      Date.parse(slot.start) !== Date.parse(x.starts) ||
      slot.cents !== x.cents ||
      slot.capacity !== x.capacity
    )
      throw Error("Session mismatch");
    const group = b.data.filter((y) => y.workshop === x.id);
    return {
      id: String(x.id),
      draft: Boolean(x.draft),
      instructor: String(x.instructor || ""),
      supplies: x.supplies || [],
      revision: Number(x.revision || 0),
      paused: Boolean(x.paused),
      alerts: (x.alerts || {}) as Record<string, string>,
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

async function giftInvoice(b: Booking) {
  const s = session(b);
  const loc = process.env.WORKSHOP_SQUARE_LOCATION_ID;
  let invoice;
  if (b.invoice_id) {
    invoice = (await square("invoices/" + b.invoice_id)).invoice;
  } else {
    const existing = await square("customers/search", "POST", {
      query: { filter: { email_address: { exact: b.email } } },
      limit: 1,
    });
    const customer =
      existing.customers?.[0] ??
      (
        await square("customers", "POST", {
          idempotency_key: b.id,
          email_address: b.email,
          given_name: b.student,
        })
      ).customer;
    const { order } = await square("orders", "POST", {
      idempotency_key: b.id,
      order: {
        location_id: loc,
        reference_id: b.id,
        line_items: [
          {
            name: s.name + " • " + s.date,
            quantity: "1",
            base_price_money: { amount: b.cents, currency: "USD" },
          },
        ],
      },
    });
    const due = new Intl.DateTimeFormat("sv-SE", {
      timeZone: "America/Chicago",
    }).format(new Date(b.expires));
    invoice = (
      await square("invoices", "POST", {
        idempotency_key: b.id,
        invoice: {
          location_id: loc,
          order_id: order.id,
          primary_recipient: { customer_id: customer.id },
          delivery_method: "SHARE_MANUALLY",
          payment_requests: [
            {
              request_type: "BALANCE",
              due_date: due,
              automatic_payment_source: "NONE",
              tipping_enabled: false,
            },
          ],
          accepted_payment_methods: { card: true, square_gift_card: true },
        },
      })
    ).invoice;
    b = await change(b, { order_id: order.id, invoice_id: invoice.id });
  }
  if (invoice.status === "DRAFT")
    invoice = (
      await square("invoices/" + invoice.id + "/publish", "POST", {
        version: invoice.version,
        idempotency_key: b.id,
      })
    ).invoice;
  const u = new URL(invoice.public_url);
  if (
    u.protocol !== "https:" ||
    !["squareup.com", "square.link", "square.site"].some(
      (h) => u.hostname === h || u.hostname.endsWith("." + h),
    )
  )
    throw Error("Unexpected invoice URL");
  return change(b, { checkout_url: u.href, preparing: null });
}
export async function checkout(b: Booking) {
  if (!payments() || b.state !== "hold" || Date.parse(b.expires) <= Date.now())
    throw Error("Not available");
  if (b.checkout_url) return b;
  const { data: locked, error } = await table()
    .update({ preparing: new Date().toISOString() })
    .eq("id", b.id)
    .eq("state", "hold")
    .is("checkout_url", null)
    .or(
      "preparing.is.null,preparing.lt." +
        new Date(Date.now() - 120000).toISOString(),
    )
    .select()
    .single();
  if (error || !locked) throw Error("Checkout pending");
  try {
    if (b.gift) return await giftInvoice(locked);
    const l = await makeLink(b, session(b));
    return await change(b, {
      order_id: l.order_id,
      link_id: l.id,
      checkout_url: l.url,
      preparing: null,
    });
  } finally {
    await table()
      .update({ preparing: null })
      .eq("id", b.id)
      .eq("preparing", locked.preparing);
  }
}
export async function reconcile(b: Booking, release = false) {
  if (!payments() || !["paid", "hold", "review"].includes(b.state)) return b;
  const expire =
    b.state === "hold" && (release || Date.parse(b.expires) <= Date.now());
  if (b.preparing && Date.parse(b.preparing) > Date.now() - 120000) return b;
  if (!b.order_id) {
    if (!expire) return b;
    const { data, error } = await table()
      .update({ state: "closed" })
      .eq("id", b.id)
      .eq("state", "hold")
      .is("order_id", null)
      .or(
        "preparing.is.null,preparing.lt." +
          new Date(Date.now() - 120000).toISOString(),
      )
      .select()
      .single();
    if (error) throw error;
    return data as Booking;
  }
  const { order: o } = await square("orders/" + encodeURIComponent(b.order_id));
  const location = process.env.WORKSHOP_SQUARE_LOCATION_ID;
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
    if (b.invoice_id) {
      const path = "invoices/" + b.invoice_id;
      const { invoice } = await square(path);
      if (invoice.order_id !== b.order_id) throw Error("Invoice mismatch");
      if (invoice.status === "DRAFT") {
        await square(path + "?version=" + invoice.version, "DELETE");
        return change(b, { state: "closed" });
      }
      if (invoice.status === "CANCELED") return change(b, { state: "closed" });
      if (
        invoice.status === "UNPAID" &&
        (await square(path + "/cancel", "POST", { version: invoice.version }))
          .invoice.status === "CANCELED"
      )
        return change(b, { state: "closed" });
      throw Error("Check invoice");
    }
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

async function dispatch(academy: object) {
  const key = process.env.PIXELNATION_CONTACT_KEY;
  if (!key) throw Error("Mailer missing");
  const r = await fetch(
    "https://systemarc-assistant.vercel.app/api/pixelnation-contact",
    {
      method: "POST",
      signal: AbortSignal.timeout(18000),
      redirect: "error",
      headers: {
        Authorization: "Bearer " + key,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ academy }),
    },
  );
  return r.status === 202 && r.headers.get("x-pn-academy") === "accepted";
}
export async function notices(
  b: Booking,
  list: Booking[] = [],
  stock: Stock[] = [],
) {
  const s = session(b),
    kind = due(b, s);
  if (!kind) return;
  const optional = kind === "next" || kind === "review";
  const next =
    kind === "next" ? recommend(b, list, stock, scheduleFor(stock)) : undefined;
  if (kind === "next" && !next) return;
  const mark = { ...b.notices, [kind]: "sending" };
  let q = table()
    .update({ notices: mark })
    .eq("id", b.id)
    .eq("state", b.state)
    .eq("notices", JSON.stringify(b.notices));
  if (optional) q = q.eq("followups", true).eq("attendance", "present");
  const claim = await q.select("id");
  if (claim.error) throw claim.error;
  if (!claim.data?.length) return;
  let sent = false;
  try {
    const extra =
      kind === "offer"
        ? " · Pay by " +
          new Date(b.expires).toLocaleString("en-US", {
            timeZone: "America/Chicago",
          }) +
          " CT"
        : "";
    sent = await dispatch({
      stage: kind === "waitlisted" ? "waitlisted" : "confirmed",
      workshop: kind,
      address: b.email,
      reference: "PN-" + b.id.toUpperCase(),
      course: "Workshop | " + s.name,
      dates: when(s) + extra,
      due: s.date,
      balance: 0,
      slug: slug(s),
      stop: optional ? b.stop_key : undefined,
      nextName: next ? next.name + " · " + when(next) : undefined,
      nextSlug: next ? slug(next) : undefined,
    });
  } finally {
    b.notices[kind] = sent ? "accepted" : "check delivery";
    const { error } = await table()
      .update({ notices: b.notices })
      .eq("id", b.id)
      .eq("notices", JSON.stringify(mark))
      .select("id")
      .single();
    if (error) throw error;
  }
  if (!sent) throw Error("Verify delivery");
}
export async function staffAlert(
  s: Session,
  list: Booking[],
  x: Stock & { alerts: Record<string, string> },
) {
  const left = low(s, list, x);
  if (!left || x.alerts[left]) return;
  const mark = { ...x.alerts, [left]: "sending" };
  const target = () => db().from("workshop_sessions");
  const lock = await target()
    .update({ alerts: mark })
    .eq("id", s.id)
    .eq("paused", false)
    .eq("alerts", JSON.stringify(x.alerts))
    .select("id");
  if (lock.error) throw lock.error;
  if (!lock.data?.length) return;
  let sent = false;
  try {
    sent = await dispatch({
      stage: "confirmed",
      workshop: "low",
      address: "support@pixelnation.co",
      reference: "PN-" + crypto.randomUUID().toUpperCase(),
      course: "Workshop | " + s.name,
      dates:
        when(s) +
        " · " +
        left +
        " " +
        (s.capacity === 3 ? "pair" : "seat") +
        (left === 1 ? "" : "s") +
        " left",
      due: s.date,
      balance: 0,
    });
  } finally {
    const { error } = await target()
      .update({
        alerts: { ...mark, [left]: sent ? "accepted" : "check delivery" },
      })
      .eq("id", s.id)
      .eq("alerts", JSON.stringify(mark))
      .select("id")
      .single();
    if (error) throw error;
  }
  if (!sent) throw Error("Verify staff alert");
}
export async function promote(w: string) {
  const { error } = await db().rpc("workshop_promote", { w });
  if (error) throw error;
}

export async function publicSlot(key: string) {
  const fixed = sessions.find((s) => slug(s) === key);
  if (fixed) return fixed;
  if (!live() || key.length > 150 || !/-\d{4}-\d{2}-\d{2}$/.test(key)) return;
  const { data, error } = await db()
    .from("workshop_sessions")
    .select("id")
    .eq("draft", false)
    .like("id", "%-" + key.slice(-10));
  if (error) throw error;
  return scheduleFor(data).find((s) => slug(s) === key);
}
