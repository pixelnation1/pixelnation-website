import "server-only";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import { inquiryFields, type Job } from "./jobs";

export async function capturePrint(input: {id:string; customer:string; email:string; details:string; model:boolean}) {
  if (process.env.VERCEL_ENV !== "production") return false;
  try {
    const {model,...fields}=input;
    const {error}=await createSupabaseAdminClient().from("print_lab_jobs").upsert({
      ...fields,...inquiryFields(input.details),source:"website",
      notes:model ? "Model supplied. Check the shop email for the STL using the full PN reference." : "",
    },{onConflict:"id",ignoreDuplicates:true});
    return !error;
  } catch { return false; }
}

export async function getPrintJobs() {
  const rows: Job[]=[];
  const db=createSupabaseAdminClient();
  for (let offset=0; ; offset+=250) {
    const {data,error}=await db.from("print_lab_jobs").select("id,version,source,created_at,customer,email,title,details,quantity,stage,printer,due,quote_cents,notes")
      .order("created_at",{ascending:false}).order("id").range(offset,offset+249);
    if (error || !data) throw new Error("Queue unavailable.");
    rows.push(...data as Job[]);
    if (data.length<250) return rows;
  }
}
