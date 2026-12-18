import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import { BlogCard, BlogMeta } from "@/components/blog/BlogCard";
import { JsonLd } from "@/components/seo/JsonLd";
import { BLOG_AUTHOR, getRelatedBlogPosts } from "@/lib/seo/blog";
import { getPublishedBlogPost, getPublishedBlogPosts } from "@/lib/blog/store";
import { cache } from "react";

export const dynamic = "force-dynamic";
const getArticle = cache(getPublishedBlogPost);
import { createPageMetadata } from "@/lib/seo/metadata";
import { buildCanonical } from "@/lib/seo/site-seo";

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const post = await getArticle((await params).slug);
  if (!post) return {};
  const path = "/blog/" + post.slug;
  const base = createPageMetadata({ title: post.title, description: post.description, path, ogImage: post.image, ogImageAlt: post.imageAlt, keywords: post.keywords, noIndex: process.env.VERCEL_ENV !== "production" });
  return { ...base, openGraph: { ...base.openGraph, type: "article", publishedTime: post.datePublished, modifiedTime: post.dateModified ?? post.datePublished, authors: [BLOG_AUTHOR], section: post.category, tags: post.keywords } };
}

export default async function BlogArticlePage({ params }: Props) {
  const post = await getArticle((await params).slug);
  if (!post) notFound();
  const related = getRelatedBlogPosts(post, await getPublishedBlogPosts());
  const url = buildCanonical("/blog/" + post.slug);
  const schema = {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    mainEntityOfPage: { "@type": "WebPage", "@id": url },
    headline: post.title,
    description: post.description,
    image: [buildCanonical(post.image)],
    datePublished: post.datePublished,
    dateModified: post.dateModified ?? post.datePublished,
    articleSection: post.category,
    author: { "@type": "Organization", name: BLOG_AUTHOR, url: buildCanonical("/about") },
    publisher: { "@type": "Organization", name: "PixelNation", logo: { "@type": "ImageObject", url: buildCanonical("/images/pixellogo.png") } },
  };

  return (
    <article className="mx-auto max-w-6xl px-4 pb-16 pt-8 sm:pb-20 sm:pt-11">
      <JsonLd data={schema} />
      <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-2 text-xs text-muted"><Link href="/" className="hover:text-accent">Home</Link><span aria-hidden="true">/</span><Link href="/blog" className="hover:text-accent">Blog</Link><span aria-hidden="true">/</span><span aria-current="page">{post.category}</span></nav>
      <header className="mt-7 max-w-4xl">
        <p className="text-sm font-semibold uppercase tracking-wide text-accent-secondary">{post.category}</p>
        <h1 className="mt-3 text-3xl font-extrabold leading-tight tracking-tight sm:text-5xl lg:text-6xl">{post.title}</h1>
        <p className="mt-5 max-w-3xl text-lg leading-relaxed text-muted sm:text-xl">{post.description}</p>
        <div className="mt-6 flex flex-wrap items-center gap-3">
          <div className="flex size-12 items-center justify-center rounded-full border border-card-border/60 bg-card"><Image src="/images/pixellogo.png" alt="" width={38} height={28} className="h-auto w-9 object-contain" /></div>
          <div><p className="text-sm font-semibold">{BLOG_AUTHOR}</p><BlogMeta post={post} /></div>
        </div>
      </header>
      <div className={"relative mt-8 overflow-hidden rounded-2xl border border-card-border/40 bg-card " + (post.featured ? "aspect-[3/2] max-h-[620px]" : "aspect-[16/9] max-h-[500px] sm:aspect-[21/9]")}>
        <Image src={post.image} alt={post.imageAlt} fill preload sizes="(max-width: 1152px) 100vw, 1120px" className={post.featured ? "object-contain" : "object-cover"} />
      </div>
      <div className="mt-10 grid items-start gap-10 lg:grid-cols-[minmax(0,1fr)_300px] lg:gap-12">
        <div className="min-w-0 max-w-[70ch]">
          <p className="text-xl font-medium leading-relaxed text-foreground">{post.intro}</p>
          {post.sections.map((section, index) => <section key={section.heading} id={"section-" + (index + 1)} className="mt-9 scroll-mt-28">
            <h2 className="text-2xl font-bold tracking-tight">{section.heading}</h2>
            {section.paragraphs.map((paragraph) => <p key={paragraph} className="mt-4 text-base leading-8 text-muted sm:text-lg">{paragraph}</p>)}
          </section>)}
          <div className="mt-10 flex flex-wrap items-center gap-2 border-t border-white/10 pt-5">{post.keywords.map((word) => <span key={word} className="rounded-full border border-white/15 bg-card px-3 py-1.5 text-xs text-muted">{word}</span>)}</div>
        </div>
        <aside className="space-y-5 lg:sticky lg:top-28">
          <div className="rounded-2xl border border-white/15 bg-card p-5">
            <h2 className="font-semibold">In this article</h2>
            <ol className="mt-4 space-y-3 text-sm text-muted">{post.sections.map((section, index) => <li key={section.heading}><a href={"#section-" + (index + 1)} className="hover:text-accent hover:underline">{section.heading}</a></li>)}</ol>
          </div>
          <div className="rounded-2xl border border-card-border/70 bg-card p-5">
            <h2 className="text-xl font-bold">{post.cta.title}</h2>
            <p className="mt-3 text-sm leading-relaxed text-muted">{post.cta.description}</p>
            <Link href={post.cta.href} className="mt-5 inline-flex min-h-11 w-full items-center justify-center rounded-lg bg-accent px-4 py-3 text-center text-sm font-bold text-background hover:bg-accent-hover">{post.cta.label} <span aria-hidden="true" className="ml-2">→</span></Link>
          </div>
          <Link href="/blog" className="inline-flex min-h-11 items-center font-semibold text-accent-secondary hover:underline"><span aria-hidden="true" className="mr-2">←</span> Back to all stories</Link>
        </aside>
      </div>
      <section className="mt-14 border-t border-card-border/30 pt-9" aria-labelledby="more-stories">
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3"><h2 id="more-stories" className="text-2xl font-bold">More from PixelNation</h2><Link href="/blog" className="font-semibold text-accent hover:underline">All articles →</Link></div>
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">{related.map((item) => <BlogCard key={item.slug} post={item} />)}</div>
      </section>
    </article>
  );
}
