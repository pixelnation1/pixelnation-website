import Link from "next/link";
import { redirect } from "next/navigation";
import { AuthError } from "@/lib/communities/auth";
import { requireMediaAdmin } from "@/lib/media/auth";
import { getMediaWorkspace } from "@/lib/media/store";
import { MediaDashboard } from "@/components/media/MediaDashboard";
export const dynamic="force-dynamic";
export const revalidate=0;
export const metadata={title:"Media Command Center | PixelNation",robots:{index:false,follow:false}};
export default async function MediaPage(){
 try{await requireMediaAdmin();}catch(e){
  if(e instanceof AuthError&&e.reason==="unauthenticated")redirect("/login?next=%2Fadmin%2Fmedia");
  return <div className="mx-auto max-w-xl px-4 py-20"><h1 className="text-3xl font-bold">Media owner access required</h1><Link className="mt-5 inline-block text-accent-secondary" href="/account">Return to account</Link></div>;
 }
 let workspace;
 try{workspace=await getMediaWorkspace();}catch{return <div className="mx-auto max-w-xl px-4 py-20"><h1 className="text-3xl font-bold">Media workspace unavailable</h1><p className="mt-3 text-muted">No media plan was changed. Reload to try again.</p><Link className="mt-5 inline-block text-accent-secondary" href="/account">Return to account</Link></div>;}
 return <MediaDashboard initial={workspace}/>;
}
