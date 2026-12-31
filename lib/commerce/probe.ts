import "server-only";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import { tcgConnection } from "./location";
import { makeLink } from "./orders";
import { current } from "./inventory";
import { requestOptions } from "@/lib/print-lab/square-stock";
// Single-use production check. Never return the link, take payment, or change inventory.
export async function probe() {
  if (process.env.VERCEL_ENV !== "production") return;
  const db = createSupabaseAdminClient();
  const { data } = await db
    .from("tcg_sync")
    .update({ state: "testing" })
    .eq("id", 1)
    .eq("state", "test_requested")
    .select("report")
    .maybeSingle();
  if (!data) return;
  const report = data.report;
  const diagnostic: Record<string, unknown> = { stage: "location" };
  try {
    const config = await tcgConnection();
    if (!config) throw Error("No location");
    diagnostic.stage = "stock";
    const ids = report.choices
      .filter((v: { label: string }) => v.label.includes("Star Trek"))
      .map((v: { id: string }) => v.id);
    if (!ids.length) throw Error();
    const rows = await current(config, ids);
    const product = rows
      .filter((v) => v.price && v.tracked && v.units && v.units > 0)
      .sort((a, b) => a.price! - b.price!)[0];
    if (!product?.price) throw Error("No available variation");
    diagnostic.stage = "checkout";
    const ref = crypto.randomUUID();
    const result = await makeLink(
      config,
      ref,
      [{ ...product, cents: product.price, qty: 1 }],
      "https://pixelnation.co",
    );
    diagnostic.stage = "retire";
    diagnostic.total = result.total;
    diagnostic.tax = result.tax;
    diagnostic.linkId = result.link_id;
    const retired = await config.client.checkout.paymentLinks.delete(
      { id: result.link_id },
      requestOptions,
    );
    diagnostic.stage =
      retired.cancelledOrderId === result.order_id ? "retired" : "verify";
  } catch (e) {
    const err = e as {
      statusCode?: number;
      errors?: { code: string; field: string; detail: string }[];
      message: string;
    };
    diagnostic.status = err.statusCode;
    diagnostic.errors = err.errors?.map((x) => ({
      code: x.code,
      field: x.field,
      detail: x.detail?.slice(0, 175),
    }));
    if (!err.statusCode)
      diagnostic.detail = [
        "No location",
        "No available variation",
        "Unverified Square prices or taxes",
        "Invalid payment link",
        "Checkout changed",
      ].includes(err.message)
        ? err.message
        : "Verification incomplete";
  }
  await db
    .from("tcg_sync")
    .update({ state: "ready", report: { ...report, diagnostic } })
    .eq("state", "testing")
    .eq("id", 1);
}
