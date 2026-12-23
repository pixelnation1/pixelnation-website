import "server-only";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
export async function wholesaleAdmin(id: string, role: string) {
  if (role === "admin") return true;
  const { data, error } = await createSupabaseAdminClient()
    .from("wholesale_admins")
    .select("user_id")
    .eq("user_id", id)
    .maybeSingle();
  if (error) throw new Error("Cannot check wholesale access");
  return !!data;
}
