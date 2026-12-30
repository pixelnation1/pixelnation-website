import type { MetadataRoute } from "next";
import { buildCanonical } from "@/lib/seo/site-seo";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: ["*", "OAI-SearchBot", "PerplexityBot", "Googlebot", "Bingbot"],
        allow: "/",
        disallow: [
          "/api/",
          "/account",
          "/account/",
          "/login",
          "/auth/",
          "/communities/check-in",
          "/admin/",
          "/wholesale/portal",
          "/3d-printing/track",
        ],
      },
    ],
    sitemap: buildCanonical("/sitemap.xml"),
    host: buildCanonical("/"),
  };
}
