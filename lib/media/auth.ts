import "server-only";
import { AuthError, requireActiveUser } from "@/lib/communities/auth";
import { createSupabaseServerClient } from "@/lib/supabase/server";
export async function hasMediaAccess(userId:string) {
 const client=await createSupabaseServerClient();
 const {data,error}=await client.from("pn_media_admins").select("user_id").eq("user_id",userId).maybeSingle();
 return !error&&!!data;
}
export async function requireMediaAdmin(){
 const context=await requireActiveUser();
 if(!await hasMediaAccess(context.user.id))throw new AuthError("forbidden","Media owner access required.");
 return context;
}
