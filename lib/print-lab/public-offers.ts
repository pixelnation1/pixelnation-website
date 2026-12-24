import "server-only";
import { cache } from "react";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import { projectOffers } from "./offers";
import { connection, readStock } from "./square-stock";
import { eligible } from "./commerce";
import type { Offers } from "../print-store";
import { template, clean } from "./products";
import { products } from "../print-store";
import type { Row } from "./products";

export async function listedRows(): Promise<Row[]> {
  if (process.env.VERCEL_ENV !== "production") {
    if (!process.env.PRINT_SQUARE_SANDBOX_ITEMS || !connection()?.checkout)
      return [];
    const samples = JSON.parse(process.env.PRINT_SQUARE_SANDBOX_ITEMS) as {
      slug: string;
      sku: string;
      variation: string;
      cents: number;
    }[];
    if (!Array.isArray(samples) || samples.length > 20) return [];
    return samples.map((s) => {
      const i = products.findIndex((p) => p.slug === s.slug);
      if (i < 0 || !s.variation) throw Error("Check sandbox design");
      return {
        id: s.slug,
        units: 0,
        version: 1,
        product: clean({
          ...template(i),
          sku: s.sku,
          squareId: s.variation,
          listing: s.slug,
          price: s.cents,
          mode: "Stocked",
          rights: "Original design",
        }),
      };
    });
  }
  const { data, error } = await createSupabaseAdminClient()
    .from("print_lab_products")
    .select("id,version,units,product")
    .not("product->>listing", "is", null)
    .neq("product->>listing", "")
    .limit(101)
    .abortSignal(AbortSignal.timeout(2500));
  if (error || !data || data.length > 100) throw Error("Listings unavailable");
  return data;
}
export const getOffers = cache(async (): Promise<Offers> => {
  try {
    const rows = await listedRows();
    const stock = await readStock(rows).catch(() => new Map());
    const offers = projectOffers(rows);
    for (const row of rows) {
      const { listing, squareId } = row.product;
      if (!listing || !squareId || row.product.archived) continue;
      const offer = offers[listing];
      if (!offer) continue;
      const item = eligible(row, stock);
      if (!item) {
        delete offers[listing];
        continue;
      }
      offer.ready = item.units > 0;
      if (offer.ready && connection()?.checkout) offer.checkout = true;
    }
    return offers;
  } catch {
    console.error("[Print Lab] Storefront pricing unavailable. Using quotes.");
    return {};
  }
});
