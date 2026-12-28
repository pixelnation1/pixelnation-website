"use client";
import {useEffect,useRef,useState} from "react";
import {dex,label,prints} from "../../lib/discovery";
import {publicGuide} from "../../lib/discovery/links";
import {story} from "../../lib/discovery/field";
import {fold} from "../../lib/imports/hub";
import css from "./explorer.module.css";

export default function Compare({id,initial,open,linked}:{id:number;initial?:number;open:(id:number)=>void;linked:boolean}){
 const [second,setSecond]=useState(initial),[picker,pick]=useState(false),[term,search]=useState("");
 const [copied,report]=useState("");
 const panel=useRef<HTMLDivElement>(null);
 useEffect(()=>{if(linked)panel.current?.scrollIntoView({block:"start"})},[linked]);
 const other=second===id?undefined:second;
 const url=publicGuide(id,other);
 const q=fold(term).replace(/^#/,"");
 const results=dex.filter(p=>p.id!==id&&(!q||p.id===Number(q)||p.search.some(n=>n.includes(q)))).slice(0,8);
 const first=story(id),next=other?story(other):null;
 return <div ref={panel} className={css.compare}>
 <small>PIXELDEX · {dex[id-1].name}</small>
 <div className={css.tools}>
 <button aria-expanded={picker} onClick={()=>{pick(!picker);search("")}}>{other?"Change comparison":"Compare Pokémon"}</button>
 <button onClick={async()=>{try{await navigator.clipboard.writeText(url);report(url)}catch{report("manual"+url)}}}>Copy {other?"comparison":"profile"} link</button>
 {other&&<button onClick={()=>{setSecond(undefined);pick(false)}}>Clear comparison</button>}
 </div>
 <p aria-live="polite">{copied===url?"Link copied. ":""}Links share only Pokémon numbers. Your cards and saved preferences stay private.</p>
 {copied==="manual"+url&&<input readOnly aria-label="Public link" value={url} onFocus={e=>e.target.select()}/>}
 {picker&&<div className={css.picker}>
 <input type="search" aria-label="Find comparison" placeholder="Search by name or number" maxLength={64} value={term} onChange={e=>search(e.target.value)}/>
 <div className={css.tools}>{results.map(p=><button key={p.id} onClick={()=>{setSecond(p.id);pick(false)}}>{label(p.id)} {p.name}</button>)}
 {!results.length&&<p>No other Pokémon found.</p>}</div></div>}
 {other&&next&&<section aria-label="Species comparison">
 <div className={css.pair}>{[id,other].map(n=>{
 const p=dex[n-1];
 return <div key={n}>
 <img width="96" height="96" referrerPolicy="no-referrer" alt="" src={"https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/"+n+".png"}/>
 <small>{label(n)}</small><h4>{p.name}</h4><p>{p.region} · {p.types.join(" / ")}</p><p>{p.height} m · {p.weight} kg</p>
 <b>{prints.filter(c=>c.ids.includes(n)).length} English prints</b>
 </div>
 })}</div>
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
