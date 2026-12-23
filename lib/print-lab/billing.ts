export type Bill={total:number;deposit:number;paid:number;refunded:number;issued:boolean};
export function plan(total:number,deposit:number):Bill {
  if(!Number.isSafeInteger(total)||total<=0||!Number.isSafeInteger(deposit)||deposit<0||deposit>=total)
    throw Error("Enter zero or a deposit below the quoted price.");
  return {total,deposit,paid:0,refunded:0,issued:false};
}
export function report(bills:Bill[]){
  return bills.reduce((sum,b)=>{
    if(b.issued){
      sum.collected+=b.paid;
      sum.refunds+=b.refunded;
      sum.net+=b.paid-b.refunded;
      sum.outstanding+=b.total-b.paid;
    } else sum.drafts+=b.total;
    return sum;
  },{collected:0,refunds:0,net:0,outstanding:0,drafts:0});
}
export const sampleQuotes=[2900,3200,1200];
