import "server-only";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import type { Enrollment } from "@/lib/academy/dashboard";
import { optionFor, sessionIds } from "@/lib/academy/dashboard";
import { ENROLLMENT_OPTIONS, PUBLIC_CLASS_CAPACITY } from "@/lib/training-program";

// Keep names, contact information and payment details out of the public page.
export async function getPublicSeats(): Promise<Record<string, number> | null> {
  if (process.env.VERCEL_ENV !== "production") return null;
  try {
    const { data, error, count } = await createSupabaseAdminClient()
      .from("academy_enrollments")
      .select("option_id", { count: "exact" })
      .in("stage", ["confirmed", "completed"])
      .abortSignal(AbortSignal.timeout(4000));
    if (error || !data || data.length !== count) return null;
    const used = new Map<string, number>();
    for (const row of data) {
      const ids = sessionIds(row.option_id);
      if (!ids.length) return null;
      for (const id of ids) used.set(id, (used.get(id) ?? 0) + 1);
    }
    return Object.fromEntries(ENROLLMENT_OPTIONS.map(option => {
      const occupied = Math.max(...sessionIds(option.id).map(id => used.get(id) ?? 0));
      return [option.id, Math.max(0, PUBLIC_CLASS_CAPACITY - occupied)];
    }));
  } catch {
    return null;
  }
}

type Row = {
  id:string; name:string; email:string; phone:string; option_id:string; stage:Enrollment["stage"]; paid_cents:number; preference:Enrollment["preference"];
  note:string; invoice_reference:string; version:number; source:"manual"|"website"; created_at:string; updated_at:string;
};
const fields = "id,name,email,phone,option_id,stage,paid_cents,preference,note,invoice_reference,version,source,created_at,updated_at";
function fromRow(r: Row): Enrollment {
  return { id:r.id,name:r.name,email:r.email,phone:r.phone,optionId:r.option_id,stage:r.stage,paidCents:r.paid_cents,preference:r.preference,note:r.note,invoiceReference:r.invoice_reference,version:r.version,source:r.source,createdAt:r.created_at,updatedAt:r.updated_at };
}
export async function getAcademyRoster(): Promise<Enrollment[]> {
  const client = createSupabaseAdminClient();
  const rows: Enrollment[] = [];
  for (let offset=0; ; offset+=500) {
    const {data,error} = await client.from("academy_enrollments").select(fields).order("created_at",{ascending:false}).order("id",{ascending:true}).range(offset,offset+499);
    if (error || !data) throw new Error("Unable to load Academy roster.");
    rows.push(...(data as Row[]).map(fromRow));
    if (data.length < 500) return rows;
  }
}
export class AcademySaveError extends Error {
  constructor(public readonly status: number,message: string) { super(message); }
}
export async function saveAcademyEnrollment(actor:string,row:Enrollment,expectedVersion:number|null):Promise<Enrollment> {
  const {data,error} = await createSupabaseAdminClient().rpc("academy_save_enrollment",{p_actor:actor,p_row:row,p_expected_version:expectedVersion});
  if (error) {
    if (error.code==="40001") throw new AcademySaveError(409,"This record changed. Reload the dashboard before saving.");
    if (error.code==="23514") throw new AcademySaveError(409,"The session is full or the record failed validation. Check the roster and waitlist.");
    if (error.code==="22023") throw new AcademySaveError(400,"Check the course dates, payment and status.");
    if (error.code==="42501") throw new AcademySaveError(403,"Academy access required.");
    throw new AcademySaveError(503,"Unable to save enrollment. Reload and retry.");
  }
  const saved = Array.isArray(data) ? data[0] : data;
  if (!saved) throw new AcademySaveError(503,"Save could not be verified. Reload the dashboard.");
  return fromRow(saved as Row);
}
export async function captureAcademyInquiry(input:{id:string;name:string;email:string;phone:string;optionId:unknown;preference:unknown;waitlist:boolean;note:unknown}):Promise<boolean | "duplicate"> {
  if(process.env.VERCEL_ENV!=="production" || typeof input.optionId!=="string" || !optionFor(input.optionId) || (input.preference!=="deposit"&&input.preference!=="full") || typeof input.note!=="string") return false;
  try {
    // Retry-safe: the website's request ID is also the enrollment ID. Never
    // overwrite a roster row after the owner has processed it.
    const {data,error}=await createSupabaseAdminClient().from("academy_enrollments").upsert({
      id:input.id,name:input.name,email:input.email,phone:input.phone,option_id:input.optionId,preference:input.preference,note:input.note.trim(),stage:input.waitlist ? "waitlisted" : "inquiry",paid_cents:0,source:"website"
    },{onConflict:"id",ignoreDuplicates:true}).select("id");
    if (error || !data) return false;
    return data.length === 1 ? true : "duplicate";
  } catch { return false; }
}
