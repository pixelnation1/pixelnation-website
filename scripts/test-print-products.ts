import assert from "node:assert/strict";
import {
  blank,
  clean,
  template,
  permitted,
  movement,
  economics,
  totals,
} from "../lib/print-lab/products";
import { products } from "../lib/print-store";
for (const [i, item] of products.entries()) {
  const draft = clean(template(i));
  assert.equal(draft.name, item.title);
  assert.equal(permitted(draft), false);
}
const product = clean({
  ...blank(),
  sku: "pn-demo",
  name: "Example",
  category: "Tabletop",
  rights: "Original design",
  price: 2999,
  packaging: 75,
  purge: 55,
  costs: {
    grams: 160,
    kg: 20,
    hours: 1.5,
    machine: 1,
    minutes: 9,
    labor: 20,
    margin: 50,
    other: 0,
  },
});
const row = { id: crypto.randomUUID(), product, units: 4, version: 1 };
assert.equal(product.sku, "PN-DEMO");
assert.equal(economics(product).cost, 955);
assert.equal(economics(product).profit, 2044);
assert.equal(economics(product).suggested, 1910);
assert.equal(
  economics({ ...product, sale: 2499, fee: 3, flat: 30 }).profit,
  1439,
);
assert.equal(economics({ ...product, fee: 50 }).suggested, null);
assert.throws(() => clean({ ...product, sale: 3000 }));
assert.throws(() => clean({ ...product, photos: ["https://example.org"] }));
assert.throws(() =>
  clean({ ...product, featured: true, rights: "Needs review" }),
);
assert.throws(() => movement(row, "Damaged", 5, "", null));
assert.throws(() => movement(row, "Correction +", 1, "", null));
assert.throws(() =>
  movement(
    { ...row, product: { ...product, rights: "Needs review" } },
    "Sale",
    1,
    "",
    2999,
  ),
);
const sale = {
  ...movement(row, "Sale", 3, "", 2999),
  id: crypto.randomUUID(),
  created_at: new Date().toISOString(),
};
assert.equal(sale.balance, 1);
product.price = 3500;
assert.deepEqual(totals([sale]), {
  revenue: 8997,
  sold: 3,
  profit: 6132,
  loss: 0,
});
console.log(
  "Catalog, permissions, unit costs, fees and movement tests passed.",
);
