import {
  clientIp,
  crossSite,
  permitContact,
  readBoundedJson,
} from "@/lib/contact-guard";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import { reconcile, start, validRef } from "@/lib/commerce/orders";
import { getAuthContext } from "@/lib/communities/auth";
const reply = (value: object, status = 200) =>
  Response.json(value, {
    status,
    headers: { "Cache-Control": "private, no-store" },
  });
export async function POST(req: Request) {
  const { origin } = new URL(req.url);
  if (
    !["https://pixelnation.co", "https://www.pixelnation.co"].includes(
      origin,
    ) ||
    crossSite(req) ||
    req.headers.get("origin") !== origin ||
    !req.headers.get("content-type")?.startsWith("application/json")
  )
    return reply({}, 403);
  let body;
  try {
    body = (await readBoundedJson(req, 8192)) as {
      cancel?: boolean;
      reference: string;
      lines: unknown;
    };
  } catch {
    return reply({}, 400);
  }
  if (body?.cancel === true && validRef(body.reference)) {
    try {
      await reconcile(body.reference, "cancel");
      const { data } = await createSupabaseAdminClient()
        .from("tcg_orders")
        .select("state")
        .eq("reference", body.reference)
        .maybeSingle();
      if (data?.state === "expired") return reply({ cancelled: true });
    } catch {}
    return reply(
      {
        error:
          "Cancellation could not be confirmed. Check your receipt before trying again.",
      },
      409,
    );
  }
  if (
    !validRef(body?.reference) ||
    !Array.isArray(body.lines) ||
    !body.lines.length
  )
    return reply({ error: "Check your cart." }, 400);
  if (!(await permitContact(clientIp(req))))
    return reply({ error: "Please wait before retrying." }, 429);
  try {
    const ctx = await getAuthContext();
    const result = await start(
      body.reference,
      body.lines,
      origin,
      ctx?.user.id,
    );
    if (!result)
      return reply(
        {
          error:
            "Price or availability changed. Refresh the cart or request a quote.",
        },
        409,
      );
    return reply(result);
  } catch {
    return reply(
      {
        error:
          "Could not confirm inventory, taxes or checkout with Square. Request a quote instead.",
      },
      503,
    );
  }
}
