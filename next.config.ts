import type { NextConfig } from "next";

const retiredStorefrontPaths = [
  "/birthday-parties/:path*",
  "/buy-sell-trade/:path*",
  "/communities/:path*",
  "/console-trade-ins/:path*",
  "/disney-lorcana-emporia-ks/:path*",
  "/gaming/:path+",
  "/learn-to-play/:path*",
  "/new-releases/:path*",
  "/one-piece-card-game-emporia-ks/:path*",
  "/portfolio/midwest-pixelfest/:path*",
  "/portfolio/tcgkingdoms/:path*",
  "/preorders/:path*",
  "/preorders-new-releases/:path*",
  "/sell-to-pixelnation/:path*",
  "/sell-video-games/:path*",
  "/trade-values/:path*",
  "/trading-card-philosophy/:path*",
  "/what-to-expect/:path*",
  "/what-we-carry/:path*",
  "/yu-gi-oh-cards-emporia-ks/:path*",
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
    ...["trading-cards", "trading-card-store-emporia-ks"].map((slug) => ({ source: "/" + slug + "/:path*", destination: "/tcg", permanent: true })),
    { source: "/magic-the-gathering-emporia-ks/:path*", destination: "/tcg/magic", permanent: true },
    { source: "/pokemon-cards-emporia-ks/:path*", destination: "/tcg/pokemon", permanent: true },
    ...["sell-magic-cards", "sell-pokemon-cards"].map((slug) => ({ source: "/" + slug + "/:path*", destination: "/gaming#sell", permanent: true })),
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
