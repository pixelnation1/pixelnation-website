"use client";
import {useMemo,useState} from "react";
import {fold,type Card} from "@/lib/imports/hub";
import {asCard,catalog,editionKey,languages,owned,resolve,type Target,type Slot} from "./catalog";
import css from "./album.module.css";

function Art({slot,enabled}:{slot:Slot;enabled:boolean}){
 const [failed,fail]=useState(false);
 return enabled&&slot.image&&!failed?
 <img alt={slot.name+" #"+slot.number} src={slot.image} loading="lazy" referrerPolicy="no-referrer" onError={()=>fail(true)}/>:
 <div className={css.placeholder}><strong>#{slot.number}</strong>{slot.name}<small>{enabled?"Image unavailable":"Artwork off"}</small></div>
}

export default function Album({cards,goal,busy=false,exit,add,wish,save}:{
 cards:Card[];goal?:Target;busy?:boolean;exit:()=>void;
 add:(c:Card)=>Promise<void>;wish?:(c:Card)=>Promise<void>;save:(t:Target)=>Promise<void>;
}){
 const [key,pick]=useState(goal?.edition||"en/base1");
 const [art,toggle]=useState(false),[query,search]=useState(""),[mode,filter]=useState("All");
 const [page,turn]=useState(0),[note,say]=useState(""),[pending,lock]=useState(false);
 const set=resolve(key)??resolve("en/base1")!;
 const id=editionKey(set.lang,set.code);
 const have=useMemo(()=>owned(cards,set),[cards,set]);
 const term=fold(query).replace(/^#/,"");
 const results=set.slots.filter(p=>(mode==="All"||have.has(p)===(mode==="Owned"))&&fold(p.name+" "+p.number).includes(term));
 const current=Math.min(page,Math.max(0,Math.ceil(results.length/9)-1));
 const active=goal?.edition===id?goal.count:0;
 const badges=[["First find",1],["Full page",9],["Halfway",Math.ceil(set.slots.length/2)],["Catalog complete",set.slots.length]] as const;
 function change(next:string){pick(next);turn(0);filter("All");search("");say("")}
 async function commit(action:()=>Promise<void>,message:string){
  lock(true);say("");
  try{await action();say(message)}catch(e){say(e instanceof Error?e.message:"Unable to save. Try again.")}
  finally{lock(false)}
 }
 return <section className={css.album}>
 <header><button onClick={exit} disabled={pending}>← Back</button><strong>{wish?"Private collection":"Sample · resets on close"}</strong></header>
 <h2>Visual binder</h2>
 <p>Choose a Pokémon printing. We match language, set, name and number across binders. Finishes share a slot. Some catalogs are partial.</p>
 <fieldset disabled={busy||pending}>
 <div className={css.controls}>
 <label>Language<select aria-label="Language" value={set.lang} onChange={e=>{
  const lang=e.target.value,list=catalog(lang);
  const next=list.find(g=>g.code===set.code)??list.find(g=>["PMCG1","SC2D","sv01"].includes(g.code))??list[0];
  change(editionKey(lang,next.code));
 }}>{Object.entries(languages).map(([code,title])=><option key={code} value={code}>{title}</option>)}</select></label>
 <label>Card set<select aria-label="Card set" value={id} onChange={e=>change(e.target.value)}>{catalog(set.lang).map(g=><option key={g.code} value={editionKey(g.lang,g.code)}>{g.name} · {g.code}</option>)}</select></label>
 </div>
 <div className={css.panel}>
 <h3>{set.name} · {have.size} / {set.slots.length} owned</h3>
 <progress aria-label="Catalog progress" max={set.slots.length} value={have.size}/>
 <div className={css.badges}>{badges.filter(([,n])=>n<=set.slots.length).map(([label,n])=><span key={label} data-earned={have.size>=n}>{have.size>=n?"✓ ":""}{label} · {n}</span>)}</div>
 {goal&&<p>{active?(have.size>=active?"Goal reached!":(active-have.size)+" to go")+" · Target "+active:
 <button onClick={()=>change(goal.edition)}>My goal · {resolve(goal.edition)?.name} · {goal.count} cards</button>}</p>}
 <form key={id} onSubmit={e=>{
  e.preventDefault();const count=Number(new FormData(e.currentTarget).get("goal"));
  void commit(()=>save({edition:id,count}),"Goal updated.");
 }}>
 <label>My target<input type="number" name="goal" min={1} max={set.slots.length} required defaultValue={active||Math.min(9,set.slots.length)}/></label>
 <button type="submit">{goal?"Replace goal":"Set goal"}</button>
 </form></div>
 <div className={css.controls}>
 <label>Find cards<input type="search" value={query} placeholder="Name or number" onChange={e=>{search(e.target.value);turn(0)}}/></label>
 <label>Show<select aria-label="Show" value={mode} onChange={e=>{filter(e.target.value);turn(0)}}>{["All","Owned","Missing"].map(s=><option key={s}>{s}</option>)}</select></label>
 </div>
 <label className={css.art}><input type="checkbox" checked={art} onChange={e=>toggle(e.target.checked)}/> Show artwork from external hosts</label>
 <small>Image hosts receive your IP address and requested card. Data from TCGdex and Pokémon TCG API.</small>
 <p role="status">{pending?"Saving…":note}</p>
 <div className={css.grid}>
 {results.slice(current*9,current*9+9).map(p=><article key={id+p.number+p.name} data-owned={have.has(p)}>
 <Art slot={p} enabled={art}/>
 <strong>{p.name}</strong><small>#{p.number} · {have.has(p)?"✓ Owned":"Missing"}</small>
 {!have.has(p)&&<><button onClick={()=>commit(()=>add(asCard(set,p)),p.name+" added to Main.")}>+ Own</button>
 {wish&&<button onClick={()=>commit(()=>wish(asCard(set,p)),p.name+" on your wishlist.")}>+ Wishlist</button>}</>}
 </article>)}
 </div>
 {!results.length?<p>No cards match this view.</p>:<footer>
 <button disabled={!current} onClick={()=>turn(current-1)}>Previous</button>
 <span>{current+1} / {Math.ceil(results.length/9)}</span>
 <button disabled={(current+1)*9>=results.length} onClick={()=>turn(current+1)}>Next</button>
 </footer>}
 </fieldset></section>
}

export function Demo({exit}:{exit:()=>void}){
 const [goal,setGoal]=useState<Target>();
 const [cards,update]=useState(()=>{
  const base=resolve("en/base1")!;
  return base.slots.filter(p=>["1","4","30","44","58"].includes(p.number)).map(p=>asCard(base,p));
 });
 return <Album cards={cards} goal={goal} exit={exit} add={async c=>update(rows=>[...rows,c])} save={async t=>setGoal(t)}/>;
}
