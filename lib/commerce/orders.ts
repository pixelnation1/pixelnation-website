import { tcgConnection } from "./location";
import "server-only";
import type { Square } from "square";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import { requestOptions } from "@/lib/print-lab/square-stock";
import { paidOrder, safeLink } from "./square";
import { linked } from "./offers";
import { rawCatalog } from "./store";
export const validRef = (x: unknown): x is string =>
  typeof x === "string" &&
  /^[a-f0-9]{8}-(?:[a-f0-9]{4}-){3}[a-f0-9]{12}$/i.test(x);
const table = () => createSupabaseAdminClient().from("tcg_orders");
type Config = NonNullable<Awaited<ReturnType<typeof tcgConnection>>>;
type Line = { id: string; qty: number; cents: number; label: string };
export function reviewOrder(order: Square.Order | undefined, lines: Line[]) {
  const total = Number(order?.totalMoney?.amount),
    tax = Number(order?.totalTaxMoney?.amount);
  const base = lines.reduce((s, l) => s + l.qty * l.cents, 0);
  if (
    !order ||
    order.totalMoney?.currency !== "USD" ||
    !Number.isSafeInteger(total) ||
    !(tax > 0) ||
    total !== base + tax ||
    order.lineItems?.length !== lines.length ||
    !lines.every((l) =>
      order.lineItems?.some(
        (it) =>
          it.catalogObjectId === l.id &&
          Number(it.quantity) === l.qty &&
          Number(it.basePriceMoney?.amount) === l.cents &&
          Number(it.totalTaxMoney?.amount) > 0,
      ),
    )
  )
    throw Error("Unverified Square prices or taxes");
  return { total, tax };
}
export async function makeLink(
  config: Config,
  reference: string,
  lines: Line[],
  origin: string,
) {
  const { client, location, live } = config;
  const order: Square.Order = {
    locationId: location,
    referenceId: reference,
    source: { name: "PixelNationTCG" },
    lineItems: lines.map((l) => ({
      catalogObjectId: l.id,
      quantity: String(l.qty),
      basePriceMoney: { amount: BigInt(l.cents), currency: "USD" },
    })),
    pricingOptions: { autoApplyTaxes: true, autoApplyDiscounts: false },
  };
  const calculated = await client.orders.calculate({ order }, requestOptions);
  const quote = reviewOrder(calculated.order, lines);
  order.fulfillments = [
    {
      type: "PICKUP",
      state: "PROPOSED",
      pickupDetails: {
        scheduleType: "ASAP",
        note: "Emporia pickup. Wait for the shop to confirm pickup.",
      },
    },
  ];
  const response = await client.checkout.paymentLinks.create(
    {
      idempotencyKey: reference,
      order,
      checkoutOptions: {
        enableCoupon: false,
        allowTipping: false,
        askForShippingAddress: false,
        redirectUrl: origin + "/tcg/confirmation?ref=" + reference,
      },
    },
    requestOptions,
  );
  const link = response.paymentLink;
  if (!link?.id) throw Error("Missing payment link");
  try {
    if (!link.orderId || !link.url || !safeLink(link.url, live))
      throw Error("Invalid payment link");
    const actual =
      response.relatedResources?.orders?.find((o) => o.id === link.orderId) ??
      (await client.orders.get({ orderId: link.orderId }, requestOptions))
        .order;
    if (
      actual?.referenceId !== reference ||
      actual.locationId !== location ||
      reviewOrder(actual, lines).total !== quote.total
    )
      throw Error("Checkout changed");
    return {
      link_id: link.id,
      checkout_url: link.url,
      order_id: link.orderId,
      ...quote,
    };
  } catch (e) {
    await client.checkout.paymentLinks.delete({ id: link.id }, requestOptions);
    throw e;
  }
}
export async function start(
  reference: string,
  lines: unknown,
  origin: string,
  userId?: string,
) {
  if (!Array.isArray(lines) || !lines.length || lines.length > 20) return null;
  const config = await tcgConnection();
  if (!config?.live) throw Error();
  const offers = await linked(await rawCatalog(), false);
  const basket = [];
  for (const r of lines) {
    const m = offers.find(
      (x) => x.slug === r?.slug && x.variant === r?.variant,
    );
    if (
      !m ||
      m.cents !== r.cents ||
      !Number.isSafeInteger(r.qty) ||
      r.qty < 1 ||
      r.qty > 99 ||
      m.units < r.qty
    )
      return null;
    basket.push({ ...m, qty: r.qty });
  }
  if (new Set(basket.map((x) => x.id)).size !== basket.length) return null;
  const { data, error } = await createSupabaseAdminClient().rpc("tcg_reserve", {
    ref: reference,
    basket,
  });
  if (error) throw Error();
  if (!data) return null;
  try {
    const result = await makeLink(config, reference, basket, origin);
    const saved = await table()
      .update({ ...result, state: "pending", user_id: userId ?? null })
      .eq("reference", reference)
      .eq("state", "creating")
      .select("reference")
      .single();
    if (saved.error) {
      await config.client.checkout.paymentLinks.delete(
        { id: result.link_id },
        requestOptions,
      );
      throw Error();
    }
    return { url: result.checkout_url, total: result.total, tax: result.tax };
  } catch (e) {
    // A never-issued link cannot have been opened by a shopper.
    await table()
      .update({ state: "expired" })
      .eq("reference", reference)
      .eq("state", "creating");
    throw e;
  }
}
export async function settle(
  order: Square.Order,
  payment: Square.Payment,
  location: string,
) {
  const ref = order.referenceId;
  if (!validRef(ref) || !paidOrder(order, payment, ref, location)) return;
  const { error } = await table()
    .update({
      state: "paid",
      payment_id: payment.id,
      updated_at: new Date().toISOString(),
      checkout_url: null,
    })
    .eq("reference", ref)
    .eq("order_id", order.id!)
    .eq("total", Number(payment.amountMoney?.amount))
    .eq("state", "pending");
  if (error) throw Error("Order write failed");
}
export async function reconcile(
  ref: string,
  expire: boolean | "cancel" = false,
) {
  const { data: r } = await table()
    .select("state,order_id,link_id,created_at")
    .eq("reference", ref)
    .maybeSingle();
  if (!r || r.state !== "pending") return;
  const config = await tcgConnection();
  if (!config?.live) return;
  const { client, location } = config;
  const { order } = await client.orders.get(
    { orderId: r.order_id },
    requestOptions,
  );
  if (!order || order.referenceId !== ref || order.locationId !== location)
    return;
  const pid = order.tenders?.[0]?.paymentId ?? order.tenders?.[0]?.id;
  if (pid) {
    const { payment } = await client.payments.get(
      { paymentId: pid },
      requestOptions,
    );
    if (payment) await settle(order, payment, location);
    return;
  }
  if (order.state !== "CANCELED") {
    if (
      !expire ||
      (expire !== "cancel" &&
        Date.now() - Date.parse(r.created_at) < 15 * 60000)
    )
      return;
    const removed = await client.checkout.paymentLinks.delete(
      { id: r.link_id },
      requestOptions,
    );
    if (removed.cancelledOrderId !== r.order_id) return;
  }
  await table()
    .update({ state: "expired", checkout_url: null })
    .eq("reference", ref)
    .eq("state", "pending");
}
export async function cleanup() {
  const db = createSupabaseAdminClient();
  const cutoff = new Date(Date.now() - 15 * 60000).toISOString();
  await db
    .from("tcg_orders")
    .update({ state: "expired" })
    .eq("state", "creating")
    .lt("created_at", cutoff);
  const { data } = await db
    .from("tcg_orders")
    .select("reference")
    .eq("state", "pending")
    .lt("created_at", cutoff)
    .order("created_at")
    .limit(8);
  await Promise.allSettled(
    (data ?? []).map((r) => reconcile(r.reference, true)),
  );
}
