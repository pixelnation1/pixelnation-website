import {
  clientIp,
  crossSite,
  permitContact,
  readBoundedJson,
} from "@/lib/contact-guard";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import { connection, requestOptions } from "@/lib/print-lab/square-stock";
import { safeLink } from "@/lib/print-lab/commerce";
import { depositFor } from "@/lib/print-lab/quote";
import { isUUID } from "@/lib/print-lab/products";
const reply = (status: number, url?: string) =>
  Response.json(
    { url },
    { status, headers: { "Cache-Control": "private, no-store" } },
  );
export async function POST(req: Request) {
  if (
    crossSite(req) ||
    !req.headers.get("content-type")?.startsWith("application/json")
  )
    return reply(403);
  const config = connection();
  if (!config?.live || process.env.PRINT_LAB_DEPOSITS !== "production")
    return reply(503);
  const ip = clientIp(req);
  if (!ip || !(await permitContact(ip))) return reply(429);
  const b = (await readBoundedJson(req, 1024).catch(() => null)) as {
    reference: string;
    email: string;
    version: number;
    total: number;
    approve: boolean;
  } | null;
  if (
    !b ||
    b.approve !== true ||
    typeof b.reference !== "string" ||
    !/^pn-/i.test(b.reference.trim()) ||
    !isUUID(b.reference.trim().slice(3)) ||
    typeof b.email !== "string" ||
    b.email.length > 254 ||
    !Number.isSafeInteger(b.version) ||
    !Number.isSafeInteger(b.total) ||
    b.total < 1200 ||
    b.total > 99999999
  )
    return reply(400);
  try {
    const db = createSupabaseAdminClient();
    const { data: id, error } = await db.rpc("print_approve", {
      jid: b.reference.trim().slice(3),
      ver: b.version,
      address: b.email.trim(),
      price: b.total,
    });
    if (error || !id) return reply(409);
    const { paymentLink: link } =
      await config.client.checkout.paymentLinks.create(
        {
          idempotencyKey: id,
          order: {
            locationId: config.location,
            referenceId: id,
            source: { name: "PixelNation Print Deposit" },
            lineItems: [
              {
                name: "Custom 3D print deposit",
                quantity: "1",
                basePriceMoney: {
                  amount: BigInt(depositFor(b.total)),
                  currency: "USD",
                },
              },
            ],
          },
          checkoutOptions: {
            allowTipping: false,
            enableCoupon: false,
            askForShippingAddress: false,
            redirectUrl: "https://www.pixelnation.co/3d-printing/track",
          },
        },
        requestOptions,
      );
    if (!link?.orderId || !link.url || !safeLink(link.url, true))
      return reply(503);
    const saved = await db
      .from("print_deposits")
      .update({ order_id: link.orderId })
      .eq("id", id)
      .eq("state", "pending")
      .is("order_id", null)
      .select("id")
      .maybeSingle();
    if (saved.error) return reply(503);
    if (!saved.data) {
      const existing = await db
        .from("print_deposits")
        .select("id")
        .eq("id", id)
        .eq("order_id", link.orderId)
        .eq("state", "pending")
        .maybeSingle();
      if (!existing.data) return reply(409);
    }
    return reply(200, link.url);
  } catch {
    return reply(503);
  }
}
