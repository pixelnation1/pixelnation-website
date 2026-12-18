"use client";

import { useMemo, useState } from "react";
import { BLOG_CATEGORIES, type BlogCategory, type BlogPost } from "@/lib/seo/blog";
import { BlogCard } from "@/components/blog/BlogCard";

export function BlogFeed({ posts }: { posts: BlogPost[] }) {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState<BlogCategory | "All">("All");
  const [sort, setSort] = useState<"latest" | "oldest">("latest");
  const normalized = query.trim().toLowerCase();
  const filtering = category !== "All" || normalized.length > 0;
  const visible = useMemo(() => {
    const tokens = normalized.split(/\s+/).filter(Boolean);
    return posts.filter((post) => {
      if (category !== "All" && post.category !== category) return false;
      if (!filtering && post.featured) return false;
      const haystack = [post.title, post.description, post.category, post.intro, ...post.keywords].join(" ").toLowerCase();
      return tokens.every((token) => haystack.includes(token));
    }).sort((a, b) => sort === "latest" ? b.datePublished.localeCompare(a.datePublished) || posts.indexOf(a) - posts.indexOf(b) : a.datePublished.localeCompare(b.datePublished) || posts.indexOf(b) - posts.indexOf(a));
  }, [posts, normalized, category, sort, filtering]);

  return (
    <section aria-labelledby="blog-feed-title" className="mt-12 scroll-mt-28 sm:mt-16" id="articles">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div><h2 id="blog-feed-title" className="text-2xl font-bold tracking-tight sm:text-3xl">Latest stories</h2></div>
        <label className="relative block w-full sm:w-80">
          <span className="sr-only">Search the blog</span>
          <svg className="pointer-events-none absolute left-3.5 top-1/2 size-5 -translate-y-1/2 text-muted" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true"><circle cx="11" cy="11" r="6.5"/><path d="m16 16 4 4" strokeLinecap="round"/></svg>
          <input type="search" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search articles…" className="min-h-12 w-full rounded-xl border border-card-border/60 bg-card pl-11 pr-4 text-sm text-foreground placeholder:text-muted/70 focus:border-accent-secondary focus:outline-none focus:ring-1 focus:ring-accent-secondary" />
        </label>
      </div>
      <div className="mt-6 flex flex-wrap items-center gap-2 border-b border-card-border/30 pb-5" aria-label="Filter by topic">
        {(["All", ...BLOG_CATEGORIES] as const).map((name) => (
          <button key={name} type="button" aria-pressed={category === name} onClick={() => setCategory(name)} className={"min-h-10 rounded-full border px-4 py-2 text-sm font-medium transition " + (category === name ? "border-accent bg-accent text-background" : "border-white/15 bg-card text-muted hover:border-accent hover:text-foreground")}>
            {name === "All" ? "All topics" : name}
          </button>
        ))}
      </div>
      <div className="my-5 flex flex-wrap items-center justify-between gap-3 text-sm text-muted">
        <p aria-live="polite">{visible.length} {visible.length === 1 ? "article" : "articles"}{filtering ? " found" : ""}</p>
        <label className="flex items-center gap-2"><span className="sr-only">Sort articles</span><select value={sort} onChange={(event) => setSort(event.target.value === "oldest" ? "oldest" : "latest")} className="min-h-10 rounded-lg border border-white/15 bg-card px-3 text-sm text-foreground"><option value="latest">Newest first</option><option value="oldest">Oldest first</option></select></label>
      </div>
      {visible.length > 0 ? (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">{visible.map((post) => <BlogCard key={post.slug} post={post} />)}</div>
      ) : (
        <div className="rounded-2xl border border-card-border/40 bg-card p-10 text-center">
          <h3 className="text-xl font-semibold">No matching articles</h3>
          <p className="mt-2 text-muted">Try a different topic or search term.</p>
          <button type="button" className="mt-5 rounded-lg bg-accent px-5 py-3 font-semibold text-background hover:bg-accent-hover" onClick={() => { setQuery(""); setCategory("All"); }}>Clear filters</button>
        </div>
      )}
    </section>
  );
}
