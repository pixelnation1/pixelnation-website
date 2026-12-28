"use client";
import {useMemo,useState} from "react";
import {fold,type Card} from "@/lib/imports/hub";
import {describe} from "./data";
import {buildHunt,type LibraryHunt,type Listings} from "./hunts";
import {languages} from "./catalog";
import Visit from "./Visit";
import {filePastFind,fileFind,cardId,emptyTrip,type Trip} from "./trip";
import css from "./hunt.module.css";

type Controls={file:(cards:Card[],visit:Trip)=>Promise<void>;trip:Trip;save:(next:Trip)=>Promise<void>;close:()=>void;refresh?:()=>Promise<void>;board?:()=>void;album?:()=>void;mark:(keys:string[])=>Promise<void>};
export default function Hunt({lib,board,controls}:{lib:LibraryHunt;board:Listings;controls:Controls}){
 const [visit,open]=useState(false);
 const {trip}=controls;
 const pinned=new Set(trip.items.map(i=>cardId(i.card)));
 const [tab,choose]=useState("All"),[query,search]=useState(""),[limit,show]=useState(12);
 const [busy,lock]=useState(false),[message,say]=useState("");
 const {rows,edition,have}=useMemo(()=>buildHunt(lib,board),[lib,board]);
 const tabs=["All","New","In store","For trade","Still looking"];
 const filters=rows.map(row=>[true,row.fresh,!!row.store.length,!!row.trades.length,!row.ids.length]);
 const filtered=rows.filter((r,i)=>filters[i][tabs.indexOf(tab)]&&fold(describe(r.card)).includes(fold(query)));
 const unread=rows.filter(r=>r.fresh).length;
 async function run(fn:()=>Promise<void>,done:string){
  say("");lock(true);
  try{await fn();say(done)}catch(e){say(e instanceof Error?e.message:"Please try again.")}
  finally{lock(false)}
 }
 return <section className={css.hunt}>
 <header><button disabled={busy} onClick={controls.close}>← Back</button><strong>{controls.refresh?"PRIVATE · MY COLLECTION":"DEMO · SAMPLE DATA ONLY"}</strong></header>
 <h2>My card hunt</h2>
 <p>{controls.refresh?"Your wishlist, wanted English prints and missing cards for your active set goal.":"Try a sample hunt. The cards, prices and listings below are fictional. Changes reset when you close this demo."}</p>
 <fieldset disabled={busy}>
 <div className={css.tools}><button aria-pressed={!visit} onClick={()=>open(false)}>Browse hunt</button><button aria-pressed={visit} onClick={()=>open(true)}>Store visit · {trip.items.length}</button></div>
 {!visit&&edition&&lib.goal&&<div className={css.goal}>
 <strong>{edition.name} · {languages[edition.lang]}</strong>
 <h3>{have>=lib.goal.count?"Goal reached!":(lib.goal.count-have)+" more to reach your goal"}</h3>
 <progress aria-label="Goal progress" value={Math.min(have,lib.goal.count)} max={lib.goal.count}/>
 <p>{have} owned · Target {lib.goal.count} · {edition.slots.length} catalog cards</p>
 {controls.album&&<button onClick={controls.album}>Open visual binder</button>}</div>}
 <div className={css.tools}>
 {controls.refresh&&<button onClick={()=>run(controls.refresh!,"Matches refreshed.")}>Refresh matches</button>}
 {!visit&&unread>0&&<button onClick={()=>run(()=>controls.mark([...new Set(rows.flatMap(r=>r.ids))]),"Current matches marked as seen.")}>Mark all seen ({unread})</button>}
 {controls.board&&<button onClick={controls.board}>Wishlist & local trades</button>}
 </div>
 {controls.refresh&&<p>{board.stockDate?"Store update · "+new Date(board.stockDate).toLocaleDateString():"No store inventory published yet."} {!board.visible&&"Trade matches require joining the adult trade board."} Matches update when you open or refresh this page.</p>}
 <p role="status">{busy?"Updating…":message}</p>
 {visit?<Visit cards={lib.cards} file={(id,copy,receipt)=>run(async()=>{
 const next=receipt?filePastFind(trip,lib.cards,receipt,id,copy):fileFind(trip,lib.cards,id,copy);
 await controls.file(next.cards,next.visit);
 },copy.name+" added to "+copy.binder+".")} trip={trip} rows={rows} guest={!controls.refresh} save={next=>run(()=>controls.save(next),"Visit updated.")}/>:<>
 <input aria-label="Search hunt" placeholder="Search name, game, set or number" type="search" value={query} onChange={e=>{search(e.target.value);show(12)}}/>
 <div className={css.tools}>{tabs.map((name,i)=><button key={name} aria-pressed={name===tab} onClick={()=>{choose(name);show(12)}}>{name} · {filters.filter(f=>f[i]).length}</button>)}</div>
 {!rows.length?<p>Add a wishlist item, mark a print as wanted in PixelDex or set a visual binder goal to get started.</p>:!filtered.length?<p>No cards match these filters.</p>:null}
 <div className={css.grid}>{filtered.slice(0,limit).map((r,i)=><article key={JSON.stringify(r.card)+i}>
 <small>{r.source}{r.fresh?" · NEW MATCH":""}</small><h3>{r.card.name}</h3>
 <p>{[r.card.game,r.card.set,r.card.number,r.card.language,r.card.finish,r.card.condition].filter(Boolean).join(" · ")}</p>
 {r.price!=null&&<p>Store limit ${r.price.toFixed(2)}</p>}
 {!r.ids.length&&<p>Still looking</p>}
 {r.store.map((c,j)=><div key={j}><b>In store · {c.qty} available {c.price?" · $"+c.price:""}</b><p>{describe(c)}</p></div>)}
 {r.store.length>0&&controls.refresh&&<a href="/contact">Ask about pickup →</a>}
 {r.trades.length>0&&<><b>For trade · {r.trades.length} listed</b><p>{describe(r.trades[0].card)}</p>
 {controls.board&&<button onClick={controls.board}>Review offers</button>}</>}
 <button className={css.pin} onClick={()=>{
 if(pinned.has(cardId(r.card))){open(true);return}
 void run(()=>controls.save({...trip,items:[...trip.items,{card:r.card,found:false,priority:false,paid:null}]}),r.card.name+" pinned for your visit.");
 }}>{pinned.has(cardId(r.card))?"✓ View in visit":"Pin for visit"}</button>
 </article>)}</div>
 {filtered.length>limit&&<button onClick={()=>show(limit+12)}>Show more cards</button>}
 </>}
 </fieldset>
 {controls.refresh?<p>Confirm stock and condition before traveling. Marking a match seen never lists or reserves a card.</p>:<a href="/login?next=%2Fcollector-hub">Sign in to build your hunt →</a>}
 </section>
}

export function HuntDemo({close}:{close:()=>void}){
 const [cards,setCards]=useState<Card[]>([]);
 const [trip,save]=useState(emptyTrip);
 const [seen,mark]=useState<string[]>([]);
 const sample=(name:string,number:string)=>({name,number,game:"Pokemon",language:"English",set:"Base",finish:"",condition:""});
 const board:Listings={me:"sample",visible:true,blocked:false,stockDate:"",stock:[{...sample("Pikachu","58"),qty:2,price:"4.50"}],posts:[
 ...[sample("Pikachu","58"),sample("Raichu","14"),sample("Venusaur","15")].map((card,i)=>({id:String(i),handle:"sample",card,kind:"want" as const,listed:false,price:null})),
 {id:"demo",handle:"other",card:sample("Raichu","14"),kind:"offer",listed:true,price:null}]};
 return <Hunt lib={{cards,seenMatches:seen}} board={board} controls={{trip,file:async (next,visit)=>{setCards(next);save(visit)},save:async next=>save(next),close,mark:async keys=>mark(keys)}}/>;
}
