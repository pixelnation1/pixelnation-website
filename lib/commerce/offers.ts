import "server-only";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import { connection } from "@/lib/print-lab/square-stock";
import { current } from "./inventory";
import type { Item } from "./catalog";
export type Mapping = {
  slug: string;
  variant: number;
  variation_id: string;
  label: string;
  buffer: number;
  enabled: boolean;
};
export async function linked(items: Item[], subtractHolds = true) {
  const db = createSupabaseAdminClient();
  const { data, error } = await db
    .from("tcg_links")
    .select("*")
    .eq("enabled", true);
  if (error) throw Error("Links unavailable");
  const links = (data as Mapping[]).filter((l) =>
    items.some(
      (i) =>
        i.slug === l.slug &&
        i.published &&
        ["sealed", "accessories", "singles"].includes(i.kind),
    ),
  );
  if (!links.length) return [];
  const config = connection();
  if (!config?.live) throw Error("Square unavailable");
  const stock = await current(
    config,
    links.map((l) => l.variation_id),
  );
  const held = new Map<string, number>();
  if (subtractHolds) {
    const pending = await db
      .from("tcg_orders")
      .select("lines")
      .in("state", ["pending", "creating", "review"]);
    if (pending.error) throw Error("Holds unavailable");
    for (const order of pending.data)
      for (const line of order.lines)
        held.set(line.id, (held.get(line.id) || 0) + line.qty);
  }
  return links.flatMap((l) => {
    const v = stock.find((r) => r.id === l.variation_id && r.label === l.label);
    if (!v || !v.price || !v.tracked || v.units === null) return [];
    return [
      {
        slug: l.slug,
        variant: l.variant,
        id: v.id,
        label: v.label,
        buffer: l.buffer,
        cents: v.price,
        units: Math.max(0, v.units - l.buffer - (held.get(v.id) || 0)),
      },
    ];
  });
}
export async function hydrate(items: Item[]) {
  const offers = await linked(items).catch(() => []);
  return items.map((i) => {
    const variants: NonNullable<Item["offers"]> = {};
    for (const o of offers)
      if (o.slug === i.slug)
        variants[o.variant] = { cents: o.cents, units: o.units };
    return { ...i, offers: variants };
  });
}
