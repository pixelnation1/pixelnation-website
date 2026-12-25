import { clientIp, crossSite, permitContact, readBoundedJson } from "@/lib/contact-guard";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import { depositFor } from "@/lib/print-lab/quote";
import { stages } from "@/lib/print-lab/jobs";

const reply=(status:number,stage?:string)=>Response.json(stage?{stage}:{},{status,headers:{"Cache-Control":"private, no-store"}});
export async function POST(request:Request) {
  if(crossSite(request)||!request.headers.get("content-type")?.startsWith("application/json")) return reply(403);
  const preview=process.env.VERCEL_ENV!=="production";
  const ip=clientIp(request);
  if(!preview && (!ip || !await permitContact(ip))) return reply(429);
  const body=await readBoundedJson(request,1024).catch(()=>null) as {reference?:unknown;email?:unknown}|null;
  if(typeof body?.reference!=="string"||typeof body.email!=="string") return reply(404);
  const id=body.reference.trim().toLowerCase().match(/^pn-([a-f0-9]{8}-(?:[a-f0-9]{4}-){3}[a-f0-9]{12})$/)?.[1];
  const email=body.email.trim().toLowerCase();
  if(!id||!email||email.length>254) return reply(404);
  if(preview) return id==="22222222-2222-4222-8222-222222222222" && email==="demo@example.com" ? reply(200,"Printing"):reply(404);
  try {
    const {data,error}=await createSupabaseAdminClient().from("print_lab_jobs").select("stage,email,offer_deposit,quote_cents,version,deposit_state,deposit_cents,quantity").eq("id",id).maybeSingle();
    if(error) return reply(503);
    if(data?.email?.trim().toLowerCase()!==email || !stages.includes(data.stage))return reply(404);
    const offer=data.stage==="Quoted"&&data.offer_deposit&&data.quote_cents>=1200&&process.env.PRINT_LAB_DEPOSITS==="production";
    return Response.json({stage:data.stage,review:data.deposit_state==="review",paid:data.deposit_state==="paid"?data.deposit_cents:null,
      ...(offer?{quote:{total:data.quote_cents,deposit:depositFor(data.quote_cents),version:data.version,quantity:data.quantity}}:{})},{headers:{"Cache-Control":"private, no-store"}});
  } catch {return reply(503);}
}
