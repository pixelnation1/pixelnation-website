import { products, type Offers } from "../print-store";
import { permitted, whole, type Row } from "./products";

// This is the only projection passed to storefront components.
export function projectOffers(rows: Pick<Row, "units" | "product">[]): Offers {
  const offers: Offers = {};
  const seen = new Set<string>();
  for (const { product: p, units } of rows) {
    const slug = p?.listing;
    if (!slug || p.archived || !products.some((item) => item.slug === slug))
      continue;
    if (seen.has(slug)) {
      delete offers[slug];
      continue;
    }
    seen.add(slug);
    const cents = p.sale ?? p.price;
    if (!whole(cents, 100000000) || !cents || !whole(units) || !permitted(p))
      continue;
    offers[slug] = {
      cents,
      ready: p.mode !== "Made to order" && units > 0,
      featured: p.featured === true,
      stocked: p.mode === "Stocked",
    };
  }
  return offers;
}
