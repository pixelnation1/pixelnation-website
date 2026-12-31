import "server-only";
import {after} from "next/server";
import {parseFlow} from "./pixel-flow";
import {privacySignal} from "./repair-attribution";
export function pixelVisit(req:Request,raw=req.headers.get("x-pixel-flow")){
 if(process.env.VERCEL_ENV!=="production"||privacySignal(req.headers))return;
 return parseFlow(raw);
}
export async function recordPixel(v:NonNullable<ReturnType<typeof pixelVisit>>,step:string,id=v.flow){
 try{
  const r=await fetch("https://hqx-command.pxelnation.chatgpt.site/api/pixel-report",{method:"POST",redirect:"error",cache:"no-store",signal:AbortSignal.timeout(4500),
  headers:{"OAI-Sites-Authorization":"Bearer "+process.env.HQX_SITE_SERVICE_TOKEN,Authorization:"Bearer "+process.env.PN_INTAKE_KEY,"Content-Type":"application/json"},
  body:JSON.stringify({...v,step,id:id.toLowerCase()})});
  return r.ok&&(await r.json()).ok===true;
 }catch{return false}
}
export function outcome(v:ReturnType<typeof pixelVisit>,id:string,step:"accepted"|"forge"){
 if(v)after(async()=>{if(!await recordPixel(v,step,id))console.warn("Pixel reporting unavailable",step)});
}
