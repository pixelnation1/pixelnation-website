import type { Metadata } from "next";
import Link from "next/link";
import { BlogFeed } from "@/components/blog/BlogFeed";
import { FeaturedBlogPost } from "@/components/blog/BlogCard";
import { createPageMetadata } from "@/lib/seo/metadata";
import { BLOG_POSTS } from "@/lib/seo/blog";

export const metadata: Metadata = createPageMetadata({
  title: "PixelNation Blog | Repair, Technology, TCG & 3D Printing",
  titleAbsolute: true,
  description: "Repair insights, technology news, trading cards, custom 3D printing and stories from the PixelNation team in Emporia, Kansas.",
  path: "/blog",
  ogImage: BLOG_POSTS[0].image,
  noIndex: process.env.VERCEL_ENV !== "production",
});

export default function BlogPage() {
  const featured = BLOG_POSTS.find((post) => post.featured) ?? BLOG_POSTS[0];

  return (
    <div className="bg-background">
      <section className="relative overflow-hidden border-b border-card-border/30 bg-[radial-gradient(ellipse_at_top_right,#123b56_0%,#041427_60%)]">
        <div className="mx-auto max-w-6xl px-4 pb-8 pt-9 sm:pb-10 sm:pt-12">
          <nav aria-label="Breadcrumb" className="flex items-center gap-2 text-xs text-muted"><Link href="/" className="hover:text-accent">Home</Link><span aria-hidden="true">/</span><span aria-current="page">Blog</span></nav>
          <h1 className="mt-5 text-4xl font-extrabold leading-none tracking-tight sm:text-5xl lg:text-6xl">PixelNation <span className="text-accent">Blog.</span></h1>
          <p className="mt-4 max-w-2xl text-base leading-relaxed text-muted sm:text-lg">From the repair bench to the game table. Real insights, tutorials, new projects and stories from our team in Emporia, Kansas.</p>
          {process.env.VERCEL_ENV !== "production" && <p className="mt-4 inline-flex rounded-md border border-accent-secondary/30 bg-accent-secondary-muted px-3 py-1.5 text-xs text-accent-secondary">Design preview · sample articles</p>}
        </div>
      </section>
      <div className="mx-auto max-w-6xl px-4 pb-14 pt-7 sm:pb-20 sm:pt-10">
        <FeaturedBlogPost post={featured} />
        <BlogFeed posts={BLOG_POSTS} />
        <div className="mt-14 grid gap-5 rounded-2xl border border-card-border/60 bg-card p-6 sm:p-8 md:grid-cols-[1fr_auto] md:items-center">
          <div><h2 className="text-xl font-bold sm:text-2xl">Looking for an in-depth repair guide?</h2><p className="mt-2 max-w-2xl text-muted">Our Knowledge Hub contains technical guides, troubleshooting explanations and repair resources.</p></div>
          <Link href="/knowledge" className="inline-flex min-h-12 w-fit items-center justify-center rounded-lg border border-accent-secondary px-5 py-3 font-semibold text-accent-secondary hover:bg-accent-secondary-muted">Explore Knowledge Hub</Link>
        </div>
      </div>
    </div>
  );
}
