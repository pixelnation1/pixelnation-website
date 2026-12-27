import {mailProgress} from '@/lib/repairforge'
import {readBoundedJson} from '@/lib/contact-guard'
export async function POST(req:Request){
 try{
 if(req.headers.get('sec-fetch-site')==='cross-site'||!req.headers.get('content-type')?.startsWith('application/json'))throw Error()
 const {token}=await readBoundedJson(req,512) as {token:string}
 if(typeof token!=='string'||!/^[a-f0-9]{48}$/.test(token))throw Error()
 const data=await mailProgress(token)
 if(data)return Response.json(data,{headers:{'Cache-Control':'private, no-store'}})
 }catch{}
 return new Response(null,{status:404})
}
