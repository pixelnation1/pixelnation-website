import assert from "node:assert/strict";
import type { Square } from "square";
import { template, clean } from "../lib/print-lab/products";
import { products } from "../lib/print-store";
import {
  parseBasket,
  cartOrder,
  catalogStock,
  paidOrder,
  safeLink,
} from "../lib/print-lab/commerce";
const slug = products[0].slug;
const product = clean({
  ...template(0),
  price: 2499,
  sku: "PN-SAMPLE",
  listing: slug,
  squareId: "V1",
  rights: "Original design",
});
const row = { product, id: "p", units: 999, version: 1 };
const item: Square.CatalogObject = {
  type: "ITEM",
  id: "i",
  itemData: {
    variations: [
      {
        type: "ITEM_VARIATION",
        id: "V1",
        itemVariationData: {
          sku: product.sku,
          trackInventory: true,
          pricingType: "FIXED_PRICING",
          priceMoney: { amount: BigInt(2499), currency: "USD" },
        },
      },
    ],
  },
};
const counts: Square.InventoryCount[] = [
  {
    catalogObjectId: "V1",
    locationId: "store",
    state: "IN_STOCK",
    quantity: "2",
  },
];
const stocks = catalogStock([row], [item], counts, "store");
const line = { slug, cents: 2499, qty: 2 };
const lines = parseBasket([line]);
assert.equal(cartOrder(lines, [row], stocks)[0].catalogObjectId, "V1");
assert.throws(() => parseBasket([line, line]));
for (const qty of [0, -1, 1.2, 100])
  assert.throws(() => parseBasket([{ ...line, qty }]));
for (const x of [{ cents: 1 }, { qty: 3 }, { slug: "changed" }])
  assert.throws(() => cartOrder([{ ...line, ...x }], [row], stocks));
assert.throws(() => cartOrder(lines, [row], new Map()));
for (const x of [
  { archived: true },
  { squareId: "other" },
  { sale: 2199 },
  { rights: "Needs review" as const },
])
  assert.throws(() =>
    cartOrder(lines, [{ ...row, product: { ...product, ...x } }], stocks),
  );
assert.equal(catalogStock([row], [item], counts, "other").size, 0);
assert.equal(safeLink("https://square.link/u/abc", true), true);
assert.equal(safeLink("https://square.link.invalid/", true), false);
assert.equal(safeLink("https://square.link/u/abc", false), false);
const amount = { currency: "USD" as const, amount: BigInt(5500) };
const order: Square.Order = {
  locationId: "store",
  id: "o",
  referenceId: "ref",
  tenders: [{ id: "p", type: "CARD", paymentId: "p" }],
  totalMoney: amount,
};
const pay: Square.Payment = {
  id: "p",
  status: "COMPLETED",
  amountMoney: amount,
  locationId: "store",
  orderId: "o",
};
assert.ok(paidOrder(order, pay, "ref", "store"));
for (const bad of [
  { status: "PENDING" },
  { id: "x" },
  { locationId: "elsewhere" },
  { orderId: "other" },
  { refundedMoney: amount },
  { amountMoney: { ...amount, amount: BigInt(1) } },
])
  assert.ok(!paidOrder(order, { ...pay, ...bad }, "ref", "store"));
assert.ok(!paidOrder(order, pay, "fake", "store"));
console.log(
  "Checkout pricing, inventory, duplicate, redirect and receipt checks passed",
);
