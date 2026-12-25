import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import {
  clientIp,
  crossSite,
  permitContact,
  readBoundedJson,
} from "@/lib/contact-guard";
import { isUUID } from "@/lib/print-lab/products";
import { listedRows } from "@/lib/print-lab/public-offers";
import {
  connection,
  readStock,
  requestOptions,
} from "@/lib/print-lab/square-stock";
import {
  cartOrder,
  parseBasket,
  paidOrder,
  safeLink,
} from "@/lib/print-lab/commerce";
const reply = (value: object, status = 200) =>
  Response.json(value, {
    status,
    headers: { "Cache-Control": "private, no-store" },
  });
export async function POST(request: Request) {
  if (
    crossSite(request) ||
    !request.headers.get("content-type")?.startsWith("application/json")
  )
    return reply({}, 403);
  const config = connection();
  if (!config?.checkout)
    return reply(
      { error: "Checkout is unavailable. Request a quote instead." },
      503,
    );
  if (!(await permitContact(clientIp(request))))
    return reply({ error: "Please wait before retrying." }, 429);
  const { client, location, live } = config;
  let b: Record<string, unknown>;
  try {
    b = (await readBoundedJson(request, 8192)) as Record<string, unknown>;
    if (!isUUID(b.reference)) throw Error();
  } catch {
    return reply({ error: "Invalid checkout request." }, 400);
  }
  const reference = b.reference;
  if (b.kind === "verify") {
    if (typeof b.order !== "string" || !/^[a-zA-Z0-9_-]{1,128}$/.test(b.order))
      return reply({}, 400);
    try {
      const { order } = await client.orders.get(
        { orderId: b.order },
        requestOptions,
      );
      if (
        !order ||
        order.id !== b.order ||
        order.referenceId !== reference ||
        order.locationId !== location
      )
        return reply({ paid: false });
      const id = order.tenders?.[0]?.paymentId ?? order.tenders?.[0]?.id;
      if (!id) return reply({ paid: false });
      const { payment } = await client.payments.get(
        { paymentId: id },
        requestOptions,
      );
      return reply({
        paid: !!payment && paidOrder(order, payment, reference, location),
      });
    } catch {
      return reply({ paid: false }, 503);
    }
  }
  if (b.kind !== "purchase") return reply({}, 400);
  let lines;
  try {
    lines = parseBasket(b.lines);
  } catch {
    return reply({ error: "Check your cart." }, 400);
  }
  const host = new URL(request.url);
  const trusted = live
    ? ["www.pixelnation.co", "pixelnation.co"]
    : [process.env.VERCEL_URL, process.env.VERCEL_BRANCH_URL];
  if (
    (live || process.env.VERCEL_URL) &&
    (!trusted.includes(host.host) || host.protocol !== "https:")
  )
    return reply(
      { error: "Open the storefront on its official address to check out." },
      400,
    );
  const origin = host.origin;
  try {
    const rows = await listedRows();
    const stock = await readStock(rows);
    let lineItems;
    try {
      lineItems = cartOrder(lines, rows, stock);
    } catch {
      return reply(
        {
          error:
            "Stock or pricing changed. Refresh the cart or request a quote.",
        },
        409,
      );
    }
    const { paymentLink: link } = await client.checkout.paymentLinks.create(
      {
        idempotencyKey: reference,
        order: {
          locationId: location,
          referenceId: reference,
          source: { name: "PixelNation Print Lab" },
          lineItems,
          pricingOptions: { autoApplyTaxes: true, autoApplyDiscounts: false },
          fulfillments: [
            {
              type: "PICKUP",
              state: "PROPOSED",
              pickupDetails: {
                scheduleType: "ASAP",
                note: "Emporia pickup. Wait for pickup confirmation.",
              },
            },
          ],
        },
        checkoutOptions: {
          enableCoupon: false,
          allowTipping: false,
          askForShippingAddress: false,
          redirectUrl: origin + "/3d-printing/confirmation?ref=" + reference,
        },
      },
      requestOptions,
    );
    if (!link?.orderId || !link.url || !safeLink(link.url, live)) throw Error();
    if (live && process.env.PRINT_LAB_PRODUCTION_QUEUE==="enabled") {
      const {error}=await createSupabaseAdminClient().from("print_fulfillment").upsert({
        order_id:link.orderId, reference, items:lines.map(line=>line.qty+" × "+line.slug).join(", "),
        units:lines.reduce((sum,line)=>sum+line.qty,0)
      },{onConflict:"order_id",ignoreDuplicates:true})
      if(error)throw Error()
    }
    return reply({ url: link.url, order: link.orderId });
  } catch {
    return reply(
      { error: "Square is unavailable. Retry or request a quote." },
      503,
    );
  }
}

