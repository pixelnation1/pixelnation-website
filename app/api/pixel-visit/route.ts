import {clientIp,crossSite} from "@/lib/contact-guard";
import {pixelVisit,recordPixel} from "@/lib/pixel-server";
const counts=new Map<string,number>();
let start=0;
export async function POST(req:Request){
 const reply=(status:number)=>new Response(null,{status,headers:{"Cache-Control":"private, no-store"}});
 if(crossSite(req)||!["https://www.pixelnation.co","https://pixelnation.co"].includes(req.headers.get("origin")||""))return reply(403);
 if(!req.headers.get("content-length")||Number(req.headers.get("content-length"))>64)return reply(413);
 const v=pixelVisit(req,await req.text());
 if(!v)return reply(204);
 if(Date.now()-start>60000){counts.clear();start=Date.now()}
 const ip=clientIp(req)||"unknown",n=counts.get(ip)||0;
 if(n>=20||counts.size>=2000)return reply(429);
 counts.set(ip,n+1);
 return reply(await recordPixel(v,"open")?204:503);
}
