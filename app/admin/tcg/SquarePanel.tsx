import { redirect } from "next/navigation";
import { editor } from "@/lib/commerce/store";
import type { Item } from "@/lib/commerce/catalog";
import { money } from "@/lib/commerce/catalog";
import { galleries } from "@/app/tcg/photos";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import {
  refreshRequested,
  type Variation,
  current,
} from "@/lib/commerce/inventory";
import { tcgConnection } from "@/lib/commerce/location";
import { reconcile, validRef } from "@/lib/commerce/orders";
const back = (ok: boolean): never =>
  redirect("/admin/tcg?result=" + (ok ? "saved" : "conflict"));
async function sync() {
  "use server";
  await editor();
  const db = createSupabaseAdminClient();
  const { error } = await db
    .from("tcg_sync")
    .update({ state: "requested" })
    .eq("id", 1)
    .in("state", ["ready", "failed"])
    .select("id")
    .single();
  if (error) return back(false);
  await refreshRequested();
  back(true);
}
async function mapItem(f: FormData) {
  "use server";
  await editor();
  const db = createSupabaseAdminClient();
  const [slug, index] = String(f.get("listing")).split(":");
  const variant = Number(index),
    id = String(f.get("variation")),
    buffer = Number(f.get("buffer"));
  if (
    !Number.isInteger(variant) ||
    variant < 0 ||
    variant >= (galleries[slug]?.length || 1) ||
    !Number.isInteger(buffer) ||
    buffer < 0 ||
    buffer > 9999
  )
    return back(false);
  if (id === "remove") {
    const { error } = await db
      .from("tcg_links")
      .delete()
      .eq("slug", slug)
      .eq("variant", variant);
    return back(!error);
  }
  const config = await tcgConnection();
  const { data } = await db
    .from("tcg_store")
    .select("kind")
    .eq("slug", slug)
    .maybeSingle();
  if (
    !config ||
    !data ||
    !["sealed", "singles", "accessories"].includes(data.kind)
  )
    return back(false);
  const row = (await current(config, [id]).catch(() => []))[0];
  if (
    !row ||
    !row.price ||
    !row.tracked ||
    row.units === null ||
    /pre[- ]?order/i.test(row.label)
  )
    return back(false);
  const { error } = await db
    .from("tcg_links")
    .upsert(
      {
        slug,
        variant,
        variation_id: id,
        label: row.label,
        buffer,
        enabled: true,
      },
      { onConflict: "slug,variant" },
    );
  back(!error);
}
async function update(f: FormData) {
  "use server";
  await editor();
  const ref = String(f.get("reference")),
    next = String(f.get("next"));
  if (!validRef(ref)) return back(false);
  if (next === "verify") {
    await reconcile(ref, true);
    return back(true);
  }
  if (!["ready", "collected"].includes(next)) return back(false);
  const { error } = await createSupabaseAdminClient()
    .from("tcg_orders")
    .update({ state: next, updated_at: new Date().toISOString() })
    .eq("reference", ref)
    .eq("state", next === "ready" ? "paid" : "ready")
    .select("reference")
    .single();
  back(!error);
}
export default async function SquarePanel({ items }: { items: Item[] }) {
  await editor();
  const db = createSupabaseAdminClient();
  const [syncInfo, links, orders] = await Promise.all([
    db.from("tcg_sync").select("*").single(),
    db.from("tcg_links").select("*"),
    db
      .from("tcg_orders")
      .select("reference,state,total,lines,order_id,created_at")
      .neq("state", "expired")
      .order("created_at", { ascending: false })
      .limit(75),
  ]);
  if (syncInfo.error || links.error || orders.error)
    return <p>Square controls unavailable.</p>;
  const choices: Variation[] = syncInfo.data.report.choices ?? [];
  const field =
    "min-w-0 w-full max-w-full rounded-lg border border-slate-500 bg-background p-3";
  return (
    <section className="my-6 rounded-xl bg-card p-5 break-words">
      <h2 className="text-xl font-bold">Square · Emporia pickup</h2>
      <p>
        {syncInfo.data.state} · {choices.length} catalog matches ·{" "}
        {links.data.length} linked
      </p>
      <form action={sync}>
        <button className="py-3 text-accent">Refresh Square catalog</button>
      </form>
      <details>
        <summary>Manage prices and inventory</summary>
        <p className="my-3">
          Linked listings use Square prices and stock. Match the exact edition,
          quantity and condition. Keep a buffer for in-store sales. Removing a
          link restores quote mode.
        </p>
        {links.data.map((l) => (
          <p className="mb-2 text-sm" key={l.variation_id}>
            {l.slug} · option {l.variant + 1} → {l.label} · buffer {l.buffer}
          </p>
        ))}
        <form action={mapItem} className="grid grid-cols-1 min-w-0 gap-3">
          <select className={field} name="listing" required defaultValue="">
            <option value="">Choose a listing and option</option>
            {items
              .filter((i) =>
                ["sealed", "accessories", "singles"].includes(i.kind),
              )
              .flatMap((i) =>
                (galleries[i.slug] ?? [{ label: i.title }]).map((v, n) => (
                  <option key={i.slug + n} value={i.slug + ":" + n}>
                    {i.title}
                    {galleries[i.slug]?.length > 1 ? " / " + v.label : ""}
                  </option>
                )),
              )}
          </select>
          <select className={field} name="variation" required defaultValue="">
            <option value="">Select Square variation</option>
            <option value="remove">Remove link</option>
            {choices
              .filter(
                (x) =>
                  x.tracked &&
                  x.price &&
                  x.units !== null &&
                  !/pre[- ]?order/i.test(x.label),
              )
              .map((v) => (
                <option key={v.id} value={v.id}>
                  {v.label} · {money(v.price)} · {v.units} in stock ·{" "}
                  {v.sku || v.id.slice(-6)}
                </option>
              ))}
          </select>
          <label>
            Hold back units{" "}
            <input
              name="buffer"
              type="number"
              className={field}
              min="0"
              max="9999"
              defaultValue="0"
              required
            />
          </label>
          <label>
            <input type="checkbox" required /> I checked this match or removal.
          </label>
          <button className="bg-accent text-background rounded-lg p-3">
            Apply Square mapping
          </button>
        </form>
      </details>
      <h3 className="mt-5 font-bold">Recent orders</h3>
      <p className="text-sm text-muted">
        Verify payment before pickup. Contact customers and issue refunds
        through Square. Partial refunds require review.
      </p>
      {!orders.data.length && <p>No orders yet.</p>}
      {orders.data.map((o) => (
        <form
          key={o.reference}
          action={update}
          className="border-t border-white/20 py-3 break-words"
        >
          <input type="hidden" name="reference" value={o.reference} />
          <b>
            {o.reference.slice(0, 8)} · {o.state} · {money(o.total)}
          </b>
          <p>{o.order_id}</p>
          {(o.lines as { qty: number; label: string }[]).map((l) => (
            <p key={l.label}>
              {l.qty} × {l.label}
            </p>
          ))}
          {["pending", "paid", "ready"].includes(o.state) && (
            <button
              name="next"
              className="text-accent py-2"
              value={
                o.state === "paid"
                  ? "ready"
                  : o.state === "ready"
                    ? "collected"
                    : "verify"
              }
            >
              {o.state === "pending"
                ? "Check payment / retire expired link"
                : o.state === "paid"
                  ? "Mark ready"
                  : "Confirm pickup"}
            </button>
          )}
        </form>
      ))}
    </section>
  );
}
