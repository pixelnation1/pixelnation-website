"use client";
import {useState} from "react";
import type {Card} from "@/lib/imports/hub";
import {describe,matches} from "./data";
import {needsReview,updateReceipt,type Receipt,visitStats,finishVisit,forgetVisit,binderCopy,cardId,cents,plan,tripCsv,usd,type Trip,type Stop} from "./trip";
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
 <Journal file={file} cards={cards} key={trip.receipts?.length??0} trip={trip} save={save} guest={guest}/>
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
 {done>0&&<CloseVisit key={JSON.stringify(trip.items)} trip={trip} save={save}/>}
 <p>Exports exclude prices and your budget. Refresh matches before you visit. Nothing is reserved.</p>
 {!items.length?<p>Choose Browse hunt and pin a card to start your list.</p>:pending&&items.length===done?<p>All cards found!</p>:null}
 <datalist id="visit-binders">{Array.from(new Set(["Main",...cards.map(c=>c.binder)])).map(b=><option key={b} value={b}/>)}</datalist>
 <div className={css.grid}>{items.filter(i=>!pending||!i.found).map(item=>{
 const id=cardId(item.card);
 return <article key={id}>
 <small>{item.priority?"★ PRIORITY · ":""}{item.found?"FOUND":"LOOKING"}</small>
 <h3>{item.card.name}</h3><p>{describe(item.print??item.card)}</p>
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

type FileCopy=(id:string,copy:Card,receipt?:Receipt)=>Promise<void>;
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

type VisitProps={trip:Trip;save:(next:Trip)=>Promise<void>};
function CloseVisit({trip,save}:VisitProps){
 const [review,setReview]=useState(false);
 const {done,spent,unknown}=plan(trip,[]);
 const unfiled=trip.items.filter(i=>i.found&&!i.filed).length;
 if(!review)return <button className={css.pin} onClick={()=>setReview(true)}>Finish visit</button>;
 return <section className={css.journal}>
 <h3>Finish this visit?</h3>
 <p>{done} found · {usd(spent)} recorded · {unknown} missing costs</p>
 <p>Save found cards in visit history, carry {trip.items.length-done} still needed into the next visit and reset the budget. Only saved amounts count.</p>
 {unfiled>0&&<p><b>{unfiled} without a binder receipt.</b> You can add these cards later from visit history. Finishing won’t add them to your binder.</p>}
 <div className={css.tools}>
 <button onClick={()=>save(finishVisit(trip,new Date().toISOString()))}>Save to history</button>
 <button onClick={()=>setReview(false)}>Cancel finish</button>
 </div>
 </section>
}

function Journal({trip,save,guest,cards,file}:VisitProps&{guest:boolean;cards:Card[];file:FileCopy}){
 const [query,search]=useState("");
 const receipts=trip.receipts??[];
 const [unfinished,filter]=useState(false);
 const [period,select]=useState("All time");
 const [now]=useState(()=>Date.now());
 if(!receipts.length)return null;
 const cutoff=period==="All time"?0:now-(period==="30 days"?30:90)*86400000;
 const matches=receipts.filter(r=>(!unfinished||needsReview(r))&&Date.parse(r.date)>=cutoff&&r.finds.some(i=>
  (describe(i.print??i.card)+" "+(i.filed??"")).toLowerCase().includes(query.trim().toLowerCase())));
 const stats=visitStats(matches);
 return <details className={css.journal}>
 <summary>Visit history · {receipts.length}</summary>
 <p>{guest?"Sample history resets on exit.":"Private to your account."} Recorded spending excludes missing costs.</p>
 <div className={css.tools}>{["All time","30 days","90 days"].map(label=>
 <button type="button" aria-pressed={period===label} onClick={()=>select(label)} key={label}>{label}</button>)}</div>
 <button aria-pressed={unfinished} onClick={()=>filter(!unfinished)}>Needs review · {receipts.filter(needsReview).length}</button>
 <p>Review visits with missing costs or unfiled cards. Totals include every card in matching visits.</p>
 <input type="search" aria-label="Search visit history" placeholder="Card, set or binder" value={query} onChange={e=>search(e.target.value)}/>
 {matches.length>0&&<section className={css.insights} aria-label="Visit insights">
 <strong>Visit insights · {matches.length} {matches.length===1?"visit":"visits"}</strong>
 <div className={css.numbers}>
 <div>Found<b>{stats.found}</b></div>
 <div>Added to binders<b>{stats.filed}</b></div>
 <div>Recorded spend<b>{usd(stats.spent)}</b></div>
 </div>
 <progress aria-label="Finds added to binders" max={stats.found||1} value={stats.filed}/>
 <p>{stats.within} within budget · {stats.over} over budget · {stats.missing} missing costs</p>
 <p>Only fully priced visits with a budget can count as within budget.</p>
 {stats.binders.length>0&&<details>
 <summary>Binder breakdown</summary>
 {stats.binders.map(([name,count])=><div className={css.destination} key={name}><span>{name}</span><b>{count}</b></div>)}
 </details>}
 </section>}
 {!matches.length&&<p>{unfinished&&!receipts.some(needsReview)?"All visits reviewed. Select Needs review again to see every visit.":"No matching visits."}</p>}
 {matches.map(r=>{
 const {spent,unknown,remaining}=plan({items:r.finds,budget:r.budget},[]);
 const date=new Date(r.date).toLocaleString("en-US",{dateStyle:"medium",timeStyle:"short"});
 return <details key={r.date}>
 <summary>{date} · {r.finds.length} found · {usd(spent)} recorded</summary>
 <p>{remaining===null?"No budget":usd(r.budget!)+" budget · "+usd(Math.abs(remaining))+(remaining<0?" over":" left")} · {unknown} missing costs · {r.pending} carried over</p>
 <Amounts key={JSON.stringify([r.budget,r.finds.map(i=>i.paid)])} receipt={r} submit={patch=>save(updateReceipt(trip,r,patch))}/>
 <ul>{r.finds.map(i=><li key={cardId(i.card)}>
 {describe(i.print??i.card)}
 <b>{i.paid===null?"Cost unknown":usd(i.paid)} · {i.filed?"Added to "+i.filed:"No binder receipt"}</b>
 {!i.filed&&<Review item={i} cards={cards} guest={guest} file={(id,copy)=>file(id,copy,r)}/>}
 </li>)}</ul>
 <button className={css.remove} onClick={()=>{
 if(confirm("Delete this visit from history? Binder cards and your current visit will stay unchanged.")){
 search("");void save(forgetVisit(trip,r));
 }
 }}>Delete history entry</button>
 </details>
 })}
 </details>
}

function Amounts({receipt,submit}:{receipt:Receipt;submit:(patch:Pick<Receipt,"budget"|"finds">)=>Promise<void>}){
 const [open,toggle]=useState(false),[error,say]=useState("");
 const dollars=(amount:number|null)=>amount===null?"":(amount/100).toFixed(2);
 if(!open)return <button onClick={()=>toggle(true)}>Edit budget and costs</button>;
 return <form className={css.amounts} onSubmit={e=>{
 e.preventDefault();
 const data=new FormData(e.currentTarget);
 try{
 const budget=cents(String(data.get("limit")??""));
 const finds=receipt.finds.map((i,n)=>({...i,paid:cents(String(data.get("paid"+n)??""))}));
 say("");
 if(budget===receipt.budget&&finds.every((i,n)=>i.paid===receipt.finds[n].paid))toggle(false);
 else void submit({budget,finds});
 }catch(err){say((err as Error).message)}
 }}>
 <p>Enter 0 for a free card or trade. Leave blank for an unknown cost or no budget. Binder values stay unchanged.</p>
 <label>Visit budget ($)<input name="limit" inputMode="decimal" maxLength={10} defaultValue={dollars(receipt.budget)}/></label>
 {receipt.finds.map((i,n)=><label key={cardId(i.card)}>Paid ($) · {describe(i.print??i.card)}
 <input name={"paid"+n} inputMode="decimal" maxLength={10} defaultValue={dollars(i.paid)}/></label>)}
 {error&&<p role="alert">{error}</p>}
 <div className={css.tools}>
 <button>Save corrections</button>
 <button type="button" onClick={()=>{say("");toggle(false)}}>Cancel edits</button>
 </div>
 </form>
}
