import "server-only";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import { day, report, shift, type Inputs } from "./growth";
import { printers } from "./jobs";
import { demoStock } from "./costs";
export async function growth(preview: boolean) {
  const today = day(Date.now());
  if (preview) {
    const products = [
      "Commander deck box",
      "Life counter",
      "Controller stand",
    ].map((name, i) => ({ id: String(i), sku: "DEMO-0" + (i + 1), name }));
    const dates = Array.from(
      { length: 32 },
      (_, i) => shift(today, -i) + "T17:00:00Z",
    );
    return report(
      {
        products,
        sales: dates.map((created_at, i) => ({
          created_at,
          product_id: String(i % 3),
          delta: -(i % 3 === 1 ? 3 : 1),
          reason: "Sale",
          cost: [680, 210, 520][i % 3],
          price: [2599, 649, 1499][i % 3],
          fees: 80,
        })),
        runs: dates.flatMap((recorded, i) =>
          printers.map((printer, k) => ({
            recorded,
            printer,
            minutes: k ? 310 : 415,
            revenue: i === 3 ? 0 : k ? 2500 : 3600,
            expenses: 700,
            material: 270,
            failed: i === 3,
          })),
        ),
        spools: demoStock.spools,
        use: dates.map((created_at, i) => ({
          created_at,
          grams: -30,
          spool_id: demoStock.spools[i % 2].id,
          reason: "Job usage",
        })),
        waiting: [
          { costs: { hours: 4 } },
          { costs: { hours: 6 } },
          { costs: null },
        ],
      },
      today,
    );
  }
  const db = createSupabaseAdminClient();
  async function rows<K extends keyof Inputs>(
    table: string,
    fields: string,
    key: K,
  ) {
    const result: Inputs[K][number][] = [];
    for (;;) {
      let q = db.from(table).select(fields);
      if (key === "waiting") q = q.eq("stage", "Queued");
      if (key === "sales" || key === "use")
        q = q.gte("created_at", shift(today, -32));
      const { data, error } = await q
        .order("id")
        .range(result.length, result.length + 249);
      if (error || !data) throw Error("Growth data unavailable");
      result.push(...(data as unknown as Inputs[K][number][]));
      if (data.length < 250) return result as Inputs[K];
    }
  }
  const [products, sales, runs, spools, use, waiting] = await Promise.all([
    rows("print_lab_products", "id,sku,name:product->>name", "products"),
    rows(
      "print_lab_unit_moves",
      "product_id,delta,created_at,reason,cost,price,fees",
      "sales",
    ),
    rows(
      "print_runs",
      "printer,recorded,minutes,revenue,expenses,material,failed",
      "runs",
    ),
    rows("print_lab_spools", "id,label,grams,low_grams", "spools"),
    rows("print_lab_movements", "spool_id,grams,created_at,reason", "use"),
    rows("print_lab_jobs", "costs", "waiting"),
  ]);
  return report({ products, sales, runs, spools, use, waiting }, today);
}
