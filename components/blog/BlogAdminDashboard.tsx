"use client";

import Image from "next/image";
import Link from "next/link";
import { useMemo, useState } from "react";
import { BLOG_CATEGORIES, type BlogCategory } from "@/lib/seo/blog";
import { BLOG_MEDIA, BLOG_CTAS, centralLocal, centralToIso, effectiveBlogStatus, isValidBlogImage, makeSlug, newBlogInput, readingMinutes, type BlogEditorInput, type BlogEditorPost, type BlogStatus } from "@/lib/blog/editor";

type View = "all" | BlogStatus;
type Intent = "draft" | "schedule" | "publish" | "save";
const fieldClass = "mt-1.5 min-h-11 w-full rounded-lg border border-white/15 bg-background px-3 py-2.5 text-sm text-foreground outline-none focus:border-accent-secondary focus:ring-1 focus:ring-accent-secondary";
const panelClass = "rounded-xl border border-white/15 bg-card";

function badge(status: BlogStatus) {
  const cls = status === "published" ? "bg-emerald-500/15 text-emerald-300" : status === "scheduled" ? "bg-accent-secondary-muted text-accent-secondary" : "bg-white/10 text-muted";
  return <span className={"inline-flex rounded-full px-2.5 py-1 text-xs font-semibold capitalize " + cls}>{status}</span>;
}
function dateText(iso: string | null) {
  return iso ? new Intl.DateTimeFormat("en-US", { timeZone: "America/Chicago", month: "short", day: "numeric", year: "numeric", hour: "numeric", minute: "2-digit", timeZoneName: "short" }).format(new Date(iso)) : "—";
}
function toInput(post: BlogEditorPost): BlogEditorInput {
  return { title: post.title, slug: post.slug, description: post.description, category: post.category, image: post.image, imageAlt: post.imageAlt, featured: !!post.featured, keywords: post.keywords, intro: post.intro, sections: post.sections.length ? post.sections : [{ heading: "", paragraphs: [""] }], cta: post.cta };
}

