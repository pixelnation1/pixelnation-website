import { PRINT_CATEGORIES, type PrintCategory } from "./printing";
import { projects, pilotRange } from "./print-projects";

type Project = (typeof projects)[number]["label"];
export const shop = "/3d-printing/shop/";
export const services = [
  [
    "replacement-parts",
    "Replacement parts",
    "Prototype or noncritical replacement",
    "Clips, covers and trim",
    "Send measurements, a photo link and a description of what broke. Bring the original to the shop if you have it. We review fit and material before agreeing to recreate a part. No medical or safety-critical applications.",
  ],
  [
    "business-displays",
    "Business displays",
    "Logo or QR display",
    "Counter signs and QR stands",
    "Tell us how much counter space you have, what the sign should say and where the code should point. Include a link to your logo if available.",
  ],
  [
    "prototypes",
    "Prototypes",
    "Prototype or noncritical replacement",
    "Fit checks and concept models",
    "Share the dimensions that matter, which surfaces need to fit together and what you want to learn from the first sample.",
  ],
  [
    "bulk-orders",
    "Bulk orders",
    "Business or bulk order",
    "Event favors and small batches",
    "Tell us your deadline, how many of each design you need and whether you want to review one sample first.",
  ],
  [
    "electronics",
    "Robotics & electronics",
    "Prototype or noncritical replacement",
    "Enclosures and sensor mounts",
    "Include your board model, mounting hole spacing and the clearance you need for cables, ports and ventilation. We review noncritical projects only.",
  ],
  [
    "home",
    "Home & organization",
    "Custom print",
    "Planters, organizers and decor",
    "Measure the space where your piece will sit. Tell us what it needs to hold and whether it will be used indoors or outdoors.",
  ],
  [
    "stands",
    "Device stands",
    "Phone or controller stand",
    "Desktops and gaming setups",
    "Share your device model and case thickness. Tell us whether you want a charging cable slot or a specific viewing angle.",
  ],
  [
    "print-my-file",
    "Print my file",
    "Custom print",
    "STL, 3MF or a shared link",
    "Upload an STL in millimeters or a single-mesh 3MF below. For files over 8 MB or 45,000 triangles, use a view-only link. Only send models you have permission to print.",
  ],
] as const satisfies readonly (readonly [
  string,
  string,
  Project,
  string,
  string,
])[];

export const slugFor = (caption: string) =>
  caption
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/-$/, "");
type Item = {
  slug: string;
  title: string;
  category: PrintCategory;
  project: Project;
  group: string;
  image: string;
  alt: string;
  alternate?: string;
  details: string;
};
export const products: Item[] = (
  Object.keys(PRINT_CATEGORIES) as PrintCategory[]
).flatMap((category) =>
  PRINT_CATEGORIES[category].photos.map((photo) => {
    const tabletop = category === "deck-boxes-and-life-counters";
    const gift = category === "ornaments-and-decorations";
    const counter = photo.caption.endsWith("life counter");
    const project: Project = tabletop
      ? counter
        ? "Life counter"
        : "Deck box"
      : gift
        ? "Ornament or personalized gift"
        : "Custom print";
    return {
      ...photo,
      category,
      project,
      slug: slugFor(photo.caption),
      title: photo.caption,
      group: tabletop
        ? counter
          ? "Life counters"
          : "Deck boxes"
        : gift
          ? "Gifts"
          : "Gaming",
      details: tabletop
        ? projects.find((p) => p.label === project)!.hint
        : PRINT_CATEGORIES[category].prompt,
    };
  }),
);
// Only publish shop-confirmed prices and finished goods. Never infer stock from a photo.
export type Offers = Partial<
  Record<
    string,
    {
      checkout?: boolean;
      cents: number;
      ready: boolean;
      featured: boolean;
      stocked: boolean;
    }
  >
>;
export function offer(item: Item, preview: boolean, offers: Offers = {}) {
  const data = offers[item.slug];
  const sample = preview && pilotRange(item.project, 1);
  return {
    ready: data?.ready === true,
    stocked: data?.stocked === true,
    price: data
      ? "$" + (data.cents / 100).toFixed(2)
      : sample
        ? "Sample $" + sample
        : "Request price",
  };
}
export const shopSlugs = [
  ...products.map((p) => p.slug),
  ...services.map((s) => s[0]),
];
