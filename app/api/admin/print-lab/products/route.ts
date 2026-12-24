import { readStock } from "@/lib/print-lab/square-stock";
import sharp from "sharp";
import { requirePrintAdmin } from "@/lib/print-lab/auth";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import { crossSite, readBoundedJson } from "@/lib/contact-guard";
import {
  clean,
  whole,
  isUUID,
  movement,
  type Row,
} from "@/lib/print-lab/products";
import { getCatalog } from "@/lib/print-lab/product-store";

const headers = {
  "Cache-Control": "private, no-store",
  "X-Content-Type-Options": "nosniff",
};
const reply = (body: object, status = 200) =>
  Response.json(body, { status, headers });
const denied = () =>
  reply({ error: "Live Print Lab administrator access required." }, 403);
export async function GET(request: Request) {
  if (process.env.VERCEL_ENV !== "production") return denied();
  try {
    await requirePrintAdmin();
  } catch {
    return denied();
  }
  const id = new URL(request.url).searchParams.get("photo");
  if (!isUUID(id)) return reply({}, 404);
  const { data, error } = await createSupabaseAdminClient()
    .from("print_lab_photos")
    .select("webp")
    .eq("id", id)
    .maybeSingle();
  if (error || !data) return reply({}, 404);
  return new Response(new Uint8Array(Buffer.from(data.webp, "base64")), {
    headers: { ...headers, "Content-Type": "image/webp" },
  });
}
export async function POST(request: Request) {
  if (
    process.env.VERCEL_ENV !== "production" ||
    crossSite(request) ||
    !request.headers.get("content-type")?.startsWith("application/json")
  )
    return denied();
  let who_id: string;
  try {
    who_id = await requirePrintAdmin();
  } catch {
    return denied();
  }
  const invalid = () =>
    reply({ error: "Check product fields, inventory and photo sizes." }, 400);
  const conflict = () =>
    reply(
      {
        error:
          "Product changed, action already recorded or SKU taken. Refresh and check the history.",
      },
      409,
    );
  const db = createSupabaseAdminClient();
  let args;
  try {
    const b = (await readBoundedJson(request, 3900000)) as Record<
      string,
      unknown
    >;
    if (!isUUID(b.id) || !whole(b.version, 2147483646)) return invalid();
    const common = { pid: b.id, who_id, expected: b.version };
    if (b.kind === "save") {
      const details = clean(b.product);
      if (details.squareId) {
        const current = await readStock([
          { id: b.id, product: details, units: 0, version: b.version },
        ]);
        const match = current.get(details.squareId);
        if (!match || match.cents !== (details.sale ?? details.price))
          return reply(
            {
              error:
                "Check the linked Square SKU, tracked count and effective price.",
            },
            409,
          );
      }
      const images: Record<string, string> = {};
      for (const id of details.photos) {
        if (!isUUID(id)) continue;
        const input = (b.images as Record<string, unknown>)?.[id];
        if (input === undefined) continue;
        if (
          typeof input !== "string" ||
          input.length > 650000 ||
          !input.startsWith("data:image/webp;base64,")
        )
          return invalid();
        const bytes = Buffer.from(
          input.slice(input.indexOf(",") + 1),
          "base64",
        );
        if (bytes.toString("ascii", 8, 12) !== "WEBP") return invalid();
        images[id] = (
          await sharp(bytes, { limitInputPixels: 2000000 })
            .resize(1200, 1200, { fit: "inside", withoutEnlargement: true })
            .webp({ quality: 82 })
            .toBuffer()
        ).toString("base64");
      }
      args = { ...common, details, images, movement: null };
    } else if (b.kind === "move" && isUUID(b.action)) {
      const { data, error } = await db
        .from("print_lab_products")
        .select("id,version,units,product")
        .eq("id", b.id)
        .single();
      if (error || !data || data.version !== b.version) return conflict();
      if (data.product.squareId)
        return reply({ error: "Track this product through Square." }, 409);
      const entry = movement(
        data as Row,
        b.reason as Parameters<typeof movement>[1],
        b.count as number,
        b.note as string,
        b.amount as number | null,
      );
      args = {
        ...common,
        details: null,
        images: {},
        movement: { ...entry, id: b.action },
      };
    } else return invalid();
  } catch {
    return invalid();
  }
  try {
    const { error } = await db.rpc("print_lab_product_write", args);
    if (error)
      return ["40001", "23505", "23514"].includes(error.code)
        ? conflict()
        : reply(
            { error: "Could not save. Check the product database setup." },
            503,
          );
    return reply(await getCatalog());
  } catch {
    return reply({ error: "Save unconfirmed. Refresh before retrying." }, 503);
  }
}
