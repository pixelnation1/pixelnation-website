import { requireInvoicePreviewAdmin } from "@/lib/academy/invoice-preview-auth";
import { AuthError } from "@/lib/communities/auth";
import { readBoundedJson } from "@/lib/contact-guard";
import { INVOICE_FIXTURES } from "@/lib/academy/invoice-fixtures";
import { buildInvoicePlan } from "@/lib/academy/invoice-plan";
import { sandboxConfigured,createSandboxDraft } from "@/lib/academy/square-invoices";
import { centralToday } from "@/lib/training-program";

export const dynamic="force-dynamic";
function respond(body:object,status=200){return Response.json(body,{status,headers:{"Cache-Control":"private, no-store"}});}
export async function POST(request:Request){
  if(process.env.VERCEL_ENV==="production")return respond({error:"Not found."},404);
  try{await requireInvoicePreviewAdmin();}catch(error){return respond({error:"Preview authorization required."},error instanceof AuthError&&error.reason==="unauthenticated"?401:403);}
  const origin=request.headers.get("origin"),host=request.headers.get("host");
  try{if(!origin||!host||new URL(origin).host!==host||request.headers.get("sec-fetch-site")==="cross-site")return respond({error:"Request origin not allowed."},403);}catch{return respond({error:"Request origin not allowed."},403);}
  if(!request.headers.get("content-type")?.includes("application/json"))return respond({error:"JSON required."},415);
  if(!sandboxConfigured())return respond({error:"Dedicated Square Sandbox credentials are not configured; no call made."},503);
  try{
    const raw=await readBoundedJson(request,4096);
    if(!raw||typeof raw!=="object"||Array.isArray(raw))return respond({error:"Invalid fixture."},400);
    const r=raw as Record<string,unknown>;
    if(r.confirm!=="CREATE_SANDBOX_DRAFT"||typeof r.attemptId!=="string"||!/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(r.attemptId)||(r.preference!=="deposit"&&r.preference!=="full")||r.today!==centralToday())return respond({error:"Choose a valid test fixture and explicitly approve the sandbox draft."},400);
    const row=INVOICE_FIXTURES.find(e=>e.id===r.fixtureId);
    if(!row)return respond({error:"Unknown fictional fixture."},400);
    const result=buildInvoicePlan({...row,preference:r.preference},centralToday(),INVOICE_FIXTURES);
    if(!result.ok)return respond({error:result.error},400);
    const draft=await createSandboxDraft(result.plan,r.attemptId);
    return respond({draft,notice:"Sandbox draft only. It was never published."});
  }catch{ return respond({error:"Sandbox draft could not be verified. Retry with the same attempt ID; do not create a second attempt."},503);}
}
