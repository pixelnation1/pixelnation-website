"use client";
import { useState } from "react";
import {
  CHANNELS, SERIES, SHOOT_MODES, PRODUCTION_CHECKS, PLATFORM_NOTES,
  conceptWithDraft, draftProduction, emptyProduction, seriesTemplate, productionMissing, handoffBlockers,
  batchGroups, masterFilename, jarvisBrief,
  type MediaItem, type Workspace, type ProductionKit, type Channel,
} from "@/lib/media/model";

const panel="min-w-0 rounded-2xl border border-card-border/60 bg-card/70 p-4 sm:p-6";
const input="mt-1 block min-w-0 w-full min-h-11 rounded-lg border border-card-border/60 bg-background px-3 py-2 text-sm text-foreground outline-none focus:border-accent-secondary";
const btn="inline-flex min-h-11 items-center justify-center rounded-lg border border-card-border px-3 py-2 text-sm font-semibold hover:border-accent-secondary disabled:opacity-50";
const primary=btn+" bg-accent text-background border-accent font-bold";
const channels:Record<Channel,string>={youtube:"YouTube",tiktok:"TikTok",facebook:"Facebook",googlebusiness:"Google Business"};
type SaveItem=(item:MediaItem)=>Promise<void>;

function TextField({label,value,onChange,max,rows=1}:{label:string;value:string;onChange:(s:string)=>void;max:number;rows?:number}){
  return <label className="block min-w-0 text-sm font-semibold">{label}{rows>1?<textarea className={input+" resize-y"} rows={rows} value={value} maxLength={max} onChange={e=>onChange(e.target.value)}/>:<input className={input} value={value} maxLength={max} onChange={e=>onChange(e.target.value)}/>}</label>;
}
function ClipboardBox({label,value,button="Copy",disabled=false}:{label:string;value:string;button?:string;disabled?:boolean}){
  const [message,setMessage]=useState("");
  return <div className="min-w-0"><label className="block text-sm font-semibold">{label}<textarea className={input+" resize-y"} rows={4} readOnly value={value}/></label><button className={btn+" mt-2"} disabled={disabled||!value} onClick={async()=>{try{await navigator.clipboard.writeText(value);setMessage("Copied.");}catch{setMessage("Select the text and copy manually.");}}}>{button}</button>{message&&<p role="status" className="mt-2 text-sm text-muted">{message}</p>}</div>;
}
function KitEditor({item,onSave,onEdit,onAdapt}:{item:MediaItem;onSave:SaveItem;onEdit:(draft:MediaItem)=>void;onAdapt:(item:MediaItem,kit:ProductionKit,channel:Channel)=>void}){
 const [kit,setKit]=useState<ProductionKit>(()=>item.production??emptyProduction());
 const [channel,setChannel]=useState<Channel>(item.channel);
 const [busy,setBusy]=useState(false);
 const [message,setMessage]=useState("");
 const [master,setMaster]=useState(item.asset);
 const [showBrief,setShowBrief]=useState(false);
 const template=seriesTemplate(item.series);
 const current:MediaItem={...item,production:kit,asset:master};
 const pending=conceptWithDraft(item,kit,master);
 const missing=productionMissing(current);
 function update<K extends keyof ProductionKit>(key:K,value:ProductionKit[K]){setKit(p=>({...p,[key]:value,...(key!=="batch"?{done:emptyProduction().done}:{})}));}
 async function save(review:boolean){
  setBusy(true);setMessage("");
  try{
   const stage=review||item.stage==="ready"?"review":item.stage;
   await onSave({...pending,production:kit,stage,approvedAt:null,...(item.stage==="ready"?{consent:false,factCheck:false}:{})});
   setMessage("Saved privately.");
  }catch(e){setMessage(e instanceof Error?e.message:"Save failed. Refresh the workspace and retry.");}
  finally{setBusy(false);}
 }
 const hasKit=!!item.production;
 return <div className="grid gap-4 lg:grid-cols-2">
  <section className={panel+" lg:col-span-2"}>
   <div className="flex flex-wrap items-start justify-between gap-3"><div className="min-w-0"><h3 className="break-words text-xl font-bold">{item.title}</h3><p className="text-sm text-muted">{item.date} · {channels[item.channel]} · {item.kind} · {SERIES.find(s=>s[0]===item.series)?.[1]??"Unassigned"}</p></div><button className={btn} disabled={busy} onClick={()=>onEdit(pending)}>Open concept / approval</button></div>
   <p className="mt-3 text-sm text-muted">Start from a series-specific draft, replace bracketed prompts with verified facts, and save privately. Existing approval is revoked if you resave an approved production kit.</p>
   <div className="mt-3 flex flex-wrap gap-2"><button className={primary} onClick={()=>{const generated=draftProduction(item);setKit(old=>({...old,done:emptyProduction().done,hook:old.hook||generated.hook,script:old.script||generated.script,shots:old.shots||generated.shots,cta:old.cta||generated.cta,captions:Object.fromEntries(CHANNELS.map(c=>[c,old.captions[c]||generated.captions[c]])) as ProductionKit["captions"]}));}}>Fill empty draft fields</button><button className={btn} onClick={()=>setShowBrief(x=>!x)}>{showBrief?"Hide Jarvis brief":"Jarvis brief"}</button></div>
   {pending!==item&&<div className="mt-3 flex flex-wrap items-center gap-3"><button className={primary} disabled={busy} onClick={()=>save(false)}>Save draft now</button><span className="text-sm text-muted">Unsaved production changes. Save before switching concepts or tabs.</span></div>}
   {message&&<p role="status" className="mt-2 text-sm">{message}</p>}
   {showBrief&&<div className="mt-4"><p className="mb-2 text-sm text-muted">Copy this draft-only prompt into your existing Jarvis conversation. Review it for private information first. No API call, credits or automatic publishing.</p><ClipboardBox label="Jarvis production brief" value={jarvisBrief({...item,production:kit})} button="Copy Jarvis brief"/></div>}
  </section>
  <section className={panel}>
   <h3 className="text-lg font-bold">Script & capture</h3>
   <div className="mt-3 grid gap-3">
    <label className="block min-w-0 text-sm font-semibold">Capture mode<select className={input} value={kit.mode} onChange={e=>update("mode",e.target.value as ProductionKit["mode"])}>{SHOOT_MODES.map(m=><option key={m}>{m}</option>)}</select></label>
    <TextField label="Batch session" value={kit.batch} onChange={s=>update("batch",s)} max={80}/>
    <p className="text-xs text-muted">Use a shared label such as “Jan 4 bench filming”. Estimate: {template.minutes} minutes per concept, adjustable in practice.</p>
    <TextField label="Opening hook" value={kit.hook} onChange={s=>update("hook",s)} max={280}/>
    <TextField label="Script / storyboard" value={kit.script} onChange={s=>update("script",s)} max={4000} rows={7}/>
    <TextField label="Shot list" value={kit.shots} onChange={s=>update("shots",s)} max={2500} rows={4}/>
    <TextField label="Single CTA" value={kit.cta} onChange={s=>update("cta",s)} max={250}/>
    <p className="text-sm text-muted">{template.rights}</p>
   </div>
  </section>
  <section className={panel}>
   <h3 className="text-lg font-bold">Asset references</h3>
   <p className="mt-2 text-sm text-muted">Keep files in your existing storage. Record filenames or private references only; no uploads, secrets, customer records or public sharing links.</p>
   <div className="mt-3 grid gap-3">
    <TextField label="Source footage / photo reference" value={kit.rawRef} onChange={s=>update("rawRef",s)} max={300}/>
    <TextField label="Clean master reference" value={master} onChange={s=>{setMaster(s);setKit(k=>({...k,done:emptyProduction().done}));}} max={500}/>
    <TextField label="Thumbnail / cover reference" value={kit.thumbnailRef} onChange={s=>update("thumbnailRef",s)} max={300}/>
    <TextField label="Caption / subtitle file reference" value={kit.captionsRef} onChange={s=>update("captionsRef",s)} max={300}/>
    <ClipboardBox label="Suggested master filename" value={masterFilename(item)} button="Copy filename"/>
    <div className="rounded-lg bg-background/70 p-3 text-sm text-muted">Faceless workflow: overhead or hands-only footage → original narration or silent text → clean master → captioned platform versions. Do not use music or imagery without documented rights.</div>
   </div>
  </section>
  <section className={panel}>
   <h3 className="text-lg font-bold">Cross-platform copy</h3>
   <p className="mt-2 text-sm text-muted">Each version is a draft. Only this concept&apos;s designated channel qualifies for distribution; create a separate calendar concept and review each additional channel.</p>
   <label className="mt-3 block text-sm font-semibold">Adaptation channel<select className={input} value={channel} onChange={e=>setChannel(e.target.value as Channel)}>{CHANNELS.map(c=><option value={c} key={c}>{channels[c]}{c===item.channel?" (scheduled concept)":""}</option>)}</select></label>
   <p className="mt-2 text-sm text-muted">{PLATFORM_NOTES[channel]}</p>
   <div className="mt-3"><TextField label={channels[channel]+" draft copy"} value={kit.captions[channel]} onChange={s=>setKit(k=>({...k,captions:{...k.captions,[channel]:s},done:emptyProduction().done}))} max={1500} rows={7}/></div><button className={btn+" mt-3"} disabled={channel===item.channel||!kit.captions[channel].trim()} onClick={()=>onAdapt(current,kit,channel)}>Create separate adaptation draft</button><p className="mt-2 text-xs text-muted">Opens a new private calendar idea with this version copied; check date, rights and approval separately.</p>
  </section>
  <section className={panel}>
   <h3 className="text-lg font-bold">Production review</h3>
   <p className="mt-2 text-sm text-muted">Check only work you have actually completed. Rights, consent and fact approval remain in the concept editor.</p>
   <div className="mt-4 grid gap-3">{PRODUCTION_CHECKS.map(([key,label])=><label key={key} className="flex min-h-11 items-start gap-3 rounded-lg border border-white/10 p-3 text-sm"><input type="checkbox" className="mt-1 shrink-0" checked={kit.done[key]} onChange={e=>setKit(k=>({...k,done:{...k.done,[key]:e.target.checked}}))}/>{label}</label>)}</div>
   <p className="mt-4 text-sm font-semibold">{missing.length?missing.length+" production requirements remaining":"Production checklist complete; owner approval still required."}</p>
   {missing.length>0&&<ul className="mt-2 list-disc space-y-1 pl-5 text-xs text-muted">{missing.map(m=><li key={m}>{m}</li>)}</ul>}
  </section>
  <div className={panel+" lg:col-span-2"}><p className="mb-3 text-sm text-muted">{hasKit?"Saved kit exists.":"No kit saved yet."} {item.stage==="ready"?"Saving returns the concept to rights review.":"Saving never schedules or publishes content."}</p><div className="flex flex-wrap gap-2"><button className={primary} disabled={busy} onClick={()=>save(false)}>{busy?"Saving…":"Save production draft"}</button><button className={btn} disabled={busy||missing.length>0||!master.trim()} onClick={()=>save(true)}>Save & send to rights review</button></div>{message&&<p role="alert" className="mt-3 text-sm">{message}</p>}</div>
 </div>;
}
function Distribution({item,w,onEdit}:{item:MediaItem;w:Workspace;onEdit:()=>void}){
 const [liveChecked,setLiveChecked]=useState(false);
 const blockers=handoffBlockers(item,w);
 const unlocked=blockers.length===0&&liveChecked;
 return <section className={panel}><h3 className="text-xl font-bold">Approval-controlled Buffer handoff</h3><p className="mt-2 text-sm text-muted">No web API token or auto-scheduler. The current Buffer queue is authoritative. This tool only prepares the saved, approved caption for manual scheduling.</p>
 <div className="mt-4 rounded-xl border border-white/10 p-4"><p className="font-semibold break-words">{item.title}</p><p className="text-sm text-muted">{item.date} · {item.time} Central · {channels[item.channel]}</p><p className="mt-2 text-sm">{blockers.length?"Not eligible for distribution":"Saved version has passed the editorial gates."}</p>{blockers.length>0&&<ul className="mt-2 list-disc pl-5 text-sm text-muted">{blockers.map(b=><li key={b}>{b}</li>)}</ul>}</div>
 <div className="mt-3 flex flex-wrap gap-2"><a className={btn} href="https://publish.buffer.com" target="_blank" rel="noreferrer">Open live Buffer ↗</a><button className={btn} onClick={onEdit}>Open concept / approval</button></div>
 <label className="mt-4 flex items-start gap-3 text-sm"><input type="checkbox" className="mt-1" checked={liveChecked} disabled={blockers.length>0} onChange={e=>setLiveChecked(e.target.checked)}/>I checked the current Buffer queue, destination, slot, asset and no duplicate; I will verify scheduling in Buffer.</label>
 {unlocked?<div className="mt-4 grid gap-3"><ClipboardBox label="Approved channel caption" value={item.production!.captions[item.channel]} button="Copy approved caption"/><p className="break-all text-sm text-muted">Private master reference: {item.asset}. Select this file manually in Buffer. Do not paste internal references into the post.</p></div>:<p className="mt-4 text-sm text-muted">Copy remains locked until all eligibility checks and the live-queue confirmation are complete.</p>}
 </section>;
}
export function ProductionStudio({workspace,onSave,onEdit,onAdapt}:{workspace:Workspace;onSave:SaveItem;onEdit:(i:MediaItem)=>void;onAdapt:(item:MediaItem,kit:ProductionKit,channel:Channel)=>void}){
 const [view,setView]=useState<"editor"|"batch"|"distribution">("editor");
 const [selected,setSelected]=useState(workspace.items[0]?.id??"");
 const [search,setSearch]=useState("");
 const [month,setMonth]=useState("2027-01");
 const filtered=workspace.items.filter(i=>(!month||i.date.startsWith(month))&&(!search||i.title.toLowerCase().includes(search.toLowerCase())||i.production?.batch.toLowerCase().includes(search.toLowerCase())));
 const item=workspace.items.find(i=>i.id===selected)??workspace.items[0];
 const groups=batchGroups(filtered);
 return <section className="mt-5 space-y-4">
  <div className={panel}><h2 className="text-2xl font-black">Content Production Studio</h2><p className="mt-2 text-sm text-muted">Build one clean original master, then adapt it to each channel. Drafts stay private and nothing is automatically published.</p><div className="mt-4 flex flex-wrap gap-2">{([["editor","Script & assets"],["batch","Batch board"],["distribution","Buffer handoff"]] as const).map(([v,label])=><button className={view===v?primary:btn} key={v} aria-pressed={view===v} onClick={()=>setView(v)}>{label}</button>)}</div>
  <div className="mt-4 grid min-w-0 gap-3 sm:grid-cols-2"><label className="block min-w-0 text-sm font-semibold">Production month<input className={input} type="month" value={month} onChange={e=>setMonth(e.target.value)}/></label><label className="block min-w-0 text-sm font-semibold">Search concept or batch<input className={input} value={search} onChange={e=>setSearch(e.target.value)}/></label></div>
  {view!=="batch"&&<label className="mt-3 block min-w-0 text-sm font-semibold">Production concept<select className={input} value={item?.id??""} onChange={e=>setSelected(e.target.value)}>{item&&!filtered.some(i=>i.id===item.id)&&<option value={item.id}>{item.title}</option>}{filtered.map(i=><option key={i.id} value={i.id}>{i.date} · {i.title}</option>)}</select></label>}
  </div>
  {view==="batch"?<div className="space-y-3"><div className={panel}><h3 className="text-lg font-bold">Batch workboard</h3><p className="text-sm text-muted">Group concepts by entering a shared batch session in a saved kit. Estimates are planning minutes, not tracked time.</p></div>{groups.map(g=><details key={g.name} className={panel} open={g.name!=="Unbatched"}><summary className="cursor-pointer break-words font-bold">{g.name} · {g.items.length} concepts</summary><p className="mt-2 text-sm text-muted">~{g.minutes} capture minutes · {g.captured} captured · {g.edited} edited · {g.ready} approved</p><div className="mt-3 divide-y divide-white/10">{g.items.map(i=><div key={i.id} className="flex flex-wrap items-center gap-2 py-3"><div className="min-w-0 flex-1"><p className="break-words text-sm font-medium">{i.title}</p><p className="text-xs text-muted">{i.date} · {i.stage}</p></div><button className={btn} onClick={()=>{setSelected(i.id);setView("editor")}}>Open kit</button></div>)}</div></details>)}{!groups.length&&<p className={panel}>No matching concepts.</p>}</div>:item?(view==="editor"?<KitEditor key={item.id+":"+workspace.revision} item={item} onSave={onSave} onEdit={onEdit} onAdapt={onAdapt}/>:<Distribution key={item.id+":"+workspace.revision} item={item} w={workspace} onEdit={()=>onEdit(item)}/>):<p className={panel}>Create a concept in the calendar to start production.</p>}
 </section>;
}
