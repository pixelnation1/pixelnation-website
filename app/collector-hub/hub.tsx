"use client";
import dynamic from "next/dynamic";
import type {FieldPrefs as Preferences} from "@/lib/discovery/field";
import type {Trip} from "./trip";
import type {Target} from "./catalog";
const Hunt=dynamic(()=>import("./Hunt"),{loading:()=> <p>Opening card hunt…</p>});
const Album=dynamic(()=>import("./album"),{loading:()=> <p>Opening binder…</p>});
const Checklist=dynamic(()=>import("./checklist"),{loading:()=> <p>Loading sets…</p>});
const Explorer=dynamic(()=>import("@/components/discovery/Explorer"),{loading:()=> <p>Opening field guide…</p>});
import Community from "./community";
import {useState} from "react";

import {rpc,face,matches,type Board} from "./data";
import {type Card,parseHub,merge,sortCards,csv,fold,key} from "@/lib/imports/hub";
import {excel,workbook} from "@/lib/imports/excel";

import {MAX_CSV_BYTES} from "@/lib/imports/tcgplayer";
import styles from "./hub.module.css";

type Library={savedHunts?:import("./hunts").SavedHunt[];visit?:Trip;seenMatches?:string[];goal?:Target;guide?:Preferences;cards:Card[];history:{date:string;value:number;priced:number}[];files:string[]};
const count=(cards:Card[])=>cards.reduce((n,c)=>n+c.qty,0);
function value(cards:Card[]){
 return cards.reduce((n,c)=>n+Math.round(Number(c.price)*100)*c.qty,0)/100;
}
export default function Hub({admin,revision,initial,username,start}:{start?:import("@/lib/discovery/links").Start;admin:boolean;username:string;revision:number;initial:Library}){
 const [hunt,setHunt]=useState(false);
 const [board,refresh]=useState<Board|null>(null),[social,switchTab]=useState(false);
 async function boardView(){await run(async()=>{refresh(await rpc("board"));switchTab(true);say("")})}
 async function addWishlistItem(w:{game:string;card_name:string;set_name:string;card_number:string|null;notification_enabled:boolean;max_price?:number|null}){
 const b=await rpc("post",{kind:"want",card:{game:w.game,name:w.card_name,set:w.set_name,number:w.card_number??""},price:w.max_price});
 refresh(b);return {ok:true as const,error:""};
 }
 const [album,open]=useState(false);
 const [guide,explore]=useState(!!start?.species);
 const [lib,setLib]=useState(initial),[rev,setRev]=useState(revision);
 const [stage,preview]=useState<Card[]|null>(null),[digest,hash]=useState("");
 const [busy,lock]=useState(false),[message,say]=useState("");
 const [order,sort]=useState("Dex"),[query,search]=useState(""),[tab,view]=useState("All"),[limit,show]=useState(60);
 const [binder,label]=useState("Main"),[game,choose]=useState("Pokemon"),[filter,select]=useState("");
 const [checkOpen,setCheckOpen]=useState(false);
 const cards=stage??lib.cards;
 const visible=sortCards(cards.filter(c=>(!filter||filter===c.binder)&&
 (tab==="All"||tab==="Extras"&&c.qty>1||tab==="Trade"&&c.trade||tab==="Unassigned"&&!c.dex)&&
 fold([c.game,c.set,c.number,c.name,c.language,c.finish,c.dex,c.binder].join(" ")).includes(fold(query))),order);

 async function run(fn:()=>Promise<void>){
 lock(true);say("");
 try{await fn()}catch(e){say(e instanceof Error?e.message:"Please try again.")}finally{lock(false)}
 }
 function reset(){search("");view("All");select("");show(60)}
 async function persist(data:Library){
 const result=await rpc<{rev:number}>("save",{library:data,rev});
 setLib(data);setRev(result.rev);
 }
  async function save(next:Card[],file="",keepFilters=false,visit=lib.visit){
 const data:Library={...lib,visit,cards:next,files:file?[...lib.files,file]:lib.files,
 history:[...lib.history,{date:new Date().toISOString(),value:value(next),priced:count(next.filter(c=>c.price))}].slice(-100)};
 await persist(data);
 preview(null);hash("");if(!keepFilters)reset();say("Private binder saved. No listings created.");
 }
 async function upload(file:File){
 if(file.size>MAX_CSV_BYTES)throw Error("Choose a file under 2 MB.");
 const text=/\.xlsx$/i.test(file.name)?excel(new Uint8Array(await file.arrayBuffer())):await file.text();
 const next=merge([],parseHub(text,binder,game));
 const id=Array.from(new Uint8Array(await crypto.subtle.digest("SHA-256",new TextEncoder().encode(JSON.stringify([...next].sort((a,b)=>key(a).localeCompare(key(b)))))))).join("-");
 if(lib.files.includes(id))throw Error("Already imported. Use a new scan batch or adjust the existing quantities.");
 hash(id);preview(next);reset();
 }
 function change(card:Card,patch:Partial<Card>){
 const next=cards.map(c=>c===card?{...card,...patch}:c).filter(c=>c.qty);
 if(stage)preview(next);else void run(()=>save(next,"",true));
 }
 function download(xlsx:boolean,raw=csv(visible)){
 const a=document.createElement("a");
 a.href=URL.createObjectURL(new Blob([xlsx?new Uint8Array(workbook(raw)):raw],{type:xlsx?"application/vnd.openxmlformats-officedocument.spreadsheetml.sheet":"text/csv;charset=utf-8"}));
 a.download="Collector-Hub."+(xlsx?"xlsx":"csv");a.click();setTimeout(()=>URL.revokeObjectURL(a.href),2000);
 }
 function manual(form:HTMLFormElement){
 const f=new FormData(form),v=(k:string)=>String(f.get(k)||"").trim();
 if(!v("name")||!game.trim()){say("Enter a game and card name.");return}
 const row={name:v("name"),game:game.trim(),set:v("set"),number:v("number"),condition:v("condition"),finish:v("finish"),language:v("language"),price:v("price"),qty:Number(v("qty")),binder:binder.trim()||"Main",productId:"",rarity:"",dex:0,trade:false};
 if(v("intent")==="want"){void run(async()=>{refresh(await rpc("post",{kind:"want",card:row,price:row.price?+row.price:null}));say("Added to your private wishlist.");form.reset()});return}
 void run(async()=>{row.dex=(await import("@/lib/imports/hub")).dex(row.name,row.game);await save(merge(lib.cards,[row]));form.reset()});
 }
 if(hunt&&board)return <Hunt lib={lib} board={board} controls={{
 remember:savedHunts=>persist({...lib,savedHunts}),
 file:(cards,visit)=>save(cards,"",true,visit),
 trip:lib.visit??{budget:null,items:[]},save:next=>persist({...lib,visit:next}),
 close:()=>setHunt(false),refresh:async()=>refresh(await rpc("board")),
 board:()=>{setHunt(false);switchTab(true)},album:()=>{setHunt(false);open(true)},
 mark:async seenMatches=>persist({...lib,seenMatches})
 }}/>;
 if(album)return <Album cards={lib.cards} goal={lib.goal} exit={()=>open(false)}
 save={goal=>persist({...lib,goal})}
 add={card=>save(merge(lib.cards,[card]),"",true)}
 wish={async card=>{
  const b=await rpc("board");
  const existing=b.posts.some(p=>p.kind==="want"&&p.handle===b.me&&matches(p.card,card)&&p.card.language&&p.card.number&&p.card.set);
  if(!existing)refresh(await rpc("post",{kind:"want",card:face(card)}));
 }}/>;
 if(social&&board)return <div className={styles.hub}><button onClick={()=>switchTab(false)}>← My collection</button>
 <Community b={board} refresh={refresh} cards={lib.cards} username={username} admin={admin}/></div>;
  const prior=new Set(lib.cards.map(key));
 if(guide)return <>
 <p role="status">{message}</p>
 <Explorer start={start} nearby={{load:()=>rpc<Board>("board"),visit:()=>{explore(false);void boardView()}}}
 collect={async p=>{await save(merge(lib.cards,[{game:"Pokemon",binder:"Main",dex:p.ids[0],name:p.name,number:p.number,set:p.set,language:"English",qty:1,trade:false,condition:"",price:"",productId:"",rarity:p.rarity,finish:""}]),"",true)}}
 cards={lib.cards} prefs={lib.guide??{stars:[],artists:[],wants:[],target:25}} busy={busy} exit={()=>{explore(false);say("")}}
 watch={async (p,price)=>{
 const result=await addWishlistItem({game:"Pokemon",card_name:p.name,set_name:p.set,card_number:p.number,max_price:price,notification_enabled:true});
 return result.ok?"Saved. Refresh Local trades to check store matches.":result.error;
 }}
 update={guide=>run(()=>persist({...lib,guide}))}/>
 </>;
 return <div className={styles.hub}>
 <section className={styles.overview}>
 <small className={styles.eyebrow}>{stage?"Import preview · Unsaved":"My binders · Private"}</small>
 <div className={styles.metrics}>
 <span><strong>{count(cards).toLocaleString()}</strong>Cards</span>
 <span><strong>{new Set(cards.map(c=>c.dex).filter(Boolean)).size}</strong>Pokédex entries</span>
 <span><strong>{count(cards)-cards.length}</strong>Extra copies</span>
 <span><strong>{value(cards).toLocaleString("en-US",{style:"currency",currency:"USD"})}</strong>Entered value</span>
 </div>
 <p>{count(cards.filter(c=>!c.price))} copies without prices · Extras counted within each binder · PixelDex loads species images from GitHub</p>
 {!stage&&<div className={styles.nav}>
 <button className={styles.primary} disabled={busy} onClick={()=>run(async()=>{refresh(await rpc("board"));setHunt(true)})}>My card hunt</button>
 <button disabled={busy} onClick={()=>{say("");open(true)}}>Visual binder & goals</button>
 <button disabled={busy} onClick={()=>{say("");explore(true)}}>Explore the PixelDex →</button>
 <button disabled={busy} onClick={boardView}>Wishlist · Local trades · Store{admin?" · Admin":""}</button>
 </div>}
 </section>
 <p role="status">{message|| (busy?"Working…":"")}</p>
 <fieldset disabled={busy}>
 {!stage?<section>
 {!cards.length&&<><h3>Start your first binder</h3><p>Add one card or import your scans. You’ll review each batch before saving.</p></>}
 <details open={!cards.length}><summary>Add cards or import scans</summary>
 <div><label>Default game<input value={game} onChange={e=>{choose(e.target.value)}}/></label>
 <label>Default binder<input maxLength={64} value={binder} onChange={e=>label(e.target.value)}/></label></div>
 <details><summary>Add a card or wishlist entry</summary>
 <form onSubmit={e=>{e.preventDefault();manual(e.currentTarget)}}>
 <div>{["name","set","number","language","finish","condition"].map(n=><label key={n}>{n}<input name={n} required={n==="name"} maxLength={160}/></label>)}
 <label>Copies<input name="qty" type="number" required min={1} max={99999} defaultValue={1}/></label>
 <label>Unit price or wishlist limit ($)<input name="price" type="number" min="0.01" step="0.01" max={999999}/></label>
 <label>Destination<select name="intent"><option value="own">My binder</option><option value="want">Private wishlist</option></select></label>
 <button type="submit">Save card</button></div></form></details>
 <p>Export a TCGplayer CSV or use the first sheet of an Excel workbook. Include Name and Quantity. Add Set, Card Number and Language to distinguish editions.</p>
 <label>Preview CSV or XLSX · 2 MB max<input type="file" accept=".csv,.xlsx" onChange={e=>{const file=e.target.files?.[0];e.target.value="";if(file)void run(()=>upload(file))}}/></label>
 </details></section>:<section><h3>Review {cards.length} entries</h3>
 <p>{cards.filter(c=>prior.has(key(c))).length} matching entries already saved. Add a fresh batch or replace quantities for matching entries only. Other entries stay intact. Clear filters to see everything. Saving includes all preview rows.</p>
 <p>{cards.filter(c=>!c.dex).length} unassigned. Trainers and non-Pokémon cards can stay unassigned.</p>
 <div><button disabled={!cards.length} onClick={()=>run(()=>save(merge(lib.cards,cards),digest))}>Add batch</button>
 <button disabled={!cards.length} onClick={()=>run(()=>save(merge(lib.cards,cards,true),digest))}>Update counts</button>
 <button onClick={()=>{preview(null);reset();say("")}}>Cancel</button></div></section>}
 {!stage&&<section><details onToggle={e=>setCheckOpen(e.currentTarget.open)}>
 <summary>Pokémon set checklist · Find missing cards</summary>
 {checkOpen&&<Checklist cards={lib.cards} watch={async m=>{await addWishlistItem({game:m.game,card_name:m.name,set_name:m.setName,card_number:m.cardNumber,notification_enabled:false})}}
 download={missing=>download(false,csv(missing.map(m=>({name:m.name,game:m.game,set:m.setName,number:m.cardNumber||"",price:"",qty:1,dex:0,trade:false,binder:"Wishlist",finish:"",language:"",rarity:"",condition:"",productId:""}))))}/>}
 </details></section>}
 <section><h3>{stage?"Review cards":"Your cards"}</h3><div className={styles.filters}><input type="search" aria-label="Find cards" placeholder="Name, language, set or #" value={query} onChange={e=>search(e.target.value)}/>
 <select aria-label="Order" value={order} onChange={e=>sort(e.target.value)}>{["Dex","Set","Name","Quantity"].map(o=><option key={o}>{o}</option>)}</select>
 <select aria-label="Filter" value={tab} onChange={e=>view(e.target.value)}>{["All","Extras","Unassigned","Trade"].map(o=><option key={o}>{o}</option>)}</select>
 <select aria-label="Binder" value={filter} onChange={e=>select(e.target.value)}><option value="">All binders</option>{[...new Set(cards.map(c=>c.binder))].map(b=><option key={b}>{b}</option>)}</select></div>
 <div><strong>{visible.length} of {cards.length} entries</strong>
 {(query||filter||tab!=="All")&&<button onClick={reset}>Clear filters</button>}<button disabled={!visible.length} onClick={()=>download(false)}>Export CSV</button><button disabled={!visible.length} onClick={()=>download(true)}>Export Excel</button></div>
 {!visible.length&&<p>{cards.length?"No matches. Try another name or clear your filters.":stage?"No entries left to import.":"Your saved cards will appear here."}</p>}
 {visible.slice(0,limit).map(c=><article key={key(c)}>
 <span><b>{c.dex?"#"+String(c.dex).padStart(4,"0"):"—"} · {c.name}</b><br/>{[c.set,c.number,c.language,c.finish,c.condition,c.binder].filter(Boolean).join(" · ")}</span>
 <div><button onClick={()=>{const d=prompt("National Dex number (0 for unassigned)",String(c.dex));if(d&&/^\d+$/.test(d)&&+d<=1025)change(c,{dex:+d})}}>Dex</button>
 <button aria-label={"Remove one "+c.name} onClick={()=>{if(c.qty>1||confirm("Remove this entry?"))change(c,{qty:c.qty-1})}}>−</button>{c.qty}<button aria-label={"Add one "+c.name} disabled={c.qty>=99999} onClick={()=>change(c,{qty:c.qty+1})}>+</button>
 {!stage&&<button aria-pressed={c.trade} onClick={()=>change(c,{trade:!c.trade})}>{c.trade?"Trade ✓":"Mark for trade"}</button>}</div>
 </article>)}
 {limit<visible.length&&<button onClick={()=>show(limit+60)}>Show more</button>}</section>
 <details><summary>Saved valuation history</summary>{lib.history.slice().reverse().map((h,i)=><p key={i}>{h.date.slice(0,16)} UTC · ${h.value.toFixed(2)} · {h.priced} priced copies</p>)}</details>
 </fieldset>
 <p>Prices come from your entries. Trade marks stay private until you list a copy. <a href="https://pixelnation.co/tcg">PixelNation in Emporia</a></p>
 </div>
}
