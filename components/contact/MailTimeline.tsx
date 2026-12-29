"use client"
import { MailPaperwork } from "./MailPaperwork"
import {useState} from "react"
type Progress={number:string;stage:number;status:string;inbound?:string;outbound?:string;events:{status:string;date:string}[]}
export function MailTimeline(){
 const [result,setResult]=useState<Progress>(),[busy,setBusy]=useState(false),[link,setLink]=useState(''),[error,setError]=useState('')
 return <form className="my-5 space-y-3 border-y border-card-border py-5" onSubmit={async e=>{
 e.preventDefault()
 const url=String(new FormData(e.currentTarget).get("link")).trim()
 setResult(undefined);setError('');setLink('')
 const token=/^https:\/\/www\.getrepairforge\.com\/portal\/([0-9a-f]{48})\/?$/.exec(url)?.[1]
 if(!token){setError("Paste the full private link from your mail-in confirmation.");return}
 setBusy(true)
 try{
 const r=await fetch('/api/mail-timeline',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({token}),cache:'no-store'})
 if(r.status===503){setError("The mail-in timeline is temporarily unavailable. Try again or open your original private link.");return}
 if(!r.ok)throw Error()
 setResult(await r.json());setLink(url)
 }catch{setError("Could not verify this link. Open your original portal or contact the shop.")}finally{setBusy(false)}
 }}>
 <label className="block text-sm font-semibold">Private mail-in repair link<input type="password" autoComplete="off" required name="link" className="mt-2 w-full rounded-lg border border-card-border bg-background p-3 text-base" placeholder="Paste your private link"/></label>
 <button disabled={busy} className="rounded-lg bg-accent px-4 py-3 font-bold text-background">{busy?'Checking…':'View mail-in timeline'}</button>
 {error&&<p role="alert">{error}</p>}
 {result&&<div role="status" className="space-y-3"><strong>{result.number} · {result.status}</strong><progress className="w-full" aria-label="Repair stage" value={result.stage} max={19}/>
 {result.inbound&&<p className="break-all">Inbound · {result.inbound}</p>}{result.outbound&&<p className="break-all">Return · {result.outbound}</p>}
 <ol className="space-y-2 border-l border-accent pl-3">{result.events.map((e,i)=><li key={i} className="text-sm">{e.date} · {e.status}</li>)}</ol>
 <MailPaperwork token={link.replace(/\/$/,"").split("/").pop()!} number={result.number}/>
 <a href={link} referrerPolicy="no-referrer" className="block underline">Open full repair portal</a></div>}
 </form>
}
