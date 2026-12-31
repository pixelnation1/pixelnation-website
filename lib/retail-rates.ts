import type {Option} from "./repair-options";
export type Rates={revision:number;cents:Record<string,number>};
export function checkedRates(value:unknown):Rates|null{
 const r=value as Rates;
 if(!Number.isSafeInteger(r?.revision)||r.revision<0||!r.cents||typeof r.cents!=="object"||Array.isArray(r.cents))return null;
 const rows=Object.entries(r.cents);
 if(!rows.length||rows.length>2000||rows.some(([k,v])=>!/^.{1,80}\|[a-z0-9_-]{1,40}$/.test(k)||!Number.isSafeInteger(v)||v<100||v>1000000))return null;
 return {revision:r.revision,cents:r.cents};
}
export function retail(item:Option,model:string,rates:Rates|null):Option{
 if(!item.price||!model)return item;
 const cents=rates?.cents[model+"|"+item.id];
 return {...item,price:cents?cents/100:null};
}
