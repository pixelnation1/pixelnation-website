import "server-only";
import { AuthError, requireActiveUser } from "@/lib/communities/auth";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";

export async function hasAcademyAdminAccess(userId: string) {
  try {
    const { data, error } = await createSupabaseAdminClient().from("academy_admins").select("user_id").eq("user_id",userId).maybeSingle();
    return !error && !!data;
  } catch { return false; }
}
export async function requireAcademyAdmin() {
  const ctx = await requireActiveUser();
  if (!(await hasAcademyAdminAccess(ctx.user.id))) throw new AuthError("forbidden","Academy administrator access required.");
  return ctx;
}
