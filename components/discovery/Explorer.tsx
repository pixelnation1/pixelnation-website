"use client";
import Compare from "./Compare";
import {PixelDex,type Nearby} from "./PixelDex";
import {useMemo,useState,useRef,useEffect} from "react";
import {fold, type Card} from "../../lib/imports/hub";
import {artists,collection,dex,goals,label,prints,setCount,type Print} from "../../lib/discovery";
import {Album,Notebook,Passport,Hunts,Alerts,type Watch} from "./Field";
import type {FieldPrefs as Preferences} from "../../lib/discovery/field";
import css from "./explorer.module.css";

const tabs=["Pokédex","Artists","Hunts","My binder"] as const;
type Tab=typeof tabs[number];
const toggle=<T,>(list:T[],x:T)=>list.includes(x)?list.filter(v=>v!==x):[...list,x];
const number=(n:number)=>n.toLocaleString("en-US");

export default function Explorer({cards,prefs,update,exit,watch,busy=false,nearby,collect,start}:{
 start?:import("../../lib/discovery/links").Start;
 nearby?:Nearby;collect?:(p:Print)=>Promise<void>;cards:Card[];prefs:Preferences;update:(p:Preferences)=>void;exit?:()=>void;busy?:boolean;watch?:Watch;
}){
 const state=useMemo(()=>collection(cards),[cards]);
 const [tab,setTab]=useState<Tab>("Pokédex");
 const [chosen,select]=useState(start?.species??25),[artist,focus]=useState("Mitsuhiro Arita");
 const [query,search]=useState(""),[filter,filterBy]=useState("All"),[page,turn]=useState(0);
 const [art,display]=useState(false),[missing,hide]=useState(false);
 const [size,more]=useState(40);
 const [region,restrict]=useState("All regions");
 const [type,chooseType]=useState("All types"),[generation,chooseGen]=useState("All generations");
 const [expanded,expand]=useState(false),[notice,notify]=useState(""),[saving,lock]=useState(false);
 const checklist=useRef<HTMLDivElement>(null);
 const root=useRef<HTMLDivElement>(null);
 useEffect(()=>{
  if(!expanded)return;
  const overflow=document.body.style.overflow;
  const escape=(e:KeyboardEvent)=>{if(e.key==="Escape")expand(false)};
  document.body.style.overflow="hidden";document.addEventListener("keydown",escape);
  return ()=>{document.body.style.overflow=overflow;document.removeEventListener("keydown",escape)};
 },[expanded]);

 const term=fold(query).replace(/^#/,"");
 const results=dex.filter(p=>(region==="All regions"||region===p.region)&&
  (type==="All types"||p.types.includes(type))&&(generation==="All generations"||Number(generation)===p.generation)&&
  (!term||p.id===Number(term)||p.search.some(s=>s.includes(term)))&&
  (filter==="All"||(filter==="Owned"?state.speciesOwned.has(p.id):filter==="Starred"?prefs.stars.includes(p.id):!state.speciesOwned.has(p.id))));
 const id=tab==="Pokédex"&&results.length&&!results.some(p=>p.id===chosen)?results[0].id:chosen;
 const profile=dex[id-1];
 const choices=artists.filter(a=>fold(a).includes(term)&&(filter!=="Following"||prefs.artists.includes(a)));
 const target=tab==="Artists"?prints.filter(p=>p.artist===artist):tab==="My binder"?
   prints.filter(p=>(filter==="Wanted"?prefs.wants.includes(p.id):filter==="Following"?prefs.artists.includes(p.artist):state.owned.has(p.id))&&fold([p.set,p.name,p.artist,p.number].join(" ")).includes(term)):
   prints.filter(p=>p.ids.includes(id));
 const count=target.filter(p=>state.owned.has(p.id)).length;
 const shown=missing?target.filter(p=>!state.owned.has(p.id)):target;
 const currentPage=Math.max(0,Math.min(page,Math.ceil(shown.length/9)-1));
 const family=dex.filter(p=>p.family===profile.family).sort((a,b)=>depth(a.id)-depth(b.id)||a.id-b.id);
 function depth(n:number):number{return dex[n-1].parent?1+depth(dex[n-1].parent):0}
 function go(t:Tab){
   chooseType("All types");chooseGen("All generations");setTab(t);more(40);search("");filterBy("All");turn(0);hide(false);restrict("All regions");
 }
 function open(n:number){go("Pokédex");select(n);requestAnimationFrame(()=>root.current?.querySelector("[data-profile]")?.scrollIntoView({block:"start"}))}
 function hunt(r:string){go("Pokédex");restrict(r);filterBy("Missing");const next=dex.find(p=>p.region===r&&!state.speciesOwned.has(p.id));if(next)select(next.id)}
 function artistPage(a:string){focus(a);go("Artists")}
 function track(patch:Partial<Preferences>){update({...prefs,...patch})}
 const shared={prefs,state,change:track,busy:busy||saving,open};
 function renderCard(p:Print){
  const have=state.owned.has(p.id),want=prefs.wants.includes(p.id);
  return <article className={css.card} key={p.id}>
   <div className={css.cover+" "+(!have?css.dim:"")}>
    {art&&p.url?<Artwork key={p.url} row={p}/>:<strong>{label(p.ids[0])}</strong>}
    <small>{have?"Owned":want?"Wanted":"Missing"}</small>
   </div>
   <div className={css.caption}>
    <button className={css.link} onClick={()=>open(p.ids[0])}>{p.name}</button>
    <span>{p.set} · {p.number}</span>
    {p.artist?<button className={css.artist} onClick={()=>artistPage(p.artist)}>{p.artist}</button>:<span>Artist unlisted</span>}
    <details><summary>Card details</summary>
    <p>{p.rarity||"Unlisted rarity"} · {p.date}</p>
    {p.ids.map(n=><button key={n} onClick={()=>open(n)}>{label(n)} {dex[n-1].name}</button>)}
    </details>
    {!have&&collect&&<button disabled={busy||saving} onClick={async()=>{
     lock(true);notify("");
     try{await collect(p);notify((state.speciesOwned.has(p.ids[0])?"Added print · ":"★ New species · ")+p.name+(watch?" saved to Main.":" added to the sample."))}
     catch(e){notify(e instanceof Error?e.message:"Unable to save card.")}
     finally{lock(false)}
    }}>+ Add to binder</button>}
    {!have&&<Alerts p={p} watch={watch}/>}
    {(!have||want)&&<button disabled={busy||saving} aria-pressed={want} onClick={()=>track({wants:toggle(prefs.wants,p.id)})}>{want?"✓ Wanted":"+ Want"}</button>}
   </div>
  </article>
 }
 function exportWants(){
  const rows=prints.filter(p=>prefs.wants.includes(p.id)&&!state.owned.has(p.id));
  const body=rows.map(p=>[p.name,p.set,p.number,p.artist,"English"].map(v=>'"'+(/^[=+@-]/.test(v)?"'":"")+v.replace(/"/g,'""')+'"').join(","));
  const a=document.createElement("a");
  a.href=URL.createObjectURL(new Blob(["\uFEFFName,Set,Card Number,Artist,Language\r\n"+body.join("\r\n")],{type:"text/csv;charset=utf-8"}));
  a.download="Wanted-prints.csv";a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1500);
 }
 return <div ref={root} className={css.root+" "+(expanded?css.expanded:"")}>
 <header className={css.top}>
 <div><small>PIXELNATION  /  EMPORIA</small><h2>PixelDex</h2></div>
 <button aria-pressed={expanded} onClick={()=>expand(!expanded)}>{expanded?"Exit full screen":"Full screen"}</button>
 {exit&&<button onClick={exit}>← Collection</button>}
 </header>
 <p className={css.note}>Species images from <a href="https://github.com/PokeAPI/sprites">PokéAPI sprites</a>. Pokémon artwork belongs to its respective owners. Tap a silhouette to reveal its profile. Swipe the portrait to browse.</p>
 {notice&&<div role="status" className={css.celebrate}>{notice} <button onClick={()=>notify("")}>Dismiss</button></div>}
 <div className={css.stats}>
 {[[state.speciesOwned.size,"Species"],[state.owned.size,"English prints"],[state.langs.size,"Languages"],[state.complete,"Full families"]].map(([n,title])=><div key={title}><strong>{n}</strong>{title}</div>)}
 </div>
 <nav aria-label="Explore collection">{tabs.map(t=><button key={t} aria-pressed={tab===t} onClick={()=>go(t)}>{t}</button>)}</nav>
 {tab==="Hunts"?<>
 <Hunts {...shared}/>
 <div className={css.panel}>
 <h3>Scavenger hunts</h3><p>Progress comes from your collection. Duplicate copies count once. Families include all branches across generations.</p>
 <label>Custom species goal <input type="number" min={1} max={1025} key={prefs.target} defaultValue={prefs.target} disabled={busy||saving} onBlur={e=>{
 const n=Number(e.target.value);if(Number.isInteger(n)&&n>=1&&n<=1025&&n!==prefs.target)track({target:n});else e.target.value=String(prefs.target);
 }}/></label>
 <div className={css.goals}>{goals(state,prefs).map(g=><section key={g.title}><small>{g.count>=g.target?"✓ COMPLETE":"IN PROGRESS"}</small><h4>{g.title}</h4>
 <progress value={Math.min(g.count,g.target)} max={g.target}/><p>{g.count} / {g.target}</p></section>)}</div>
 <button onClick={()=>{hunt("kanto")}}>Find missing Kanto species →</button>
 </div>
 </>:<>
 <div className={css.tools}>
 <input type="search" placeholder={tab==="Artists"?"Search illustrators":tab==="Pokédex"?"Species or #":"Name, set or artist"} aria-label="Search guide" value={query} onChange={e=>{search(e.target.value);turn(0)}}/>
 <select aria-label="Show" value={filter} onChange={e=>{filterBy(e.target.value);turn(0);hide(false)}}>
 {(tab==="Pokédex"?["All","Owned","Missing","Starred"]:tab==="Artists"?["All","Following"]:["All","Wanted","Following"]).map(o=><option key={o} value={o}>{tab==="My binder"&&o==="All"?"Owned":o}</option>)}</select>
 {tab==="Pokédex"&&<>
 <select aria-label="Generation" value={generation} onChange={e=>chooseGen(e.target.value)}><option>All generations</option>{Array.from({length:9},(_,i)=><option key={i} value={i+1}>Gen {i+1}</option>)}</select>
 <select aria-label="Type" value={type} onChange={e=>chooseType(e.target.value)}><option>All types</option>{[...new Set(dex.flatMap(d=>d.types))].sort().map(t=><option key={t}>{t}</option>)}</select>
 <button onClick={()=>go("Pokédex")}>Clear filters</button></>}
 {tab==="Pokédex"&&<select aria-label="Region" value={region} onChange={e=>restrict(e.target.value)}>{["All regions",...new Set(dex.map(p=>p.region))].map(r=><option key={r}>{r}</option>)}</select>}
 </div>
 {tab==="Pokédex"&&<>
 <Compare want={id=>track({wants:toggle(prefs.wants,id)})} owned={state.owned} wants={prefs.wants} saved={prefs.pairs} busy={busy||saving} guest={!exit}
 save={pairs=>track({pairs})} missing={n=>{
 go("Pokédex");select(n);hide(true);
 requestAnimationFrame(()=>checklist.current?.scrollIntoView({block:"start"}));
 }} id={id} initial={start?.compare} linked={!!start?.species} open={n=>{go("Pokédex");select(n)}}/>
 <PixelDex state={state} results={results} id={id} select={n=>{select(n);turn(0)}} region={region} hunt={hunt} nearby={nearby} reset={JSON.stringify([query,type,generation,region,filter])}/>
 <section className={css.hero}>
 <div><small>FIELD DATA · {profile.name}</small><p className={css.types}>{profile.types.join(" / ")} · {profile.height} m · {profile.weight} kg</p>
 <p className={css.types}>Abilities · {profile.abilities.join(", ")}</p>
 <button disabled={busy||saving} aria-pressed={prefs.stars.includes(id)} onClick={()=>track({stars:toggle(prefs.stars,id)})}>{prefs.stars.includes(id)?"★ Starred":"☆ Star species"}</button></div>
 <div><small>EVOLUTION FAMILY</small>
 <div className={css.tools+" "+css.family}>{family.map(p=><button key={p.id} aria-pressed={id===p.id} onClick={()=>open(p.id)}><img loading="lazy" referrerPolicy="no-referrer" alt="" src={"https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/"+p.id+".png"}/>{state.speciesOwned.has(p.id)?"✓ ":""}{p.name}</button>)}</div>
 <p>{profile.parent?"Evolves from "+dex[profile.parent-1].name+". ":""}{family.filter(p=>p.parent===id).length>0?"Evolves into "+family.filter(p=>p.parent===id).map(p=>p.name).join(", ")+".":family.length===1?"No known evolutions.":"Final evolution."}</p>
 <p>{target.length>0&&<>The earliest {profile.name} card in this guide is from {target.at(-1)?.set} ({target.at(-1)?.date.slice(0,4)}). {new Set(target.map(p=>p.artist).filter(Boolean)).size} artist credits appear across its printings.</>}</p>
 <p>{state.byDex.get(id)?.reduce((n,c)=>n+c.qty,0)||0} copies in your collection</p>
 </div></section>
 <Notebook id={id}/><Passport id={id} {...shared}/>
 {state.byDex.has(id)&&<details><summary>View your copies across languages</summary>{state.byDex.get(id)!.map((c,i)=><p key={i}>{c.qty} × {c.name} · {c.set} {c.number} · {c.language||"Language unspecified"} · {c.finish} · {c.binder}</p>)}</details>}
 </>}
 {tab==="My binder"&&<Album {...shared}/>}
 {tab==="Artists"&&<>
 <div className={css.rail}>{choices.length?<>{choices.slice(0,size).map(a=><button key={a} aria-pressed={a===artist} onClick={()=>{focus(a);turn(0)}}>{a}</button>)}{choices.length>size&&<button onClick={()=>more(size+40)}>Show more</button>}</>:<p>No matching illustrators.</p>}</div>
 <div className={css.panel}><small>ILLUSTRATOR</small><h3>{artist}</h3>
 <p>{new Set(target.map(p=>p.setId)).size} sets · {target.at(-1)?.date.slice(0,4)} – {target[0]?.date.slice(0,4)} in this catalog</p>
 <button disabled={busy||saving} aria-pressed={prefs.artists.includes(artist)} onClick={()=>track({artists:toggle(prefs.artists,artist)})}>{prefs.artists.includes(artist)?"✓ Following":"+ Follow artist"}</button></div></>}
 <div ref={checklist} style={{scrollMarginTop:95}} className={css.tools}>
 {tab==="Pokédex"&&missing&&<small>Missing prints · {profile.name}</small>}
 <strong>{count} / {target.length} English prints owned</strong>
 {tab!=="My binder"&&<button aria-pressed={missing} onClick={()=>{hide(!missing);turn(0)}}>Missing only</button>}
 <button aria-pressed={art} onClick={()=>display(!art)}>{art?"Hide artwork":"Load online artwork"}</button>
 {tab==="My binder"&&<button disabled={!prefs.wants.length} onClick={exportWants}>Export want list</button>}</div>
 <p className={css.note}>Only English copies with matching name, set and card number fill these slots. {state.unresolved} collection entries count toward species only. Artwork loads from external card image hosts when enabled.</p>
 <div className={css.grid}>{shown.slice(currentPage*9,currentPage*9+9).map(renderCard)}</div>
 {!shown.length?<p>No matching prints in this view.</p>:<div className={css.tools}><button disabled={!currentPage} onClick={()=>turn(currentPage-1)}>← Previous</button>Page {currentPage+1} of {Math.ceil(shown.length/9)}<button disabled={(currentPage+1)*9>=shown.length} onClick={()=>turn(currentPage+1)}>Next →</button></div>}
 </>}
 <footer>{number(dex.length)} species · {number(prints.length)} English Pokémon cards · {setCount} sets · {artists.length} credited artists. Catalog snapshot from <a href="https://github.com/PokeAPI/pokeapi">PokéAPI</a> and <a href="https://github.com/PokemonTCG/pokemon-tcg-data">Pokémon TCG data</a>. International lists use <a href="https://tcgdex.dev">TCGdex</a>. Wants and follows alone do not send alerts.</footer>
 </div>
}
function Artwork({row}:{row:Print}){
 const [failed,fail]=useState(false);
 return failed?<strong>{label(row.ids[0])}</strong>:<img alt={row.name+" · "+row.set} src={row.url} referrerPolicy="no-referrer" loading="lazy" onError={()=>fail(true)}/>;
}
