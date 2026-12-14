import { requestRepairOffer } from "@/lib/repairforge";
export async function POST(req: Request) {
  const reply = (status: number) =>
    new Response(null, { status, headers: { "Cache-Control": "no-store" } });
  if (process.env.VERCEL_ENV !== "production" || process.env.PN_REPAIR_OFFER_ENABLED !== "true") return reply(404);
  if (
    !["https://www.pixelnation.co", "https://pixelnation.co"].includes(
      req.headers.get("origin") || "",
    )
  )
    return reply(403);
  if (Number(req.headers.get("content-length")) > 1500) return reply(413);
  const raw = await req.text();
  if (raw === "shown") {
    console.info("pn_offer_shown");
    return reply(204);
  }
  if (
    raw.length > 1500 ||
    !req.headers.get("content-type")?.startsWith("application/json")
  )
    return reply(400);
  let body;
  try {
    body = JSON.parse(raw);
  } catch {
    return reply(400);
  }
  if (body?.website) return reply(204);
  const email =
    typeof body?.email === "string" ? body.email.trim().toLowerCase() : "";
  if (
    email.length > 254 ||
    !/^[^\s@,;<>]+@[^\s@,;<>]+\.[^\s@,;<>]+$/.test(email) ||
    typeof body.marketing !== "boolean"
  )
    return reply(400);
  const ok = await requestRepairOffer(
    email,
    body.marketing,
    req.headers.get("x-vercel-forwarded-for") ||
      req.headers.get("x-real-ip") ||
      "unknown",
  );
  return reply(ok ? 204 : 503);
}
