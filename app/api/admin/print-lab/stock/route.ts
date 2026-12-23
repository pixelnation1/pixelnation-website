import { requirePrintAdmin } from "@/lib/print-lab/auth";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import { crossSite, readBoundedJson } from "@/lib/contact-guard";
import { movementDelta } from "@/lib/print-lab/costs";
import { getStock } from "@/lib/print-lab/store";

const reply=(body:object,status=200)=>Response.json(body,{status,headers:{"Cache-Control":"private, no-store"}});
const uuid=(v:unknown)=>typeof v==="string"&&/^[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}$/i.test(v);
const integer=(v:unknown,min:number,max:number)=>typeof v==="number"&&Number.isInteger(v)&&v>=min&&v<=max;
export async function POST(request:Request) {
  let actor:string;
  try { actor=await requirePrintAdmin(); } catch {return reply({error:"Print Lab access required."},403);}
  if(process.env.VERCEL_ENV!=="production"||crossSite(request)||!request.headers.get("content-type")?.startsWith("application/json"))
    return reply({error:"Live stock changes are disabled."},403);
  const invalid=()=>reply({error:"Check the inventory fields."},400);
  let row:Record<string,unknown>;
  try { row=await readBoundedJson(request,4096) as Record<string,unknown>; } catch {return invalid();}
  if(!row||!uuid(row.id))return invalid();
  try {
    const db=createSupabaseAdminClient();
    let result;
    if(row.kind==="spool"){
      if(typeof row.label!=="string"||!row.label.trim()||row.label.length>90||!integer(row.grams,0,100000)||!integer(row.kg_cents,1,1000000)||!integer(row.low_grams,0,100000))return invalid();
      result=await db.from("print_lab_spools").insert({id:row.id,label:row.label.trim(),grams:row.grams,low_grams:row.low_grams,kg_cents:row.kg_cents,actor});
    } else if(row.kind==="move"){
      if(!uuid(row.spool_id)||typeof row.reason!=="string"||typeof row.grams!=="number"||(row.reason==="Job usage"?!uuid(row.job_id):row.job_id!==null))return invalid();
      let grams:number;
      try {grams=movementDelta(row.reason,row.grams);}catch{return invalid();}
      result=await db.from("print_lab_movements").insert({id:row.id,spool_id:row.spool_id,job_id:row.job_id,reason:row.reason,grams,actor});
    } else return invalid();
    if(result.error?.code==="23505")return reply({error:"Duplicate entry. Refresh before recording more stock."},409);
    if(result.error?.code==="23514")return reply({error:"Check remaining grams. This change exceeds the stock limits."},409);
    if(result.error)throw result.error;
    return reply(await getStock());
  }catch{return reply({error:"Stock update unconfirmed. Refresh before retrying."},503);}
}
