import type { Square } from "square";

function atShop(o: Square.CatalogObject, location: string) {
  return (
    !o.isDeleted &&
    !o.absentAtLocationIds?.includes(location) &&
    (o.presentAtAllLocations !== false ||
      o.presentAtLocationIds?.includes(location))
  );
}
export function findVariation(
  items: Square.CatalogObject[],
  sku: string,
  location: string,
) {
  const found = new Map<
    string,
    {
      id: string;
      label: string;
      cents: number | null;
      tracked: boolean;
      soldOut: boolean;
    }
  >();
  for (const item of items) {
    if (
      item.type !== "ITEM" ||
      !atShop(item, location) ||
      item.itemData?.isArchived
    )
      continue;
    for (const v of item.itemData?.variations ?? []) {
      if (v.type !== "ITEM_VARIATION" || !atShop(v, location)) continue;
      const d = v.itemVariationData;
      if (!d || d.sellable === false || d.sku?.trim().toUpperCase() !== sku)
        continue;
      const override = d.locationOverrides?.find(
        (o) => o.locationId === location,
      );
      const price = override?.priceMoney ?? d.priceMoney;
      const value = Number(price?.amount);
      const fixed =
        (override?.pricingType ?? d.pricingType) === "FIXED_PRICING";
      const cents =
        fixed &&
        price?.currency === "USD" &&
        Number.isSafeInteger(value) &&
        value > 0 &&
        value <= 100000000
          ? value
          : null;
      found.set(v.id, {
        id: v.id,
        label: [item.itemData?.name, d.name].filter(Boolean).join(" · "),
        cents,
        tracked: override?.trackInventory ?? d.trackInventory ?? false,
        soldOut: override?.soldOut === true,
      });
    }
  }
  if (found.size !== 1)
    return {
      error: found.size
        ? "Multiple Square variations use that SKU. Resolve the duplicate first."
        : "No exact sellable SKU at this Square location.",
    };
  return { match: Array.from(found.values())[0] };
}
export function stockCount(
  counts: Square.InventoryCount[],
  id: string,
  location: string,
) {
  const entries = counts.filter(
    (c) =>
      c.catalogObjectId === id &&
      c.locationId === location &&
      c.state === "IN_STOCK",
  );
  if (entries.length !== 1 || !entries[0].quantity?.trim()) return null;
  const n = Number(entries[0].quantity);
  return Number.isSafeInteger(n) ? n : null;
}
