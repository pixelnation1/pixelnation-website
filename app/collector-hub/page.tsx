import { PublicChat } from "@/components/PublicChat";
import {startGuide} from "@/lib/discovery/links";
import Link from "next/link";
import {getAuthContext} from "@/lib/communities/auth";
import {createSupabaseServerClient} from "@/lib/supabase/server";
import Feedback from "./Feedback";
import Hub from "./hub";
import Guest from "./guest";

export const dynamic="force-dynamic";
const title="Collector Hub | PixelNation";
const description="Track trading cards, explore PixelDex, find missing Pokémon cards and plan local trades in Emporia, Kansas. Try the beta without an account.";
const url="https://www.pixelnation.co/collector-hub";
const image="https://www.pixelnation.co/collector-hub-beta.jpg";
export const metadata={title:{absolute:title},description,alternates:{canonical:url},
 openGraph:{type:"website",siteName:"PixelNation",url,title,description,images:[{url:image,width:1200,height:630,alt:"PixelNation Collector Hub beta"}]},
 twitter:{card:"summary_large_image",title,description,images:[image]}};
export default async function Collector({searchParams}:{searchParams:Promise<Record<string,string|string[]|undefined>>}){
 const start=startGuide(await searchParams);
 const ctx=await getAuthContext();
 if(!ctx)return <><Guest start={start}/>{process.env.VERCEL_ENV==="production" && <PublicChat guestHub />}</>;
 if(ctx.profile.accountStatus!=="active")return <p className="mx-auto py-20">Community access is currently unavailable for this account.</p>;
 const db=await createSupabaseServerClient();
 const {data,error}=await db.rpc("pn_collector",{action:"load"});
 if(error||!data)return <div className="mx-auto py-20">Your binder could not be opened. <a href="/collector-hub">Retry</a></div>;
 return <div className="mx-auto w-full max-w-6xl px-3 py-10 sm:px-6">
 <Link href="/account" className="text-accent">← My account</Link>
 <Link href="/arcade" className="ml-4 inline-block py-3 font-bold text-accent-secondary">Play Card Arcade →</Link>
 <h1 className="my-3 text-4xl font-bold">Collector Hub</h1>
 <p className="mb-4 text-muted">Welcome, {ctx.profile.displayName}. Your collection starts private.</p>
 <Hub start={start} initial={data.library} revision={data.rev} admin={data.admin} username={ctx.profile.displayName}/>
 <Feedback/>
 </div>
}
