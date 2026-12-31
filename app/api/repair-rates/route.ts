import {readRates} from "@/lib/repairforge";
export const dynamic="force-dynamic";
export async function GET(){
 const rates=await readRates();
 return Response.json(rates??{unavailable:true},{status:rates?200:503,headers:{"Cache-Control":"no-store"}});
}
