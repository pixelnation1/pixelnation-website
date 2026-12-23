import { notifyPickup } from "@/lib/print-lab/pickup";
import { AuthError } from "@/lib/communities/auth";
import { requirePrintAdmin } from "@/lib/print-lab/auth";
import { parseJob, type Job } from "@/lib/print-lab/jobs";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import { crossSite, readBoundedJson } from "@/lib/contact-guard";

const reply = (data: object, status=200) => Response.json(data,{status,headers:{"Cache-Control":"private, no-store"}});
export async function POST(request:Request) {
  let actor:string;
  try { actor=await requirePrintAdmin(); }
  catch (e) { return reply({error:"Print Lab access required."},e instanceof AuthError && e.reason==="unauthenticated"?401:403); }
  if (process.env.VERCEL_ENV!=="production" || crossSite(request) || !request.headers.get("content-type")?.startsWith("application/json"))
    return reply({error:"This request is not permitted."},403);
  let job:Job;
  try { job=await readBoundedJson(request,32768) as Job; }
  catch { return reply({error:"Invalid job request."},400); }
  let fields:ReturnType<typeof parseJob>;
  try { fields=parseJob(job); }
  catch(e) { return reply({error:e instanceof Error?e.message:"Invalid job."},400); }
  try {
    const db=createSupabaseAdminClient().from("print_lab_jobs");
    const mutation=job.id
      ? db.update({...fields,actor,version:job.version+1}).eq("id",job.id).eq("version",job.version)
      : db.insert({...fields,actor,source:"manual"});
    const {data,error}=await mutation.select("id,version,source,created_at,customer,email,title,details,quantity,stage,printer,due,quote_cents,notes,costs").maybeSingle();
    if (error?.code==="23505") return reply({error:"Printer busy. Refresh the queue and check active jobs."},409);
    if (error) throw error;
    if (!data) return reply({error:"Another edit was saved. Refresh the queue before editing again."},409);
    const pickup=data.stage==="Ready" ? await notifyPickup(data.id,data.version) : "";
    return reply({job:data,pickup});
  } catch { return reply({error:"Could not confirm the save. Refresh the queue before retrying."},503); }
}
