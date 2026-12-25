import { requirePrintAdmin } from "@/lib/print-lab/auth";
import { crossSite, readBoundedJson } from "@/lib/contact-guard";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import { notifyPickup } from "@/lib/print-lab/pickup";
import { valid } from "@/lib/print-lab/production";
const reply = (message: string, status: number) =>
  Response.json(
    { message },
    { status, headers: { "Cache-Control": "private, no-store" } },
  );
export async function POST(request: Request) {
  if (
    process.env.VERCEL_ENV !== "production" ||
    crossSite(request) ||
    !request.headers.get("content-type")?.startsWith("application/json")
  )
    return reply("Unavailable", 403);
  let a: string;
  try {
    a = await requirePrintAdmin();
  } catch {
    return reply("Access required", 403);
  }
  let b: Record<string, unknown>;
  try {
    b = (await readBoundedJson(request, 4096)) as Record<string, unknown>;
    if (!valid(b)) throw Error();
  } catch {
    return reply("Check the run details.", 400);
  }
  try {
    const { data, error } = await createSupabaseAdminClient().rpc(
      "print_produce",
      { a, b },
    );
    if (error || !data)
      return reply(
        "Refresh and check printer availability, job status, refunds and spool balance.",
        409,
      );
    const note =
      b.action === "finish"
        ? await notifyPickup(data, Number(b.version) + 1)
        : "";
    return reply(
      note ||
        (b.action === "finish" || b.action === "pick"
          ? "Ready. Check pickup contact manually."
          : "Saved."),
      200,
    );
  } catch {
    return reply("Refresh before retrying. Save status unknown.", 503);
  }
}
