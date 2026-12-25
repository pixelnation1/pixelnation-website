import "server-only";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import { inquiryFields, type Job } from "./jobs";

export async function capturePrint(input: {id:string; customer:string; email:string; details:string; model:boolean; pickup?:boolean}) {
  if (process.env.VERCEL_ENV !== "production") return false;
  try {
    const {model,pickup,...fields}=input;
    const {error}=await createSupabaseAdminClient().from("print_lab_jobs").upsert({
      ...fields,...(pickup?{pickup_email:input.email}:{}),...inquiryFields(input.details),source:"website",
      notes:model ? "Model supplied. Check the shop email for the STL using the full PN reference." : "",
    },{onConflict:"id",ignoreDuplicates:true});
    return !error;
  } catch { return false; }
}

export async function getPrintJobs() {
  const rows: Job[]=[];
  const db=createSupabaseAdminClient();
  for (let offset=0; ; offset+=250) {
    const {data,error}=await db.from("print_lab_jobs").select("id,version,source,created_at,customer,email,title,details,quantity,stage,printer,due,quote_cents,notes,costs,offer_deposit,deposit_state,deposit_cents")
      .order("created_at",{ascending:false}).order("id").range(offset,offset+249);
    if (error || !data) throw new Error("Queue unavailable.");
    rows.push(...data as Job[]);
    if (data.length<250) return rows;
  }
}

export async function getStock():Promise<import("./costs").Stock> {
  const db=createSupabaseAdminClient();
  const [spools,moves]=await Promise.all([
    db.from("print_lab_spools").select("id,label,grams,kg_cents,low_grams").order("label"),
    db.from("print_lab_movements").select("id,spool_id,job_id,grams,reason,created_at").order("created_at",{ascending:false}).limit(50)
  ]);
  if(spools.error||moves.error) throw new Error("Inventory unavailable.");
  return {spools:spools.data,moves:moves.data};
}

