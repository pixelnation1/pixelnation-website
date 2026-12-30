import { clientIp, crossSite, readBoundedJson } from "@/lib/contact-guard";
import { eventOf, privacySignal } from "@/lib/repair-attribution";
import { recordRepairMeasurement } from "@/lib/repairforge";

const headers = { "Cache-Control": "private, no-store" };
const reply = (status: number) => new Response(null, { status, headers });
// Independent, bounded per-instance backstop. Never spend a contact form slot.
const budgets = new Map<string, number>();
let windowStart = 0;
function withinBudget(key: string) {
  if (Date.now() - windowStart >= 60000) {
    budgets.clear();
    windowStart = Date.now();
  }
  const n = budgets.get(key) || 0;
  if (n >= 60 || (!n && budgets.size >= 5000)) return false;
  budgets.set(key, n + 1);
  return true;
}
export async function POST(request: Request) {
  if (process.env.VERCEL_ENV !== "production" || privacySignal(request.headers)) return reply(204);
  if (
    crossSite(request) ||
    !["https://pixelnation.co", "https://www.pixelnation.co"].includes(request.headers.get("origin") || "")
  )
    return reply(403);
  if (!request.headers.get("content-type")?.startsWith("application/json")) return reply(415);
  if (!withinBudget(clientIp(request) || "unknown")) return reply(429);
  let input: unknown;
  try {
    input = await readBoundedJson(request, 512);
  } catch {
    return reply(400);
  }
  const event = eventOf(input);
  if (!event) return reply(400);
  const ok = await recordRepairMeasurement(event);
  return reply(ok ? 204 : 503);
}
