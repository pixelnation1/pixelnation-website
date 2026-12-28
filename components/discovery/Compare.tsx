"use client";
import {useEffect,useRef,useState} from "react";
import {dex,label,prints} from "../../lib/discovery";
import {pairSets,pairList,pairCsv,savedPairs,pairKey,printProgress,type Pair,publicGuide} from "../../lib/discovery/links";
import {story} from "../../lib/discovery/field";
import {fold} from "../../lib/imports/hub";
import css from "./explorer.module.css";

export default function Compare({id,initial,open,linked,owned,wants,saved,save,busy,guest,missing,want}:{want:(id:string)=>void;
 owned:Set<string>;wants:string[];saved?:Pair[];save:(pairs:Pair[])=>void;
 busy:boolean;guest:boolean;missing:(id:number)=>void;id:number;initial?:number;open:(id:number)=>void;linked:boolean}){
 const [second,setSecond]=useState(initial),[picker,pick]=useState(false),[term,search]=useState("");
 const [copied,report]=useState("");
 const panel=useRef<HTMLDivElement>(null);
 useEffect(()=>{if(linked)panel.current?.scrollIntoView({block:"start"})},[linked]);
 const other=second===id?undefined:second;
 const pairs=savedPairs(saved);
 const current=other?pairKey([id,other]):"";
 const exists=pairs.some(pair=>pairKey(pair)===current);
 const url=publicGuide(id,other);
 const q=fold(term).replace(/^#/,"");
 const results=dex.filter(p=>p.id!==id&&(!q||p.id===Number(q)||p.search.some(n=>n.includes(q)))).slice(0,8);
 const first=story(id),next=other?story(other):null;
 return <div ref={panel} className={css.compare}>
 <small>PIXELDEX · {dex[id-1].name}</small>
 <div className={css.tools}>
 <button aria-expanded={picker} onClick={()=>{pick(!picker);search("")}}>{other?"Change comparison":"Compare Pokémon"}</button>
 <button onClick={async()=>{try{await navigator.clipboard.writeText(url);report(url)}catch{report("manual"+url)}}}>Copy {other?"comparison":"profile"} link</button>
 {other&&<button disabled={busy||(!exists&&pairs.length>=20)} aria-pressed={exists} onClick={()=>{
 if(exists)save(pairs.filter(pair=>pairKey(pair)!==current));
 else save([[id,other],...pairs]);
 }}>{exists?"Unsave pair":pairs.length>=20?"20 pairs saved":"Save pair"}</button>}
 {other&&<button onClick={()=>{setSecond(undefined);pick(false)}}>Clear comparison</button>}
 </div>
 <p aria-live="polite">{copied===url?"Link copied. ":""}Links share only Pokémon numbers. Your cards and saved preferences stay private.</p>
 {copied==="manual"+url&&<input readOnly aria-label="Public link" value={url} onFocus={e=>e.target.select()}/>}
 {pairs.length>0&&<details className={css.bookmarks}>
 <summary>Saved pairs · {pairs.length}</summary>
 <p>{guest?"Demo saves reset when you close the preview.":"Private to your account."}</p>
 {pairs.map(([a,b])=>{
 const title=dex[a-1].name+" vs "+dex[b-1].name;
 const key=pairKey([a,b]);
 return <div key={key}>
 <button aria-pressed={key===current} onClick={()=>{open(a);setSecond(b);pick(false);panel.current?.querySelector("details")?.removeAttribute("open")}}>{title}</button>
 <button disabled={busy} aria-label={"Remove "+title} onClick={()=>save(pairs.filter(pair=>pairKey(pair)!==key))}>Remove</button>
 </div>
 })}
 </details>}
 {picker&&<div className={css.picker}>
 <input type="search" aria-label="Find comparison" placeholder="Search by name or number" maxLength={64} value={term} onChange={e=>search(e.target.value)}/>
 <div className={css.tools}>{results.map(p=><button key={p.id} onClick={()=>{setSecond(p.id);pick(false)}}>{label(p.id)} {p.name}</button>)}
 {!results.length&&<p>No other Pokémon found.</p>}</div></div>}
 {other&&next&&<section aria-label="Species comparison">
 <p className={css.note}>{guest?"Preview binder":"Your private binder"} · Progress counts matching English prints in PixelDex.</p>
 <div className={css.pair}>{[id,other].map(n=>{
 const p=dex[n-1],progress=printProgress(prints,n,owned,wants);
 return <div key={n}>
 <img width="96" height="96" referrerPolicy="no-referrer" alt="" src={"https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/"+n+".png"}/>
 <small>{label(n)}</small><h4>{p.name}</h4><p>{p.region} · {p.types.join(" / ")}</p><p>{p.height} m · {p.weight} kg</p>
 <b>{progress.have} / {progress.total} owned</b>
 <progress className={css.completion} aria-label={p.name+" English prints owned"} value={progress.have} max={progress.total||1}/>
 <p>{progress.missing} missing · {progress.marked} wanted</p>
 <button disabled={!progress.missing} aria-label={"View missing "+p.name+" prints"} onClick={()=>{setSecond(undefined);missing(n)}}>{!progress.total?"No prints":progress.missing?"View missing":"Complete"}</button>
 </div>
 })}</div>
 <Checklist key={current} left={id} right={other} owned={owned} wants={wants} want={want} busy={busy} guest={guest}/>
 {first.labels.map((name,i)=><div className={css.duel} key={name}>
 <b>{first.values[i]}</b><span>{name}</span><b>{next.values[i]}</b>
 <progress aria-label={dex[id-1].name+" "+name} value={first.values[i]} max={255}/>
 <progress aria-label={dex[other-1].name+" "+name} value={next.values[i]} max={255}/>
 </div>)}
 <div className={css.tools}><button onClick={()=>{setSecond(id);open(other)}}>Swap Pokémon</button>
 <button onClick={()=>{setSecond(undefined);open(other)}}>Explore {dex[other-1].name}</button></div>
 </section>}
 </div>
}

function Checklist({left,right,owned,wants,want,busy,guest}:{left:number;right:number;owned:Set<string>;wants:string[];want:(id:string)=>void;busy:boolean;guest:boolean}){
 const [term,search]=useState(""),[set,filter]=useState(""),[mode,choose]=useState("Missing"),[limit,show]=useState(8);
 const {sets,rows,counts}=pairList(prints,[left,right],owned,wants,term,set,mode);
 const marked=new Set(wants);
 function download(){
  const a=document.createElement("a");
  a.download="PixelDex-"+left+"-"+right+"-"+mode+".csv";
  a.href=URL.createObjectURL(new Blob([pairCsv(rows)],{type:"text/csv;charset=utf-8"}));
  a.click();setTimeout(()=>URL.revokeObjectURL(a.href),2000);
 }
 const checklist=useRef<HTMLDetailsElement>(null);
 const [view,setView]=useState("All sets"),[query,setQuery]=useState(""),[size,resize]=useState(5);
 const groups=pairSets(prints,[left,right],owned,wants);
 const views={
  "All sets":groups,
  "In progress":groups.filter(s=>s.have&&s.missing),
  "One away":groups.filter(s=>s.missing===1),
  "With wants":groups.filter(s=>s.wanted),
  "Complete":groups.filter(s=>!s.missing)
 };
 const visible=views[view as keyof typeof views].filter(s=>fold(s.name+" "+s.code).includes(fold(query.trim())));
 function jump(code:string,status:string){
  search("");filter(code);choose(status);show(8);
  if(checklist.current){
   checklist.current.open=true;
   checklist.current.querySelector("summary")?.focus({preventScroll:true});
   checklist.current.scrollIntoView({block:"start"});
  }
 }
 return <>
 <details className={css.checklist}>
 <summary>Pair progress by set · {views.Complete.length} of {groups.length} complete</summary>
 <p>Counts only English prints of {dex[left-1].name} or {dex[right-1].name} in each set. Shared cards count once. {guest?"Preview uses sample cards.":"Based on your binder."}</p>
 <input type="search" aria-label="Find sets by name or code" placeholder="Set name or code" value={query} onChange={e=>{setQuery(e.target.value);resize(5)}}/>
 <div className={css.tools}>{Object.entries(views).map(([name,list])=>
 <button key={name} aria-pressed={view===name} onClick={()=>{setView(name);resize(5)}}>{name} · {list.length}</button>)}</div>
 <p aria-live="polite">{visible.length?("Showing "+Math.min(size,visible.length)+" of "+visible.length+" sets. Closest first."):"No matching sets."}</p>
 {visible.slice(0,size).map(s=><div key={s.code} className={css.setRow}>
 <b>{s.name} · {s.code}</b>
 <progress aria-label={s.name+" pair progress"} value={s.have} max={s.total}/>
 <span>{s.have}/{s.total} owned · {s.missing?s.missing+" missing":"Pair complete"}</span>
 <div className={css.tools}>
 <button aria-label={(s.missing?"See missing in ":"See owned in ")+s.name+" "+s.code} onClick={()=>jump(s.code,s.missing?"Missing":"Owned")}>{s.missing?"See missing":"See owned"}</button>
 {s.wanted>0&&<button aria-label={"See wants in "+s.name+" "+s.code} onClick={()=>jump(s.code,"Wanted")}>{s.wanted} wanted</button>}
 </div>
 </div>)}
 {size<visible.length&&<button onClick={()=>resize(size+5)}>Show more sets</button>}
 <button onClick={()=>{setView("All sets");setQuery("");resize(5)}}>Reset set view</button>
 </details>
 <details ref={checklist} className={css.checklist}>

 <summary>Pair checklist · {dex[left-1].name} + {dex[right-1].name}</summary>
 <p>English prints for either Pokémon. Shared prints count once. {guest?"Demo changes reset when you close the preview.":"Wants also appear in My card hunt."}</p>
 <input type="search" aria-label="Search pair checklist" placeholder="Card, number or artist" value={term} onChange={e=>{search(e.target.value);show(8)}}/>
 <select aria-label="Filter pair by set" value={set} onChange={e=>{filter(e.target.value);show(8)}}>
 <option value="">All sets</option>
 {sets.map(([code,name])=><option key={code} value={code}>{name} · {code}</option>)}
 </select>
 <div className={css.tools}>{Object.entries(counts).map(([name,count])=>
 <button key={name} aria-pressed={mode===name} onClick={()=>{choose(name);show(8)}}>{name} · {count}</button>)}</div>
 <div className={css.tools}>
 <button disabled={!rows.length} onClick={download}>Export {mode.toLowerCase()} CSV</button>
 <button onClick={()=>{search("");filter("");choose("Missing");show(8)}}>Reset checklist</button>
 </div>
 <p aria-live="polite">{rows.length?("Showing "+Math.min(limit,rows.length)+" of "+rows.length+". Export includes all filtered rows."):"No matching prints. Try another filter."}</p>
 {rows.slice(0,limit).map(p=><div className={css.printLine} key={p.id}>
 <div><b>{p.name}</b><p>{p.set} · #{p.number}</p><small>{p.artist||"Artist unknown"}</small></div>
 {owned.has(p.id)?<strong>Owned</strong>:<button disabled={busy} aria-label={(marked.has(p.id)?"Remove want ":"Want ")+p.name+" "+p.set+" "+p.number} aria-pressed={marked.has(p.id)} onClick={()=>want(p.id)}>{marked.has(p.id)?"✓ Wanted":"+ Want"}</button>}
 </div>)}
 {rows.length>limit&&<button onClick={()=>show(limit+8)}>Show more prints</button>}
 </details></>
}
