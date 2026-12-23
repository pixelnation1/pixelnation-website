import "server-only";
import { AuthError, requireActiveUser } from "@/lib/communities/auth";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";

export async function hasPrintAccess(user: {id:string;email?:string;email_confirmed_at?:string}) {
  if (process.env.VERCEL_ENV !== "production") {
    return !!user.email_confirmed_at && user.email?.toLowerCase() === "nate.jobe2003@gmail.com";
  }
  try {
    const {data,error} = await createSupabaseAdminClient().from("print_lab_admins").select("user_id").eq("user_id",user.id).maybeSingle();
    return !error && !!data;
  } catch { return false; }
}
export async function requirePrintAdmin() {
  const ctx = await requireActiveUser();
  if (!await hasPrintAccess(ctx.user)) throw new AuthError("forbidden","Print Lab access required.");
  return ctx.user.id;
}
