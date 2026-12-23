import { sendStudentNotice } from "@/lib/academy/mail";
import { AuthError } from "@/lib/communities/auth";
import { requireAcademyAdmin } from "@/lib/academy/auth";
import { getAcademyRoster,saveAcademyEnrollment,AcademySaveError } from "@/lib/academy/store";
import { readBoundedJson,BodyTooLarge } from "@/lib/contact-guard";
import { STAGES,validateEnrollment,type Enrollment,type Stage } from "@/lib/academy/dashboard";
import { centralToday } from "@/lib/training-program";

export const dynamic="force-dynamic";
function respond(body:object,status=200) { return Response.json(body,{status,headers:{"Cache-Control":"private, no-store","X-Content-Type-Options":"nosniff"}}); }
const uuid=/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
function safeString(value:unknown,max:number) { return typeof value==="string"&&value.length<=max; }
export async function POST(request:Request) {
  let actor:string;
  try { actor=(await requireAcademyAdmin()).user.id; }
  catch(error) { return respond({error:"Academy administrator access required."},error instanceof AuthError&&error.reason==="unauthenticated"?401:403); }
  if(process.env.VERCEL_ENV!=="production") return respond({error:"Live roster writes are disabled in preview."},403);
  const origin=request.headers.get("origin"), host=request.headers.get("host");
  try { if(!origin||!host||new URL(origin).host!==host||request.headers.get("sec-fetch-site")==="cross-site") return respond({error:"Request origin not allowed."},403); }
  catch { return respond({error:"Request origin not allowed."},403); }
  if(!request.headers.get("content-type")?.includes("application/json")) return respond({error:"Invalid content type."},415);
  let raw:unknown;
  try {raw=await readBoundedJson(request,16_384);}
  catch(error) {return respond({error:"Invalid or oversized request."},error instanceof BodyTooLarge?413:400);}
  if(!raw||typeof raw!=="object"||Array.isArray(raw)) return respond({error:"Invalid enrollment."},400);
  const r=raw as Record<string,unknown>;
  if(!safeString(r.id,36)||!safeString(r.name,120)||!safeString(r.optionId,100)||!safeString(r.email,254)||!safeString(r.phone,30)||!safeString(r.note,1000)||!safeString(r.invoiceReference,120)||
    typeof r.stage!=="string"||!STAGES.includes(r.stage as Stage)||(r.preference!=="deposit"&&r.preference!=="full")||typeof r.paidCents!=="number"||!Number.isSafeInteger(r.paidCents)||
    (r.id!==""&&!uuid.test(String(r.id)))||(r.version!==null&&r.version!==undefined&&(typeof r.version!=="number"||!Number.isSafeInteger(r.version)||r.version<1))||(!r.id&&r.version!=null)) return respond({error:"Invalid enrollment details."},400);
  const id=String(r.id) || crypto.randomUUID();
  const email=String(r.email).trim();
  if(email&&!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))return respond({error:"Enter a valid contact email."},400);
  const row:Enrollment={id,name:String(r.name).trim(),optionId:String(r.optionId),stage:r.stage as Stage,paidCents:r.paidCents,preference:r.preference,note:String(r.note).trim(),email,phone:String(r.phone).trim(),invoiceReference:String(r.invoiceReference).trim()};
  try {
    const rows=await getAcademyRoster();
    const issue=validateEnrollment(row,rows,centralToday());
    if(issue) return respond({error:issue},400);
    const enrolled=await saveAcademyEnrollment(actor,row,r.version==null?null:Number(r.version));
    const previous = rows.find(item => item.id === enrolled.id);
    const welcome = enrolled.stage === "confirmed" &&
      (previous?.stage !== "confirmed" || previous.optionId !== enrolled.optionId);
    const notice = welcome ? await sendStudentNotice({
      stage: "confirmed", id: enrolled.id, address: enrolled.email,
      optionId: enrolled.optionId, paidCents: enrolled.paidCents,
    }) : null;
    return respond({enrollment:enrolled, notice});
  } catch(error) {
    if(error instanceof AcademySaveError)return respond({error:error.message},error.status);
    return respond({error:"Unable to save the enrollment."},503);
  }
}
