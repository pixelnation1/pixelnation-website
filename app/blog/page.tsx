import type { Metadata } from "next";
import Link from "next/link";
import { BlogFeed } from "@/components/blog/BlogFeed";
import { FeaturedBlogPost } from "@/components/blog/BlogCard";
import { createPageMetadata } from "@/lib/seo/metadata";
import { getPublishedBlogPosts } from "@/lib/blog/store";

export const dynamic = "force-dynamic";

export const metadata: Metadata = createPageMetadata({
  title: "PixelNation Blog | Repair, Technology, TCG & 3D Printing",
  titleAbsolute: true,
  description: "Repair insights, technology news, trading cards, custom 3D printing and stories from the PixelNation team in Emporia, Kansas.",
  path: "/blog",
  ogImage: "/images/repair-photos/microscope-repair-bench.webp",
  noIndex: process.env.VERCEL_ENV !== "production",
});

export default async function BlogPage() {
  let posts: Awaited<ReturnType<typeof getPublishedBlogPosts>> = [];
  let unavailable = false;
  try { posts = await getPublishedBlogPosts(); } catch { unavailable = true; }
  const featured = posts.find((post) => post.featured) ?? posts[0];
  const feedPosts = posts.map((post) => ({ ...post, featured: post.slug === featured?.slug }));

  return (
    <div className="bg-background">
      <section className="relative overflow-hidden border-b border-card-border/30 bg-[radial-gradient(ellipse_at_top_right,#123b56_0%,#041427_60%)]">
        <div className="mx-auto max-w-6xl px-4 pb-8 pt-9 sm:pb-10 sm:pt-12">
          <nav aria-label="Breadcrumb" className="flex items-center gap-2 text-xs text-muted"><Link href="/" className="hover:text-accent">Home</Link><span aria-hidden="true">/</span><span aria-current="page">Blog</span></nav>
          <h1 className="mt-5 text-4xl font-extrabold leading-none tracking-tight sm:text-5xl lg:text-6xl">PixelNation <span className="text-accent">Blog.</span></h1>
          <p className="mt-4 max-w-2xl text-base leading-relaxed text-muted sm:text-lg">From the repair bench to the game table. Real insights, tutorials, new projects and stories from our team in Emporia, Kansas.</p>
          {process.env.VERCEL_ENV !== "production" && <p className="mt-4 inline-flex rounded-md border border-accent-secondary/30 bg-accent-secondary-muted px-3 py-1.5 text-xs text-accent-secondary">Preview deployment · published articles only</p>}
        </div>
      </section>
      <div className="mx-auto max-w-6xl px-4 pb-14 pt-7 sm:pb-20 sm:pt-10">
        {featured ? <><FeaturedBlogPost post={featured} /><BlogFeed posts={feedPosts} /></> : <div className="rounded-2xl border border-card-border/50 bg-card p-10 text-center sm:p-16"><h2 className="text-2xl font-bold">{unavailable ? "The blog is temporarily unavailable" : "New stories are coming soon"}</h2><p className="mt-3 text-muted">{unavailable ? "Please check back shortly." : "We’re preparing repair insights, technical articles and news from PixelNation."}</p><Link href="/knowledge" className="mt-5 inline-flex min-h-11 items-center rounded-lg bg-accent px-5 py-3 font-semibold text-background hover:bg-accent-hover">Explore Knowledge Hub</Link></div>}
        <div className="mt-14 grid gap-5 rounded-2xl border border-card-border/60 bg-card p-6 sm:p-8 md:grid-cols-[1fr_auto] md:items-center">
          <div><h2 className="text-xl font-bold sm:text-2xl">Looking for an in-depth repair guide?</h2><p className="mt-2 max-w-2xl text-muted">Our Knowledge Hub contains technical guides, troubleshooting explanations and repair resources.</p></div>
          <Link href="/knowledge" className="inline-flex min-h-12 w-fit items-center justify-center rounded-lg border border-accent-secondary px-5 py-3 font-semibold text-accent-secondary hover:bg-accent-secondary-muted">Explore Knowledge Hub</Link>
        </div>
      </div>
    </div>
  );
}
