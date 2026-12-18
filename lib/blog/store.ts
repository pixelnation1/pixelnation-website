import "server-only";
import { createClient } from "@supabase/supabase-js";
import { getSupabaseAnonKey, getSupabaseUrl, isSupabaseBrowserConfigured } from "@/lib/supabase/env";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import type { BlogPost } from "@/lib/seo/blog";
import { type BlogEditorInput, type BlogEditorPost, type BlogStatus, readingMinutes } from "@/lib/blog/editor";

type Row = {
  id: string; slug: string; title: string; description: string; category: BlogPost["category"];
  image: string; image_alt: string; featured: boolean; keywords: string[]; intro: string;
  sections: BlogPost["sections"]; cta: BlogPost["cta"]; read_time_minutes: number;
  status: BlogStatus; publish_at: string | null; updated_at: string; created_at: string;
};
const TABLE = "blog_posts";
const FIELDS = "id,slug,title,description,category,image,image_alt,featured,keywords,intro,sections,cta,read_time_minutes,status,publish_at,updated_at,created_at";

function fromRow(row: Row): BlogEditorPost {
  return { id: row.id, slug: row.slug, title: row.title, description: row.description, category: row.category, image: row.image, imageAlt: row.image_alt, featured: row.featured, keywords: row.keywords, intro: row.intro, sections: row.sections, cta: row.cta, readTimeMinutes: row.read_time_minutes, status: row.status, publishAt: row.publish_at, updatedAt: row.updated_at, createdAt: row.created_at };
}
function publicPost(row: Row): BlogPost {
  const { id: _id, status: _status, publishAt, createdAt: _created, updatedAt, ...post } = fromRow(row);
  return { ...post, datePublished: publishAt!, dateModified: updatedAt };
}
function anonymousClient() {
  if (!isSupabaseBrowserConfigured()) return null;
  return createClient(getSupabaseUrl(), getSupabaseAnonKey(), {
    auth: { autoRefreshToken: false, persistSession: false, detectSessionInUrl: false },
    global: { fetch: (input, init) => fetch(input, { ...init, cache: "no-store" }) },
  });
}

export async function getPublishedBlogPosts(): Promise<BlogPost[]> {
  const client = anonymousClient();
  if (!client) return [];
  const { data, error } = await client.from(TABLE).select(FIELDS).in("status", ["published", "scheduled"]).lte("publish_at", new Date().toISOString()).order("publish_at", { ascending: false });
  if (error) { console.error("[blog] Public feed unavailable", error.code); throw new Error("Blog feed is temporarily unavailable."); }
  return (data as Row[]).map(publicPost);
}

export async function getPublishedBlogPost(slug: string): Promise<BlogPost | undefined> {
  const client = anonymousClient();
  if (!client) return undefined;
  const { data, error } = await client.from(TABLE).select(FIELDS).eq("slug", slug).in("status", ["published", "scheduled"]).lte("publish_at", new Date().toISOString()).maybeSingle();
  if (error) { console.error("[blog] Article unavailable", error.code); throw new Error("Article temporarily unavailable."); }
  return data ? publicPost(data as Row) : undefined;
}

/** Call only after requireBlogAdmin(); the authenticated client is still restricted
 * by database RLS. No service-role key is needed for editorial operations. */
export async function getAdminBlogPosts(): Promise<BlogEditorPost[]> {
  const client = await createSupabaseServerClient();
  const { data, error } = await client.from(TABLE).select(FIELDS).order("updated_at", { ascending: false });
  if (error) { console.error("[blog-admin] List failed", error.code); throw new Error("Unable to load posts."); }
  return (data as Row[]).map(fromRow);
}
export async function getAdminBlogPost(id: string): Promise<BlogEditorPost | undefined> {
  const client = await createSupabaseServerClient();
  const { data, error } = await client.from(TABLE).select(FIELDS).eq("id", id).maybeSingle();
  if (error) throw new Error("Unable to load post.");
  return data ? fromRow(data as Row) : undefined;
}
export async function saveAdminBlogPost(input: BlogEditorInput, status: BlogStatus, publishAt: string | null, id: string | null, expectedUpdatedAt?: string): Promise<BlogEditorPost> {
  const client = await createSupabaseServerClient();
  const row = { slug: input.slug, title: input.title, description: input.description, category: input.category, image: input.image, image_alt: input.imageAlt, featured: input.featured, keywords: input.keywords, intro: input.intro, sections: input.sections, cta: input.cta, read_time_minutes: readingMinutes(input), status, publish_at: publishAt };
  const mutation = id ? client.from(TABLE).update(row).eq("id", id).eq("updated_at", expectedUpdatedAt ?? "") : client.from(TABLE).insert(row);
  const { data, error } = await mutation.select(FIELDS).maybeSingle();
  if (error?.code === "23505") throw new Error("That article slug is already in use.");
  if (error) { console.error("[blog-admin] Save failed", error.code); throw new Error("Could not save the article."); }
  if (!data) throw new Error("This article changed since you opened it. Reload the dashboard and try again.");
  return fromRow(data as Row);
}
