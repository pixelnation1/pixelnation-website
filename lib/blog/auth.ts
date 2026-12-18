import "server-only";
import { AuthError, requireActiveUser } from "@/lib/communities/auth";
import { createSupabaseServerClient } from "@/lib/supabase/server";

/** Blog authorization is intentionally separate from other administrative roles. */
export async function hasBlogAdminAccess(userId: string) {
  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase.from("blog_admins").select("user_id").eq("user_id", userId).maybeSingle();
  return !error && !!data;
}

export async function requireBlogAdmin() {
  const context = await requireActiveUser();
  if (!(await hasBlogAdminAccess(context.user.id))) throw new AuthError("forbidden", "Blog administrator access required.");
  return context;
}
