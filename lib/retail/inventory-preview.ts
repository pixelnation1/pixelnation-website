// Isolated Phase 2 model. Browser-memory demo only; not a database or live stock source.
import type { DemoProduct } from "./demo-store";
import type { ReviewedRow } from "./intake-review";
export const CONDITIONS=["Near Mint","Lightly Played","Moderately Played","Heavily Played","Damaged"] as const;
export type Reference=Pick<DemoProduct,"id"|"name"|"game"|"type"|"set"|"number"|"finish"|"condition"> & {language:string};
export type StockItem={key:string;ref:Reference;condition:string;language:string;quantity:number;retailCents:number|null;costCents:number|null;referenceCents:number|null;ready:boolean};
export type Audit={id:number;time:string;kind:"receive"|"adjust"|"pricing"|"import"|"listing";item:string;note:string};
export type Inventory={items:StockItem[];audit:Audit[];batches:string[]};
export type Match={row:ReviewedRow;ref:Reference|null;condition:string;language:string;issue:string};
const MAX_STOCK=100000,MAX_CENTS=100000000;
const norm=(s:string)=>s.normalize("NFKC").trim().toLowerCase().replace(/\s+/g," ");
export function normalizeGame(s:string){const k=norm(s);return ({"magic":"magic: the gathering","mtg":"magic: the gathering","pokemon":"pokémon","yu-gi-oh":"yu-gi-oh!","yugioh":"yu-gi-oh!","lorcana":"disney lorcana"} as Record<string,string>)[k]??k}
export function normalizeFinish(s:string){const k=norm(s);return ({"normal":"non-foil","nonfoil":"non-foil","non foil":"non-foil","holo":"holofoil","holo foil":"holofoil"} as Record<string,string>)[k]??k}
export function normalizeLanguage(s:string){const k=norm(s);return ({"english":"EN","en":"EN","japanese":"JP","ja":"JP","jp":"JP"} as Record<string,string>)[k]??""}
export function cents(value:string,allowZero=false):number|null{
 const t=value.trim();if(!/^(?:\d+(?:\.\d{1,2})?|\.\d{1,2})$/.test(t))return null;
 const [d,p=""]=t.split(".");const n=Number(d||0)*100+Number(p.padEnd(2,"0"));return Number.isSafeInteger(n)&&n<MAX_CENTS&&(allowZero?n>=0:n>0)?n:null;
}
export function referenceProducts(products:DemoProduct[]):Reference[]{
 return products.map(({id,name,game,type,set,number,finish,condition})=>({id,name,game,type,set,number,finish,condition,language:id==="luffy"?"JP":"EN"}));
}
export function stockKey(ref:Reference,condition:string,language:string){return JSON.stringify([ref.id,condition,normalizeFinish(ref.finish),language])}
function validQuantity(n:number,min=0){return Number.isSafeInteger(n)&&n>=min&&n<=MAX_STOCK}
function validCents(n:number|null,zero=false){return n===null||(Number.isSafeInteger(n)&&n<MAX_CENTS&&(zero?n>=0:n>0))}
function validVariant(ref:Reference,condition:string,language:string){
 return (ref.type==="Singles"?CONDITIONS.includes(condition as typeof CONDITIONS[number]):condition===ref.condition)&&language===ref.language;
}
export function seedInventory(products:DemoProduct[]):Inventory{
 const refs=referenceProducts(products);
 return {items:products.map((p,i)=>({key:stockKey(refs[i],p.condition,refs[i].language),ref:refs[i],condition:p.condition,language:refs[i].language,quantity:p.stock,retailCents:p.priceCents,costCents:null,referenceCents:null,ready:p.stock>0})),audit:[],batches:[]}
}
export function matchImport(rows:ReviewedRow[],catalog:Reference[]):Match[]{
 return rows.map(row=>{
   const condition=CONDITIONS.find(c=>norm(c)===norm(row.condition))??"";
   const language=normalizeLanguage(row.language);
   const result=(ref:Reference|null,issue:string):Match=>({row,ref,condition,language,issue});
   if(row.blockingIssues.length||row.quantityNumber===null)return result(null,row.blockingIssues.join(" ")||"Invalid quantity");
   // This preview contains no independently verified TCGplayer product IDs. Never guess one.
   if(row.productId)return result(null,"Product ID needs verification against the live catalog.");
   if(!condition||!language||!row.finish||!row.game||!row.set||!row.number)return result(null,"Exact game, set, collector number, condition, printing and language required.");
   const candidates=catalog.filter(p=>p.type==="Singles"&&norm(p.name)===norm(row.name)&&normalizeGame(p.game)===normalizeGame(row.game)&&norm(p.set)===norm(row.set)&&norm(p.number)===norm(row.number)&&normalizeFinish(p.finish)===normalizeFinish(row.finish)&&p.language===language);
   if(candidates.length!==1)return result(null,candidates.length?"Multiple possible matches; manual catalog review needed.":"No exact match in the preview catalog.");
   return result(candidates[0],"");
 });
}
function append(state:Inventory,entries:Omit<Audit,"id"|"time">[],time:string):Inventory{
 const ordinal=state.audit.at(-1)?.id??0;
 return {...state,audit:[...state.audit,...entries.map((e,i)=>({...e,id:ordinal+i+1,time}))]};
}
export function receive(state:Inventory,ref:Reference,condition:string,language:string,qty:number,note:string,time:string,kind:"receive"|"import"="receive",referenceCents:number|null=null):Inventory{
 if(!validVariant(ref,condition,language)||!validQuantity(qty,1)||!validCents(referenceCents))throw Error("Invalid product variant, quantity or reference price.");
 const key=stockKey(ref,condition,language), prev=state.items.find(i=>i.key===key);
 const quantity=(prev?.quantity??0)+qty;if(!validQuantity(quantity))throw Error("Stock maximum exceeded.");
 const next:StockItem=prev?{...prev,quantity,referenceCents:referenceCents??prev.referenceCents}:{key,ref,condition,language,quantity,retailCents:null,costCents:null,referenceCents,ready:false};
 const items=prev?state.items.map(i=>i.key===key?next:i):[...state.items,next];
 return append({...state,items},[{kind,item:ref.name,note:"+"+qty+" ("+(prev?.quantity??0)+" → "+quantity+") · "+note}],time);
}
export function adjustStock(state:Inventory,key:string,delta:number,reason:string,time:string):Inventory{
 const p=state.items.find(i=>i.key===key);
 if(!p||!Number.isSafeInteger(delta)||delta===0||!validQuantity(p.quantity+delta)||!reason.trim()||reason.trim().length>120)throw Error("Enter a nonzero whole-number adjustment, within available stock, and a reason.");
 const quantity=p.quantity+delta;
 return append({...state,items:state.items.map(i=>i.key===key?{...i,quantity,ready:quantity>0&&i.ready}:i)},[{kind:"adjust",item:p.ref.name,note:(delta>0?"+":"")+delta+" ("+p.quantity+" → "+quantity+") · "+reason.trim()}],time)
}
export function editPricing(state:Inventory,key:string,retailCents:number|null,costCents:number|null,time:string):Inventory{
 const p=state.items.find(i=>i.key===key);
 if(!p||!validCents(retailCents)||!validCents(costCents,true))throw Error("Enter a valid price and cost.");
 if(p.retailCents===retailCents&&p.costCents===costCents)return state;
 return append({...state,items:state.items.map(i=>i.key===key?{...i,retailCents,costCents,ready:retailCents!==null&&i.ready}:i)},[{kind:"pricing",item:p.ref.name,note:"Retail "+(p.retailCents??"unset")+" → "+(retailCents??"unset")+" cents; cost "+(p.costCents??"unknown")+" → "+(costCents??"unknown")+" cents"}],time)
}
export function markReady(state:Inventory,key:string,ready:boolean,time:string):Inventory{
 const p=state.items.find(i=>i.key===key);
 if(!p||(ready&&(p.quantity<1||!validCents(p.retailCents)||p.retailCents===null)))throw Error("Set a retail price and receive stock first.");
 if(p.ready===ready)return state;
 return append({...state,items:state.items.map(i=>i.key===key?{...i,ready}:i)},[{kind:"listing",item:p.ref.name,note:ready?"Marked ready for future listing (demo)":"Draft"}],time)
}
export function batchFingerprint(matches:Match[]){
 // Canonical scanned identities + quantities, ignoring ordering and price changes.
 // In production persist a SHA-256 digest of canonical reviewed data plus an immutable idempotency key.
 return JSON.stringify(matches.map(({row})=>JSON.stringify([norm(row.name),normalizeGame(row.game),norm(row.set),norm(row.number),row.productId,norm(row.condition),normalizeFinish(row.finish),normalizeLanguage(row.language),row.quantityNumber??row.quantity])).sort());
}
export function commitImport(state:Inventory,rows:ReviewedRow[],catalog:Reference[],allowPartial:boolean,time:string):Inventory{
 // Recompute matching; never trust a prebuilt match result.
 const matches=matchImport(rows,catalog),valid=matches.filter(m=>m.ref!==null);
 if(!valid.length)throw Error("No matching rows to import.");
 if(!allowPartial&&valid.length!==matches.length)throw Error("Resolve unmatched rows or explicitly import matched rows only.");
 const fingerprint=batchFingerprint(matches);
 if(state.batches.includes(fingerprint))throw Error("This scan batch was already imported in this preview session.");
 // Pure immutable updates: a failing row throws before the caller receives any changed stock.
 let next=state;
 for(const m of valid)next=receive(next,m.ref!,m.condition,m.language,m.row.quantityNumber!,"CSV scan row "+m.row.row,time,"import",m.row.unitPriceCents);
 return {...next,batches:[...next.batches,fingerprint]};
}
export function inventoryTotals(state:Inventory){
 return state.items.reduce((a,p)=>({units:a.units+p.quantity,listed:a.listed+(p.ready?1:0),low:a.low+Number(p.quantity>0&&p.quantity<=3),out:a.out+Number(p.quantity===0),retail:a.retail+(p.retailCents??0)*p.quantity,unpriced:a.unpriced+Number(p.retailCents===null&&p.quantity>0)}),{units:0,listed:0,low:0,out:0,retail:0,unpriced:0})
}
