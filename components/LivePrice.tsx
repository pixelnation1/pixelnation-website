"use client";
import {useEffect,useRef,useState} from "react";
import {matchPrice} from "@/lib/price-match";
import {fetchRates} from "@/lib/price-client";
import {retail,type Rates} from "@/lib/retail-rates";
import {amount} from "@/lib/repair-options";
type Rows=NonNullable<ReturnType<typeof matchPrice>>;
let update:((message:string)=>void)|undefined;
export function localPriceMessage(message:string){update?.(message)}
export function LivePrice(){
 const [card,set]=useState<{rows:Rows;rates:Rates|null}|null>(null);
 const box=useRef<HTMLDivElement>(null);
 useEffect(()=>{
  let token=0;
  function close(){token++;set(null)}
  function request(message:string){
   const rows=matchPrice(message);
   close();
   if(!rows)return;
   const id=token;
   void fetchRates().then(rates=>{if(id===token)set({rows,rates})});
  }
  update=request;
  window.addEventListener("pn-price-close",close);
  return ()=>{token++;if(update===request)update=undefined;window.removeEventListener("pn-price-close",close)};
 },[]);
 useEffect(()=>{
  const el=box.current;
  if(!card||!el)return;
  if(el.showPopover && !el.matches(":popover-open"))el.showPopover();
  const timer=setTimeout(()=>set(null),60000);
  return ()=>clearTimeout(timer);
 },[card]);
 if(!card)return null;
 return <div ref={box} popover="manual" role="region" aria-label="PixelNation live estimate" aria-live="polite"
 style={{position:"fixed",zIndex:2147483647,inset:"auto",top:"calc(74px + env(safe-area-inset-top))",margin:0,maxHeight:"45dvh",width:"min(340px, calc(100vw - 24px))"}}
 className="right-3! min-[900px]:right-[450px]! overflow-y-auto rounded-2xl border border-emerald-400/70 bg-slate-950 p-4 text-left text-sm text-white shadow-2xl">
 <button type="button" aria-label="Close estimate" className="float-right -mt-2 -mr-2 size-11 text-xl" onClick={()=>set(null)}>×</button>
 <p className="font-semibold text-emerald-300">PixelNation · {card.rows[0].model}</p>
 <p className="mt-1 text-xs">{card.rates?"Installed estimate before tax. Select to request.":"Prices unavailable. Request a quote."}</p>
 {card.rows.map(r=><a key={r.item.id} href={r.href+"&via=pixel"} className="mt-2 flex min-h-11 items-center justify-between gap-2 rounded-lg bg-slate-800 px-3 py-2">
 <span>{r.item.label}{r.item.note&&<small className="block text-slate-300">{r.item.note}</small>}</span><strong className="shrink-0 text-emerald-300">{amount(retail(r.item,r.model,card.rates))} →</strong></a>)}
 </div>
}
