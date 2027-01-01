import type { NextConfig } from "next";

const retiredStorefrontPaths = [
  "/birthday-parties/:path*",
  "/console-trade-ins/:path*",
  "/gaming/:path+",
  "/portfolio/midwest-pixelfest/:path*",
  "/portfolio/tcgkingdoms/:path*",
  "/sell-video-games/:path*",
];

const nextConfig: NextConfig = {
  // Exact, licensed Wikimedia image URLs used by the educational repair bench.
  images: {
    remotePatterns: [
      new URL("https://upload.wikimedia.org/wikipedia/commons/9/95/Sony_PlayStation_5_motherboard.jpg"),
      new URL("https://upload.wikimedia.org/wikipedia/commons/e/ef/HDMI_Connector_port_-_electronics_and_soldering.JPG"),
      new URL("https://upload.wikimedia.org/wikipedia/commons/e/ef/IPhone_disassembled.jpg"),
      new URL("https://upload.wikimedia.org/wikipedia/commons/6/6a/Hard_Disk_Repairing.jpg"),
      new URL("https://upload.wikimedia.org/wikipedia/commons/8/83/Soldering_Surface-mount_components_with_a_Stereo_microscope.jpg"),
    ],
  },
  redirects: async () => [
    { source: "/team", destination: "/about", permanent: true },
    ...["events", "weekly-events", "gaming-community", "commander-nights", "gaming-lounge", "family-gaming"].map((slug) => ({ source: "/" + slug + "/:path*", destination: "/gaming", permanent: true })),
    ...["trading-cards/pokemon"].map((slug) => ({ source: "/" + slug + "/:path*", destination: "/pokemon-cards-emporia-ks", permanent: true })),
    ...["trading-cards/magic-the-gathering","trading-cards/mtg","trading-cards/magic"].map((slug) => ({ source: "/" + slug + "/:path*", destination: "/magic-the-gathering-emporia-ks", permanent: true })),
    ...["trading-cards/one-piece","one-piece-card-game-emporia-ks"].map((slug) => ({ source: "/" + slug + "/:path*", destination: "/tcg/one-piece", permanent: true })),
    ...["disney-lorcana-emporia-ks","trading-cards/lorcana","trading-cards/disney-lorcana"].map((slug) => ({ source: "/" + slug + "/:path*", destination: "/tcg/lorcana", permanent: true })),
    ...["trading-cards/riftbound"].map((slug) => ({ source: "/" + slug + "/:path*", destination: "/tcg/riftbound", permanent: true })),
    ...["preorders","preorders-new-releases"].map((slug) => ({ source: "/" + slug + "/:path*", destination: "/tcg/preorders", permanent: true })),
    ...["new-releases","what-we-carry"].map((slug) => ({ source: "/" + slug + "/:path*", destination: "/tcg", permanent: true })),
    ...["sell-to-pixelnation","trade-values"].map((slug) => ({ source: "/" + slug + "/:path*", destination: "/buy-sell-trade", permanent: true })),
    ...["communities","learn-to-play"].map((slug) => ({ source: "/" + slug + "/:path*", destination: "/gaming", permanent: true })),
    ...["what-to-expect"].map((slug) => ({ source: "/" + slug + "/:path*", destination: "/trading-card-store-emporia-ks", permanent: true })),
    ...["trading-card-philosophy","trading-cards/yu-gi-oh","yu-gi-oh-cards-emporia-ks"].map((slug) => ({ source: "/" + slug + "/:path*", destination: "/trading-cards", permanent: true })),
    { source: "/trading-cards/:path+", destination: "/trading-cards", permanent: true },
    ...retiredStorefrontPaths.map((source) => ({ source, destination: "/", permanent: true })),
    { source: "/phone-repair-emporia-ks", destination: "/phone-repair", permanent: true },
    { source: "/computer-repair-emporia-ks", destination: "/computer-repair", permanent: true },
    { source: "/appliance-repair-emporia-ks", destination: "/appliance-repair", permanent: true },
    { source: "/console-repair-emporia-ks", destination: "/console-repair", permanent: true },
    { source: "/data-recovery-emporia-ks", destination: "/data-recovery", permanent: true },
    { source: "/board-repair-emporia-ks", destination: "/board-repair", permanent: true },
    { source: "/microsoldering-emporia-ks", destination: "/board-repair", permanent: true },
    { source: "/microsoldering", destination: "/board-repair", permanent: true },
    {
      source: "/microsoldering-training-courses.html",
      destination: "/training-courses",
      permanent: true,
    },
    {
      source: "/microsoldering-training.html",
      destination: "/training",
      permanent: true,
    },
    {
      source: "/about-pixelnation.html",
      destination: "/about",
      permanent: true,
    },
    { source: "/track-repair", destination: "/#track-repair", permanent: true },
  ],
};

export default nextConfig;
