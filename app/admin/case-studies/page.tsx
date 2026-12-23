import { redirect } from "next/navigation";
import Link from "next/link";
import { AuthError } from "@/lib/communities/auth";
import { requireBlogAdmin } from "@/lib/blog/auth";

import { CaseEditor } from "./CaseEditor";
import { createPageMetadata } from "@/lib/seo/metadata";

export const dynamic = "force-dynamic";
export const metadata = createPageMetadata({ title: "Repair case studies | PixelNation", titleAbsolute: true, description: "Private PixelNation publishing dashboard.", path: "/admin/case-studies", noIndex: true });

export default async function CaseStudiesPage() {
  try { await requireBlogAdmin(); }
  catch (error) {
    if (error instanceof AuthError && error.reason === "unauthenticated") redirect("/login?next=%2Fadmin%2Fcase-studies");
    return <div className="mx-auto max-w-xl px-4 py-20"><h1 className="text-3xl font-bold">Admin access required</h1><p className="mt-4 text-muted">Only authorized PixelNation blog editors can manage the blog.</p><Link href="/account" className="mt-5 inline-block text-accent-secondary hover:underline">Return to account</Link></div>;
  }
  return <CaseEditor preview={process.env.VERCEL_ENV !== "production"} />;
}
