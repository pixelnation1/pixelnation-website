import { BLOG_CATEGORIES, type BlogCategory, type BlogPost } from "@/lib/seo/blog";

export const BLOG_MEDIA = [
  { path: "/images/ps5-hdmi-port-repair-microscope.webp", label: "HDMI repair sequence" },
  { path: "/images/ps5-hdmi-port-replacement-before-after.webp", label: "HDMI before and after" },
  { path: "/images/repair-photos/microscope-repair-bench.webp", label: "Microscope repair bench" },
  { path: "/images/repair-photos/phone-disassembly.webp", label: "Phone repair" },
  { path: "/images/repair-photos/laptop-motherboard-repair.webp", label: "Laptop board repair" },
  { path: "/images/repair-photos/ps5-console.webp", label: "PS5 console" },
  { path: "/images/repair-photos/xbox-series-s-console.webp", label: "Xbox console" },
  { path: "/images/repair-photos/hard-drive-components.webp", label: "Hard drive components" },
  { path: "/images/repair-photos/appliance-technician.webp", label: "Appliance repair" },
  { path: "/images/repair-photos/hands-on-soldering.webp", label: "Hands-on soldering" },
  { path: "/images/prints/tabletop/chocobo-open.jpg", label: "Custom deck box" },
  { path: "/images/prints/flame-box.webp", label: "Custom 3D printed box" },
  { path: "/images/prints/sci-fi-cube.webp", label: "Custom sci-fi print" },
] as const;

export const BLOG_CTAS = [
  { href: "/contact", label: "Contact PixelNation" },
  { href: "/start-repair", label: "Request a repair" },
  { href: "/repairs", label: "Repair services" },
  { href: "/phone-repair", label: "Phone repair" },
  { href: "/computer-repair", label: "Computer repair" },
  { href: "/console-repair", label: "Console repair" },
  { href: "/appliance-repair", label: "Appliance repair" },
  { href: "/board-repair", label: "Board-level repair" },
  { href: "/data-recovery", label: "Data recovery" },
  { href: "/3d-printing", label: "3D printing" },
  { href: "/training", label: "Training" },
  { href: "/techlab", label: "TechLab" },
  { href: "/tcg", label: "Trading cards" },
  { href: "/knowledge", label: "Knowledge Hub" },
  { href: "/mail-in-repair", label: "Mail-in repair" },
] as const;

export type BlogStatus = "draft" | "scheduled" | "published";
export type BlogEditorPost = Omit<BlogPost, "datePublished" | "dateModified"> & {
  id: string;
  status: BlogStatus;
  publishAt: string | null;
  updatedAt: string;
  createdAt: string;
};
export type BlogEditorInput = {
  title: string;
  slug: string;
  description: string;
  category: BlogCategory;
  image: string;
  imageAlt: string;
  featured: boolean;
  keywords: string[];
  intro: string;
  sections: { heading: string; paragraphs: string[] }[];
  cta: BlogPost["cta"];
};

export function makeSlug(title: string) {
  return title.toLowerCase().normalize("NFKD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 100).replace(/-+$/g, "");
}

export function effectiveBlogStatus(post: Pick<BlogEditorPost, "status" | "publishAt">, now = Date.now()): BlogStatus {
  return post.status !== "draft" && post.publishAt && new Date(post.publishAt).getTime() <= now ? "published" : post.status;
}

export function newBlogInput(): BlogEditorInput {
  return {
    title: "", slug: "", description: "", category: BLOG_CATEGORIES[0],
    image: BLOG_MEDIA[2].path, imageAlt: "Microscope at a repair workstation",
    featured: false, keywords: [], intro: "", sections: [{ heading: "", paragraphs: [""] }],
    cta: { title: "Need help from PixelNation?", description: "Contact our team to find out how we can help.", label: "Contact PixelNation", href: "/contact" },
  };
}

export function readingMinutes(input: Pick<BlogEditorInput, "intro" | "sections">) {
  const words = [input.intro, ...input.sections.flatMap((section) => [section.heading, ...section.paragraphs])].join(" ").trim().split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.ceil(words / 200));
}