export function BlogAdminDashboard({ initialPosts, preview }: { initialPosts: BlogEditorPost[]; preview: boolean }) {
  const [posts, setPosts] = useState(initialPosts);
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<View>("all");
  const [selected, setSelected] = useState<BlogEditorPost | null>(null);
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState<BlogEditorInput>(newBlogInput);
  const [schedule, setSchedule] = useState("");
  const [keywords, setKeywords] = useState("");
  const [mode, setMode] = useState<"edit" | "preview">("edit");
  const [saving, setSaving] = useState(false);
  const [notice, setNotice] = useState("");
  const [failure, setFailure] = useState("");
  const [dirty, setDirty] = useState(false);
  const visible = useMemo(() => posts.filter((p) => (filter === "all" || effectiveBlogStatus(p) === filter) && [p.title, p.slug, p.category].join(" ").toLowerCase().includes(query.trim().toLowerCase())), [posts, filter, query]);
  const count = (status: View) => status === "all" ? posts.length : posts.filter((p) => effectiveBlogStatus(p) === status).length;
  const currentStatus = selected ? effectiveBlogStatus(selected) : "draft";
  function show(post: BlogEditorPost | null) {
    if (dirty && !window.confirm("Discard your unsaved changes?")) return;
    setSelected(post); setInput(post ? toInput(post) : newBlogInput());
    setSchedule(post?.publishAt && effectiveBlogStatus(post) === "scheduled" ? centralLocal(post.publishAt) : "");
    setKeywords(post?.keywords.join(", ") ?? ""); setOpen(true); setMode("edit"); setDirty(false); setFailure(""); setNotice("");
  }
  function patch<K extends keyof BlogEditorInput>(key: K, value: BlogEditorInput[K]) {
    setInput((old) => ({ ...old, [key]: value })); setDirty(true);
  }
  function changeTitle(title: string) {
    setInput((old) => ({ ...old, title, slug: !selected && (!old.slug || old.slug === makeSlug(old.title)) ? makeSlug(title) : old.slug }));
    setDirty(true);
  }
  function editSection(index: number, key: "heading" | "paragraphs", value: string | string[]) {
    setInput((old) => ({ ...old, sections: old.sections.map((section, i) => i === index ? { ...section, [key]: value } : section) })); setDirty(true);
  }
  async function save(intent: Intent) {
    setFailure(""); setNotice("");
    if (!input.title.trim()) { setFailure("Enter a title before saving."); return; }
    let publishAt: string | null = null;
    if (intent === "schedule") {
      publishAt = centralToIso(schedule);
      if (!publishAt || Date.parse(publishAt) <= Date.now() + 30000) { setFailure("Choose a valid Central Time date and time at least 30 seconds in the future. Avoid the daylight saving time change hour."); return; }
    }
    if (intent === "publish" && currentStatus !== "published" && !window.confirm("Publish this article to the blog now?")) return;
    if (intent === "draft" && currentStatus === "published" && !window.confirm("Move this published article back to draft and remove it from the public blog?")) return;
    if (intent === "schedule" && currentStatus === "published" && !window.confirm("Unpublish the article until the scheduled time?")) return;
    setSaving(true);
    try {
      const res = await fetch("/api/admin/blog", { method: "POST", credentials: "same-origin", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ id: selected?.id ?? null, expectedUpdatedAt: selected?.updatedAt, intent, publishAt, post: { ...input, slug: input.slug || makeSlug(input.title), keywords: keywords.split(",").map((word) => word.trim()).filter(Boolean) } }) });
      const data = await res.json();
      if (!res.ok || !data.post) throw new Error(data.error || "Unable to save.");
      const result = data.post as BlogEditorPost;
      setPosts((old) => [result, ...old.filter((p) => p.id !== result.id)]);
      setSelected(result); setInput(toInput(result)); setKeywords(result.keywords.join(", "));
      setSchedule(result.publishAt && effectiveBlogStatus(result) === "scheduled" ? centralLocal(result.publishAt) : "");
      setNotice(effectiveBlogStatus(result) === "scheduled" ? "Scheduled for " + dateText(result.publishAt) + "." : effectiveBlogStatus(result) === "published" ? "Article is published." : "Draft saved.");
      setDirty(false);
    } catch (error) { setFailure(error instanceof Error ? error.message : "Unable to save."); }
    finally { setSaving(false); }
  }

  return (
    <div className="mx-auto max-w-7xl px-4 pb-16 pt-9 sm:pt-12">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div><p className="text-xs font-semibold uppercase tracking-widest text-accent-secondary">PixelNation · Staff only</p><h1 className="mt-2 text-3xl font-bold tracking-tight sm:text-4xl">Blog Studio</h1><p className="mt-2 max-w-2xl text-sm text-muted">Create, organize and publish your stories. All publication times are Central Time.</p></div>
        <div className="flex flex-wrap items-center gap-2"><Link href="/blog" className="inline-flex min-h-11 items-center rounded-lg border border-white/20 px-4 py-2.5 text-sm font-semibold text-muted hover:text-accent">View blog ↗</Link><button type="button" onClick={() => show(null)} className="min-h-11 rounded-lg bg-accent px-4 py-2.5 text-sm font-bold text-background hover:bg-accent-hover">+ New post</button></div>
      </div>
      {preview && <p className="mt-4 text-xs text-muted">Preview deployment uses the live PixelNation publishing database. Only publish articles you want customers to see.</p>}
      <div className="mt-7 grid grid-cols-2 gap-3 sm:grid-cols-4">
        {(["all", "draft", "scheduled", "published"] as const).map((status) => <button key={status} type="button" onClick={() => setFilter(status)} aria-pressed={filter === status} className={"rounded-xl border p-4 text-left transition " + (filter === status ? "border-accent bg-accent-muted" : "border-white/15 bg-card hover:border-accent/50")}><span className="block text-2xl font-bold tabular-nums">{count(status)}</span><span className="mt-1 block text-sm capitalize text-muted">{status === "all" ? "All posts" : status === "draft" ? "Drafts" : status}</span></button>)}
      </div>
      <div className={"mt-7 grid gap-5 items-start " + (open ? "xl:grid-cols-[minmax(300px,0.85fr)_minmax(0,1.65fr)]" : "")}>
        <section className={panelClass + " overflow-hidden"} aria-label="Article management">
          <div className="border-b border-white/10 p-4"><div className="flex flex-wrap items-center justify-between gap-2"><h2 className="font-bold">Articles</h2><span className="text-sm text-muted">{visible.length} {visible.length === 1 ? "post" : "posts"}</span></div><label><span className="sr-only">Search articles</span><input type="search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search posts…" className={fieldClass + " mt-3"} /></label></div>
          {visible.length === 0 ? <div className="p-7 text-center"><p className="font-semibold">No matching posts</p><p className="mt-2 text-sm text-muted">Create an article or adjust the search.</p><button className="mt-4 rounded-lg bg-accent px-4 py-2 font-semibold text-background" onClick={() => show(null)}>New post</button></div> :
          <ul className="divide-y divide-white/10">{visible.map((post) => (
            <li key={post.id}><button type="button" onClick={() => show(post)} className={"flex w-full items-start gap-3 p-4 text-left hover:bg-white/5 " + (selected?.id === post.id && open ? "bg-accent-muted" : "")}>
              <div className="relative mt-1 hidden aspect-[4/3] w-16 shrink-0 overflow-hidden rounded-md border border-white/10 sm:block"><Image src={post.image} alt="" fill sizes="64px" className="object-cover" /></div>
              <div className="min-w-0 flex-1"><div className="flex flex-wrap items-center gap-2">{badge(effectiveBlogStatus(post))}{post.featured && <span className="text-xs text-accent">Featured</span>}</div><h3 className="mt-2 break-words text-sm font-semibold">{post.title}</h3><p className="mt-1 text-xs text-muted">{post.category} · {post.publishAt ? dateText(post.publishAt) : "Draft"}</p></div><span aria-hidden="true" className="mt-2 text-muted">›</span>
            </button></li>
          ))}</ul>}
        </section>
        {open && <section className={panelClass + " min-w-0 overflow-hidden"} aria-label="Article editor">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 p-4 sm:p-5">
            <div><div className="flex flex-wrap items-center gap-2"><h2 className="text-lg font-bold">{selected ? "Edit article" : "New article"}</h2>{badge(currentStatus)}{dirty && <span className="text-xs text-accent">Unsaved changes</span>}</div><p className="mt-1 text-xs text-muted">{readingMinutes(input)} min read · {selected ? "Updated " + dateText(selected.updatedAt) : "Not saved yet"}</p></div>
            <div className="flex items-center gap-1 rounded-lg border border-white/15 bg-background p-1">
              {(["edit", "preview"] as const).map((view) => <button type="button" key={view} aria-pressed={mode === view} onClick={() => setMode(view)} className={"rounded px-3 py-2 text-xs font-semibold capitalize " + (mode === view ? "bg-accent text-background" : "text-muted")}>{view}</button>)}
              <button type="button" onClick={() => { if (!dirty || window.confirm("Discard your unsaved changes?")) { setOpen(false); setDirty(false); setFailure(""); } }} className="ml-1 px-2 text-lg text-muted" aria-label="Close editor">×</button>
            </div>
          </div>
          {mode === "edit" ? <div className="space-y-6 p-4 sm:p-6">
            <div className="grid gap-4 sm:grid-cols-2">
              <label className="sm:col-span-2 text-sm font-medium">Title <input className={fieldClass} value={input.title} onChange={(e) => changeTitle(e.target.value)} maxLength={180} placeholder="Article headline" /></label>
              <label className="text-sm font-medium">Category<select className={fieldClass} value={input.category} onChange={(e) => patch("category", e.target.value as BlogCategory)}>{BLOG_CATEGORIES.map((category) => <option key={category}>{category}</option>)}</select></label>
              <label className="text-sm font-medium">URL slug<input className={fieldClass} disabled={currentStatus === "published"} value={input.slug} onChange={(e) => patch("slug", e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, "-"))} placeholder="article-url" maxLength={100} /></label>
              <label className="sm:col-span-2 text-sm font-medium">Excerpt<textarea className={fieldClass + " min-h-20 resize-y"} value={input.description} onChange={(e) => patch("description", e.target.value)} maxLength={400} placeholder="A short summary for the feed and search results." /></label>
              <label className="sm:col-span-2 flex items-center gap-2 text-sm"><input type="checkbox" checked={input.featured} onChange={(e) => patch("featured", e.target.checked)} className="size-4 accent-accent" /> Feature this article on the blog homepage</label>
            </div>
            <div className="border-t border-white/10 pt-5"><h3 className="font-semibold">Cover image</h3>
              <div className="mt-3 grid gap-4 sm:grid-cols-[160px_1fr]">
              {isValidBlogImage(input.image) && <div className="relative aspect-[16/10] overflow-hidden rounded-lg border border-white/15"><Image src={input.image} alt={input.imageAlt || ""} fill sizes="160px" className="object-contain bg-background" /></div>}
              <div className="space-y-3"><label className="block text-sm font-medium">PixelNation image<select className={fieldClass} value={BLOG_MEDIA.some((media) => media.path === input.image) ? input.image : "custom"} onChange={(e) => { if (e.target.value === "custom") patch("image", "/images/"); else { patch("image", e.target.value); patch("imageAlt", BLOG_MEDIA.find((media) => media.path === e.target.value)?.label ?? ""); } }}>{BLOG_MEDIA.map((media) => <option key={media.path} value={media.path}>{media.label}</option>)}<option value="custom">Existing image path</option></select></label>
              {!BLOG_MEDIA.some((media) => media.path === input.image) && <label className="block text-sm">Existing image path<input className={fieldClass} value={input.image} onChange={(e) => patch("image", e.target.value)} placeholder="/images/photo.webp" /></label>}
              <label className="block text-sm font-medium">Image description<input className={fieldClass} value={input.imageAlt} onChange={(e) => patch("imageAlt", e.target.value)} maxLength={250} /></label></div></div>
            </div>
            <div className="border-t border-white/10 pt-5"><h3 className="font-semibold">Article content</h3>
              <label className="mt-4 block text-sm font-medium">Introduction<textarea className={fieldClass + " min-h-28 resize-y"} value={input.intro} onChange={(e) => patch("intro", e.target.value)} placeholder="Open with the main idea." /></label>
              {input.sections.map((section, index) => <div key={index} className="mt-4 space-y-3 rounded-xl border border-white/15 bg-background/40 p-3 sm:p-4">
                <div className="flex items-center justify-between gap-2"><span className="text-xs font-semibold uppercase tracking-wide text-muted">Section {index + 1}</span><button type="button" onClick={() => patch("sections", input.sections.filter((_, i) => i !== index))} className="text-xs font-semibold text-red-300 hover:underline">Remove</button></div>
                <label className="block text-sm">Heading<input className={fieldClass} value={section.heading} onChange={(e) => editSection(index, "heading", e.target.value)} placeholder="Section heading" /></label>
                <label className="block text-sm">Paragraphs<textarea className={fieldClass + " min-h-36 resize-y"} value={section.paragraphs.join("\n")} onChange={(e) => editSection(index, "paragraphs", e.target.value.split("\n"))} placeholder="Write the section. Start a new line for each paragraph." /></label>
              </div>)}
              <button type="button" disabled={input.sections.length >= 20} onClick={() => patch("sections", [...input.sections, { heading: "", paragraphs: [""] }])} className="mt-4 rounded-lg border border-accent-secondary/50 px-4 py-2 text-sm font-semibold text-accent-secondary hover:bg-accent-secondary-muted disabled:opacity-50">+ Add section</button>
            </div>
            <div className="border-t border-white/10 pt-5"><h3 className="font-semibold">Search &amp; related service</h3>
              <label className="mt-4 block text-sm font-medium">Keywords (comma separated)<input className={fieldClass} value={keywords} onChange={(e) => { setKeywords(e.target.value); setDirty(true); }} placeholder="console repair, HDMI, Emporia" /></label>
              <div className="mt-4 grid gap-4 sm:grid-cols-2">
                <label className="text-sm font-medium">Service link<select className={fieldClass} value={input.cta.href} onChange={(e) => patch("cta", { ...input.cta, href: e.target.value })}>{BLOG_CTAS.map((option) => <option key={option.href} value={option.href}>{option.label}</option>)}</select></label>
                <label className="text-sm font-medium">Button label<input className={fieldClass} value={input.cta.label} onChange={(e) => patch("cta", { ...input.cta, label: e.target.value })} /></label>
                <label className="sm:col-span-2 text-sm font-medium">Call to action title<input className={fieldClass} value={input.cta.title} onChange={(e) => patch("cta", { ...input.cta, title: e.target.value })} /></label>
                <label className="sm:col-span-2 text-sm font-medium">Call to action description<textarea className={fieldClass + " min-h-20 resize-y"} value={input.cta.description} onChange={(e) => patch("cta", { ...input.cta, description: e.target.value })} /></label>
              </div>
            </div>
          </div> : <div className="p-5 sm:p-7">
            <p className="text-xs font-semibold uppercase tracking-wide text-accent-secondary">{input.category}</p><h2 className="mt-3 text-3xl font-extrabold tracking-tight">{input.title || "Untitled article"}</h2><p className="mt-4 text-muted">{input.description}</p>
            {isValidBlogImage(input.image) && <div className="relative mt-6 aspect-video overflow-hidden rounded-xl border border-white/15 bg-background"><Image src={input.image} alt={input.imageAlt} fill sizes="(max-width: 1200px) 90vw, 700px" className={input.featured ? "object-contain" : "object-cover"} /></div>}
            <p className="mt-6 whitespace-pre-line text-lg font-medium">{input.intro}</p>{input.sections.map((section, index) => <div key={index} className="mt-6"><h3 className="text-xl font-bold">{section.heading}</h3>{section.paragraphs.filter(Boolean).map((paragraph, i) => <p key={i} className="mt-3 leading-7 text-muted">{paragraph}</p>)}</div>)}
            <div className="mt-6 rounded-xl border border-accent/40 bg-accent-muted p-4"><h3 className="font-bold">{input.cta.title}</h3><p className="mt-2 text-sm text-muted">{input.cta.description}</p><span className="mt-3 inline-flex rounded-lg bg-accent px-3 py-2 text-sm font-semibold text-background">{input.cta.label} →</span></div>
            <p className="mt-4 text-xs text-muted">Private draft preview — unsaved changes are visible only in this editor.</p>
          </div>}
          <div className="space-y-4 border-t border-white/10 bg-background/50 p-4 sm:p-5">
            <div className="flex flex-wrap items-end gap-3"><label className="min-w-[220px] flex-1 text-sm font-semibold">Schedule for (Central Time)<input type="datetime-local" value={schedule} onChange={(e) => { setSchedule(e.target.value); setDirty(true); }} className={fieldClass + " [color-scheme:dark]"} /></label><button type="button" disabled={saving || !schedule} onClick={() => save("schedule")} className="min-h-11 rounded-lg border border-accent-secondary px-4 py-2.5 text-sm font-bold text-accent-secondary hover:bg-accent-secondary-muted disabled:opacity-40">Schedule post</button></div>
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap gap-2"><button type="button" disabled={saving} onClick={() => save(currentStatus === "draft" ? "draft" : "save")} className="min-h-11 rounded-lg border border-white/25 px-4 py-2.5 text-sm font-semibold hover:bg-white/10 disabled:opacity-50">{saving ? "Saving…" : currentStatus === "draft" ? "Save draft" : "Save changes"}</button>{currentStatus !== "draft" && <button type="button" disabled={saving} onClick={() => save("draft")} className="min-h-11 rounded-lg border border-white/15 px-3 text-sm text-muted hover:text-foreground disabled:opacity-50">Move to draft</button>}</div>
              <button type="button" disabled={saving} onClick={() => save("publish")} className="min-h-11 rounded-lg bg-accent px-5 py-2.5 text-sm font-bold text-background hover:bg-accent-hover disabled:opacity-50">{currentStatus === "published" ? "Update published post" : "Publish now"}</button>
            </div>
            {failure && <p role="alert" className="rounded-lg border border-red-400/40 bg-red-400/10 p-3 text-sm text-red-200">{failure}</p>}
            {notice && <p role="status" className="rounded-lg border border-emerald-400/40 bg-emerald-400/10 p-3 text-sm text-emerald-200">{notice}{selected && effectiveBlogStatus(selected) === "published" && <Link href={"/blog/" + selected.slug} className="ml-2 font-semibold underline">View article</Link>}</p>}
          </div>
        </section>}
      </div>
    </div>
  );
}
