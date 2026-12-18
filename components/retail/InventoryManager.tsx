"use client";
import {useMemo,useState} from "react";
import Link from "next/link";
import {DEMO_PRODUCTS,money} from "@/lib/retail/demo-store";
import {MAX_CSV_BYTES,parseCollection} from "@/lib/retail/tcgplayer";
import {reviewImportRows,type ReviewedRow} from "@/lib/retail/intake-review";
import {CONDITIONS,referenceProducts,seedInventory,matchImport,commitImport,receive,adjustStock,editPricing,markReady,inventoryTotals,cents,type Inventory,type StockItem} from "@/lib/retail/inventory-preview";
const catalog=referenceProducts(DEMO_PRODUCTS);
const example="Quantity,Name,Game,Set Name,Card Number,Printing,Condition,Language,Market Price\n2,Sol Ring,Magic,Commander Masters,703,Foil,NM,EN,20.45\n3,Pikachu,Pokemon,Scarlet & Violet—151,025/165,Normal,LP,EN,1.21\n1,Unmatched example,Magic,Unknown,001,Normal,NM,EN,0.25";
const btn="rounded-lg bg-accent px-3 py-2.5 text-sm font-bold text-background disabled:opacity-35 disabled:cursor-not-allowed";
const secondary="rounded-lg border border-white/20 bg-background/60 px-3 py-2 text-sm font-semibold disabled:opacity-35 disabled:cursor-not-allowed";
const field="w-full rounded-lg border border-white/20 bg-background px-3 py-2.5 text-sm text-foreground";
const panel="rounded-2xl border border-white/15 bg-card p-4 sm:p-6";
const small="text-xs text-muted";
const priceText=(c:number|null)=>c===null?"—":money(c);
const toPrice=(c:number|null)=>c===null?"":(c/100).toFixed(2);
const now=()=>new Date().toISOString();
export function InventoryManager({catalogAvailable}:{catalogAvailable:boolean}){
 const [inventory,setInventory]=useState<Inventory>(()=>seedInventory(DEMO_PRODUCTS));
 const [tab,setTab]=useState<"inventory"|"import"|"activity">("inventory");
 const [search,setSearch]=useState("");
 const [type,setType]=useState("All products");
 const [stock,setStock]=useState("All stock");
 const [selected,setSelected]=useState("");
 const [retail,setRetail]=useState("");
 const [cost,setCost]=useState("");
 const [delta,setDelta]=useState("");
 const [reason,setReason]=useState("");
 const [receiveId,setReceiveId]=useState(catalog[0].id);
 const [receiveCondition,setReceiveCondition]=useState<string>(catalog[0].condition);
 const [receiveQty,setReceiveQty]=useState("1");
 const [showReceive,setShowReceive]=useState(false);
 const [rows,setRows]=useState<ReviewedRow[]>([]);
 const [fileName,setFileName]=useState("");
 const [partial,setPartial]=useState(false);
 const [page,setPage]=useState(1);
 const [busy,setBusy]=useState(false);
 const [notice,setNotice]=useState<{text:string;error:boolean}|null>(null);
 const matches=useMemo(()=>matchImport(rows,catalog),[rows]);
 const valid=matches.filter(m=>m.ref!==null);
 const unresolved=matches.length-valid.length;
 const units=valid.reduce((n,m)=>n+(m.row.quantityNumber??0),0);
 const current=inventory.items.find(p=>p.key===selected);
 const totals=inventoryTotals(inventory);
 const recv=catalog.find(p=>p.id===receiveId)!;
 const filtered=inventory.items.filter(p=>[p.ref.name,p.ref.set,p.ref.number,p.ref.game,p.condition,p.ref.id].join(" ").toLowerCase().includes(search.trim().toLowerCase())&&(type==="All products"||p.ref.type===type)&&(stock==="All stock"||stock==="In stock"&&p.quantity>0||stock==="Low stock"&&p.quantity>0&&p.quantity<=3||stock==="Out of stock"&&p.quantity===0||stock==="Draft"&&!p.ready));
 function mutate(fn:(s:Inventory)=>Inventory,success:string){try{const next=fn(inventory);setInventory(next);setNotice({text:success,error:false});return true}catch(e){setNotice({text:e instanceof Error?e.message:"Could not update preview.",error:true});return false}}
 function choose(p:StockItem){setSelected(p.key);setRetail(toPrice(p.retailCents));setCost(toPrice(p.costCents));setDelta("");setReason("");setNotice(null)}
 function read(text:string,label:string){setRows([]);setPartial(false);setPage(1);setFileName("");setNotice(null);try{setRows(reviewImportRows(parseCollection(text)));setFileName(label)}catch(e){setNotice({text:e instanceof Error?e.message:"Invalid CSV.",error:true})}}
 async function open(file:File){
   if(file.size>MAX_CSV_BYTES){setRows([]);setNotice({text:"Choose a CSV smaller than 2 MB.",error:true});return}
   setBusy(true);
   try{read(await file.text(),file.name)}catch{setNotice({text:"Unable to read file.",error:true})}finally{setBusy(false)}
 }
 function apply(){if(mutate(s=>commitImport(s,rows,catalog,partial,now()),"Imported "+units+" units from "+valid.length+" matching rows into this preview session.")){setNotice({text:"Imported "+units+" demo units. "+(unresolved?unresolved+" unmatched rows were skipped. ":"")+"Review prices before marking new variants ready.",error:false})}}
 function updatePrices(){if(!current)return;const rp=retail.trim()?cents(retail):null,cp=cost.trim()?cents(cost,true):null;if((retail.trim()&&rp===null)||(cost.trim()&&cp===null)){setNotice({text:"Enter valid dollar amounts; maximum two decimal places.",error:true});return}mutate(s=>editPricing(s,current.key,rp,cp,now()),"Preview pricing updated. No storefront listing was changed.")}
 const tabLabel={inventory:"Inventory",import:"CSV intake",activity:"Activity log"};
 return <div className="mx-auto max-w-[1450px] px-3 py-6 sm:px-6 sm:py-9">
   <div className="flex flex-wrap items-start justify-between gap-3"><div><p className="text-xs font-semibold uppercase tracking-widest text-accent-secondary">PixelNation · Private retail preview</p><h1 className="mt-2 text-3xl font-bold tracking-tight sm:text-4xl">Inventory manager</h1><p className="mt-1 text-sm text-muted">Singles, sealed products, accessories and scanner intake.</p></div><Link href="/shop" className={secondary}>View storefront preview ↗</Link></div>
   <div className="mt-4 rounded-xl border border-amber-400/35 bg-amber-950/30 p-3 text-sm text-amber-100"><strong>Demo only · No live inventory or payments</strong><p className="mt-1 text-xs">All data and changes stay in this tab until refresh. Do not enter sensitive information. Catalog test: {catalogAvailable?"responding (not verified for matching)":"unavailable"}. The sample catalog is used for every match. Nothing is published.</p></div>
   <div className="mt-5 grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-6">{[["Stock units",totals.units],["Variants",inventory.items.length],["Ready (demo)",totals.listed],["Low stock",totals.low],["Out of stock",totals.out],["Retail value",money(totals.retail)]].map(([label,value])=><div key={label} className="rounded-xl border border-white/10 bg-card p-3"><p className={small}>{label}</p><p className="mt-1 text-xl font-bold tabular-nums">{value}</p></div>)}</div>
   <nav className="mt-5 flex flex-wrap gap-2 border-b border-white/15 pb-3" aria-label="Inventory sections">{(["inventory","import","activity"] as const).map(t=><button key={t} aria-pressed={tab===t} className={tab===t?btn:secondary} onClick={()=>{setTab(t);setNotice(null)}}>{tabLabel[t]}</button>)}</nav>
   {notice&&<div role={notice.error?"alert":"status"} className={"mt-3 rounded-lg border p-3 text-sm "+(notice.error?"border-red-500/50 bg-red-950/40 text-red-200":"border-emerald-500/40 bg-emerald-950/40 text-emerald-200")}>{notice.text}</div>}
   {tab==="inventory"&&<div className="mt-4 space-y-4">
     <section className={panel}>
       <div className="flex flex-wrap justify-between gap-3"><div><h2 className="text-xl font-bold">Stock inventory</h2><p className={small}>{filtered.length} matching · {totals.unpriced} unpriced variants</p></div><button className={btn} onClick={()=>setShowReceive(v=>!v)}>{showReceive?"Close intake":"+ Receive stock"}</button></div>
       {showReceive&&<div className="mt-4 rounded-xl border border-white/15 bg-background/50 p-4">
         <h3 className="font-semibold">Receive a sample product</h3><p className={small}>Select singles, sealed products or accessories. A new variant starts as a draft.</p>
         <div className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-4"><label className="text-sm">Product<select className={field} value={receiveId} onChange={e=>{const p=catalog.find(p=>p.id===e.target.value)!;setReceiveId(p.id);setReceiveCondition(p.condition)}}>{catalog.map(p=><option key={p.id} value={p.id}>{p.name} · {p.type}</option>)}</select></label><label className="text-sm">Condition<select className={field} value={receiveCondition} onChange={e=>setReceiveCondition(e.target.value)}>{(recv.type==="Singles"?CONDITIONS:[recv.condition]).map(c=><option key={c}>{c}</option>)}</select></label><label className="text-sm">Quantity<input inputMode="numeric" className={field} value={receiveQty} onChange={e=>setReceiveQty(e.target.value)}/></label><div className="self-end"><button className={btn} onClick={()=>{const qty=/^\d+$/.test(receiveQty)?Number(receiveQty):NaN;if(mutate(s=>receive(s,recv,receiveCondition,recv.language,qty,"Manual receipt",now()),"Stock received in the demo inventory.")){setReceiveQty("1");setShowReceive(false)}}}>Receive units</button></div></div>
       </div>}
       <div className="mt-4 grid gap-2 sm:grid-cols-[2fr_1fr_1fr]"><input className={field} aria-label="Find inventory" placeholder="Search name, game, set, collector number…" value={search} onChange={e=>setSearch(e.target.value)}/><select aria-label="Product type" className={field} value={type} onChange={e=>setType(e.target.value)}>{["All products","Singles","Sealed","Accessories"].map(t=><option key={t}>{t}</option>)}</select><select aria-label="Stock status" className={field} value={stock} onChange={e=>setStock(e.target.value)}>{["All stock","In stock","Low stock","Out of stock","Draft"].map(t=><option key={t}>{t}</option>)}</select></div>
       <div className="mt-4 overflow-x-auto rounded-lg border border-white/15"><table className="w-full min-w-[850px] text-sm text-left"><thead className="bg-background/80 text-xs text-muted"><tr>{["Product / variant","Type","Quantity","Reference","Retail","Unit cost","Status",""].map((h,i)=><th key={i} scope="col" className="px-3 py-3">{h}</th>)}</tr></thead><tbody>{filtered.map(p=><tr key={p.key} className={"border-t border-white/10 "+(selected===p.key?"bg-accent/10":"")}><td className="max-w-[280px] p-3 font-medium">{p.ref.name}<p className={small}>{p.ref.set}{p.ref.number?" · #"+p.ref.number:""}</p><p className={small}>{p.condition} · {p.ref.finish||"Standard"} · {p.language}</p></td><td className="p-3">{p.ref.type}</td><td className={"p-3 font-semibold tabular-nums "+(p.quantity===0?"text-red-200":p.quantity<=3?"text-amber-200":"text-emerald-200")}>{p.quantity}</td><td className="p-3 tabular-nums">{priceText(p.referenceCents)}</td><td className="p-3 font-semibold tabular-nums">{priceText(p.retailCents)}</td><td className="p-3 tabular-nums">{priceText(p.costCents)}</td><td className="p-3"><span className={p.ready?"text-emerald-200":"text-amber-200"}>{p.ready?"Ready":"Draft"}</span></td><td className="p-3"><button className={secondary} onClick={()=>choose(p)}>Manage</button></td></tr>)}</tbody></table>{!filtered.length&&<p className="p-5 text-sm text-muted">No matching inventory.</p>}</div>
     </section>
     {current&&<section className={panel}><div className="flex justify-between gap-2"><div><h2 className="text-xl font-bold">{current.ref.name}</h2><p className={small}>{current.condition} · {current.ref.finish||"Standard"} · {current.language} · {current.quantity} units</p></div><button className={secondary} onClick={()=>setSelected("")}>Close</button></div><div className="mt-4 grid gap-4 md:grid-cols-2">
       <div className="rounded-xl border border-white/15 bg-background/40 p-4"><h3 className="font-semibold">Pricing controls</h3><p className={small}>Reference: {priceText(current.referenceCents)}. CSV prices never overwrite retail prices.</p><div className="mt-3 grid grid-cols-2 gap-2"><label className="text-sm">Retail ($)<input inputMode="decimal" className={field} value={retail} onChange={e=>setRetail(e.target.value)} placeholder="Not set"/></label><label className="text-sm">Unit cost ($)<input inputMode="decimal" className={field} value={cost} onChange={e=>setCost(e.target.value)} placeholder="Unknown"/></label></div><button className={btn+" mt-3"} onClick={updatePrices}>Save demo pricing</button></div>
       <div className="rounded-xl border border-white/15 bg-background/40 p-4"><h3 className="font-semibold">Adjust stock</h3><p className={small}>Enter signed quantity and a reason, such as in-store sale or recount.</p><div className="mt-3 grid gap-2 sm:grid-cols-2"><label className="text-sm">Change (+/−)<input className={field} value={delta} onChange={e=>setDelta(e.target.value)} placeholder="-1 or +5"/></label><label className="text-sm">Reason<input className={field} value={reason} maxLength={120} onChange={e=>setReason(e.target.value)} placeholder="Stock count"/></label></div><button className={btn+" mt-3"} onClick={()=>{const amount=/^[+-]?\d+$/.test(delta.trim())?Number(delta):NaN;if(mutate(s=>adjustStock(s,current.key,amount,reason,now()),"Demo stock adjusted.")){setDelta("");setReason("")}}}>Record adjustment</button></div>
     </div><div className="mt-4 flex flex-wrap items-center gap-3"><button className={secondary} disabled={!current.ready&&(current.quantity===0||current.retailCents===null)} onClick={()=>mutate(s=>markReady(s,current.key,!current.ready,now()),"Demo listing status updated.")}>{current.ready?"Move to draft":"Mark ready for listing"}</button><p className={small}>Readiness is for review only. Nothing goes online.</p></div></section>}
   </div>}
   {tab==="import"&&<section className={panel+" mt-4"}>
     <div className="flex flex-wrap items-start justify-between gap-3"><div><h2 className="text-xl font-bold">TCGplayer scanner intake</h2><p className="mt-1 text-sm text-muted">Review exact matches before receiving stock. Your file remains in this browser tab.</p></div><button className={secondary} disabled={busy} onClick={()=>read(example,"Example CSV — two matches, one unresolved")}>Load sample CSV</button></div>
     <label className="mt-4 block rounded-xl border border-dashed border-white/30 bg-background/40 p-4"><span className="text-sm font-semibold">Choose scanner CSV</span><input type="file" accept=".csv,text/csv" disabled={busy} className="mt-2 block max-w-full text-sm text-muted file:mr-3 file:rounded-md file:border-0 file:bg-accent file:px-3 file:py-2 file:font-semibold file:text-background" onChange={e=>{const file=e.currentTarget.files?.[0];e.currentTarget.value="";if(file)void open(file)}}/><span className={small}>2 MB · up to 5,000 rows · local demo catalog only</span></label>
     {busy&&<p className="mt-3 text-sm text-muted">Reading file…</p>}
     {rows.length>0&&<><div className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-4">{[["Rows",rows.length],["Exact demo matches",valid.length],["Needs review",unresolved],["Units eligible",units]].map(([label,value])=><div key={label} className="rounded-lg border border-white/10 bg-background/50 p-3"><p className={small}>{label}</p><p className="text-xl font-bold">{value}</p></div>)}</div><p className="mt-3 break-all text-sm text-muted">{fileName}</p>
       <div className="mt-3 overflow-x-auto rounded-lg border border-white/10"><table className="w-full min-w-[800px] text-left text-sm"><thead className="bg-background text-xs text-muted"><tr>{["Scanned card","Variant","Qty","Reference value","Matching result"].map(h=><th key={h} scope="col" className="p-3">{h}</th>)}</tr></thead><tbody>{matches.slice((page-1)*25,page*25).map(m=><tr key={m.row.row} className="border-t border-white/10"><td className="p-3">{m.row.name||"Missing name"}<p className={small}>{m.row.set} · #{m.row.number} · row {m.row.row}</p></td><td className="p-3">{m.row.condition||"Unknown"}<p className={small}>{m.row.finish} · {m.row.language}</p></td><td className="p-3">{m.row.quantityNumber??"—"}</td><td className="p-3">{priceText(m.row.unitPriceCents)}</td><td className="p-3">{m.ref?<span className="text-emerald-200">Exact demo match · {m.ref.name}</span>:<span className="text-amber-200">{m.issue}</span>}</td></tr>)}</tbody></table></div>
       <div className="mt-3 flex justify-between items-center"><button className={secondary} disabled={page<=1} onClick={()=>setPage(p=>p-1)}>Previous</button><span className={small}>Page {page} of {Math.max(1,Math.ceil(rows.length/25))}</span><button className={secondary} disabled={page>=Math.ceil(rows.length/25)} onClick={()=>setPage(p=>p+1)}>Next</button></div>
       <div className="mt-5 rounded-xl border border-white/15 bg-background/50 p-4"><h3 className="font-semibold">Receive matched units</h3><p className="mt-1 text-sm text-muted">Stock is added to the exact condition, printing and language variant. New variants start unpriced; reference prices are recorded separately. Repeated scans of the same batch are blocked in this session.</p>{unresolved>0&&<label className="mt-3 flex items-center gap-2 text-sm text-amber-200"><input type="checkbox" checked={partial} onChange={e=>setPartial(e.target.checked)}/> Explicitly skip {unresolved} unresolved rows and import matched rows only</label>}<button className={btn+" mt-3"} disabled={busy||valid.length===0||unresolved>0&&!partial} onClick={apply}>Receive {units} matched units</button></div>
     </>}
   </section>}
   {tab==="activity"&&<section className={panel+" mt-4"}><h2 className="text-xl font-bold">Inventory activity</h2><p className="text-sm text-muted mt-1">Session audit of stock receipts, adjustments, pricing and readiness changes. Not a durable database log.</p>{!inventory.audit.length?<p className="mt-5 rounded-xl border border-white/10 p-4 text-sm text-muted">No actions yet. Receive stock, import a CSV, or edit a product to test the log.</p>:<div className="mt-4 divide-y divide-white/10 rounded-lg border border-white/15">{[...inventory.audit].reverse().map(a=><div key={a.id} className="p-3 text-sm"><div className="flex flex-wrap justify-between gap-2"><strong>{a.item}</strong><span className="text-xs text-accent-secondary capitalize">{a.kind}</span></div><p className="mt-1 break-words">{a.note}</p><p className={small}>{new Date(a.time).toLocaleString()}</p></div>)}</div>}</section>}
   <p className="mt-5 text-xs text-muted">Square checkout, inventory reservations, permanent records, and live price/catalog updates are disabled pending integration and acceptance testing.</p>
 </div>
}
