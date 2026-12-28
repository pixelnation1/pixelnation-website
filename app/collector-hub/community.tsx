"use client";
import {useState} from "react";
import {type Card,parseHub} from "@/lib/imports/hub";
import {readCsv} from "@/lib/imports/tcgplayer";
import {type Board,type Stock,describe,face,matches,rpc} from "./data";
const notes=["Can we meet at PixelNation?","Please check the condition.","Can you suggest another time?","That works for me.","I need to reschedule.","Thank you!"];
export default function Community({b,refresh,cards,username,admin}:{b:Board;refresh:(v:Board)=>void;cards:Card[];username:string;admin:boolean}){
 const [busy,lock]=useState(false),[status,say]=useState(""),[choice,choose]=useState(""),[search,find]=useState(""),[when,time]=useState(""),[note,msg]=useState(notes[0]),[member,filter]=useState("");
 const mine=b.posts.filter(p=>p.handle===b.me),wants=mine.filter(p=>p.kind==="want"),offers=mine.filter(p=>p.kind==="offer"&&p.listed);
 const marked=cards.filter(c=>c.trade),people=b.people;
 const name=(h:string)=>people.find(p=>p.handle===h)?.name||"Former member";
 const hits=b.stock.filter(c=>c.qty>0&&wants.some(w=>matches(w.card,c)&&(w.price==null||!!c.price&&Number(c.price)<=w.price)));
 const other=b.posts.filter(p=>p.handle!==b.me&&p.listed&&(!member||member===p.handle)&&describe(p.card).toLowerCase().includes(search.toLowerCase()));
 const want=(h:string)=>b.posts.some(w=>w.kind==="want"&&w.handle===h&&offers.some(o=>matches(w.card,o.card)));
 const chosen=offers.find(o=>o.id===choice)?.id||offers[0]?.id;
 const suggestions=b.visible&&!b.blocked?other.flatMap(post=>{
  if(post.kind!=="offer"||!wants.some(w=>matches(w.card,post.card)))return [];
  const counter=offers.find(o=>b.posts.some(w=>w.listed&&w.handle===post.handle&&w.kind==="want"&&matches(w.card,o.card)));
  return [{post,counter}];
 }).sort((a,b)=>Number(!!b.counter)-Number(!!a.counter)):[];
 async function act(action:string,payload:object={}){
 lock(true);say("");
 try{refresh(await rpc(action,payload));say("Updated.");}catch(e){say((e as Error).message)}finally{lock(false)}
 }
 async function stock(file:File){
 lock(true);
 try{
 if(file.size>2e6)throw Error("Use a CSV under 2 MB.");
 const text=await file.text(),{headers,rows}=readCsv(text);
 const col=headers.findIndex(h=>h.toLowerCase().replaceAll(" ","")==="squarevariationid");
 const items:Stock[]=parseHub(text,"Stock","Pokemon").map((c,i)=>({...face(c),price:c.price,qty:c.qty,variation:rows[i][col]||""}));
 const links=items.map(i=>i.variation).filter(Boolean);if(new Set(links).size!==links.length)throw Error("Use each variation only once.");
 if(items.length>2000)throw Error("Upload at most 2,000 entries.");
 if(confirm("Replace the shared inventory snapshot with "+items.length+" entries?"))await act("stock",{items});
 }catch(e){say((e as Error).message)}finally{lock(false)}
 }
 async function sync(){
 lock(true);
 try{const r=await fetch("/api/collector",{method:"POST",headers:{"X-Collector":"stock"}});const result=await r.json();if(!r.ok)throw Error(result.error);refresh(await rpc("board"));say("Square updated "+result.count+" stock counts.");}
 catch(e){say((e as Error).message)}finally{lock(false)}
 }
 const pick=<label>My offer <select value={chosen||""} onChange={e=>choose(e.target.value)}>{offers.length?offers.map(o=><option key={o.id} value={o.id}>{describe(o.card)}</option>):<option>List a card first</option>}</select></label>;
 return <fieldset disabled={busy}>
 <div className="sticky top-20 z-10 rounded-xl bg-slate-950 p-2"><button onClick={()=>act("board")}>Refresh</button><span role="status">{busy?"Updating…":status}</span></div>
 <section><h3>Wishlist & store matches</h3>
 <p>{hits.length} matching store entries · {wants.length} saved wants. Add cards from the guide, set checklist or manual entry. Price limits stay private.</p>
 {wants.map(w=><article key={w.id}><span>{describe(w.card)} {w.price!=null&&" · Up to $"+w.price} · {w.listed?"Listed":"Private"}</span>
 <div>{b.visible&&<button onClick={()=>act("post",{kind:"want",card:w.card,listed:!w.listed})}>{w.listed?"Make private":"Share want"}</button>}<button onClick={()=>act("remove",{id:w.id})}>Remove</button></div></article>)}
 <details open={!!hits.length}><summary>PixelNation inventory · {b.stock.filter(c=>c.qty>0).length} in stock</summary>
 <p>{b.stockDate?"Last updated "+new Date(b.stockDate).toLocaleString():"No inventory has been published yet."} Confirm availability before traveling.</p>
 {[...hits,...b.stock.filter(c=>c.qty>0&&!hits.includes(c))].map((c,i)=><article key={i}><span>{hits.includes(c)?"★ Match · ":""}{describe(c)} · {c.qty} available {c.price&&" · $"+c.price}</span><a href="/contact">Ask about pickup</a></article>)}</details></section>
 {b.blocked?<p>Trading access is restricted. Contact the store.</p>:!b.visible?<section><h3>Join the Emporia trade board</h3>
 <p>For adults 18 and older. Other participants can see your display name ({username}), completed trade count and cards you choose to share. Keep personal information out of listings. Meet inside PixelNation only.</p>
 <button onClick={()=>act("join",{adult:true})}>I’m 18+ · Join the board</button></section>:<>
 <section><h3>My trade listings</h3><p>Mark cards in your binder, then list individual copies here. Listings are independent of later binder edits. Remove them when no longer available.</p>
 {marked.map((c,i)=><article key={i}>{describe(c)}<button onClick={()=>act("post",{kind:"offer",card:face(c)})}>List one copy</button></article>)}
 {offers.map(o=><article key={o.id}><b>{describe(o.card)}</b><button onClick={()=>{if(confirm("Remove listing and cancel pending offers?"))void act("remove",{id:o.id})}}>Unlist</button></article>)}
 <button disabled={marked.length>50} onClick={()=>{if(confirm("Replace the visible showcase with these "+marked.length+" marked cards?"))void act("showcase",{cards:marked.map(face)})}}>Showcase marked cards (max 50)</button>
 <button onClick={()=>act("showcase",{cards:[]})}>Clear showcase</button>
 <button onClick={()=>{if(confirm("Hide your profile and listings and cancel unfinished trades?"))void act("hide")}}>Leave board</button>
 </section>
 <section><h3>Local collectors</h3>
 <div><select aria-label="Collector" value={member} onChange={e=>filter(e.target.value)}><option value="">All participants</option>{people.map(p=><option value={p.handle} key={p.handle}>{p.name} · {p.handle.slice(0,6)} · {p.completed} trades</option>)}</select>
 <input placeholder="Search trades" value={search} onChange={e=>find(e.target.value)}/></div>
 {people.filter(p=>p.handle===member).map(p=><div key={p.handle}>{p.cards.map((c,i)=><span key={i}>{describe(c)}</span>)}{p.handle!==b.me&&<button onClick={()=>{const reason=prompt("Reason for store staff");if(reason)void act("report",{handle:p.handle,reason})}}>Report collector</button>}</div>)}
 {suggestions.length>0&&<>
 <h3>Recommended for you</h3>
 <p>Based on your wishlist and available listings. Your private wants stay private. Review both cards before proposing.</p>
 {suggestions.slice(0,5).map(({post,counter})=><article key={post.id}>
 <span><b>{counter?"Two-way match":"Wishlist pick"}</b> · {name(post.handle)} offers {describe(post.card)}
 {counter&&<> · They want your {describe(counter.card)}</>}</span>
 {counter&&<button onClick={()=>{choose(counter.id);filter(post.handle);find("");msg("Your matching card is selected. Review the listing below.")}}>Select matching offer</button>}
 </article>)}
 </>}
 {pick}
 <p>One card per side. A mutual match means each collector has a card the other wants. Check versions and condition before accepting.</p>
 {!other.length&&<p>No matching listings yet.</p>}
 {other.map(p=><article key={p.id}><div><strong>{name(p.handle)} · {p.kind==="want"?"Wants":"Offers"}</strong>{describe(p.card)}
 {p.kind==="offer"&&wants.some(w=>matches(w.card,p.card))&&<b>{want(p.handle)?"Mutual match":"Wishlist match"}</b>}</div>
 {p.kind==="offer"&&<button disabled={!chosen} onClick={()=>act("propose",{give:chosen,take:p.id})}>Propose trade</button>}</article>)}</section></>}
 <section><h3>Offers & meetings</h3><p>Meeting requests use Emporia time and need both collectors and staff approval. No mail, payments or drop-offs. Update your own binder after the exchange.</p>
 <div>{pick}<label>Central time<input type="datetime-local" value={when} onChange={e=>time(e.target.value)}/></label>
 <select aria-label="Message" value={note} onChange={e=>msg(e.target.value)}>{notes.map(n=><option key={n}>{n}</option>)}</select></div>
 {!b.deals.length&&<p>No offers yet.</p>}
 {b.deals.map(d=>{
 const mine=d.sender===b.me||d.recipient===b.me;
 const send=(action:string)=>act(action,{id:d.id,version:d.updated,note,when,give:chosen});
 return <article key={d.id}><div><b>{d.phase.toUpperCase()} · {d.id.slice(0,8)}</b>{name(d.sender)} offers {describe(d.leftcard)} for {name(d.recipient)}’s {describe(d.rightcard)}
 {d.meeting&&<strong>{new Date(d.meeting).toLocaleString("en-US",{timeZone:"America/Chicago"})} CT</strong>}</div>
 {d.messages.map((m,i)=><p key={i}>{name(m.by)} · {m.note}</p>)}
 {!["cancelled","completed"].includes(d.phase)&&<div>
 {mine&&d.respond&&d.phase==="pending"&&<><button onClick={()=>send("accept")}>Accept & reserve</button><button disabled={!chosen} onClick={()=>send("counter")}>Counter with my selected card</button></>}
 {mine&&d.phase!=="pending"&&<button disabled={!when} onClick={()=>send("schedule")}>Suggest time</button>}
 {mine&&d.phase==="proposed"&&!d.proposed&&<button onClick={()=>send("confirm")}>Agree & request booking</button>}
 {mine&&<button onClick={()=>send("message")}>Send selected message</button>}
 {admin&&d.phase==="requested"&&<button onClick={()=>send("approve")}>Approve meeting</button>}
 {admin&&d.phase==="scheduled"&&<button onClick={()=>{if(confirm("Confirm both parties exchanged cards in store?"))void send("finish")}}>Complete in store</button>}
 <button onClick={()=>send("cancel")}>Decline / cancel</button></div>}
 </article>})}</section>
 {admin&&b.totals&&<section><h3>Store administration</h3><p>{b.totals.members} collector accounts · {b.totals.wants} wants · {b.totals.open} active trades</p>
 <p>Upload available singles using a TCGplayer CSV with name, quantity, set, number, price and optional Square Variation ID. Replaces the current list. Square refresh updates linked counts only.</p>
 <input type="file" accept=".csv" aria-label="Import store stock" onChange={e=>{const f=e.target.files?.[0];e.target.value="";if(f)void stock(f)}}/>
 <button onClick={sync}>Refresh Square quantities</button>
 <button onClick={()=>{if(confirm("Clear store inventory?"))void act("stock",{items:[]})}}>Clear stock</button>
 <h4>Most requested cards</h4><p>Requests from at least two collectors</p>{b.demand.map((x,i)=><p key={i}>{x.name} · {x.game} · {x.wanted} people</p>)}
 {b.restricted.map(x=><button key={x.handle} onClick={()=>act("moderate",{handle:x.handle,block:false})}>Restore {x.name}</button>)}
 <h4>Member reports</h4>{b.reports.map(r=><article key={r.id}>{name(r.handle)} · {r.reason}<button onClick={()=>act("moderate",{handle:r.handle,block:!r.blocked})}>{r.blocked?"Restore access":"Suspend trading"}</button><button onClick={()=>act("resolve",{id:r.id})}>Resolve</button></article>)}</section>}
 </fieldset>
}
