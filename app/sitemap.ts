import type { MetadataRoute } from "next";
import { getAllSitemapEntries } from "@/lib/seo/routes";
import { buildCanonical } from "@/lib/seo/site-seo";
import { getPublishedBlogPosts } from "@/lib/blog/store";

export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const now = new Date();
  let posts: Awaited<ReturnType<typeof getPublishedBlogPosts>> = [];
  try { posts = await getPublishedBlogPosts(); } catch { /* Preserve non-blog sitemap if publishing database is unavailable. */ }
  const dates = new Map(posts.map((post) => ["/blog/" + post.slug, new Date(post.dateModified ?? post.datePublished)]));
  return getAllSitemapEntries(posts).map((entry) => ({
    url: buildCanonical(entry.path),
    lastModified: dates.get(entry.path) ?? now,
    changeFrequency: entry.changeFrequency,
    priority: entry.priority,
  }));
}
