import {fold,gameKey,dex,merge,type Card} from "@/lib/imports/hub";
import type {Face} from "./data";
import type {buildHunt} from "./hunts";

export type Stop={print?:Face;filed?:string;card:Face;found:boolean;priority:boolean;paid:number|null};
export type Receipt={date:string;budget:number|null;finds:Stop[];pending:number};
export type Trip={receipts?:Receipt[];budget:number|null;items:Stop[]};
export const emptyTrip:Trip={budget:null,items:[]};
export function cardId(c:Face){
 return JSON.stringify([gameKey(c.game),c.name,c.set,c.number,c.language,c.finish,c.condition].map(fold));
}
export function cents(value:string){
 if(!value.trim())return null;
 if(!/^(?:\d{1,7}(?:\.\d{0,2})?|\.\d{1,2})$/.test(value.trim()))throw Error("Enter a nonnegative amount with up to two decimals.");
 return Math.round(Number(value)*100);
}
export const usd=(amount:number)=>(amount/100).toLocaleString("en-US",{style:"currency",currency:"USD"});
export function plan(trip:Trip,rows:Pick<ReturnType<typeof buildHunt>["rows"][number],"card"|"trades"|"store">[]){
 const byId=new Map(rows.map(row=>[cardId(row.card),row]));
 const items=trip.items.map(item=>{
  const row=byId.get(cardId(item.card));
  const prices=(row?.store??[]).map(c=>Number(c.price)).filter(n=>Number.isFinite(n)&&n>0);
  const estimate=prices.length?Math.round(100*Math.min(...prices)):null;
  return {...item,estimate,stock:!!row?.store.length,trades:row?.trades.length??0};
 }).sort((a,b)=>Number(a.found)-Number(b.found)||Number(b.priority)-Number(a.priority));
 const found=items.filter(i=>i.found);
 const spent=found.reduce((n,i)=>n+(i.paid??0),0);
 const remaining=trip.budget===null?null:trip.budget-spent;
 const unknown=found.filter(i=>i.paid===null).length;
 const pending=items.filter(i=>!i.found);
 const estimate=pending.reduce((n,i)=>n+(i.estimate??0),0);
 return {items,done:found.length,spent,remaining,unknown,estimate,unpriced:pending.filter(i=>i.estimate===null).length};
}
export function tripCsv(trip:Trip){
 const safe=(s:string)=>'"'+(/^[\s]*[=+@-]/.test(s)?"'":"")+s.replaceAll('"','""')+'"';
 const lines=plan(trip,[]).items.map(({card:c,found,priority})=>
  [c.game,c.name,c.set,c.number,c.language,c.finish,c.condition,priority?"Priority":"",found?"Found":"Looking"].map(safe).join(","));
 return "\uFEFFGame,Name,Set,Number,Language,Finish,Condition,Priority,Status\r\n"+lines.join("\r\n");
}

export function binderCopy(card:Face,binder:string):Card{
 const dest=binder.trim();
 if(!dest||dest.length>64)throw Error("Enter a binder name up to 64 characters.");
 return {...card,binder:dest,dex:dex(card.name,card.game),price:"",qty:1,trade:false,rarity:"",productId:""};
}
export function fileFind(trip:Trip,cards:Card[],id:string,copy:Card){
 const item=trip.items.find(i=>cardId(i.card)===id);
 if(!item?.found||item.filed)throw Error("This find is no longer available. Refresh your visit.");
 const added=binderCopy({...item.card,set:copy.set,number:copy.number,finish:copy.finish,language:copy.language,condition:copy.condition},copy.binder);
 return {cards:merge(cards,[added]),visit:{...trip,items:trip.items.map(i=>i===item?{...i,filed:added.binder,print:{...item.card,set:added.set,number:added.number,finish:added.finish,condition:added.condition,language:added.language}}:i)}};
}

export function finishVisit(trip:Trip,date:string):Trip{
 const finds=trip.items.filter(i=>i.found);
 if(!finds.length)throw Error("Mark at least one card found first.");
 const items=trip.items.filter(i=>!i.found).map(i=>({...i,paid:null}));
 const receipt={date,budget:trip.budget,finds,pending:items.length};
 return {budget:null,items,receipts:[receipt,...trip.receipts??[]]};
}
export function forgetVisit(trip:Trip,receipt:Receipt):Trip{
 return {...trip,receipts:trip.receipts?.filter(r=>r!==receipt)};
}

export function visitStats(receipts:Receipt[]){
 let found=0,filed=0,spent=0,missing=0,over=0,within=0;
 const binders=new Map<string,number>();
 for(const r of receipts){
  let total=0,unknown=false;
  for(const i of r.finds){
   found++;
   if(i.paid===null){missing++;unknown=true}
   else total+=i.paid;
   if(i.filed){
    filed++;
    binders.set(i.filed,(binders.get(i.filed)??0)+1);
   }
  }
  spent+=total;
  if(r.budget!==null){
   if(total>r.budget)over++;
   else if(!unknown)within++;
  }
 }
 return {found,filed,spent,missing,over,within,binders:[...binders].sort((a,b)=>b[1]-a[1])};
}

export function updateReceipt(trip:Trip,receipt:Receipt,patch:Pick<Receipt,"finds"|"budget">):Trip{
 if(!trip.receipts?.includes(receipt))throw Error("Visit changed. Reload to try again.");
 return {...trip,receipts:trip.receipts.map(r=>r===receipt?{...r,...patch}:r)};
}
export function filePastFind(trip:Trip,cards:Card[],receipt:Receipt,id:string,copy:Card){
 const next=fileFind({items:receipt.finds,budget:receipt.budget},cards,id,copy);
 return {cards:next.cards,visit:updateReceipt(trip,receipt,{finds:next.visit.items,budget:receipt.budget})};
}
export function needsReview(r:Receipt){
 return r.finds.some(i=>i.paid===null||!i.filed);
}