const centralFormatter = new Intl.DateTimeFormat("en-CA", {
  timeZone: "America/Chicago", year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", hourCycle: "h23",
});

export function centralLocal(iso: string | null) {
  if (!iso || !Number.isFinite(new Date(iso).getTime())) return "";
  const parts = Object.fromEntries(centralFormatter.formatToParts(new Date(iso)).map((part) => [part.type, part.value]));
  return parts.year + "-" + parts.month + "-" + parts.day + "T" + parts.hour + ":" + parts.minute;
}

/** Central time uses UTC-5 or UTC-6. Match the actual wall-clock instant;
 * reject ambiguous/invalid local times rather than silently schedule wrong. */
export function centralToIso(local: string) {
  if (!/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(local)) return null;
  const base = Date.parse(local + ":00Z");
  if (!Number.isFinite(base)) return null;
  const matches = [5, 6].map((offset) => new Date(base + offset * 3600000).toISOString()).filter((iso) => centralLocal(iso) === local);
  return matches.length === 1 ? matches[0] : null;
}

export function isValidBlogImage(path: string) {
  return /^\/images\/[A-Za-z0-9_-]+(?:\/[A-Za-z0-9_-]+)*\.(?:webp|png|jpg|jpeg|avif)$/i.test(path);
}

export function validateBlogInput(value: unknown, publish: boolean): BlogEditorInput {
  if (!value || typeof value !== "object") throw new Error("Invalid article.");
  const data = value as Record<string, unknown>;
  function text(v: unknown, max: number, label: string, required = false) {
    if (typeof v !== "string") throw new Error(label + " must be text.");
    const t = v.trim();
    if (t.length > max) throw new Error(label + " is too long.");
    if (required && !t) throw new Error(label + " is required.");
    return t;
  }
  const title = text(data.title, 180, "Title", true);
  const slug = text(data.slug || makeSlug(title), 100, "Slug", true);
  if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug)) throw new Error("Use lowercase letters, numbers and hyphens in the slug.");
  if (!BLOG_CATEGORIES.includes(data.category as BlogCategory)) throw new Error("Choose a category.");
  const image = text(data.image, 300, "Image", true);
  if (!isValidBlogImage(image)) throw new Error("Choose a valid PixelNation image path.");
  const description = text(data.description, 400, "Excerpt", publish);
  const imageAlt = text(data.imageAlt, 250, "Image description", publish);
  const intro = text(data.intro, 6000, "Introduction", publish);
  if (!Array.isArray(data.sections) || data.sections.length > 20) throw new Error("Use up to 20 article sections.");
  const sections = data.sections.map((item, index) => {
    if (!item || typeof item !== "object" || !Array.isArray(item.paragraphs) || item.paragraphs.length > 30) throw new Error("Invalid article section.");
    return { heading: text(item.heading, 200, "Section " + (index + 1) + " heading"), paragraphs: item.paragraphs.map((p: unknown) => text(p, 12000, "Paragraph")).filter(Boolean) };
  }).filter((s) => s.heading || s.paragraphs.length);
  if (publish && (!sections.length || sections.some((s) => !s.heading || !s.paragraphs.length))) throw new Error("Add at least one complete section with a heading and paragraph.");
  if (!Array.isArray(data.keywords) || data.keywords.length > 20) throw new Error("Use up to 20 keywords.");
  const keywords = [...new Set(data.keywords.map((k) => text(k, 80, "Keyword")).filter(Boolean))];
  if (!data.cta || typeof data.cta !== "object") throw new Error("Choose a related service.");
  const cta = data.cta as Record<string, unknown>;
  const href = text(cta.href, 200, "Related service link", true);
  if (!BLOG_CTAS.some((option) => option.href === href)) throw new Error("Choose a PixelNation service link.");
  return { title, slug, category: data.category as BlogCategory, description, image, imageAlt, featured: data.featured === true, intro, sections, keywords, cta: { title: text(cta.title, 150, "CTA title", publish), description: text(cta.description, 400, "CTA description", publish), label: text(cta.label, 80, "CTA label", publish), href } };
}
