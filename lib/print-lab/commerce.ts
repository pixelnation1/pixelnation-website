import type { Square } from "square";
import { findVariation, stockCount } from "./square-match";
import { permitted, type Row } from "./products";

export type StockItem = {
  id: string;
  cents: number;
  units: number;
  soldOut: boolean;
};
export type BasketLine = { slug: string; qty: number; cents: number };
export function parseBasket(value: unknown): BasketLine[] {
  if (!Array.isArray(value) || !value.length || value.length > 20)
    throw Error("Empty or oversized cart");
  const seen = new Set<string>();
  return value.map((line) => {
    if (
      !line ||
      typeof line.slug !== "string" ||
      !/^[a-z0-9-]{1,100}$/.test(line.slug) ||
      seen.has(line.slug) ||
      !Number.isSafeInteger(line.qty) ||
      line.qty < 1 ||
      line.qty > 99 ||
      !Number.isSafeInteger(line.cents) ||
      line.cents <= 0
    )
      throw Error("Invalid item");
    seen.add(line.slug);
    return { slug: line.slug, qty: line.qty, cents: line.cents };
  });
}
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
export function safeLink(raw: string, live: boolean) {
  try {
    const u = new URL(raw);
    const hosts = live
      ? ["square.link", "checkout.square.site"]
      : ["sandbox.square.link", "sandbox.checkout.square.site"];
    return (
      u.protocol === "https:" &&
      !u.username &&
      !u.password &&
      !u.port &&
      hosts.includes(u.hostname)
    );
  } catch {
    return false;
  }
}
export function paidOrder(
  order: Square.Order,
  payment: Square.Payment,
  reference: string,
  location: string,
) {
  return (
    !!order.id &&
    order.referenceId === reference &&
    order.locationId === location &&
    order.state !== "CANCELED" &&
    order.tenders?.length === 1 &&
    !!payment.id &&
    payment.id === (order.tenders[0].paymentId ?? order.tenders[0].id) &&
    payment.locationId === location &&
    payment.orderId === order.id &&
    payment.status === "COMPLETED" &&
    payment.amountMoney?.currency === "USD" &&
    order.totalMoney?.currency === "USD" &&
    Number(order.totalMoney.amount) > 0 &&
    payment.amountMoney.amount === order.totalMoney.amount &&
    !payment.refundIds?.length &&
    !Number(payment.refundedMoney?.amount ?? 0)
  );
}
