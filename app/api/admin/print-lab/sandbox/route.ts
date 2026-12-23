import { createHash } from "node:crypto";
import { requirePrintAdmin } from "@/lib/print-lab/auth";
import { crossSite, readBoundedJson } from "@/lib/contact-guard";
import { plan, sampleQuotes } from "@/lib/print-lab/billing";
import { centralToday } from "@/lib/training-program";

const reply=(message:string,status=200)=>Response.json({message},{status,headers:{"Cache-Control":"private, no-store"}});
export async function POST(request:Request) {
  if(process.env.VERCEL_ENV!=="preview"||crossSite(request)||!request.headers.get("content-type")?.startsWith("application/json")) return reply("Disabled.",403);
  try {await requirePrintAdmin();} catch {return reply("Access required.",403);}
  const token=process.env.SQUARE_SANDBOX_ACCESS_TOKEN;
  const location_id=process.env.SQUARE_SANDBOX_LOCATION_ID;
  if(!token||!location_id) return reply("Square sandbox credentials are missing. You can still simulate payments here.",503);
  const body=await readBoundedJson(request,1024).catch(()=>null) as {index:number;deposit:number}|null;
  if(!body||!Number.isInteger(body.index)) return reply("Invalid example.",400);
  const total=sampleQuotes[body.index];
  try {plan(total,body.deposit);} catch {return reply("Invalid payment schedule.",400);}
  const today=centralToday();
  const due=new Date(Date.parse(today)+7*86400000).toISOString().slice(0,10);
  const key=createHash("sha256").update([location_id,today,total,body.deposit].join("/")).digest("hex").slice(0,32);
  async function post(resource:string,fields:object){
    const response=await fetch("https://connect.squareupsandbox.com/v2/"+resource,{
      method:"POST",redirect:"error",signal:AbortSignal.timeout(7000),
      headers:{"Content-Type":"application/json","Square-Version":"2026-12-16",Authorization:"Bearer "+token},
      body:JSON.stringify({...fields,idempotency_key:resource[0]+key})
    });
    if(!response.ok) throw Error();
    return response.json();
  }
  const usd=(amount:number)=>({amount,currency:"USD"});
  try {
    const customer_id=(await post("customers",{email_address:"print-demo@example.com",given_name:"Demo"})).customer?.id;
    if(!customer_id) throw Error();
    const order_id=(await post("orders",{order:{location_id,customer_id,reference_id:key,
      line_items:[{name:"Print Lab sample",quantity:"1",base_price_money:usd(total)}]}})).order?.id;
    if(!order_id) throw Error();
    const {invoice}=await post("invoices",{invoice:{location_id,order_id,primary_recipient:{customer_id},
      delivery_method:"EMAIL",accepted_payment_methods:{card:true},
      payment_requests:[
        ...(body.deposit?[{request_type:"DEPOSIT",fixed_amount_requested_money:usd(body.deposit),due_date:today}]:[]),
        {request_type:"BALANCE",due_date:due}
      ]}});
    if(!invoice?.id||invoice.status!=="DRAFT") throw Error();
    return reply("Square sandbox draft "+invoice.id+" · Unsent");
  } catch {return reply("Draft unconfirmed. Check Square sandbox before retrying.",502);}
}
