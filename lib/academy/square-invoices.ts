import "server-only";
import {createDraftUsing,type Transport} from "./square-invoice-contract";
import type {InvoicePlan} from "./invoice-plan";
const SANDBOX_URL="https://connect.squareupsandbox.com/v2";
const API_VERSION="2026-11-18";
export function sandboxConfigured(){
  return process.env.VERCEL_ENV!=="production"&&!!process.env.SQUARE_ACADEMY_SANDBOX_ACCESS_TOKEN?.trim()&&!!process.env.SQUARE_ACADEMY_SANDBOX_LOCATION_ID?.trim()&&!!process.env.SQUARE_ACADEMY_SANDBOX_CUSTOMER_ID?.trim();
}
function sandboxTransport():Transport {
  if(!sandboxConfigured())throw new Error("Dedicated Square Sandbox credentials are not configured.");
  const token=process.env.SQUARE_ACADEMY_SANDBOX_ACCESS_TOKEN!.trim();
  return async(path,method,body)=>{
    const response=await fetch(SANDBOX_URL+path,{method,headers:{"Authorization":"Bearer "+token,"Square-Version":API_VERSION,"Content-Type":"application/json"},cache:"no-store",redirect:"error",signal:AbortSignal.timeout(12000),...(body?{body:JSON.stringify(body)}:{})});
    if(!response.ok)throw new Error("Square Sandbox request failed ("+response.status+").");
    const data=await response.json();
    if(data.errors?.length)throw new Error("Square Sandbox rejected the request.");
    return data;
  };
}
export async function createSandboxDraft(plan:InvoicePlan,attemptId:string){
  // Fixed sandbox customer; never use a live student or the existing production token.
  return createDraftUsing(sandboxTransport(),plan,attemptId,process.env.SQUARE_ACADEMY_SANDBOX_LOCATION_ID!.trim(),process.env.SQUARE_ACADEMY_SANDBOX_CUSTOMER_ID!.trim());
}
