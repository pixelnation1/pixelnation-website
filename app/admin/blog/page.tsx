import { redirect } from "next/navigation";
import Link from "next/link";
import { AuthError } from "@/lib/communities/auth";
import { requireBlogAdmin } from "@/lib/blog/auth";
import { getAdminBlogPosts } from "@/lib/blog/store";
import { BlogAdminDashboard } from "@/components/blog/BlogAdminDashboard";
import { createPageMetadata } from "@/lib/seo/metadata";

export const dynamic = "force-dynamic";
export const metadata = createPageMetadata({ title: "Blog Admin | PixelNation", titleAbsolute: true, description: "Private PixelNation publishing dashboard.", path: "/admin/blog", noIndex: true });

export default async function AdminBlogPage() {
  try { await requireBlogAdmin(); }
  catch (error) {
    if (error instanceof AuthError && error.reason === "unauthenticated") redirect("/login?next=%2Fadmin%2Fblog");
    return <div className="mx-auto max-w-xl px-4 py-20"><h1 className="text-3xl font-bold">Admin access required</h1><p className="mt-4 text-muted">Only authorized PixelNation blog editors can manage the blog.</p><Link href="/account" className="mt-5 inline-block text-accent-secondary hover:underline">Return to account</Link></div>;
  }
  try { const posts = await getAdminBlogPosts(); return <><div className="mx-auto max-w-6xl px-4 pt-6"><Link className="font-semibold text-accent-secondary underline" href="/admin/case-studies">Start a RepairForge case study →</Link></div><BlogAdminDashboard initialPosts={posts} preview={process.env.VERCEL_ENV !== "production"} /></>; }
  catch { return <div className="mx-auto max-w-xl px-4 py-20"><h1 className="text-3xl font-bold">Blog editor unavailable</h1><p className="mt-4 text-muted">The publishing database could not be reached. No posts were changed.</p><Link href="/admin/blog" className="mt-5 inline-block text-accent-secondary hover:underline">Try again</Link></div>; }
}
