import { requireSecurityOwner } from "@/lib/security/auth";
import { AuthError } from "@/lib/communities/auth";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import { parseSecurityAction } from "@/lib/security/actions";
import { readBoundedJson, crossSite } from "@/lib/contact-guard";

const reply = (body:unknown,status=200)=>Response.json(body,{status,headers:{"Cache-Control":"private, no-store"}});
export async function POST(request:Request) {
  if(process.env.VERCEL_ENV !== "production") return reply({error:"Preview does not change production records."},403);
  if(crossSite(request) || request.headers.get("origin") !== new URL(request.url).origin) return reply({error:"Invalid request origin."},403);
  try {
    const ctx = await requireSecurityOwner();
    let body:unknown;
    try { body=await readBoundedJson(request,4096); } catch { return reply({error:"Invalid request."},400); }
    const parsed = parseSecurityAction(body);
    if(!parsed)return reply({error:"Invalid review action or sender."},400);
    const db=createSupabaseAdminClient();
    const {data,error}=await db.rpc("pn_security_action",{
      p_actor:ctx.user.id,p_action:parsed.action,
      p_id:"id" in parsed ? parsed.id : null,
      p_kind:"kind" in parsed ? parsed.kind : null,
      p_value:"value" in parsed ? parsed.value : null,
    });
    if(error||typeof data!=="string")return reply({error:"Unable to save the change."},503);
    return reply({ok:true,id:data});
  } catch(error) {
    if(error instanceof AuthError)return reply({error:"Security owner access required."},error.reason==="unauthenticated"?401:403);
    return reply({error:"Security dashboard unavailable."},503);
  }
}
