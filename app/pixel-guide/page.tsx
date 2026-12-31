import {retail} from "@/lib/retail-rates";
import {readRates} from "@/lib/repairforge";
import Link from "next/link";
import { SITE } from "@/lib/site";
import { shopHoursAt } from "@/lib/shop-hours";
import { options, consoles } from "@/lib/repair-options";
import { inventory } from "@/lib/workshops/server";
import { scheduleFor, money, when } from "@/lib/workshops/catalog";

export const dynamic="force-dynamic";
export const metadata={title:"PixelNation shop guide",robots:{index:false}};
export default async function Guide(){
 const now=new Date();
 const hours=shopHoursAt(now);
 const [slots,rates]=await Promise.all([inventory().catch(()=>null),readRates()]);
 const future=slots?scheduleFor(slots.filter(x=>!x.draft&&!x.paused)).filter(s=>Date.parse(s.start)>now.getTime()):[];
 const rows=consoles.flatMap(model=>options("console-repair",model).map(o=>retail(o,model,rates)).filter(o=>typeof o.price==="number").map(o=>({model,...o})));
 return <main className="mx-auto max-w-3xl space-y-7 px-4 py-10 leading-relaxed">
 <header><p className="text-accent-secondary">EMPORIA · KANSAS</p><h1 className="text-4xl font-bold">PixelNation shop guide</h1>
 <p>Checked {now.toLocaleString("en-US",{timeZone:"America/Chicago"})} Central</p></header>
 <section><h2 className="text-2xl font-bold">Shop hours</h2><p>{hours.label}</p><p>{hours.holidayNote}</p>
 {SITE.businessHours.map(h=><p key={h.days}>{h.days} · {h.display}</p>)}<a href={SITE.phoneHref} className="underline">{SITE.phone}</a></section>
 <section><h2 className="text-2xl font-bold">Upcoming community workshops</h2>
 {future.length?future.map(s=><p className="border-b border-white/15 py-3" key={s.id}>{s.name} · {when(s)} · {money(s.cents)}</p>):<p>{slots?"No upcoming public dates listed.":"Schedule unavailable. Check directly with the shop."}</p>}
 <Link prefetch={false} className="block py-3 underline" href="/training/workshops">Check seats and register</Link></section>
 <section><h2 className="text-2xl font-bold">Console repair estimates</h2><p>Before tax. Confirm your exact model and issue. A diagnosis may change the estimate.</p>
 <Link prefetch={false} href="/chat/prices" className="block py-3 underline">Choose a device or check phone pricing</Link>
 {rows.map(r=><div className="flex justify-between gap-3 border-b border-white/15 py-3" key={r.model+r.id}><span>{r.model} · {r.label}</span><strong>{r.from?"From ":""}${r.price?.toFixed(2)}</strong></div>)}</section>
 <section><h2 className="text-2xl font-bold">Trading cards and events</h2><p>Confirm tournament dates, entry fees and product availability with the shop.</p><Link prefetch={false} href="/chat/question" className="block py-3 underline">Ask the team</Link></section>
 </main>;
}
