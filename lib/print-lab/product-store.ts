import "server-only";
import { readStock, connection } from "./square-stock";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import type { Data, Move, Row } from "./products";
export async function getCatalog(): Promise<Data> {
  const db = createSupabaseAdminClient();
  async function all<T>(table: string, fields: string, sort: string) {
    const rows: T[] = [];
    for (;;) {
      const { data, error } = await db
        .from(table)
        .select(fields)
        .order(sort, { ascending: false })
        .order("id")
        .range(rows.length, rows.length + 249);
      if (error || !data) throw Error("Product data unavailable.");
      rows.push(...(data as unknown as T[]));
      if (data.length < 250) return rows;
    }
  }
  const [rows, moves] = await Promise.all([
    all<Row>("print_lab_products", "id,product,units,version", "updated_at"),
    all<Move>(
      "print_lab_unit_moves",
      "id,product_id,delta,balance,note,cost,price,fees,created_at,reason",
      "created_at",
    ),
  ]);
  const stock = await readStock(rows).catch(() => null);
  const enabled = !!connection()?.restock;
  for (const row of rows)
    if (row.product.squareId) {
      row.squareUnits = stock?.get(row.product.squareId)?.units ?? null;
      row.restock = enabled && row.squareUnits !== null;
    }
  return { rows, moves };
}
