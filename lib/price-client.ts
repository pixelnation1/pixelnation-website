import { checkedRates } from "./retail-rates";
export async function fetchRates(){
 try{
 const r=await fetch("/api/repair-rates",{cache:"no-store",credentials:"omit",referrerPolicy:"no-referrer",signal:AbortSignal.timeout(9000)});
 return r.ok?checkedRates(await r.json()):null;
 }catch{return null}
}
