"use client";
import {useMemo,useState} from "react";
import {prints} from "@/lib/discovery";
import {checklist,fold,type Card,type Catalog} from "@/lib/imports/hub";
import styles from "./hub.module.css";

const groups=new Map<string,{name:string;code:string;rows:Catalog[]}>();
for(const p of prints){
 if(!groups.has(p.setId))groups.set(p.setId,{name:p.set,code:p.code,rows:[]});
 groups.get(p.setId)!.rows.push({name:p.name,game:"Pokemon",setName:p.set,cardNumber:p.number});
}
const sets=[...groups].sort((a,b)=>a[1].name.localeCompare(b[1].name));

export default function Checklist({cards,download,watch}:{
 cards:Card[];
 download:(rows:Catalog[])=>void;
 watch:(row:Catalog)=>Promise<void>;
}){
 const [query,search]=useState(""),[id,select]=useState("");
 const [status,say]=useState(""),[saving,setSaving]=useState(false);
 const [limit,show]=useState(24);
 const matches=sets.filter(([key,s])=>fold([s.name,s.code,key,key==="base1"?"Base Set":""].join(" ")).includes(fold(query)));
 const set=groups.get(id);
 const {total,missing}=useMemo(()=>checklist(cards,set?.rows??[]),[cards,set]);
 function choose(next:string){select(next);say("");show(24)}
 async function add(row:Catalog){
  setSaving(true);
  try{await watch(row);say(row.name+" added to your private wishlist.")}
  catch(error){say(error instanceof Error?error.message:"Please try again.")}
  finally{setSaving(false)}
 }
 return <>
 <p>Progress covers only cards in this catalog. Some sets are incomplete. Languages and finishes count together across binders.</p>
 <fieldset disabled={saving}>
 <div className={styles.picker}>
 <input type="search" aria-label="Find a Pokémon set" placeholder="Search sets, e.g. Jungle" value={query} onChange={e=>{search(e.target.value);choose("")}}/>
 <select aria-label="Choose a set" value={id} onChange={e=>choose(e.target.value)}>
 <option value="">{matches.length?"Choose a set ("+matches.length+")":"No matching sets"}</option>
 {matches.map(([key,s])=><option key={key} value={key}>{s.name} · {s.code||key}</option>)}
 </select>
 </div>
 {!matches.length&&<button onClick={()=>search("")}>Show all sets</button>}
 {set&&total>0&&<>
 <h3>{set.name} · {total-missing.length} of {total} catalog cards owned</h3>
 <progress aria-label="Set completion" value={total-missing.length} max={total}/>
 <p>{missing.length?missing.length+" missing":"All catalog cards collected!"}</p>
 {missing.length>0&&<button onClick={()=>download(missing)}>Export missing cards</button>}
 <p className={styles.feedback} role="status">{status}</p>
 {missing.slice(0,limit).map((m,i)=><article key={i}><span>{m.name} · #{m.cardNumber}</span>
 <button onClick={()=>add(m)}>+ Wishlist</button></article>)}
 {limit<missing.length&&<button onClick={()=>show(limit+24)}>Show more missing cards</button>}
 </>}
 </fieldset>
 </>
}
