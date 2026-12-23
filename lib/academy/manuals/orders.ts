import "server-only";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { type Order, settings, createLink, verify } from "./square";
import type { Manual } from "./catalog";

export async function buyerId() {
  const client = await createSupabaseServerClient();
  const {data} = await client.auth.getUser();
  return data.user?.id;
}

export async function purchase(buyer:string,item:Manual,start=false) {
  const config = settings();
  if (!config) throw new Error("Checkout disabled");
  const db = createSupabaseAdminClient();
  const table = "academy_manual_orders";
  const key = {buyer,sku:item.sku,environment:config.environment};
  if (start) {
    const {error} = await db.from(table).upsert({...key,cents:item.cents,location:config.location},
      {onConflict:"buyer,sku,environment",ignoreDuplicates:true});
    if (error) throw new Error("Order creation failed");
  }
  const {data,error} = await db.from(table).select("*").match(key).maybeSingle();
  if (error || (!data && start)) throw new Error("Order lookup failed");
  if (!data) return {status:"new"};
  const row:Order = data;
  if (!row.order_id && start) {
    if (row.location !== config.location || row.cents !== item.cents) return {status:"review"};
    const link = await createLink(config,row,item);
    const saved = await db.from(table).update(link).eq("id",row.id).match(key).select("id").single();
    if (saved.error || !saved.data) throw new Error("Checkout not saved");
    return {status:"open",url:link.checkout_url};
  }
  if (!row.order_id) return {status:"new"};
  const status = await verify(config,row,buyer,item.sku);
  if (status === "open" && row.cents !== item.cents) return {status:"review"};
  return {status,url:row.checkout_url};
}
