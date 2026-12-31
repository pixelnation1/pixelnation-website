import "server-only";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import { requireActiveUser, AuthError } from "@/lib/communities/auth";
import type { Item } from "./catalog";
export async function editor() {
  const { user } = await requireActiveUser();
  const { data } = await createSupabaseAdminClient()
    .from("tcg_editors")
    .select("user_id")
    .eq("user_id", user.id)
    .maybeSingle();
  if (!data) throw new AuthError("forbidden", "Store editor required");
}
export async function catalog(privateView = false) {
  if (privateView) await editor();
  let q = createSupabaseAdminClient()
    .from("tcg_store")
    .select(
      "slug,title,description,game,kind,published,featured,version,cents,image",
    )
    .order("featured", { ascending: false })
    .order("title");
  if (!privateView) q = q.eq("published", true);
  const { data, error } = await q;
  if (error) throw Error("Catalog unavailable");
  return data as Item[];
}
