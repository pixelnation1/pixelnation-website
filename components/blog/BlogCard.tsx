import Image from "next/image";
import Link from "next/link";
import { BLOG_AUTHOR, formatBlogDate, type BlogPost } from "@/lib/seo/blog";

export function BlogMeta({ post }: { post: BlogPost }) {
  return <p className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-muted">
    <time dateTime={post.datePublished}>{formatBlogDate(post.datePublished)}</time>
    <span aria-hidden="true">·</span>
    <span>{post.readTimeMinutes} min read</span>
  </p>;
}

export function BlogCard({ post }: { post: BlogPost }) {
  return (
    <article className="group flex min-w-0 flex-col overflow-hidden rounded-2xl border border-card-border/45 bg-card transition-colors hover:border-accent">
      <Link href={"/blog/" + post.slug} className="relative block aspect-[16/10] overflow-hidden bg-background" aria-label={post.title}>
        <Image src={post.image} alt={post.imageAlt} fill sizes="(max-width: 639px) 100vw, (max-width: 1023px) 50vw, 350px" className="object-cover transition-transform duration-300 group-hover:scale-[1.035]" />
      </Link>
      <div className="flex flex-1 flex-col p-5 sm:p-6">
        <p className="text-xs font-semibold uppercase tracking-wide text-accent-secondary">{post.category}</p>
        <h3 className="mt-2 text-xl font-bold leading-snug">
          <Link href={"/blog/" + post.slug} className="hover:text-accent">{post.title}</Link>
        </h3>
        <p className="mt-3 flex-1 text-sm leading-relaxed text-muted">{post.description}</p>
        <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-white/10 pt-4">
          <BlogMeta post={post} />
          <Link href={"/blog/" + post.slug} className="text-sm font-semibold text-accent hover:underline" aria-label={"Read " + post.title}>Read article <span aria-hidden="true">→</span></Link>
        </div>
      </div>
    </article>
  );
}

export function FeaturedBlogPost({ post }: { post: BlogPost }) {
  return (
    <article className="grid overflow-hidden rounded-2xl border border-card-border/70 bg-card lg:grid-cols-[1.13fr_1fr]">
      <Link href={"/blog/" + post.slug} className="group relative block min-h-[240px] overflow-hidden bg-background sm:min-h-[340px] lg:min-h-[420px]" aria-label={post.title}>
        <Image src={post.image} alt={post.imageAlt} fill preload sizes="(max-width: 1023px) 100vw, 600px" className="object-cover transition-transform duration-500 group-hover:scale-[1.035]" />
        <div className="absolute inset-0 bg-gradient-to-t from-background/60 via-transparent to-transparent" aria-hidden="true" />
        <span className="absolute left-4 top-4 rounded-md bg-accent px-3 py-1.5 text-xs font-bold uppercase tracking-wide text-background sm:left-6 sm:top-6">Featured story</span>
      </Link>
      <div className="flex flex-col justify-center p-6 sm:p-9 lg:p-10">
        <p className="text-xs font-bold uppercase tracking-[0.14em] text-accent-secondary">{post.category}</p>
        <h2 className="mt-3 text-3xl font-bold leading-tight tracking-tight sm:text-4xl"><Link href={"/blog/" + post.slug} className="hover:text-accent">{post.title}</Link></h2>
        <p className="mt-4 text-base leading-relaxed text-muted sm:text-lg">{post.description}</p>
        <div className="mt-6 flex flex-wrap items-center gap-3"><span className="text-sm font-semibold">{BLOG_AUTHOR}</span><BlogMeta post={post} /></div>
        <Link href={"/blog/" + post.slug} className="mt-7 inline-flex min-h-12 w-fit items-center gap-3 rounded-lg bg-accent px-6 py-3 font-semibold text-background transition hover:bg-accent-hover">Read the story <span aria-hidden="true">→</span></Link>
      </div>
    </article>
  );
}
