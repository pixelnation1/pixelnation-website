"use client";
import {useMemo,useRef,useState,type CSSProperties} from "react";
import {dex,label,prints,type collection} from "../../lib/discovery";
import {story,locale} from "../../lib/discovery/field";
import {dex as identify,fold,gameKey} from "../../lib/imports/hub";
import {describe,type Board,type Face} from "../../app/collector-hub/data";
import css from "./pixel.module.css";

type Species=typeof dex[number];
type State=ReturnType<typeof collection>;
export type Nearby={load:()=>Promise<Board>;visit:()=>void};
const regions=[...new Set(dex.map(d=>d.region))];
const colors:Record<string,string>={grass:"#77e4a2",fire:"#ff9469",water:"#65bdff",electric:"#ffda65",ice:"#78f4ea",ghost:"#bd9aff",psychic:"#ff8bbc",fairy:"#ffa7df",bug:"#c7df75",steel:"#b8d1ea",rock:"#ddbb7d",dark:"#aaadcc",dragon:"#979aff",fighting:"#ff857e",poison:"#df8aff",flying:"#afd6ff",normal:"#dfdccc",ground:"#efb588"};
const source="https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/";
function Portrait({p,large=false,shiny=false,hidden=false}:{p:Species;large?:boolean;shiny?:boolean;hidden?:boolean}){
 const [failed,fail]=useState(0);
 const variant=shiny?"shiny/":"";
 const file=variant+p.id+".png";
 const urls=[source+(large?"other/official-artwork/":"")+file,source+(large?"":"other/official-artwork/")+file];
 return failed>=urls.length?<strong>{label(p.id)}</strong>:<img className={hidden?css.shadow:undefined} alt={(hidden?"Silhouette of ":shiny?"Shiny ":"")+p.name} width={large?475:96} height={large?475:96} loading={large?"eager":"lazy"} decoding="async" referrerPolicy="no-referrer" src={urls[failed]} onError={()=>fail(f=>f+1)}/>;
}
function achievements(s:State){
 const languages=new Map<number,Set<string>>(),shiny=new Set<number>();
 for(const [id,rows] of s.byDex)for(const c of rows){
  const lang=locale(c.language)||(/^(en|eng|english)$/.test(fold(c.language))?"en":"");
  if(!languages.has(id))languages.set(id,new Set());
  if(lang)languages.get(id)!.add(lang);
  if(/\bshiny\b/i.test(c.finish))shiny.add(id);
 }
 const credits=new Map<string,number>();
 for(const p of prints)if(p.artist)credits.set(p.artist,(credits.get(p.artist)||0)+1);
 return [
  ["Evolution family",s.complete,1],
  ["Every region",new Set([...s.speciesOwned].map(i=>dex[i-1].region)).size,regions.length],
  ["Pikachu prints",prints.filter(p=>p.ids.includes(25)&&s.owned.has(p.id)).length,25],
  ["Shiny trio",shiny.size,3],
  ["Artist collection",[...s.artists].filter(([a,n])=>n===credits.get(a)).length,1],
  ["One species, five languages",Math.max(0,...[...languages.values()].map(l=>l.size)),5],
  ["Original 151",[...s.speciesOwned].filter(i=>i<=151).length,151]
 ] as const;
}
function localIndex(board:Board|null){
 const rows=new Map<number,{kind:string;card:Face}[]>();
 function add(card:Face,kind:string){
  if(gameKey(card.game)!=="pokemon")return;
  const id=identify(card.name,card.game);if(!id)return;
  const list=rows.get(id)??[];list.push({kind,card});rows.set(id,list);
 }
 if(board){
  for(const item of board.stock)if(item.qty>0)add(item,"In store");
  if(board.visible&&!board.blocked)for(const p of board.posts)if(p.kind==="offer"&&p.listed&&p.handle!==board.me)add(p.card,"For trade");
 }
 return rows;
}
export function PixelDex({state,results,id,select,region,hunt,nearby,reset}:{
 state:State;results:Species[];id:number;select:(n:number)=>void;region:string;hunt:(r:string)=>void;nearby?:Nearby;reset:string;
}){
 const [view,layout]=useState("Grid"),[shiny,toggle]=useState(false);
 const [board,setBoard]=useState<Board|null>(null),[status,note]=useState("");
 const [stat,inspect]=useState(0);
 const touch=useRef<{x:number;y:number}|null>(null);
 const anchor=useRef<HTMLDivElement>(null);
 const [offset,page]=useState({reset,index:Math.max(0,Math.floor(results.findIndex(d=>d.id===id)/12))});
 const index=offset.reset===reset?Math.min(offset.index,Math.max(0,Math.ceil(results.length/12)-1)):0;
 const found=useMemo(()=>localIndex(board),[board]);
 const medals=useMemo(()=>achievements(state),[state]);
 const p=dex[id-1],owned=state.speciesOwned;
 const {labels,values,kind,fact}=useMemo(()=>story(id),[id]);
 const near=found.get(id)||[];
 const pos=results.findIndex(d=>d.id===id);
 const highlight=(n:number,focus=false)=>{
  select(n);const i=results.findIndex(d=>d.id===n);
  if(i>=0)page({reset,index:Math.floor(i/12)});
  if(focus)anchor.current?.scrollIntoView({block:"start"});
 };
 function step(delta:number){
  if(!results.length)return;
  const i=pos<0?(delta>0?0:results.length-1):(pos+delta+results.length)%results.length;
  highlight(results[i].id);
 }
 const regionName=region==="All regions"?p.region:region;
 const gaps=dex.filter(d=>d.region===regionName&&!owned.has(d.id)).sort((a,b)=>Number(found.has(b.id))-Number(found.has(a.id)));
 return <div className={css.dex} style={{"--tone":colors[p.types[0]]||"#94dfec"} as CSSProperties}>
 <details><summary>Regions & badges · {medals.filter(([,n,max])=>n>=max).length} of {medals.length} earned</summary>
 <div className={css.regions}>{regions.map(r=>{
  const group=dex.filter(d=>d.region===r),n=group.filter(d=>owned.has(d.id)).length;
  return <button key={r} onClick={()=>hunt(r)}>{r} · {n}/{group.length}<progress value={n} max={group.length}/>{n===group.length?"Complete":"Find missing"}</button>
 })}</div>
 <div className={css.regions}>{medals.map(([title,n,max])=><div key={title} data-won={n>=max}>{n>=max?"★ ":""}{title}<br/>{n} / {max}</div>)}</div>
 <p>Badges follow your current collection. Mark three different species with “Shiny” in Finish for Shiny trio. Artist completion uses the English catalog.</p></details>
 <div className={css.row}><b>{results.length} matches</b>{["Grid","List"].map(m=><button key={m} aria-pressed={view===m} onClick={()=>layout(m)}>{m}</button>)}</div>
 {results.length?<><div className={view==="Grid"?css.tiles:css.list}>
 {results.slice(index*12,index*12+12).map(d=><button key={d.id} aria-pressed={d.id===id} aria-label={label(d.id)+" "+d.name+(owned.has(d.id)?" owned":" missing")} onClick={()=>highlight(d.id,true)}>
 <small>{label(d.id)}</small><Portrait p={d} hidden={!owned.has(d.id)}/><b>{d.name}</b><span>{owned.has(d.id)?"✓ Owned":"Missing"}</span></button>)}</div>
 <div className={css.row}><button disabled={!index} onClick={()=>page({reset,index:index-1})}>Back 12</button>
 <span>{index+1} / {Math.ceil(results.length/12)}</span>
 <button disabled={(index+1)*12>=results.length} onClick={()=>page({reset,index:index+1})}>Next 12</button></div></>:<p>No matches. Clear the filters to see every species.</p>}
 <div data-profile ref={anchor} className={css.scan}>
 <div className={css.stage} onTouchStart={e=>{const t=e.touches[0];touch.current={x:t.clientX,y:t.clientY}}} onTouchEnd={e=>{
  const start=touch.current,t=e.changedTouches[0];touch.current=null;if(!start||!t)return;
  const dx=t.clientX-start.x;if(Math.abs(dx)>55&&Math.abs(dx)>Math.abs(t.clientY-start.y)*1.5)step(dx<0?1:-1)
 }}>
 <small>{label(id)} · {owned.has(id)?"COLLECTED":"DISCOVER"}</small>
 <Portrait key={id+":"+shiny} p={p} large shiny={shiny}/>
 <div className={css.row}><button aria-label="Previous species" disabled={!results.length} onClick={()=>step(-1)}>←</button>
 <button aria-pressed={shiny} onClick={()=>toggle(!shiny)}>{shiny?"Standard art":"✦ Shiny art"}</button>
 <button aria-label="Next species" disabled={!results.length} onClick={()=>step(1)}>→</button></div>
 </div>
 <div><small>PROFILE · GEN {p.generation} / {p.region.toUpperCase()}</small>
 <h3 aria-live="polite">{p.name}</h3><p>{kind} · {p.types.join(" / ")}</p>
 <div className={css.stats}>{labels.map((l,i)=><button key={l} aria-pressed={stat===i} onClick={()=>inspect(i)}><span>{l}</span><progress aria-label={l} value={values[i]} max={255}/><b>{values[i]}</b></button>)}</div>
 <p>{labels[stat]} · {values[stat]} of 255. {fact}</p></div>
 </div>
 <details open={!!board}><summary>Hunting in {regionName} · {gaps.length} missing</summary>
 {nearby?<div className={css.row}><button disabled={status==="Checking…"} onClick={async()=>{
  note("Checking…");try{setBoard(await nearby.load());note("")}catch{setBoard(null);note("Could not check local availability. Try again later.")}
 }}>Check local availability</button><button onClick={nearby.visit}>Wishlist & trades</button><span role="status">{status}</span></div>:
 <a href="/login?next=%2Fcollector-hub">Sign in for store and trade matches</a>}
 {board&&<><p>{board.stockDate?"Store inventory updated "+new Date(board.stockDate).toLocaleDateString():"Store inventory not published."} {!board.visible&&"Trade listings require board membership."}</p>
 <b>{p.name} · {near.length} local matches</b>{near.slice(0,8).map((r,i)=><p key={i}>{r.kind} · {describe(r.card)}</p>)}</>}
 <div className={css.row}>{gaps.slice(0,5).map(d=><button key={d.id} onClick={()=>{hunt(d.region);highlight(d.id,true)}}>{d.name}{found.has(d.id)?" · "+found.get(d.id)![0].kind:""}</button>)}</div>
 <p>Pick a species and choose a card below to add it to your want list.</p></details>
 </div>
}
