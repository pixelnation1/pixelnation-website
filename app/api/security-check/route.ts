import { verifyBot } from "@/lib/security/bot-check";
import { crossSite } from "@/lib/contact-guard";
export async function POST(request:Request) {
  if(process.env.VERCEL_ENV!=="preview")return new Response(null,{status:404});
  if(crossSite(request))return Response.json({error:"Invalid origin."},{status:403});
  const result=await verifyBot();
  return Response.json({result,preview:true},{status:result==="passed"?200:result==="blocked"?403:503,headers:{"Cache-Control":"no-store"}});
}
