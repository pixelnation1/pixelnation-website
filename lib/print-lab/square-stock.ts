import "server-only";
import { SquareClient, SquareEnvironment } from "square";
import {
  getSquareAccessToken,
  getSquareEnvironmentName,
  getSquareLocationId,
} from "@/lib/square/env";
import type { Row } from "./products";
import { catalogStock, type StockItem } from "./commerce";

export function connection() {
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
    return null;
  const mode = live ? "production" : "sandbox";
  const client = new SquareClient({
    token,
    environment: live
      ? SquareEnvironment.Production
      : SquareEnvironment.Sandbox,
  });
  return {
    client,
    location,
    live,
    checkout: process.env.PRINT_LAB_CHECKOUT === mode,
    restock: process.env.PRINT_LAB_RESTOCK === mode,
  };
}
export const requestOptions = { maxRetries: 0, timeoutInSeconds: 5 };
export async function readStock(rows: Row[]) {
  const config = connection();
  const ids = [
    ...new Set(
      rows.flatMap((r) =>
        r.product.squareId && !r.product.archived ? [r.product.squareId] : [],
      ),
    ),
  ];
  if (!config || ids.length === 0 || ids.length > 100)
    return new Map<string, StockItem>();
  const { client, location } = config;
  const [variations, inventory] = await Promise.all([
    client.catalog.batchGet({ objectIds: ids }, requestOptions),
    client.inventory.batchGetCounts(
      { catalogObjectIds: ids, locationIds: [location], states: ["IN_STOCK"] },
      requestOptions,
    ),
  ]);
  const parents = new Set<string>();
  for (const v of variations.objects ?? [])
    if (v.type === "ITEM_VARIATION" && v.itemVariationData?.itemId)
      parents.add(v.itemVariationData.itemId);
  if (!parents.size || inventory.hasNextPage() || variations.errors?.length)
    throw Error("Incomplete Square inventory");
  const items = await client.catalog.batchGet(
    { objectIds: Array.from(parents) },
    requestOptions,
  );
  if (items.errors?.length) throw Error("Incomplete Square catalog");
  return catalogStock(rows, items.objects ?? [], inventory.data, location);
}
