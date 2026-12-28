"use client";
import dynamic from "next/dynamic";
import {useState} from "react";
const Preview=dynamic(()=>import("@/components/discovery/Preview"),{ssr:false,loading:()=> <p>Opening field guide…</p>});
export default function Guest(){
 const [show,toggle]=useState(false);
 return <div className="mx-auto w-full max-w-6xl px-4 py-12 sm:py-20">
 <div className="rounded-3xl border border-accent/25 bg-gradient-to-br from-cyan-950 via-slate-950 to-slate-900 p-6 text-white sm:p-12">
 <p className="text-xs font-bold uppercase tracking-[.2em] text-cyan-300">PixelNation · Emporia, KS</p>
 <h1 className="mt-4 text-4xl font-bold tracking-tight sm:text-6xl">Collector Hub</h1>
 <p className="my-6 max-w-xl text-lg leading-relaxed text-slate-200">Find the cards missing from your binder. See who has them nearby and plan a trade at PixelNation.</p>
 <div className="flex flex-wrap gap-3">
 <a href="/login?next=%2Fcollector-hub" className="rounded-xl bg-cyan-300 px-5 py-3 font-bold text-slate-950">Sign in or create an account</a>
 <button className="rounded-xl border border-slate-500 px-5 py-3" aria-expanded={show} onClick={()=>toggle(!show)}>{show?"Close preview":"Try a sample binder"}</button>
 </div><p className="mt-4 text-sm text-slate-300">Use your PixelNation email link. No TCGKingdoms account needed.</p>
 </div>
 {show?<Preview/>:<ol className="my-6 grid gap-4 md:grid-cols-3">{[
 ["01 · Bring your collection","Import TCGplayer CSV or Excel, or add cards individually. Save private binders and track duplicates."],
 ["02 · Find the gaps","Browse the Pokédex and international checklists. Star your favorites and build custom hunts."],
 ["03 · Trade locally","Adults can opt in to a members-only board. Choose which cards to list and request a meeting in the store."]].map(([title,body])=><li key={title} className="rounded-2xl border border-accent/25 p-5"><h2 className="font-bold text-accent">{title}</h2><p className="mt-2 text-muted">{body}</p></li>)}</ol>}
 </div>
}
