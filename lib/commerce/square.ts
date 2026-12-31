import type { Square } from "square";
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
