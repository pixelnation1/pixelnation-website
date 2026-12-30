"use client";
import Link from "next/link";
import Feedback from "./Feedback";
import styles from "./hub.module.css";
import dynamic from "next/dynamic";
import {useState} from "react";
const HuntDemo=dynamic(()=>import("./Hunt").then(m=>m.HuntDemo),{ssr:false,loading:()=> <p>Opening sample hunt…</p>});
const Demo=dynamic(()=>import("./album").then(m=>m.Demo),{ssr:false,loading:()=> <p>Opening binder…</p>});
const Preview=dynamic(()=>import("@/components/discovery/Preview"),{ssr:false,loading:()=> <p>Opening field guide…</p>});
export default function Guest({start}:{start?:import("@/lib/discovery/links").Start}){
 const [hunt,setHunt]=useState(false);
 const [album,open]=useState(false);
 const [show,toggle]=useState(!!start?.species);
 return <div className="mx-auto w-full max-w-6xl px-4 py-6 sm:py-10">
 <div className={styles.hero}>
 <div>
 <p className={styles.eyebrow}>PixelNation · Emporia, KS <span>Beta</span></p>
 <h1>Collector Hub</h1>
 <p>Build your binder, hunt down missing cards and discover local trades in Emporia.</p>
 <div className={styles.actions}>
 <Link href="/arcade">Play Card Arcade →</Link>
 <a href="/login?next=%2Fcollector-hub">Sign in or create an account</a>
 <button aria-expanded={album} aria-controls="sample" onClick={()=>{setHunt(false);toggle(false);open(!album);if(!album)requestAnimationFrame(()=>document.getElementById("sample")?.scrollIntoView())}}>{album?"Close binder":"Try a sample binder"}</button>
 <button aria-expanded={show} aria-controls="sample" onClick={()=>{setHunt(false);open(false);toggle(!show);if(!show)requestAnimationFrame(()=>document.getElementById("sample")?.scrollIntoView())}}>{show?"Close preview":"Open PixelDex"}</button>
 <button aria-expanded={hunt} aria-controls="sample" onClick={()=>{toggle(false);open(false);setHunt(!hunt);if(!hunt)requestAnimationFrame(()=>document.getElementById("sample")?.scrollIntoView())}}>{hunt?"Close hunt":"Try a card hunt"}</button>
 </div>
 <small>Sign in by email to save your collection. Try the sample without an account. PixelDex loads species images from GitHub.</small>
 </div>
 <div className="min-w-0">
 <img src="/collector-hub-beta.jpg" width="1200" height="630" className="w-full rounded-2xl border border-indigo-400/30" alt="Pixel art dragon on a stack of trading cards"/>
 <button className="mt-3 flex min-h-14 w-full items-center justify-between rounded-xl border border-teal-300/40 bg-teal-300/10 px-4 text-left font-bold text-teal-200" onClick={()=>{setHunt(false);open(false);toggle(true);requestAnimationFrame(()=>document.getElementById("sample")?.scrollIntoView())}}>Explore 1,025 Pokémon in PixelDex <span aria-hidden="true">→</span></button>
 </div>
 </div>
 <div id="sample" style={{scrollMarginTop:90}}>
 {hunt?<HuntDemo close={()=>setHunt(false)}/>:album?<Demo exit={()=>open(false)}/>:show?<Preview start={start}/>:<ol className="my-6 grid gap-4 md:grid-cols-3">{[
 ["01 · Bring your collection","Import TCGplayer CSV or Excel, or add cards individually. Save private binders and track duplicates."],
 ["02 · Find the gaps","Browse the Pokédex and international checklists. Star your favorites and build custom hunts."],
 ["03 · Trade locally","Adults can opt in to a members-only board. Choose which cards to list and request a meeting in the store."]].map(([title,body])=><li key={title} className="rounded-2xl border border-accent/25 p-5"><h2 className="font-bold text-accent">{title}</h2><p className="mt-2 text-muted">{body}</p></li>)}</ol>}</div>
 <section className="my-8 rounded-2xl border border-teal-200/25 bg-teal-300/5 p-6">
 <h2 className="text-2xl font-bold">Ready to save your collection?</h2>
 <p className="my-3 text-muted">Sample changes reset when you leave. Your account starts with a private binder.</p>
 <a className="inline-block rounded-xl bg-teal-200 px-5 py-3 font-bold text-slate-950" href="/login?next=%2Fcollector-hub">Create my account or sign in →</a></section>
 <Feedback/>
 </div>
}
