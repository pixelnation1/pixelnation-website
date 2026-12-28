import {AuthError,requireActiveUser} from "@/lib/communities/auth";
import {createSupabaseServerClient} from "@/lib/supabase/server";
import {getSquareAccessToken,getSquareEnvironmentName,getSquareLocationId} from "@/lib/square/env";
import type {Board} from "@/app/collector-hub/data";
const fail=(error:string,status=400)=>Response.json({error},{status});
export async function POST(req:Request){
 if(req.headers.get("X-Collector")!=="stock"||req.headers.get("origin")!==new URL(req.url).origin)return fail("Invalid request",403);
 try{
 await requireActiveUser();
 const db=await createSupabaseServerClient();
 const {data,error}=await db.rpc("pn_collector",{action:"board"});
 if(error||!data?.admin)return fail("Staff access required",403);
 const board=data as Board;
 const ids=[...new Set(board.stock.flatMap(s=>s.variation?[s.variation]:[]))];
 if(!ids.length)return fail("Add Square variation IDs to the stock file first.");
 const token=getSquareAccessToken(),location=getSquareLocationId();
 if(!token||!location||getSquareEnvironmentName()!=="production")return fail("Production Square location unavailable.");
 const counts=new Map<string,number>();
 for(let i=0;i<ids.length;i+=100){
 const batch=ids.slice(i,i+100);
 let cursor:string|undefined;
 do{
 const res:Response=await fetch("https://connect.squareup.com/v2/inventory/counts/batch-retrieve",{
 method:"POST",cache:"no-store",headers:{Authorization:"Bearer "+token,"Content-Type":"application/json","Square-Version":"2025-10-16"},
 body:JSON.stringify({catalog_object_ids:batch,location_ids:[location],states:["IN_STOCK"],cursor}),signal:AbortSignal.timeout(12000)});
 if(!res.ok)return fail("Square lookup failed. Stock unchanged.",502);
 const body:{cursor?:string;errors?:unknown[];counts?:{catalog_object_id:string;location_id:string;state:string;quantity:string}[]}=await res.json();
 if(body.errors?.length)return fail("Square returned an error. Stock unchanged.",502);
 for(const c of body.counts??[])if(c.location_id===location&&c.state==="IN_STOCK"&&batch.includes(c.catalog_object_id)&&Number.isFinite(+c.quantity))counts.set(c.catalog_object_id,Math.max(0,Math.floor(+c.quantity)));
 cursor=body.cursor;
 }while(cursor);
 }
 if(counts.size!==ids.length)return fail("Some tracked variations have no count. Stock unchanged.");
 const items=board.stock.map(s=>s.variation?{...s,qty:counts.get(s.variation)??0}:s);
 const saved=await db.rpc("pn_collector",{action:"stock",payload:{items,expected:board.stockDate}});
 if(saved.error)return fail("Stock update failed. Refresh and retry.",409);
 return Response.json({count:counts.size});
 }catch(error){
 if(error instanceof AuthError)return error.reason==="unauthenticated"?fail("Sign in required.",401):fail("Staff access required.",403);
 return fail("Cannot refresh inventory right now.",503)}
}
