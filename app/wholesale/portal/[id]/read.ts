import { requireUserForPage } from "@/lib/communities/auth";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import { notFound } from "next/navigation";
import { wholesaleAdmin } from "../access";

export async function readJob(id: string) {
  const { user, profile } = await requireUserForPage("/wholesale/portal");
  if (profile.accountStatus !== "active" || !/^[a-f0-9-]{36}$/i.test(id))
    notFound();
  const admin = await wholesaleAdmin(user.id, profile.appRole);
  const q = createSupabaseAdminClient()
    .from("wholesale_jobs")
    .select(
      "id,stage,model,reference,symptoms,wholesale_shops!inner(shop,location,status)",
    )
    .eq("id", id)
    .eq("wholesale_shops.status", "approved");
  const { data } = await (admin ? q : q.eq("owner_id", user.id)).maybeSingle();
  if (!data) notFound();
  const shop = Array.isArray(data.wholesale_shops)
    ? data.wholesale_shops[0]
    : data.wholesale_shops;
  if (!shop) notFound();
  return { ...data, shop };
}
