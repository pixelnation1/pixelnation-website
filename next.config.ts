import type { NextConfig } from "next";

const retiredStorefrontPaths = [
  "/birthday-parties/:path*",
  "/buy-sell-trade/:path*",
  "/commander-nights/:path*",
  "/communities/:path*",
  "/console-trade-ins/:path*",
  "/disney-lorcana-emporia-ks/:path*",
  "/events/:path*",
  "/family-gaming/:path*",
  "/gaming/:path*",
  "/gaming-community/:path*",
  "/gaming-lounge/:path*",
  "/learn-to-play/:path*",
  "/magic-the-gathering-emporia-ks/:path*",
  "/new-releases/:path*",
  "/one-piece-card-game-emporia-ks/:path*",
  "/pokemon-cards-emporia-ks/:path*",
  "/portfolio/midwest-pixelfest/:path*",
  "/portfolio/tcgkingdoms/:path*",
  "/preorders/:path*",
  "/preorders-new-releases/:path*",
  "/sell-magic-cards/:path*",
  "/sell-pokemon-cards/:path*",
  "/sell-to-pixelnation/:path*",
  "/sell-video-games/:path*",
  "/tcg/:path+",
  "/trade-values/:path*",
  "/trading-card-philosophy/:path*",
  "/trading-card-store-emporia-ks/:path*",
  "/trading-cards/:path*",
  "/weekly-events/:path*",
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
    { source: "/:path*", has: [{ type: "host", value: "collect\\.pixelnation\\.co" }], destination: "https://www.pixelnation.co/collector-hub", permanent: false },
    { source: "/team", destination: "/about", permanent: true },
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
    { source: "/track-repair", destination: "/contact", permanent: true },
  ],
};

export default nextConfig;
