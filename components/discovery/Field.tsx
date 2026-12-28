"use client";
import {useState} from "react";
import {dex,goals,label,prints,type Print,type collection} from "../../lib/discovery";
import {arranged,move,customHunt,editions,internationalOwned,locales,story,type FieldPrefs} from "../../lib/discovery/field";
import css from "./explorer.module.css";
type Props={prefs:FieldPrefs;state:ReturnType<typeof collection>;change:(patch:Partial<FieldPrefs>)=>void;busy:boolean;open:(id:number)=>void};
export type Watch=(p:Print,price:number|null)=>Promise<string>;
export function Notebook({id}:{id:number}){
 const {kind,narrative,note,fact,values,labels}=story(id);
 return <details className={css.panel}><summary>Field notes · {kind}</summary>
 <h4>From the archives</h4><p>{narrative}</p>{note&&<p>{note}</p>}
 <h4>Default form · game stats</h4><p>{fact}</p>
 {values.map((v,i)=><div className={css.stat} key={i}><span>{labels[i]}</span><progress value={v} max={255}/><b>{v}</b></div>)}</details>;
}
export function Passport({id,prefs,state,change,busy}:Props&{id:number}){
 const [lang,set]=useState("ja"),[only,missing]=useState(false),[limit,more]=useState(8);
 const have=internationalOwned(id,state.byDex.get(id)??[]);
 const list=editions(id).filter(e=>e.lang===lang);
 const wanted=prefs.passport??[];
 const shown=list.filter(e=>!only||!have.has(e.id));
 return <details className={css.panel}><summary>International editions · {dex[id-1].name} · {have.size} matched</summary>
 <div className={css.tools}><select aria-label="Printing language" value={lang} onChange={e=>{set(e.target.value);more(8)}}>{Object.entries(locales).map(([k,v])=><option key={k} value={k}>{v} ({editions(id).filter(e=>e.lang===k).length})</option>)}</select>
 <button aria-pressed={only} onClick={()=>missing(!only)}>Hide owned</button></div>
 <p>Partial TCGdex checklist. Match by language, localized name, set code or title, and printed number. Finishes count together.</p>
 {shown.slice(0,limit).map(e=><div className={css.row} key={e.id}><div><strong>{e.name}</strong><p>{e.set} · {e.code} · #{e.number}</p></div>
 {have.has(e.id)?<b>✓ Owned</b>:<button disabled={busy} aria-pressed={wanted.includes(e.id)} onClick={()=>change({passport:wanted.includes(e.id)?wanted.filter(k=>k!==e.id):[...wanted,e.id]})}>{wanted.includes(e.id)?"✓ Wanted":"+ Want"}</button>}</div>)}
 {!shown.length&&<p>No matching editions in this selection.</p>}
 {limit<shown.length&&<button onClick={()=>more(limit+12)}>Show more editions</button>}
 </details>
}
export function Hunts({prefs,change,state,busy,open}:Props){
 const [title,name]=useState(""),[error,say]=useState("");
 const list=prefs.hunts??[],badges=goals(state,prefs).filter(g=>g.count>=g.target).map(g=>g.title);
 const complete=list.filter(h=>h.ids.every(id=>state.speciesOwned.has(id))).map(h=>h.title);
 return <section className={css.panel}>
 <small>BADGE CASE · {badges.length+complete.length} EARNED</small>
 <div className={css.tools}>{[...badges,...complete].map((b,i)=><span className={css.medal} key={i}>✦ {b}</span>)}</div>
 {!badges.length&&!complete.length&&<p>Finish a hunt to earn your first badge. Badges reflect current holdings.</p>}
 <h4>Build a hunt from starred species</h4>
 <p>{prefs.stars.map(id=>dex[id-1]?.name).join(", ")||"Star a species in the Pokédex, then return here."}</p>
 <div className={css.tools}><input aria-label="Hunt title" placeholder="Name your hunt" maxLength={60} value={title} onChange={e=>name(e.target.value)}/>
 <button disabled={busy||list.length>=20} onClick={()=>{try{const h=customHunt(title,prefs.stars);change({hunts:[h,...list]});name("");say("")}catch(e){say((e as Error).message)}}}>Create hunt</button></div>
 <p role="status">{error}</p>
 {list.map((h,i)=>{const gaps=h.ids.filter(id=>!state.speciesOwned.has(id));return <div key={i}>
 <h4>{h.title} · {h.ids.length-gaps.length}/{h.ids.length}</h4>
 <div className={css.tools}>{gaps.map(n=><button key={n} onClick={()=>open(n)}>Find {dex[n-1].name}</button>)}
 <button disabled={busy} onClick={()=>{if(confirm("Remove this hunt?"))change({hunts:list.filter((_,j)=>i!==j)})}}>Remove hunt</button></div></div>})}
 </section>;
}
export function Album({state,prefs,change,busy,open}:Props){
 const cover=prefs.album??{name:"My collection",theme:"night",order:[]};
 const [title,edit]=useState(cover.name),[page,turn]=useState(0),[flip,select]=useState(""),[pick,hold]=useState(-1);
 const items=new Map(prints.filter(p=>state.owned.has(p.id)).map(p=>[p.id,p]));
 const order=arranged([...items.keys()],cover.order),start=page*9;
 const save=(patch:Partial<typeof cover>)=>change({album:{...cover,...patch}});
 const place=(from:number,to:number)=>{if(from!==to&&from>=0)save({order:move(order,from,to)});hold(-1)};
 return <details className={css.panel}><summary>Design my binder · {order.length} matched English cards</summary>
 <div className={css.book} data-theme={cover.theme}><small>COLLECTOR EDITION</small><h3>{cover.name}</h3><span>{order.length} cards · {Math.ceil(order.length/9)} pages</span></div>
 <div className={css.tools}><input aria-label="Binder title" maxLength={48} value={title} onChange={e=>edit(e.target.value)}/>
 <select aria-label="Cover design" disabled={busy} value={cover.theme} onChange={e=>save({theme:e.target.value})}>
 <option value="night">Midnight</option><option value="forest">Evergreen</option><option value="sunset">Sunset</option></select>
 <button disabled={busy||!title.trim()} onClick={()=>save({name:title.trim()})}>Save title</button></div>
 <p>Tap a pocket to flip it. Drag between pockets or select Move, then choose a destination on any page.</p>
 <div className={css.pockets}>{order.slice(start,start+9).map((key,i)=>{
 const p=items.get(key)!,index=start+i;
 return <div key={key} draggable={!busy} onDragStart={()=>hold(index)} onDragOver={e=>e.preventDefault()} onDragEnd={()=>hold(-1)} onDrop={e=>{e.preventDefault();if(!busy)place(pick,index)}}>
 <button className={css.pocket} aria-pressed={flip===key} onClick={()=>select(flip===key?"":key)}>
 {flip===key?<>{p.artist||"Artist unlisted"}<br/>{p.rarity} · {p.date}</>:<>{label(p.ids[0])}<br/><b>{p.name}</b><br/>{p.set} {p.number}</>}</button>
 <button disabled={busy} onClick={()=>pick===-1?hold(index):place(pick,index)}>{pick===index?"Cancel":pick===-1?"Move":"Place"}</button></div>})}</div>
 {order.length>0&&<div className={css.tools}><button disabled={!page} onClick={()=>turn(page-1)}>Back a page</button>{page+1} / {Math.ceil(order.length/9)}<button disabled={start+9>=order.length} onClick={()=>turn(page+1)}>Turn page</button></div>}
 {!!prefs.passport?.length&&<><h4>International wants</h4>{prefs.passport.map(key=>{
 const [lang,code,num,...parts]=key.split("|");
 return <div className={css.row} key={key}>{parts.join("|")} · {locales[lang]} · {code} {num}<button disabled={busy} onClick={()=>change({passport:prefs.passport?.filter(id=>id!==key)})}>Remove</button></div>})}</>}
 <button onClick={()=>open(25)}>Explore more prints</button>
 </details>
}
export function Alerts({p,watch}:{p:Print;watch?:Watch}){
 const [price,set]=useState(""),[status,say]=useState(""),[busy,lock]=useState(false);
 const sample=2.5;
 return <details><summary>Price & availability</summary>
 <p>{watch?"Save a price limit for in-app store matches. Refresh the trade board to check availability. No email alerts.":"Sample listing · $2.50. Try a price cap. No real stock or messages."}</p>
 <input aria-label="Maximum USD" type="number" min="0.01" step="0.01" placeholder="Any price" value={price} onChange={e=>set(e.target.value)}/>
 <button disabled={busy} onClick={async()=>{
 if(price&&!/^\d+(\.\d{1,2})?$/.test(price)||price&&(+price<=0||+price>1000000)){say("Enter a valid USD amount.");return}
 if(!watch){say(!price||sample<=+price?"Sample matches your target.":"Sample above your target.");return}
 try{lock(true);say(await watch(p,price?+price:null))}catch{say("Alert unavailable. Try again later.")}finally{lock(false)}
 }}>{watch?"Save price watch":"Test price"}</button><p role="status">{status}</p></details>
}
