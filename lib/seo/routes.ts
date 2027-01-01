import { shop, shopSlugs } from "@/lib/print-store";
import { guides } from "@/lib/repair-guides";
import { BENCH_BREAKDOWNS } from "@/lib/repair-bench";
import { TECHLAB_PATH } from "@/lib/techlab";
import { RESOURCE_ROOT, RESOURCE_GUIDES } from "@/lib/technician-resources";
import { MOBILE_SOFTWARE_PATH, MOBILE_SOFTWARE_SERVICES } from "@/lib/mobile-software";
import { APPLIANCE_SERVICES } from "@/lib/appliance-services";
import { RECOVERY_CATEGORIES } from "@/lib/data-recovery-center";
import { PRINT_CATEGORIES } from "@/lib/printing";
import type { BlogPost } from "@/lib/seo/blog";
import { KNOWLEDGE_CATEGORIES } from "@/lib/knowledge/categories";
import { KNOWLEDGE_ARTICLES } from "@/lib/knowledge/articles";
import { PORTFOLIO_SLUGS } from "@/lib/portfolio";
import { CITY_SLUGS } from "@/lib/locations/cities";
import { SERVICE_SLUGS } from "@/lib/locations/services";
import { getAllCityServiceParams } from "@/lib/locations/content";
import { LOCAL_LANDING_SLUGS } from "@/lib/seo/local-landings";
import { MAIL_IN_SPECIALTIES } from "@/lib/seo/mail-in-specialties";
import { buildCanonical } from "@/lib/seo/site-seo";

export type SitemapEntry = {
  path: string;
  changeFrequency: "always" | "hourly" | "daily" | "weekly" | "monthly" | "yearly" | "never";
  priority: number;
};

/** Canonical public routes for sitemap and SEO audits. */
export const PUBLIC_ROUTES: SitemapEntry[] = [
  { path: "/", changeFrequency: "weekly", priority: 1 },
  { path: "/repairs", changeFrequency: "monthly", priority: 0.9 },
  { path: "/repair-answers", changeFrequency: "monthly", priority: 0.9 },
  { path: "/phone-repair", changeFrequency: "monthly", priority: 0.9 },
  { path: MOBILE_SOFTWARE_PATH, changeFrequency: "monthly", priority: 0.9 },
  ...MOBILE_SOFTWARE_SERVICES.map(item => ({ path: MOBILE_SOFTWARE_PATH+"/"+item.slug, changeFrequency: "monthly" as const, priority: 0.85 })),
  { path: "/computer-repair", changeFrequency: "monthly", priority: 0.9 },
  { path: "/appliance-repair", changeFrequency: "monthly", priority: 0.9 },
  ...APPLIANCE_SERVICES.map(item => ({ path: "/appliance-repair/" + item.slug, changeFrequency: "monthly" as const, priority: 0.85 })),
  { path: "/console-repair", changeFrequency: "monthly", priority: 0.9 },
  { path: "/data-recovery", changeFrequency: "monthly", priority: 0.9 },
  ...RECOVERY_CATEGORIES.map(item => ({ path: "/data-recovery/" + item.slug, changeFrequency: "monthly" as const, priority: 0.85 })),
  { path: "/board-repair", changeFrequency: "monthly", priority: 0.9 },
  { path: "/mail-in-repair", changeFrequency: "monthly", priority: 0.9 },
  ...MAIL_IN_SPECIALTIES.map(item => ({ path: "/mail-in-repair/" + item.slug, changeFrequency: "monthly" as const, priority: 0.85 })),
  { path: "/repair-partners", changeFrequency: "monthly", priority: 0.9 },
  { path: "/repair-bench", changeFrequency: "weekly", priority: 0.85 },
  ...BENCH_BREAKDOWNS.map(item => ({ path: "/repair-bench/" + item.slug, changeFrequency: "monthly" as const, priority: 0.75 })),
  { path: TECHLAB_PATH, changeFrequency: "monthly", priority: 0.85 },
  { path: TECHLAB_PATH + "/sample", changeFrequency: "monthly", priority: 0.75 },
  { path: RESOURCE_ROOT, changeFrequency: "monthly", priority: 0.85 },
  ...RESOURCE_GUIDES.map(g => ({ path: RESOURCE_ROOT + "/" + g.slug, changeFrequency: "monthly" as const, priority: 0.8 })),
  { path: RESOURCE_ROOT + "/suppliers", changeFrequency: "monthly", priority: 0.75 },
  { path: RESOURCE_ROOT + "/bench-checklist", changeFrequency: "monthly", priority: 0.8 },
  { path: "/training", changeFrequency: "monthly", priority: 0.85 },
  { path: "/collector-hub", changeFrequency: "weekly", priority: 0.9 },
  { path: "/arcade", changeFrequency: "weekly", priority: 0.7 },
  { path: "/trading-card-store-emporia-ks", changeFrequency: "weekly", priority: 0.7 },
  { path: "/trading-cards", changeFrequency: "weekly", priority: 0.7 },
  { path: "/buy-sell-trade", changeFrequency: "weekly", priority: 0.7 },
  { path: "/pokemon-cards-emporia-ks", changeFrequency: "weekly", priority: 0.7 },
  { path: "/magic-the-gathering-emporia-ks", changeFrequency: "weekly", priority: 0.7 },
  { path: "/sell-pokemon-cards", changeFrequency: "weekly", priority: 0.7 },
  { path: "/sell-magic-cards", changeFrequency: "weekly", priority: 0.7 },
  { path: "/tcg/magic", changeFrequency: "weekly", priority: 0.7 },
  { path: "/tcg/pokemon", changeFrequency: "weekly", priority: 0.7 },
  { path: "/tcg/singles", changeFrequency: "weekly", priority: 0.7 },
  { path: "/tcg/sealed", changeFrequency: "weekly", priority: 0.7 },
  { path: "/gaming", changeFrequency: "weekly", priority: 0.8 },
  { path: "/tcg", changeFrequency: "weekly", priority: 0.7 },
  { path: "/3d-printing/inventor-lab", changeFrequency: "monthly", priority: 0.75 },
  { path: "/3d-printing", changeFrequency: "monthly", priority: 0.8 },
  ...shopSlugs.map(slug => ({ path: shop + slug, changeFrequency: "weekly" as const, priority: 0.7 })),
  ...Object.keys(PRINT_CATEGORIES).map(slug => ({ path: "/3d-printing/" + slug, changeFrequency: "monthly" as const, priority: 0.7 })),
  { path: "/training/about", changeFrequency: "monthly", priority: 0.65 },
  { path: "/training/why-us", changeFrequency: "monthly", priority: 0.65 },
  { path: "/training/faq", changeFrequency: "monthly", priority: 0.65 },
  { path: "/training/policies", changeFrequency: "monthly", priority: 0.65 },
  { path: "/training-courses", changeFrequency: "monthly", priority: 0.85 },
  { path: "/law-enforcement-training", changeFrequency: "monthly", priority: 0.85 },
  { path: "/software-development", changeFrequency: "monthly", priority: 0.88 },
  { path: "/software-development/website-development", changeFrequency: "monthly", priority: 0.86 },
  { path: "/software-development/custom-saas-development", changeFrequency: "monthly", priority: 0.86 },
  { path: "/software-development/business-automation", changeFrequency: "monthly", priority: 0.86 },
  { path: "/portfolio", changeFrequency: "monthly", priority: 0.87 },
  { path: "/about", changeFrequency: "monthly", priority: 0.7 },
  { path: "/why-choose-pixelnation", changeFrequency: "monthly", priority: 0.7 },
  { path: "/repair-standards", changeFrequency: "monthly", priority: 0.75 },
  { path: "/contact", changeFrequency: "monthly", priority: 0.8 },
  { path: "/privacy-policy", changeFrequency: "yearly", priority: 0.4 },
  { path: "/terms-of-service", changeFrequency: "yearly", priority: 0.4 },
  { path: "/knowledge", changeFrequency: "weekly", priority: 0.88 },
  { path: "/blog", changeFrequency: "weekly", priority: 0.8 },
  { path: "/locations", changeFrequency: "weekly", priority: 0.85 },
  { path: "/services", changeFrequency: "weekly", priority: 0.85 },
  ...guides.map(g => ({ path: "/repairs/" + g.slug, changeFrequency: "weekly" as const, priority: 0.85 })),
  ...LOCAL_LANDING_SLUGS.map((slug) => ({
    path: `/${slug}`,
    changeFrequency: "monthly" as const,
    priority: 0.82,
  })),
];

