import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { AuthError, requireAdmin } from "@/lib/communities/auth";
import { createPageMetadata } from "@/lib/seo/metadata";
import { centralToday } from "@/lib/training-program";
import { AcademyDashboard } from "@/components/training/AcademyDashboard";

export const dynamic = "force-dynamic";
export const metadata = createPageMetadata({ title: "Academy Management | PixelNation", titleAbsolute: true, description: "Private Academy preview.", path: "/admin/academy", noIndex: true });

export default async function AcademyAdminPage() {
  // This prototype cannot be activated on the production deployment.
  if (process.env.VERCEL_ENV === "production") notFound();
  try { await requireAdmin(); }
  catch (error) {
    if (error instanceof AuthError && error.reason === "unauthenticated") redirect("/login?next=%2Fadmin%2Facademy");
    return <div className="mx-auto max-w-lg px-6 py-16"><h1 className="text-2xl font-bold">Administrator access required</h1><p className="mt-3 text-muted">Only an active PixelNation administrator may open this workspace.</p><Link href="/account" className="mt-5 inline-block text-accent-secondary underline">Return to account</Link></div>;
  }
  return <AcademyDashboard today={centralToday()} />;
}
