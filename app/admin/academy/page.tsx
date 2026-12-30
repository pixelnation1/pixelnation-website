import Link from "next/link";
import { redirect } from "next/navigation";
import { AuthError } from "@/lib/communities/auth";
import { requireAcademyAdmin } from "@/lib/academy/auth";
import { getAcademyRoster } from "@/lib/academy/store";
import { createPageMetadata } from "@/lib/seo/metadata";
import { centralToday } from "@/lib/training-program";
import { AcademyDashboard } from "@/components/training/AcademyDashboard";
import { SAMPLE_ENROLLMENTS } from "@/lib/academy/dashboard";

export const dynamic = "force-dynamic";
export const metadata = createPageMetadata({title:"Academy Management | PixelNation",titleAbsolute:true,description:"Private Academy management.",path:"/admin/academy",noIndex:true});
export default async function AcademyAdminPage() {
  try { await requireAcademyAdmin(); }
  catch(error) {
    if(error instanceof AuthError&&error.reason==="unauthenticated")redirect("/login?next=%2Fadmin%2Facademy");
    return <div className="mx-auto max-w-lg px-6 py-16"><h1 className="text-2xl font-bold">Academy administrator access required</h1><p className="mt-3 text-muted">Only authorized active PixelNation Academy administrators may open this workspace.</p><Link href="/account" className="mt-5 inline-block text-accent-secondary underline">Return to account</Link></div>;
  }
  const preview=process.env.VERCEL_ENV!=="production";
  try {return <><div className="mx-auto max-w-6xl p-4"><Link className="text-accent underline" href="/admin/academy/workshops">Manage community workshops →</Link></div><AcademyDashboard today={centralToday()} preview={preview} initialRows={preview?SAMPLE_ENROLLMENTS:await getAcademyRoster()}/></>;}
  catch {return <div className="mx-auto max-w-lg px-6 py-16"><h1 className="text-2xl font-bold">Academy roster temporarily unavailable</h1><p className="mt-3 text-muted">No student records were changed.</p><Link href="/admin/academy" className="mt-5 inline-block text-accent-secondary underline">Retry</Link></div>;}
}
