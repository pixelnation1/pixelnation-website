import "server-only";
import { AuthError, requireActiveUser } from "@/lib/communities/auth";
import { createSupabaseServerClient } from "@/lib/supabase/server";
export async function hasSecurityOwnerAccess(userId: string) {
  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase.from("pn_security_owners").select("user_id").eq("user_id", userId).maybeSingle();
  return !error && !!data;
}
export async function requireSecurityOwner() {
  const context = await requireActiveUser();
  if (!context.user.email_confirmed_at || !(await hasSecurityOwnerAccess(context.user.id))) {
    throw new AuthError("forbidden", "Security owner access required.");
  }
  return context;
}
