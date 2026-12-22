import { redirect } from "next/navigation";
import Link from "next/link";
import { createPageMetadata } from "@/lib/seo/metadata";
import { AuthError } from "@/lib/communities/auth";
import { requireSecurityOwner } from "@/lib/security/auth";
import { loadSecuritySnapshot } from "@/lib/security/store";
import { DEMO_SECURITY } from "@/lib/security/demo";
import { SecurityDashboard } from "@/components/security/SecurityDashboard";

export const dynamic = "force-dynamic";
export const metadata = createPageMetadata({title:"Security Center | PixelNation",titleAbsolute:true,description:"Private PixelNation security administration.",path:"/admin/security",noIndex:true});
export default async function SecurityPage() {
  if(process.env.VERCEL_ENV==="preview")return <SecurityDashboard snapshot={DEMO_SECURITY} preview={true}/>;
  try { await requireSecurityOwner(); }
  catch(error) {
    if(error instanceof AuthError&&error.reason==="unauthenticated")redirect("/login?next=%2Fadmin%2Fsecurity");
    return <div className="mx-auto max-w-xl px-5 py-20"><h1 className="text-3xl font-bold">Owner access required</h1><p className="mt-4 text-muted">Only the designated PixelNation security owner may access these records.</p><Link href="/account" className="mt-5 inline-block text-accent-secondary underline">Return to account</Link></div>;
  }
  try {return <SecurityDashboard snapshot={await loadSecuritySnapshot()} preview={false}/>;}
  catch {return <div className="mx-auto max-w-xl px-5 py-20"><h1 className="text-3xl font-bold">Security center unavailable</h1><p className="mt-4 text-muted">The private database could not be reached. No records have been changed.</p><Link href="/admin/security" className="mt-5 inline-block text-accent-secondary underline">Try again</Link></div>;}
}
