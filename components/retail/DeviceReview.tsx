"use client";
import {useState} from "react";
import Link from "next/link";
export function DeviceReview(){
 const [device,setDevice]=useState<"desktop"|"mobile">("mobile");
 const width=device==="desktop"?1280:390;
 return <div className="retail-device-review min-h-screen bg-[#071525] p-3 sm:p-6">
   <div className="mx-auto max-w-[1460px]">
     <div className="flex flex-wrap items-center justify-between gap-3 pb-4">
       <div><h1 className="text-xl font-bold sm:text-2xl">PixelNation storefront preview</h1><p className="mt-1 text-xs text-muted sm:text-sm">Switch between device widths. Search, filter and try the cart inside each preview.</p></div>
       <Link href="/shop" className="rounded-lg border border-white/25 px-3 py-2 text-sm text-accent-secondary">Open responsive storefront ↗</Link>
     </div>
     <div className="flex flex-wrap gap-2 border-b border-white/15 pb-3">{(["desktop","mobile"] as const).map(d=><button key={d} aria-pressed={device===d} onClick={()=>setDevice(d)} className={`rounded-lg px-4 py-2 text-sm font-semibold ${device===d?"bg-accent text-background":"border border-white/20 bg-card text-foreground"}`}>{d==="desktop"?"Desktop · 1280 px":"Mobile · 390 px"}</button>)}</div>
     <p className="my-3 text-xs text-muted">This is a real responsive browser viewport. Scroll horizontally if your screen is smaller than the preview width.</p>
     <div className="overflow-auto rounded-xl border border-white/20 bg-[#102438] p-2 sm:p-4">
       <div className="mx-auto overflow-hidden rounded-xl border border-white/20 bg-background" style={{width,height:device==="mobile"?844:850}}>
         <iframe key={device} title={device==="mobile"?"Mobile storefront preview":"Desktop storefront preview"} src="/shop" width={width} height={device==="mobile"?844:850} style={{display:"block",border:0}}/>
       </div>
     </div>
   </div>
 </div>;
}
