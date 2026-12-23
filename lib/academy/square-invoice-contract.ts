import {createHash} from "node:crypto";
import {invoiceRequests,reconcileVerifiedInvoice,type InvoicePlan,type ProviderInvoice,type ProviderPayment,type InvoiceBinding} from "./invoice-plan";
const key=(attemptId:string,step:string)=>createHash("sha256").update("pixelnation-academy:"+attemptId+":"+step).digest("hex").slice(0,40);

export function squareOrderRequest(plan:InvoicePlan,attemptId:string,locationId:string,customerId:string) {
  return {idempotency_key:key(attemptId,"order"),order:{location_id:locationId,customer_id:customerId,reference_id:attemptId.slice(0,40),line_items:[{name:plan.courseName,quantity:"1",base_price_money:{amount:plan.tuitionCents,currency:"USD"}}]}};
}
export function squareInvoiceRequest(plan:InvoicePlan,attemptId:string,locationId:string,orderId:string,customerId:string) {
  return {idempotency_key:key(attemptId,"invoice"),invoice:{location_id:locationId,order_id:orderId,primary_recipient:{customer_id:customerId},title:"PixelNation Repair Academy · "+plan.courseName,message:plan.dates+" · 9 AM–3 PM Central. Your seat is confirmed after the required payment is verified. Balance due 14 days before class.",delivery_method:"EMAIL",accepted_payment_methods:{card:true,square_gift_card:false,bank_account:false,buy_now_pay_later:false,cash_app_pay:false},payment_requests:invoiceRequests(plan)}};
}
export type Transport=(path:string,method:"GET"|"POST",body?:object)=>Promise<Record<string,unknown>>;
// Only an immutable, explicitly approved attempt may be retried with the same ID.
// The actual application must persist attempt, order and invoice IDs before publishing.
export async function createDraftUsing(transport:Transport,plan:InvoicePlan,attemptId:string,locationId:string,customerId:string){
  const order=(await transport("/orders","POST",squareOrderRequest(plan,attemptId,locationId,customerId))).order as {id?:string;location_id?:string;total_money?:{amount?:number;currency?:string}}|undefined;
  if(!order?.id||order.location_id!==locationId||order.total_money?.amount!==plan.tuitionCents||order.total_money?.currency!=="USD")throw new Error("Square order identity or tuition total not verified.");
  const invoice=(await transport("/invoices","POST",squareInvoiceRequest(plan,attemptId,locationId,order.id,customerId))).invoice as ProviderInvoice|undefined;
  if(!invoice?.id||invoice.status!=="DRAFT"||!Number.isInteger(invoice.version)||invoice.order_id!==order.id||invoice.location_id!==locationId||invoice.primary_recipient?.customer_id!==customerId)throw new Error("Square draft identity not verified.");
  const checked=reconcileVerifiedInvoice(plan,{invoiceId:invoice.id,orderId:order.id,locationId,customerId},invoice,[],plan.firstDue);
  if(checked.state!=="awaiting_payment")throw new Error("Square draft schedule could not be verified.");
  return {invoiceId:invoice.id,orderId:order.id,version:invoice.version,status:"DRAFT" as const};
}
export async function readVerifiedUsing(transport:Transport,plan:InvoicePlan,binding:InvoiceBinding,today:string){
  const invoice=(await transport("/invoices/"+encodeURIComponent(binding.invoiceId),"GET")).invoice as ProviderInvoice|undefined;
  if(!invoice||invoice.id!==binding.invoiceId||invoice.order_id!==binding.orderId||invoice.location_id!==binding.locationId||invoice.primary_recipient?.customer_id!==binding.customerId)throw new Error("Square invoice not verified.");
  const order=(await transport("/orders/"+encodeURIComponent(binding.orderId),"GET")).order as {id?:string;location_id?:string;total_money?:{amount?:number;currency?:string};tenders?:{id?:string;payment_id?:string}[]}|undefined;
  if(!order||order.id!==binding.orderId||order.location_id!==binding.locationId||order.total_money?.amount!==plan.tuitionCents||order.total_money?.currency!=="USD")throw new Error("Square order not verified.");
  const ids=(order.tenders??[]).map(t=>t.payment_id||t.id);
  if(ids.some(id=>!id)||ids.length>25||new Set(ids).size!==ids.length)throw new Error("Square payment list needs review.");
  const payments:ProviderPayment[]=[];
  for(const id of ids){
    const p=(await transport("/payments/"+encodeURIComponent(id!),"GET")).payment as ProviderPayment|undefined;
    if(!p||p.id!==id)throw new Error("Square payment not verified.");
    payments.push(p);
  }
  return reconcileVerifiedInvoice(plan,binding,invoice,payments,today);
}
