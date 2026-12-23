import { optionFor, sessionIds, seatCount, type Enrollment } from "./dashboard";
import { balanceDueDate, PUBLIC_CLASS_CAPACITY } from "../training-program";

export type InvoicePlan = {
  enrollmentId: string;
  optionId: string;
  courseName: string;
  dates: string;
  preference: "deposit" | "full";
  requestedPreference: "deposit" | "full";
  tuitionCents: number;
  firstPaymentCents: number;
  remainingCents: number;
  firstDue: string;
  balanceDue: string;
  sessions: string[];
};
export type InvoiceHold = { enrollmentId: string; sessionIds: string[]; active: boolean };
export type PlanResult = {ok:true; plan:InvoicePlan} | {ok:false; error:string};

export function buildInvoicePlan(row:Enrollment,today:string,rows:Enrollment[],holds:InvoiceHold[]=[]):PlanResult {
  const option=optionFor(row.optionId);
  if(!option||!sessionIds(row.optionId).length)return {ok:false,error:"Choose a published course or bootcamp."};
  if(!/^\d{4}-\d{2}-\d{2}$/.test(today)||option.starts<=today)return {ok:false,error:"This class has already started; review the enrollment manually."};
  if(!["inquiry","waitlisted"].includes(row.stage)||row.paidCents!==0||row.invoiceReference?.trim())return {ok:false,error:"Approve only an unpaid inquiry or waitlist entry without an existing invoice."};
  if(holds.some(h=>h.active&&h.enrollmentId===row.id))return {ok:false,error:"This learner already has an active invoice hold."};
  const sessions=sessionIds(row.optionId);
  for(const id of sessions) {
    const confirmed=rows.filter(e=>e.id!==row.id);
    const held=new Set(holds.filter(h=>h.active&&h.enrollmentId!==row.id&&h.sessionIds.includes(id)&&!confirmed.some(e=>e.id===h.enrollmentId&&(e.stage==="confirmed"||e.stage==="completed")&&sessionIds(e.optionId).includes(id))).map(h=>h.enrollmentId));
    if(seatCount(confirmed,id)+held.size>=PUBLIC_CLASS_CAPACITY)return {ok:false,error:"One required class has no unallocated seats. Keep the learner on the waitlist."};
  }
  const deadline=balanceDueDate(option.starts);
  const preference=row.preference==="deposit"&&today<deadline?"deposit":"full";
  const total=option.price*100,first=preference==="deposit"?option.deposit*100:total;
  return {ok:true,plan:{enrollmentId:row.id,optionId:row.optionId,courseName:option.name,dates:option.dates,requestedPreference:row.preference,preference,tuitionCents:total,firstPaymentCents:first,remainingCents:total-first,firstDue:today,balanceDue:deadline,sessions}};
}
export function invoiceRequests(plan:InvoicePlan) {
  // Balance uses the residual order total. Square does not accept a fixed amount for BALANCE.
  const balanceRequest={request_type:"BALANCE",due_date:plan.remainingCents>0?plan.balanceDue:plan.firstDue,automatic_payment_source:"NONE",tipping_enabled:false};
  if(plan.remainingCents===0)return [balanceRequest];
  const reminders=[-7,-1].filter(days=>{
    const d=new Date(plan.balanceDue+"T12:00:00Z");d.setUTCDate(d.getUTCDate()+days);
    return d.toISOString().slice(0,10)>plan.firstDue;
  }).map(relative_scheduled_days=>({relative_scheduled_days,message:"Your PixelNation Repair Academy tuition balance is coming due."}));
  return [
    {request_type:"DEPOSIT",due_date:plan.firstDue,fixed_amount_requested_money:{amount:plan.firstPaymentCents,currency:"USD"},automatic_payment_source:"NONE",tipping_enabled:false},
    {...balanceRequest,...(reminders.length?{reminders}:{})}
  ];
}
export type SquareMoney={amount?:number;currency?:string};
export type ProviderPayment={id?:string;order_id?:string;location_id?:string;status?:string;amount_money?:SquareMoney;tip_money?:SquareMoney;refunded_money?:SquareMoney;refund_ids?:string[]};
export type ProviderInvoice={id?:string;order_id?:string;location_id?:string;status?:string;version?:number;primary_recipient?:{customer_id?:string};payment_requests?:{request_type?:string;due_date?:string;computed_amount_money?:SquareMoney;total_completed_amount_money?:SquareMoney;automatic_payment_source?:string;tipping_enabled?:boolean}[]};
export type InvoiceBinding={invoiceId:string;orderId:string;locationId:string;customerId:string};
export type Reconciliation={state:"awaiting_payment"|"confirmed"|"paid"|"review";paidCents:number;reason:string};
const cents=(m:SquareMoney|undefined):number|null=>m?.currency==="USD"&&Number.isSafeInteger(m.amount)&&m.amount!>=0?m.amount!:null;
export function reconcileVerifiedInvoice(plan:InvoicePlan,binding:InvoiceBinding,invoice:ProviderInvoice,payments:ProviderPayment[],today:string):Reconciliation {
  const review=(reason:string,paidCents=0):Reconciliation=>({state:"review",paidCents,reason});
  if(invoice.id!==binding.invoiceId||invoice.order_id!==binding.orderId||invoice.location_id!==binding.locationId||invoice.primary_recipient?.customer_id!==binding.customerId)return review("Invoice identity or recipient mismatch.");
  const expected=invoiceRequests(plan),requests=invoice.payment_requests??[];
  if(requests.length!==expected.length)return review("Invoice payment schedule changed.");
  let requested=0,reported=0;
  for(let i=0;i<requests.length;i++){
    const r=requests[i],e=expected[i];
    const amount=cents(r.computed_amount_money),completed=cents(r.total_completed_amount_money);
    const expectedAmount=plan.remainingCents>0?(i===0?plan.firstPaymentCents:plan.remainingCents):plan.tuitionCents;
    if(r.request_type!==e.request_type||r.due_date!==e.due_date||amount!==expectedAmount||completed===null||completed>expectedAmount||r.automatic_payment_source!=="NONE"||r.tipping_enabled===true)return review("Invoice schedule or payment settings changed.");
    requested+=amount;reported+=completed;
  }
  if(requested!==plan.tuitionCents)return review("Invoice amount differs from approved tuition.");
  const seen=new Set<string>();let net=0,gross=0,hasRefund=false;
  for(const p of payments){
    if(!p.id||p.location_id!==binding.locationId||p.order_id!==binding.orderId)return review("Payment identity mismatch.");
    if(seen.has(p.id))return review("Duplicate payment data. Re-fetch the order.");
    seen.add(p.id);
    if(p.status!=="COMPLETED")continue;
    const amount=cents(p.amount_money),refunded=p.refunded_money?cents(p.refunded_money):0,tip=p.tip_money?cents(p.tip_money):0;
    if(amount===null||refunded===null||tip!==0||refunded>amount)return review("Payment currency or amount requires review.");
    gross+=amount;net+=amount-refunded;
    if(refunded>0||p.refund_ids?.length)hasRefund=true;
  }
  if(hasRefund||["REFUNDED","PARTIALLY_REFUNDED","CANCELED","FAILED"].includes(invoice.status??""))return review("Refund, cancellation or failure needs owner review; no automatic seat release.",net);
  if(gross!==reported||net>plan.tuitionCents)return review("Invoice and completed payment totals disagree.",net);
  if(net>0&&(invoice.status==="DRAFT"||invoice.status==="SCHEDULED"))return review("Payments on an unpublished invoice require review.",net);
  const option=optionFor(plan.optionId);
  if(net>0&&(!option||today>=option.starts))return review("Class has started; owner must review payment and enrollment.",net);
  if(invoice.status==="PAID"&&net===plan.tuitionCents)return {state:"paid",paidCents:net,reason:"Full tuition verified."};
  if(invoice.status==="PAID"||net===plan.tuitionCents)return review("Full payment status is inconsistent.",net);
  if(invoice.status==="PARTIALLY_PAID"&&net>=plan.firstPaymentCents&&today<plan.balanceDue)return {state:"confirmed",paidCents:net,reason:"Required initial payment verified."};
  if(net>=plan.firstPaymentCents&&today>=plan.balanceDue)return review("Full tuition is due; verify the remaining balance before confirming.",net);
  if(!["DRAFT","UNPAID","PARTIALLY_PAID","PAYMENT_PENDING","SCHEDULED"].includes(invoice.status??""))return review("Unrecognized provider status.",net);
  return {state:"awaiting_payment",paidCents:net,reason:"Required payment is not yet verified."};
}
