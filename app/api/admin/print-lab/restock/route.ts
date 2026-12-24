import { requirePrintAdmin } from "@/lib/print-lab/auth";
import { isUUID, whole } from "@/lib/print-lab/products";
import { crossSite, readBoundedJson } from "@/lib/contact-guard";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import {
  readStock,
  connection,
  requestOptions,
} from "@/lib/print-lab/square-stock";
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
  try {
    await requirePrintAdmin();
  } catch {
    return reply({}, 403);
  }
  const config = connection();
  if (!config?.live || !config.restock)
    return reply({ error: "Square restocking is disabled." }, 403);
  let b: Record<string, unknown>;
  try {
    b = (await readBoundedJson(request, 1024)) as Record<string, unknown>;
    if (
      !isUUID(b.action) ||
      !isUUID(b.id) ||
      !whole(b.count, 999) ||
      !b.count ||
      typeof b.time !== "string" ||
      !Number.isFinite(Date.parse(b.time)) ||
      Math.abs(Date.now() - Date.parse(b.time)) > 900000
    )
      throw Error();
  } catch {
    return reply({ error: "Check the batch or refresh the dashboard." }, 400);
  }
  const { data: row } = await createSupabaseAdminClient()
    .from("print_lab_products")
    .select("id,product,version,units")
    .eq("id", b.id)
    .single();
  const id = row?.product?.squareId;
  if (!id || row.product.archived || row.version !== b.version)
    return reply({ error: "Product changed. Reload before restocking." }, 409);
  try {
    const current = await readStock([row]);
    if (!current.has(id))
      return reply(
        { error: "Check the linked SKU and Square inventory tracking." },
        409,
      );
    const response = await config.client.inventory.batchCreateChanges(
      {
        idempotencyKey: b.action,
        changes: [
          {
            type: "ADJUSTMENT",
            adjustment: {
              fromState: "NONE",
              toState: "IN_STOCK",
              catalogObjectId: id,
              fromLocationId: config.location,
              toLocationId: config.location,
              quantity: String(b.count),
              occurredAt: b.time,
              referenceId: b.action,
            },
          },
        ],
      },
      requestOptions,
    );
    if (response.errors?.length) throw Error();
    return reply({ ok: true });
  } catch {
    return reply(
      {
        error:
          "Update unconfirmed. Verify the batch in Square before starting another.",
      },
      503,
    );
  }
}
