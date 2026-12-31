import { tcgConnection } from "./location";
import "server-only";
import type { Square } from "square";
import { requestOptions } from "@/lib/print-lab/square-stock";
import { stockCount } from "@/lib/print-lab/square-match";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
type Config = NonNullable<Awaited<ReturnType<typeof tcgConnection>>>;
export type Variation = {
  id: string;
  label: string;
  sku: string;
  tracked: boolean;
  price: number | null;
  units: number | null;
  taxes: number;
};
function here(o: Square.CatalogObject, loc: string) {
  return (
    !o.isDeleted &&
    !o.absentAtLocationIds?.includes(loc) &&
    (o.presentAtAllLocations !== false || o.presentAtLocationIds?.includes(loc))
  );
}
function rows(items: Square.CatalogObject[], loc: string) {
  const result: Variation[] = [];
  for (const item of items) {
    if (
      item.type !== "ITEM" ||
      !here(item, loc) ||
      item.itemData?.isArchived ||
      !item.itemData?.name
    )
      continue;
    for (const v of item.itemData.variations ?? []) {
      if (v.type !== "ITEM_VARIATION" || !here(v, loc)) continue;
      const d = v.itemVariationData;
      if (
        !d ||
        d.sellable === false ||
        d.stockable === false ||
        d.stockableConversion
      )
        continue;
      const o = d.locationOverrides?.find((a) => a.locationId === loc);
      const money = o?.priceMoney ?? d.priceMoney;
      const n = Number(money?.amount);
      const price =
        (o?.pricingType ?? d.pricingType) === "FIXED_PRICING" &&
        money?.currency === "USD" &&
        Number.isSafeInteger(n) &&
        n > 0 &&
        n <= 100000000
          ? n
          : null;
      result.push({
        id: v.id,
        label: [item.itemData.name, d.name].filter(Boolean).join(" · "),
        sku: d.sku ?? "",
        tracked: o?.trackInventory ?? d.trackInventory ?? false,
        price,
        units: o?.soldOut ? 0 : null,
        taxes: item.itemData.taxIds?.length ?? 0,
      });
    }
  }
  return result;
}
async function counts(config: Config, list: Variation[]) {
  const { client, location } = config;
  const tracked = list.filter((v) => v.tracked && v.units === null);
  for (let i = 0; i < tracked.length; i += 100) {
    const chunk = tracked.slice(i, i + 100);
    const page = await client.inventory
      .batchGetCounts(
        {
          catalogObjectIds: chunk.map((x) => x.id),
          locationIds: [location],
          states: ["IN_STOCK"],
        },
        requestOptions,
      )
      .catch(async (e) => {
        if (e?.statusCode !== 404 || chunk.length > 20) throw e;
        for (const v of chunk) {
          const one = await client.inventory.get(
            { catalogObjectId: v.id, locationIds: location },
            requestOptions,
          );
          if (!one.hasNextPage())
            v.units = stockCount(one.data, v.id, location);
        }
        return null;
      });
    if (!page) continue;
    if (page.hasNextPage()) throw Error("Incomplete inventory");
    for (const v of chunk) v.units = stockCount(page.data, v.id, location);
  }
  return list;
}
export async function current(config: Config, ids: string[]) {
  if (!ids.length || ids.length > 100) return [];
  const fetchObjects = async (objectIds: string[]) => {
    const r = await config.client.catalog.batchGet(
      { objectIds },
      requestOptions,
    );
    if (r.errors?.length) throw Error("Catalog lookup failed");
    return r.objects ?? [];
  };
  const parents = [
    ...new Set(
      (await fetchObjects(ids)).flatMap((v) =>
        v.type === "ITEM_VARIATION" && v.itemVariationData?.itemId
          ? [v.itemVariationData.itemId]
          : [],
      ),
    ),
  ];
  if (!parents.length) return [];
  return counts(
    config,
    rows(await fetchObjects(parents), config.location).filter((x) =>
      ids.includes(x.id),
    ),
  );
}
// Only an editor or a service-role operation can request a fresh private catalog scan.
export async function refreshRequested() {
  if (process.env.VERCEL_ENV !== "production") return;
  const db = createSupabaseAdminClient().from("tcg_sync");
  const { data } = await db
    .update({ state: "running", updated_at: new Date().toISOString() })
    .eq("id", 1)
    .eq("state", "requested")
    .select("id")
    .maybeSingle();
  if (!data) return;
  let stage = "connection";
  try {
    const config = await tcgConnection();
    if (!config) throw Error();
    stage = "catalog";
    let cursor: string | undefined,
      scanned = 0;
    const matches: Variation[] = [];
    do {
      const r = await config.client.catalog.searchItems(
        { limit: 100, cursor, enabledLocationIds: [config.location] },
        requestOptions,
      );
      if (r.errors?.length) throw Error();
      const all = rows(r.items ?? [], config.location);
      scanned += all.length;
      matches.push(
        ...all.filter((x) =>
          /magic|mtg|pok[eé]mon|lorcana|one piece|riftbound|booster|deck box|surging|bloomburrow|foundations|151\b|op-?01|shock land|pikachu|romance dawn|first chapter|origins|steam vents|watery grave|overgrown tomb|sacred foundry|temple garden/i.test(
            x.label,
          ),
        ),
      );
      cursor = r.cursor ?? undefined;
    } while (cursor && scanned < 5000 && matches.length < 500);
    stage = "inventory";
    const choices = matches.slice(0, 500);
    const checks: Record<string, unknown> = {};
    function reason(e: unknown) {
      const issue = e as {
        statusCode?: number;
        errors?: { code?: string; field?: string }[];
      };
      return {
        status: issue?.statusCode,
        code: issue?.errors?.[0]?.code,
        field: issue?.errors?.[0]?.field,
      };
    }
    try {
      const locations =
        (await config.client.locations.list(requestOptions)).locations ?? [];
      checks.locations = locations.map((l) => ({
        configured: l.id === config.location,
        city: l.address?.locality,
        status: l.status,
      }));
    } catch (e) {
      checks.locations = reason(e);
    }
    try {
      await counts(config, choices);
    } catch (e) {
      checks.counts = reason(e);
    }
    const sample = choices.find((x) => x.tracked);
    if (sample) {
      try {
        const one = await config.client.inventory.get(
          { catalogObjectId: sample.id },
          requestOptions,
        );
        checks.single = {
          records: one.data.length,
          atShop: one.data.some((i) => i.locationId === config.location),
        };
      } catch (e) {
        checks.single = reason(e);
      }
    }

    await createSupabaseAdminClient()
      .from("tcg_sync")
      .update({
        state: "ready",
        updated_at: new Date().toISOString(),
        report: {
          checks,
          scanned,
          partial: !!cursor || matches.length > 500,
          choices,
        },
      })
      .eq("id", 1);
  } catch (e) {
    const status =
      e && typeof e === "object" && "statusCode" in e
        ? Number(e.statusCode)
        : 0;
    await createSupabaseAdminClient()
      .from("tcg_sync")
      .update({
        state: "failed",
        updated_at: new Date().toISOString(),
        report: { stage, status },
      })
      .eq("id", 1);
  }
}
