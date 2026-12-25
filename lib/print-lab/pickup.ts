import "server-only";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";

export async function notifyPickup(id:string,version:number) {
  if(process.env.VERCEL_ENV!=="production"||process.env.NEXT_PUBLIC_PRINT_PICKUP_EMAIL!=="enabled") return "";
  const warning="Check pickup email manually before resending.";
  try {
    const db=createSupabaseAdminClient();
    const {data:address,error}=await db.rpc("print_lab_claim_pickup",{p_job:id,p_version:version});
    if(error) return warning;
    if(!address) return "No new pickup email.";
    const accepted=await dispatch(address,id).catch(()=>false);
    const saved=await db.from("print_lab_pickups").update({state:accepted?"accepted":"review"}).eq("job_id",id);
    return accepted&&!saved.error?"Pickup email accepted for delivery.":warning;
  } catch { return warning; }
}

async function dispatch(address:string,id:string){
  const key=process.env.PIXELNATION_CONTACT_KEY?.trim();
  if(key){
    const response=await fetch("https://systemarc-assistant.vercel.app/api/pixelnation-contact",{
      method:"POST",redirect:"error",signal:AbortSignal.timeout(16000),
      headers:{Authorization:"Bearer "+key,"Content-Type":"application/json"},
      body:JSON.stringify({printPickup:{address,reference:"PN-"+id.toUpperCase()}})
    });
    return response.status===202&&response.headers.get("x-pn-pickup")==="accepted";
  }
  const tenant=process.env.MICROSOFT_TENANT_ID;
  const client_id=process.env.MICROSOFT_CLIENT_ID;
  const client_secret=process.env.MICROSOFT_CLIENT_SECRET;
  if(!tenant||!client_id||!client_secret||!/^\S+@[^\s@]+\.[^\s@]+$/.test(address)) return false;
  const token=await fetch("https://login.microsoftonline.com/"+encodeURIComponent(tenant)+"/oauth2/v2.0/token",{
    method:"POST",redirect:"error",signal:AbortSignal.timeout(6000),
    body:new URLSearchParams({client_id,client_secret,grant_type:"client_credentials",scope:"https://graph.microsoft.com/.default"})
  });
  if(!token.ok) return false;
  const {access_token}=await token.json();
  if(!access_token) return false;
  const response=await fetch("https://graph.microsoft.com/v1.0/users/support@pixelnation.co/sendMail",{
    method:"POST",signal:AbortSignal.timeout(8000),redirect:"error",
    headers:{Authorization:"Bearer "+access_token,"Content-Type":"application/json"},
    body:JSON.stringify({message:{
      subject:"Your PixelNation print is ready for pickup",
      body:{contentType:"Text",content:"Your print is ready for pickup at PixelNation in Emporia. Please bring reference PN-"+id.toUpperCase()+". Check your status at https://www.pixelnation.co/3d-printing/track or reply with questions."},
      toRecipients:[{emailAddress:{address}}]
    }})
  });
  return response.status===202;
}

