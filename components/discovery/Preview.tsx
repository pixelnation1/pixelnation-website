"use client";
import {useState} from "react";
import Explorer from "./Explorer";
import {defaults} from "../../lib/discovery";
import {parseHub} from "../../lib/imports/hub";
import {MAX_CSV_BYTES} from "../../lib/imports/tcgplayer";
import css from "./explorer.module.css";

const sample=parseHub("Name,Quantity,Set,Number,Language\nPikachu,2,Base,58/102,EN\nピカチュウ,1,Promo,001,JA\nBulbasaur,1,Base,44,EN\nIvysaur,1,Base,30,EN\nVenusaur,1,Base,15,EN\nRaichu,1,Base,14,EN","Sample","Pokemon");
export default function Preview({start}:{start?:import("../../lib/discovery/links").Start}){
 const [cards,setCards]=useState(sample),[prefs,setPrefs]=useState(defaults);
 const [status,say]=useState("Sample binder");
 return <main className={css.root}>
 <div className={css.panel}>
 <small>FIELD GUIDE PREVIEW · {status}</small>
 <p>Try the sample or open a TCGplayer CSV. This preview processes cards on your device. It resets when you refresh. Card artwork is optional. Species images load from GitHub.</p>
 <div className={css.tools}>
 <input type="file" aria-label="Open CSV" accept=".csv" onChange={async e=>{
 const file=e.target.files?.[0];e.target.value="";
 if(!file)return;
 try{
 if(file.size>MAX_CSV_BYTES)throw Error("Choose a CSV under 2 MB.");
 const next=parseHub(await file.text(),"Preview","Pokemon");
 setCards(next);setPrefs(defaults);say("Your CSV · "+next.length+" rows");
 }catch(error){say(error instanceof Error?error.message:"Cannot read file.")}
 }}/>
 <button onClick={()=>{setCards(sample);setPrefs(defaults);say("Sample binder")}}>Reset sample</button></div></div>
 <Explorer start={start} collect={async p=>setCards(rows=>[...rows,{game:"Pokemon",binder:"Preview",dex:p.ids[0],name:p.name,number:p.number,set:p.set,language:"English",qty:1,trade:false,condition:"",price:"",productId:"",rarity:p.rarity,finish:""}])} cards={cards} prefs={prefs} update={setPrefs}/>
 </main>
}
