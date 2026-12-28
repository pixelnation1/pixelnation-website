"use client";
import {useState} from "react";
import type {Card} from "@/lib/imports/hub";
import {describe,matches} from "./data";
import {binderCopy,cardId,cents,plan,tripCsv,usd,type Trip,type Stop} from "./trip";
import type {buildHunt} from "./hunts";
import css from "./hunt.module.css";

export default function Visit({trip,rows,save,guest,cards,file}:{cards:Card[];file:FileCopy;trip:Trip;rows:ReturnType<typeof buildHunt>["rows"];save:(next:Trip)=>Promise<void>;guest:boolean}){
 const [pending,only]=useState(false),[error,say]=useState("");
 const {items,done,spent,remaining,unknown,estimate,unpriced}=plan(trip,rows);
 const change=(item:Stop,patch:Partial<Stop>)=>save({...trip,items:trip.items.map(i=>cardId(i.card)===cardId(item.card)?{...i,...patch}:i)});
 function money(form:HTMLFormElement,item?:Stop){
  try{
   const value=cents(String(new FormData(form).get("amount")??""));
   say("");
   if(item)void change(item,{paid:value});
   else void save({...trip,budget:value});
  }catch(e){say((e as Error).message)}
 }
 function download(){
  const a=document.createElement("a");a.href=URL.createObjectURL(new Blob([tripCsv(trip)],{type:"text/csv;charset=utf-8"}));
  a.download=guest?"PixelNation-sample-visit.csv":"PixelNation-visit.csv";a.click();setTimeout(()=>URL.revokeObjectURL(a.href),2000);
 }
 return <div className={css.visit}>
 <h3>Store visit</h3>
 <p>{guest?"Sample only. ":"Private checklist. "}Pin one copy per card from your hunt. Checking it off won’t change your binder, wishlist or store inventory.</p>
 <div className={css.goal}>
 <strong>{done} of {items.length} found</strong>
 <progress aria-label="Visit progress" value={done} max={items.length||1}/>
 <div className={css.numbers}>
 <div>Recorded spend<b>{usd(spent)}</b></div>
 <div>{remaining!==null&&remaining<0?"Over budget":"Budget left"}<b>{remaining===null?"No limit":usd(Math.abs(remaining))}</b></div>
 <div>Store estimate<b>{usd(estimate)}</b></div>
 </div>
 <p>Estimate uses the lowest matching price for each remaining card before tax. {unpriced} unpriced. {unknown} found without a recorded cost.</p>
 <form onSubmit={e=>{e.preventDefault();money(e.currentTarget)}}>
 <label>Budget ($)<input key={trip.budget??"unset"} defaultValue={trip.budget===null?"":(trip.budget/100).toFixed(2)} name="amount" inputMode="decimal" placeholder="No limit" maxLength={10}/></label>
 <button>Save budget</button>
 </form>
 </div>
 {error&&<p role="alert">{error}</p>}
 <div className={css.tools}>
 <button type="button" aria-pressed={pending} onClick={()=>only(!pending)}>Still needed</button>
 <button disabled={!items.length} onClick={download}>Export checklist CSV</button>
 </div>
 <p>Exports exclude prices and your budget. Refresh matches before you visit. Nothing is reserved.</p>
 {!items.length?<p>Choose Browse hunt and pin a card to start your list.</p>:pending&&items.length===done?<p>All cards found!</p>:null}
 <datalist id="visit-binders">{Array.from(new Set(["Main",...cards.map(c=>c.binder)])).map(b=><option key={b} value={b}/>)}</datalist>
 <div className={css.grid}>{items.filter(i=>!pending||!i.found).map(item=>{
 const id=cardId(item.card);
 return <article key={id}>
 <small>{item.priority?"★ PRIORITY · ":""}{item.found?"FOUND":"LOOKING"}</small>
 <h3>{item.card.name}</h3><p>{describe(item.card)}</p>
 {!item.found&&<b>{item.stock?"Store match"+(item.estimate!==null?" · "+usd(item.estimate):""):"No current store match"}{item.trades?" · "+item.trades+" trade offers":""}</b>}
 <div className={css.tools}>
 {!item.filed&&<button onClick={()=>change(item,{found:!item.found})}>{item.found?"Undo find":"Mark found"}</button>}
 <button aria-pressed={item.priority} onClick={()=>change(item,{priority:!item.priority})}>{item.priority?"Unprioritize":"Prioritize"}</button>
 </div>
 {item.found&&<form onSubmit={e=>{e.preventDefault();money(e.currentTarget,item)}}>
 <label>Paid ($)<input name="amount" key={item.paid??"empty"} defaultValue={item.paid===null?"":(item.paid/100).toFixed(2)} inputMode="decimal" maxLength={10} placeholder="0 for trade"/></label>
 <button>Save cost</button></form>}
 {item.found&&(item.filed?<p role="note"><b>✓ Added to {item.filed}</b>Removing this stop leaves your binder unchanged.</p>:<Review item={item} cards={cards} guest={guest} file={file}/>)}
 <button className={css.remove} onClick={()=>{if(item.paid!==null&&!confirm("Remove this card and its recorded cost from your visit?"))return;void save({...trip,items:trip.items.filter(i=>cardId(i.card)!==id)})}}>Remove from visit</button>
 </article>
 })}</div>
 </div>
}

type FileCopy=(id:string,copy:Card)=>Promise<void>;
function Review({item,cards,guest,file}:{item:Stop;cards:Card[];guest:boolean;file:FileCopy}){
 const [open,toggle]=useState(false);
 const [card,edit]=useState(item.card);
 const [binder,setBinder]=useState("Main");
 if(!open)return <button className={css.pin} onClick={()=>toggle(true)}>Review for binder</button>;
 const copies=cards.filter(c=>matches(card,c)).reduce((n,c)=>n+c.qty,0);
 const fields={set:"Set",number:"Card number",language:"Language",finish:"Finish",condition:"Condition"};
 return <form className={css.review} onSubmit={e=>{
 e.preventDefault();
 if(binder.trim())void file(cardId(item.card),binderCopy(card,binder));
 }}>
 <strong>{guest?"Sample binder":"Private binder"} · {card.name}</strong>
 {(Object.keys(fields) as (keyof typeof fields)[]).map(k=><label key={k}>{fields[k]}<input value={card[k]} maxLength={k==="set"?120:64} onChange={e=>edit({...card,[k]:e.target.value})}/></label>)}
 <label>Binder name<input list="visit-binders" required maxLength={64} value={binder} onChange={e=>setBinder(e.target.value)}/></label>
 <p aria-live="polite">{copies?"Already in your collection · "+copies+" matching "+(copies===1?"copy":"copies")+". This adds one more.":"No matching copies in your binders."}</p>
 <p>{guest?"Demo changes reset on exit. ":""}Your cost stays in this visit. Wishlist and listings stay unchanged.</p>
 <button disabled={!binder.trim()}>{copies?"Add another copy":"Add one copy"}</button>
 <button type="button" onClick={()=>toggle(false)}>Cancel</button>
 </form>
}
