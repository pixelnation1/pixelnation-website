import "server-only";
import { cache } from "react";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import { projectOffers } from "./offers";
import type { Offers } from "../print-store";

export const getOffers = cache(async (): Promise<Offers> => {
  if (process.env.VERCEL_ENV !== "production") return {};
  try {
    const { data, error } = await createSupabaseAdminClient()
      .from("print_lab_products")
      .select("units,product")
      .not("product->>listing", "is", null)
      .neq("product->>listing", "")
      .limit(101)
      .abortSignal(AbortSignal.timeout(2500));
    if (error || !data || data.length > 100) throw Error();
    return projectOffers(data);
  } catch {
    console.error("[Print Lab] Storefront pricing unavailable. Using quotes.");
    return {};
  }
});
