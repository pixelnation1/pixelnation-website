import assert from "node:assert/strict";
import type { Square } from "square";
import { findVariation, stockCount } from "../lib/print-lab/square-match";
import { projectOffers } from "../lib/print-lab/offers";
import { clean, template } from "../lib/print-lab/products";
import { products, offer } from "../lib/print-store";
const listing = products[0].slug;
const p = clean({
  ...template(0),
  sku: "PN-DEMO",
  rights: "Original design",
  listing,
  price: 2999,
  sale: 2499,
  featured: true,
});
const row = { product: p, units: 3 };
const offers = projectOffers([row]);
assert.deepEqual(offers, {
  [listing]: { cents: 2499, ready: true, featured: true, stocked: false },
});
assert.equal(offer(products[0], false, offers).price, "$24.99");
assert.equal(projectOffers([{ ...row, units: 0 }])[listing]?.ready, false);
assert.deepEqual(projectOffers([row, row]), {});
assert.deepEqual(
  projectOffers([{ ...row, product: { ...p, archived: true } }]),
  {},
);
assert.deepEqual(
  projectOffers([{ ...row, product: { ...p, listing: "" } }]),
  {},
);
assert.throws(() => clean({ ...p, rights: "Needs review" }));
assert.throws(() => clean({ ...p, listing: "unknown" }));
const item = (id: string): Square.CatalogObject => ({
  id: "item",
  type: "ITEM",
  itemData: {
    name: "Organizer",
    variations: [
      {
        id,
        type: "ITEM_VARIATION",
        itemVariationData: {
          sku: "pn-demo",
          pricingType: "FIXED_PRICING",
          priceMoney: { currency: "USD", amount: BigInt(1999) },
          locationOverrides: [
            {
              locationId: "shop",
              priceMoney: { currency: "USD", amount: BigInt(2299) },
              trackInventory: true,
            },
          ],
        },
      },
    ],
  },
});
assert.equal(findVariation([item("a")], "PN-DEMO", "shop").match?.cents, 2299);
assert.equal(findVariation([item("a")], "PN-DEMO", "other").match?.cents, 1999);
assert.equal(findVariation([item("a")], "PN-DEM", "shop").match, undefined);
assert.equal(
  findVariation([item("a"), item("b")], "PN-DEMO", "shop").match,
  undefined,
);
const c: Square.InventoryCount = {
  catalogObjectId: "a",
  locationId: "shop",
  state: "IN_STOCK",
  quantity: "4",
};
assert.equal(stockCount([c], "a", "shop"), 4);
assert.equal(stockCount([c], "a", "other"), null);
assert.equal(stockCount([{ ...c, quantity: "0" }], "a", "shop"), 0);
assert.equal(stockCount([{ ...c, quantity: "1.5" }], "a", "shop"), null);
console.log(
  "Square SKU matching, location pricing, stock and private listing checks passed.",
);
