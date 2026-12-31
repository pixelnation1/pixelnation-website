import type { Square } from "square";
import { findVariation, stockCount } from "./square-match";
import { permitted, type Row } from "./products";

import type { StockItem, BasketLine } from "../commerce/square";
export * from "../commerce/square";
export function catalogStock(
  rows: Row[],
  items: Square.CatalogObject[],
  counts: Square.InventoryCount[],
  location: string,
) {
  const result = new Map<string, StockItem>();
  for (const { product: p } of rows) {
    if (!p.squareId || p.archived) continue;
    const { match } = findVariation(items, p.sku, location);
    if (!match || match.id !== p.squareId || !match.tracked || !match.cents)
      continue;
    const units = stockCount(counts, match.id, location);
    if (units !== null && units >= 0)
      result.set(match.id, {
        id: match.id,
        units,
        cents: match.cents,
        soldOut: match.soldOut,
      });
  }
  return result;
}
export function eligible(row: Row, stock: Map<string, StockItem>) {
  const p = row.product,
    item = stock.get(p.squareId ?? "");
  if (
    !item ||
    p.archived ||
    p.mode === "Made to order" ||
    !permitted(p) ||
    !p.listing ||
    item.soldOut ||
    item.cents !== (p.sale ?? p.price)
  )
    return;
  return item;
}
export function cartOrder(
  lines: BasketLine[],
  rows: Row[],
  stock: Map<string, StockItem>,
) {
  const ids = new Set<string>();
  return lines.map((line) => {
    const matched = rows.filter(
      (r) => r.product.listing === line.slug && !r.product.archived,
    );
    const item = matched.length === 1 && eligible(matched[0], stock);
    if (
      !item ||
      ids.has(item.id) ||
      line.qty > item.units ||
      line.cents !== item.cents
    )
      throw Error("Recheck stock or price");
    ids.add(item.id);
    return {
      catalogObjectId: item.id,
      quantity: String(line.qty),
      basePriceMoney: { amount: BigInt(item.cents), currency: "USD" as const },
      note: "PixelNation Print Lab • Emporia pickup",
    };
  });
}
