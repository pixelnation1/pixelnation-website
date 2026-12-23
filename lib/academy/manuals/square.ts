import type { Manual } from "./catalog";

export type Order = {
  id:string; buyer:string; sku:string; cents:number; environment:string;
  location:string; order_id:string|null; checkout_url:string|null;
};

export function settings() {
  const live = process.env.VERCEL_ENV === "production";
  const environment = live ? "production" : "sandbox";
  const token = live ? process.env.SQUARE_ACCESS_TOKEN : process.env.ACADEMY_SQUARE_SANDBOX_TOKEN;
  const location = live ? process.env.SQUARE_LOCATION_ID : process.env.ACADEMY_SQUARE_SANDBOX_LOCATION;
  const origin = live ? "https://www.pixelnation.co" : process.env.VERCEL_URL ? "https://" + process.env.VERCEL_URL : "http://localhost:3000";
  if (!token || !location || process.env.ACADEMY_MANUAL_CHECKOUT !== environment) return null;
  return { environment, token, location, origin,
    base: live ? "https://connect.squareup.com" : "https://connect.squareupsandbox.com" };
}
type Config = NonNullable<ReturnType<typeof settings>>;

async function square(config:Config, path:string, body?:object) {
  const response = await fetch(config.base + "/v2/" + path, {
    method:body ? "POST" : "GET", cache:"no-store", redirect:"error", signal:AbortSignal.timeout(8000),
    headers:{ Authorization:"Bearer " + config.token, "Content-Type":"application/json", "Square-Version":"2026-12-16" },
    body:body ? JSON.stringify(body) : undefined,
  });
  if (!response.ok) throw new Error("Square unavailable");
  return response.json();
}

export function validCheckout(value:string) {
  try {
    const url = new URL(value);
    return url.protocol === "https:" && ["square.link","checkout.square.site","sandbox.square.link","sandbox.checkout.square.site"].includes(url.hostname);
  } catch { return false; }
}

export async function createLink(config:Config, row:Order, item:Manual) {
  const result = await square(config,"online-checkout/payment-links",{
    idempotency_key:row.id,
    order:{location_id:row.location,reference_id:row.id,
      line_items:[{name:item.title,quantity:"1",base_price_money:{amount:row.cents,currency:"USD"}}]},
    checkout_options:{allow_tipping:false,ask_for_shipping_address:false,
      redirect_url:config.origin + "/training/manuals?returning=" + item.sku}
  });
  const link = result.payment_link;
  if (!link?.order_id || !validCheckout(link.url)) throw new Error("Invalid checkout response");
  return {order_id:link.order_id as string,checkout_url:link.url as string};
}

export async function verify(config:Config,row:Order,buyer:string,sku:string) {
  if (!row.order_id || row.buyer !== buyer || row.sku !== sku || row.environment !== config.environment ||
      row.location !== config.location) return "review";
  const {order} = await square(config,"orders/" + encodeURIComponent(row.order_id));
  if (order?.id !== row.order_id || order.location_id !== row.location ||
      order.reference_id !== row.id) return "review";
  if (!order.tenders?.length && ["DRAFT","OPEN"].includes(order.state)) return "open";
  const id = order.tenders?.[0]?.payment_id ?? order.tenders?.[0]?.id;
  if (!id || order.tenders.length !== 1) return "review";
  const {payment:p} = await square(config,"payments/" + encodeURIComponent(id));
  if (p?.id !== id || p.order_id !== row.order_id || p.location_id !== row.location ||
      p.amount_money?.amount !== row.cents || p.amount_money?.currency !== "USD" ||
      p.refunded_money?.amount > 0 || p.refund_ids?.length || order.state === "CANCELED") return "review";
  if (p.status === "APPROVED" || p.status === "PENDING") return "pending";
  return p.status === "COMPLETED" ? "paid" : "review";
}
