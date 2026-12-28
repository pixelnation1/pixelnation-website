import Link from "next/link";
import {getAuthContext} from "@/lib/communities/auth";
import {createSupabaseServerClient} from "@/lib/supabase/server";
import Hub from "./hub";
import Guest from "./guest";

export const dynamic="force-dynamic";
export const metadata={title:"Collector Hub | PixelNation",description:"Organize your cards, find missing prints and plan trades in Emporia.",alternates:{canonical:"/collector-hub"}};
export default async function Collector(){
 const ctx=await getAuthContext();
 if(!ctx)return <Guest/>;
 if(ctx.profile.accountStatus!=="active")return <p className="mx-auto py-20">Community access is currently unavailable for this account.</p>;
 const db=await createSupabaseServerClient();
 const {data,error}=await db.rpc("pn_collector",{action:"load"});
 if(error||!data)return <div className="mx-auto py-20">Your binder could not be opened. <a href="/collector-hub">Retry</a></div>;
 return <main className="mx-auto w-full max-w-6xl px-3 py-10 sm:px-6">
 <Link href="/account" className="text-accent">← My account</Link>
 <h1 className="my-3 text-4xl font-bold">Collector Hub</h1>
 <p className="mb-4 text-muted">Welcome, {ctx.profile.displayName}. Your collection starts private.</p>
 <Hub initial={data.library} revision={data.rev} admin={data.admin} username={ctx.profile.displayName}/>
 </main>
}