function locationSitemapEntries(): SitemapEntry[] {
  const cityPages: SitemapEntry[] = CITY_SLUGS.map((city) => ({
    path: `/locations/${city}`,
    changeFrequency: "monthly" as const,
    priority: 0.8,
  }));

  const servicePages: SitemapEntry[] = SERVICE_SLUGS.map((service) => ({
    path: `/services/${service}`,
    changeFrequency: "monthly" as const,
    priority: 0.8,
  }));

  const cityServicePages: SitemapEntry[] = getAllCityServiceParams().filter(({ city }) => city === "emporia").map(
    ({ city, service }) => ({
      path: `/locations/${city}/${service}`,
      changeFrequency: "monthly" as const,
      priority: 0.75,
    }),
  );

  return [...cityPages, ...servicePages, ...cityServicePages];
}

function knowledgeSitemapEntries(): SitemapEntry[] {
  const categoryEntries: SitemapEntry[] = KNOWLEDGE_CATEGORIES.map((category) => ({
    path: `/knowledge/category/${category.slug}`,
    changeFrequency: "monthly" as const,
    priority: 0.75,
  }));

  const articleEntries: SitemapEntry[] = KNOWLEDGE_ARTICLES.map((article) => ({
    path: `/knowledge/${article.slug}`,
    changeFrequency: "monthly" as const,
    priority: 0.7,
  }));

  return categoryEntries.concat(articleEntries);
}

function portfolioSitemapEntries(): SitemapEntry[] {
  return PORTFOLIO_SLUGS.map((slug) => ({
    path: `/portfolio/${slug}`,
    changeFrequency: "monthly" as const,
    priority: 0.82,
  }));
}

export function getAllSitemapEntries(publishedBlogPosts: Pick<BlogPost, "slug">[] = []): SitemapEntry[] {
  const blogEntries: SitemapEntry[] = publishedBlogPosts.map((post) => ({
    path: `/blog/${post.slug}`,
    changeFrequency: "monthly" as const,
    priority: 0.6,
  }));

  return [
    ...PUBLIC_ROUTES,
    ...locationSitemapEntries(),
    ...knowledgeSitemapEntries(),
    ...portfolioSitemapEntries(),
    ...blogEntries,
  ];
}

export function getSitemapUrls(): string[] {
  return getAllSitemapEntries().map((entry) => buildCanonical(entry.path));
}
