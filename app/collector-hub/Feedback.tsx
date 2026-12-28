"use client";
import {useState,useRef} from "react";

export default function Feedback(){
 const [busy,lock]=useState(false),[status,say]=useState(""),[sent,done]=useState(false);
 const attempt=useRef({key:"",id:""});
 const field="mt-1 block w-full min-w-0 rounded-lg border border-slate-500 bg-slate-950 p-3 text-white";
 return <section className="my-8 rounded-2xl border border-slate-600 bg-slate-900 p-5 text-white">
 <details>
 <summary className="cursor-pointer py-3 text-lg font-bold text-teal-200">Beta feedback &amp; feature requests</summary>
 {sent?<p role="status">Thanks for helping improve Collector Hub. We received your feedback.</p>:
 <form className="mt-4 grid gap-4" onSubmit={async e=>{
 e.preventDefault();if(busy)return;
 const data=new FormData(e.currentTarget);
 const payload={name:data.get("name"),email:data.get("email"),phone:data.get("phone"),service:"General Question",preferredContact:"Email",smsConsent:false,contactWebsite:data.get("contactWebsite"),description:"[Collector Hub beta · "+data.get("kind")+"] "+data.get("message")};
 if(String(data.get("message")).trim().length<10){say("Please provide at least 10 characters of feedback.");return}
 lock(true);say("");
 try{
 const key=JSON.stringify(payload);
 if(attempt.current.key!==key)attempt.current={key,id:crypto.randomUUID()};
 const res=await fetch("/api/contact",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({...payload,inquiryId:attempt.current.id})});
 const result=await res.json();
 if(res.ok&&result.ok)done(true);else say(result.error||"Please try again later.");
 }catch{say("Unable to submit. Your feedback is still here. Please try again later.")}
 finally{lock(false)}
 }}>
 <label>Feedback type<select className={field} name="kind"><option>Feature request</option><option>Bug report</option><option>General feedback</option></select></label>
 <label>Your feedback<textarea className={field} name="message" rows={4} required minLength={10} maxLength={3500} placeholder="What would you change? Please leave out sign-in links and private account details."/></label>
 <label>Name<input className={field} name="name" autoComplete="name" required maxLength={120}/></label>
 <label>Email<input className={field} type="email" name="email" autoComplete="email" required maxLength={254}/></label>
 <label>US phone number<input className={field} type="tel" name="phone" autoComplete="tel" required maxLength={30}/></label>
 <input hidden tabIndex={-1} name="contactWebsite" autoComplete="off"/>
 <p className="text-sm text-slate-300">Sent privately to PixelNation. We’ll use email for follow-up. <a className="underline" href="/privacy-policy">Privacy policy</a></p>
 {status&&<p role="alert">{status}</p>}
 <button disabled={busy} className="rounded-lg bg-teal-200 px-5 py-3 font-bold text-slate-950">{busy?"Sending…":"Send beta feedback"}</button>
 </form>}
 </details>
 <div className="mt-3 flex flex-wrap gap-4 border-t border-slate-700 pt-4 text-sm text-teal-200 underline">
 <a href="/collector-hub-sign.pdf">Print in-store QR sign</a>
 <a href="/collector-hub-qr.png" download>Download QR code</a>
 <a href="/collector-hub-beta.jpg" download>Download share image</a>
 </div>
 </section>
}
