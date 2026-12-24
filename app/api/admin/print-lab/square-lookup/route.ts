import { SquareClient, SquareEnvironment, type Square } from "square";
import { requirePrintAdmin } from "@/lib/print-lab/auth";
import { crossSite, readBoundedJson } from "@/lib/contact-guard";
import {
  getSquareAccessToken,
  getSquareEnvironmentName,
  getSquareLocationId,
} from "@/lib/square/env";
import { findVariation, stockCount } from "@/lib/print-lab/square-match";

function reply(data: object, status = 200) {
  return Response.json(data, {
    status,
    headers: { "Cache-Control": "private, no-store" },
  });
}
export async function POST(request: Request) {
  if (
    crossSite(request) ||
    !request.headers.get("content-type")?.startsWith("application/json")
  )
    return reply({ error: "Invalid request." }, 403);
  try {
    await requirePrintAdmin();
  } catch {
    return reply({ error: "Print Lab access required." }, 403);
  }
  let sku: string;
  try {
    const b = (await readBoundedJson(request, 512)) as { sku: string };
    sku = b.sku.trim().toUpperCase();
    if (!/^[A-Z0-9][A-Z0-9_-]{0,39}$/.test(sku)) throw Error();
  } catch {
    return reply({ error: "Check the SKU." }, 400);
  }
  const live = process.env.VERCEL_ENV === "production";
  const token = live
    ? getSquareAccessToken()
    : process.env.PRINT_SQUARE_SANDBOX_TOKEN;
  const location = live
    ? getSquareLocationId()
    : process.env.PRINT_SQUARE_SANDBOX_LOCATION;
  if (
    !token ||
    !location ||
    (live && getSquareEnvironmentName() !== "production")
  )
    return reply(
      {
        error: live
          ? "Check Square production settings."
          : "Preview requires Print Lab Square sandbox credentials.",
      },
      503,
    );
  const client = new SquareClient({
    token,
    environment: live
      ? SquareEnvironment.Production
      : SquareEnvironment.Sandbox,
  });
  try {
    const items: Square.CatalogObject[] = [];
    let cursor: string | undefined;
    const options = { maxRetries: 0, timeoutInSeconds: 6 };
    for (let page = 0; page < 3; page++) {
      const r = await client.catalog.searchItems(
        { textFilter: sku, enabledLocationIds: [location], limit: 100, cursor },
        options,
      );
      if (r.errors?.length) throw Error();
      items.push(...(r.items ?? []));
      cursor = r.cursor;
      if (!cursor) break;
    }
    if (cursor)
      return reply(
        { error: "Too many matches. Use a more specific SKU." },
        409,
      );
    const { match, error } = findVariation(items, sku, location);
    if (!match) return reply({ error }, 409);
    let units: number | null = null;
    if (match.tracked) {
      try {
        const result = await client.inventory.get(
          { catalogObjectId: match.id, locationIds: location },
          options,
        );
        if (!result.hasNextPage())
          units = stockCount(result.data, match.id, location);
      } catch {
        units = null;
      }
    }
    return reply({
      sku,
      variation: match.id,
      label: match.label,
      cents: match.cents,
      tracked: match.tracked,
      soldOut: match.soldOut,
      units,
    });
  } catch {
    return reply(
      {
        error:
          "Square catalog unavailable. Check catalog permissions or try again.",
      },
      503,
    );
  }
}
