import { AuthError } from "@/lib/communities/auth";
import { getMediaWorkspace, saveMediaItem, MediaConflict } from "@/lib/media/store";
import { requireMediaAdmin } from "@/lib/media/auth";
export const dynamic="force-dynamic";
const response=(body:object,status=200)=>Response.json(body,{status,headers:{"Cache-Control":"private, no-store, max-age=0","X-Robots-Tag":"noindex, nofollow"}});
function failure(error:unknown){
 if(error instanceof AuthError)return response({error:"Media owner access required."},error.reason==="unauthenticated"?401:403);
 if(error instanceof MediaConflict)return response({error:error.message},409);
 return response({error:error instanceof Error?error.message:"Unable to complete request."},400);
}
export async function GET(){try{return response({workspace:await getMediaWorkspace()});}catch(e){return failure(e);}}
export async function POST(request:Request){
 try{
  await requireMediaAdmin();
  if(process.env.VERCEL_ENV !== "production")return response({error:"Media editing is enabled only in production."},403);
  const origin=request.headers.get("origin"), host=request.headers.get("host");
  if(!origin||!host||new URL(origin).host!==host||request.headers.get("sec-fetch-site")==="cross-site")return response({error:"Request origin not allowed."},403);
  if(!request.headers.get("content-type")?.includes("application/json"))return response({error:"Invalid content type."},415);
  const raw=await request.text();if(raw.length>20000)return response({error:"Request too large."},413);
  const {item,revision}=JSON.parse(raw);
  if(!Number.isSafeInteger(revision)||revision<1)return response({error:"Invalid revision."},400);
  return response({workspace:await saveMediaItem(item,revision)});
 }catch(e){return failure(e);}
}
