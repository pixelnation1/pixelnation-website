import { SOFTWARE_DEV_DROPDOWN_LINKS } from "@/lib/software/links";

const BUSINESS_HOURS = [
  { days: "Monday – Wednesday", dayOfWeek: ["Monday", "Tuesday", "Wednesday"], opens: "10:00", closes: "15:00", display: "10:00 AM – 3:00 PM" },
  { days: "Thursday – Friday", dayOfWeek: ["Thursday", "Friday"], opens: "10:00", closes: "22:00", display: "10:00 AM – 10:00 PM" },
  { days: "Saturday", dayOfWeek: ["Saturday"], opens: "15:00", closes: "22:00", display: "3:00 PM – 10:00 PM" },
  { days: "Sunday", dayOfWeek: ["Sunday"], opens: "00:00", closes: "00:00", display: "Closed" },
] as const;

export const SITE = {
  name: "PixelNation",
  tagline: "Advanced Tech Repair Specialists",
  domain: "https://www.pixelnation.co",
  phone: "(620) 779-7158",
  phoneHref: "tel:+16207797158",
  /** E.164-style value for schema.org LocalBusiness / Organization */
  phoneSchema: "+1-620-779-7158",
  email: "support@pixelnation.co",
  emailHref: "mailto:support@pixelnation.co",
  address: {
    streetLine1: "22 E. 5th Ave",
    city: "Emporia",
    state: "KS",
    postalCode: "66801",
    cityStateZip: "Emporia, KS 66801",
    singleLine: "22 E. 5th Ave, Emporia, KS 66801",
    region: "Emporia, Kansas",
  },
  maps: {
    embedUrl:
      "https://maps.google.com/maps?q=22+E.+5th+Ave,+Emporia,+KS+66801&hl=en&z=15&output=embed",
    directionsUrl:
      "https://www.google.com/maps/search/?api=1&query=22+E.+5th+Ave,+Emporia,+KS+66801",
  },
  hours: BUSINESS_HOURS.map(({ days, display }) => `${days}, ${display}`).join("; "),
  businessHours: BUSINESS_HOURS,
} as const;

export const MAIN_MESSAGE =
  "PixelNation provides electronics repair in Emporia, Kansas, including phones, computers, consoles, appliances, board repair and data recovery.";

export { SOFTWARE_DEV_DROPDOWN_LINKS };

export const PRIMARY_NAV_LINKS = [
  { label: "Home", href: "/" },
  { label: "3D Printing", href: "/3d-printing" },
  { label: "Academy", href: "/training" },
  { label: "Trading Cards", href: "/tcg" },
  { label: "Blog", href: "/blog" },
  { label: "Contact", href: "/contact" },
] as const;

export const TRAINING_DROPDOWN_LINKS = [
  { label: "Repair Academy", href: "/training" },
  { label: "Academy Courses", href: "/training-courses" },
  { label: "Law Enforcement Training", href: "/law-enforcement-training" },
] as const;

export const PS5_HDMI_PATH = "/locations/emporia/ps5-hdmi-repair";
export const XBOX_REPAIR_PATH = "/locations/emporia/xbox-repair";

export const REPAIRS_DROPDOWN_LINKS = [
  { label: "All repair services", href: "/repairs" },
  { label: "Repair Questions & Answers", href: "/repair-answers" },
  { label: "Nationwide Mail-In Repair", href: "/mail-in-repair" },
  { label: "For Repair Shops", href: "/repair-partners" },
  { label: "Repair Bench & Breakdowns", href: "/repair-bench" },
  { label: "Technician Resources", href: "/technician-resources" },
  { label: "PixelNation TechLab", href: "/techlab" },
  { label: "PS5 HDMI Port Repair", href: PS5_HDMI_PATH },
  { label: "Xbox Series X/S Repair", href: XBOX_REPAIR_PATH },
  { label: "Phone Repair", href: "/phone-repair" },
  { label: "Mobile Software Repair", href: "/mobile-software-repair" },
  { label: "Computer Repair", href: "/computer-repair" },
  { label: "Appliance Repair", href: "/appliance-repair" },
  { label: "Console Repair", href: "/console-repair" },
  { label: "Data Recovery", href: "/data-recovery" },
  { label: "Board Repair", href: "/board-repair" },
] as const;

export const FOOTER_COMPANY_LINKS = [
  { label: "About", href: "/about" },
  { label: "Why Choose PixelNation", href: "/why-choose-pixelnation" },
  { label: "Software Development", href: "/software-development" },
  { label: "Portfolio", href: "/portfolio" },
  { label: "Knowledge Hub", href: "/knowledge" },
  { label: "Academy", href: "/training" },
  { label: "Locations", href: "/locations" },
  { label: "Services", href: "/services" },
  { label: "Contact", href: "/contact" },
] as const;

export const FOOTER_LEGAL_LINKS = [
  { label: "Privacy Policy", href: "/privacy-policy" },
  { label: "Terms of Service", href: "/terms-of-service" },
  { label: "Contact", href: "/contact" },
] as const;

/** Footer services column */
export const FOOTER_SERVICE_LINKS = [
  ...REPAIRS_DROPDOWN_LINKS,
  ...TRAINING_DROPDOWN_LINKS,
  ...SOFTWARE_DEV_DROPDOWN_LINKS,
] as const;

const REPAIR_ACTIVE_PATHS = [
  "/repairs",
  "/mail-in-repair",
  "/repair-partners",
  "/repair-bench",
  "/technician-resources",
  "/techlab",
  "/locations",
  "/services",
  "/phone-repair",
  "/mobile-software-repair",
  "/computer-repair",
  "/appliance-repair",
  "/console-repair",
  "/data-recovery",
  "/board-repair",
  "/microsoldering",
  "/computer-repair-emporia-ks",
  "/appliance-repair-emporia-ks",
  "/console-repair-emporia-ks",
  "/data-recovery-emporia-ks",
  "/board-repair-emporia-ks",
  "/microsoldering-emporia-ks",
] as const;

const TRAINING_ACTIVE_PATHS = ["/training", "/training-courses", "/law-enforcement-training"] as const;

const SOFTWARE_ACTIVE_PATHS = [
  "/software-development",
  "/software-development/website-development",
  "/software-development/custom-saas-development",
  "/software-development/business-automation",
  "/portfolio",
] as const;

export function isRepairsNavActive(pathname: string): boolean {
  return REPAIR_ACTIVE_PATHS.some(
    (path) => pathname === path || pathname.startsWith(`${path}/`),
  );
}

export function isTrainingNavActive(pathname: string): boolean {
  return TRAINING_ACTIVE_PATHS.some(
    (path) => pathname === path || pathname.startsWith(`${path}/`),
  );
}

export function isSoftwareNavActive(pathname: string): boolean {
  return SOFTWARE_ACTIVE_PATHS.some(
    (path) => pathname === path || pathname.startsWith(`${path}/`),
  );
}

export function isNavLinkActive(pathname: string, href: string): boolean {
  if (href === "/") return pathname === "/";
  if (href === "/knowledge") {
    return pathname === "/knowledge" || pathname.startsWith("/knowledge/");
  }
  if (href === "/software-development") {
    return pathname === "/software-development" || pathname.startsWith("/software-development/");
  }
  if (href === "/portfolio") {
    return pathname === "/portfolio" || pathname.startsWith("/portfolio/");
  }
  if (href === "/repairs") return pathname === "/repairs";
  if (href === "/training") return isTrainingNavActive(pathname);
  return pathname === href || pathname.startsWith(`${href}/`);
}

export const TRUST_ITEMS = [
  "Local Emporia repair shop",
  "Repair timing confirmed after diagnostics",
  "Board-level repair capability",
  "Data recovery services",
  "Warranty available on many repairs",
] as const;

export const POPULAR_SERVICES = [
  {
    title: "Phone Repair",
    description:
      "Screens, batteries, charging ports, cameras, and board-level phone faults.",
    href: "/phone-repair",
    image: "/images/repair-photos/phone-disassembly.webp",
    imageAlt:
      "Hands using a precision screwdriver on an opened smartphone",
  },
  {
    title: "Computer & Laptop Repair",
    description:
      "Hardware, software, storage upgrades, and performance tuning for PCs and Macs.",
    href: "/computer-repair",
    image: "/images/repair-photos/laptop-motherboard-repair.webp",
    imageAlt:
      "A technician using a screwdriver inside an opened laptop",
  },
  {
    title: "Appliance Diagnostics & Repair",
    description:
      "On-site troubleshooting and repair for household and specialty appliances.",
    href: "/appliance-repair",
    image: "/images/repair-photos/appliance-technician.webp",
    imageAlt:
      "Technician reaching inside an opened appliance at a workbench",
  },
  {
    title: "Console Repair",
    description:
      "HDMI, power, overheating, and internal faults for major gaming consoles.",
    href: "/console-repair",
    image: "/images/repair-photos/ps5-console.webp",
    imageAlt:
      "PlayStation 5 console with a DualSense controller on top",
  },
  {
    title: "Data Recovery",
    description:
      "Recovery paths for phones, drives, tablets, consoles, and failed boards.",
    href: "/data-recovery",
    image: "/images/repair-photos/hard-drive-components.webp",
    imageAlt:
      "Disassembled hard drive with the platters and actuator exposed",
  },
  {
    title: "Microsoldering & Board-Level Repair",
    description:
      "Connector, trace, pad, and power-rail work when parts alone are not enough.",
    href: "/board-repair",
    image: "/images/repair-photos/circuit-board-microsoldering.webp",
    imageAlt:
      "Technician working on exposed electronics with a soldering iron",
  },
] as const;

/** Service cards for /repairs — kept in sync with lib/repairs-page.ts */
export const REPAIR_SERVICE_CARDS = [
  {
    title: "Phone Repair",
    description:
      "Screens, batteries, charging ports, cameras, and board-level phone faults.",
    href: "/phone-repair",
    image: "/images/repair-photos/phone-disassembly.webp",
    imageAlt:
      "Hands using a precision screwdriver on an opened smartphone",
  },
  {
    title: "Computer & Laptop Repair",
    description:
      "Hardware, software, storage upgrades, and performance tuning for PCs and Macs.",
    href: "/computer-repair",
    image: "/images/repair-photos/laptop-motherboard-repair.webp",
    imageAlt:
      "A technician using a screwdriver inside an opened laptop",
  },
  {
    title: "Appliance Diagnostics & Repair",
    description:
      "On-site troubleshooting and repair for household and specialty appliances.",
    href: "/appliance-repair",
    image: "/images/repair-photos/appliance-technician.webp",
    imageAlt:
      "Technician reaching inside an opened appliance at a workbench",
  },
  {
    title: "Console Repair",
    description:
      "HDMI, power, overheating, and internal faults for major gaming consoles.",
    href: "/console-repair",
    image: "/images/repair-photos/ps5-console.webp",
    imageAlt:
      "PlayStation 5 console with a DualSense controller on top",
  },
  {
    title: "Data Recovery",
    description:
      "Recovery paths for phones, drives, tablets, consoles, and failed boards.",
    href: "/data-recovery",
    image: "/images/repair-photos/hard-drive-components.webp",
    imageAlt:
      "Disassembled hard drive with the platters and actuator exposed",
  },
  {
    title: "Microsoldering & Board-Level Repair",
    description:
      "Connector, trace, pad, and power-rail work when parts alone are not enough.",
    href: "/board-repair",
    image: "/images/repair-photos/circuit-board-microsoldering.webp",
    imageAlt:
      "Technician working on exposed electronics with a soldering iron",
  },
  {
    title: "Repair Academy",
    description:
      "Hands-on courses for technicians who want practical microsoldering and diagnostics skills.",
    href: "/training",
    image: "/images/repair-photos/circuit-board-soldering.webp",
    imageAlt:
      "Hands soldering components on an exposed circuit board",
  },
] as const;

/** @deprecated Use HOME_FAQS from @/lib/faq/global */
export const FAQ_ITEMS = [
  {
    question: "How does PixelNation evaluate my device?",
    answer:
      "We inspect the device, reproduce the reported symptoms, and outline repair options with clear pricing before work begins. You stay informed at each step.",
  },
  {
    question: "How long do repairs usually take?",
    answer:
      "Timing depends on the fault, parts availability, and repair queue. We confirm an estimated turnaround after diagnostics. Board-level, data recovery, and specialty jobs may need additional time.",
  },
  {
    question: "Do you offer a warranty on repairs?",
    answer:
      "Many repairs include warranty coverage on parts and workmanship. Coverage depends on the device condition and type of work performed—we explain terms before you approve the repair.",
  },
  {
    question: "Can you recover data from a phone or computer that will not boot?",
    answer:
      "Often, yes. We assess storage health, connection paths, and board condition, then recommend the safest recovery approach for phones, SSDs, hard drives, and other media.",
  },
  {
    question: "Do you repair appliances as well as electronics?",
    answer:
      "Yes. We come to your home or business for appliance diagnostics and repair. We troubleshoot power, control, and mechanical issues on eligible units.",
  },
  {
    question: "What is board-level repair?",
    answer:
      "Board-level repair addresses faults on the main logic board—charging circuits, HDMI ports, traces, pads, and shorted components—using microsoldering and precision diagnostics.",
  },
] as const;

export type ServiceSlug =
  | "phone-repair-emporia-ks"
  | "computer-repair-emporia-ks"
  | "appliance-repair-emporia-ks"
  | "console-repair-emporia-ks"
  | "data-recovery-emporia-ks"
  | "microsoldering-emporia-ks"
  | "board-repair-emporia-ks";

export type ServicePageData = {
  slug: ServiceSlug;
  shortPath: string;
  title: string;
  metaTitle: string;
  metaDescription: string;
  headline: string;
  intro: string;
  capabilities: string[];
  image: string;
  imageAlt: string;
};

export const SERVICE_PAGES: Record<ServiceSlug, ServicePageData> = {
  "phone-repair-emporia-ks": {
    slug: "phone-repair-emporia-ks",
    shortPath: "/phone-repair",
    title: "Phone Repair",
    metaTitle: "Phone Repair Emporia KS | PixelNation",
    metaDescription:
      "Professional phone repair in Emporia, Kansas—screens, batteries, charging ports, water damage, and board-level fixes from experienced technicians.",
    headline: "Phone Repair in Emporia, Kansas",
    intro:
      "From cracked glass to charging failures and internal board faults, PixelNation delivers phone repair backed by hands-on bench experience—not guesswork.",
    capabilities: [
      "Screen and display replacement",
      "Battery and charging port service",
      "Camera, speaker, and microphone repair",
      "Liquid exposure assessment and recovery",
      "Board-level charging and power faults",
      "Data preservation when storage is at risk",
    ],
    image: "/images/repair-photos/phone-disassembly.webp",
    imageAlt: "Hands using a precision screwdriver on an opened smartphone",
  },
  "computer-repair-emporia-ks": {
    slug: "computer-repair-emporia-ks",
    shortPath: "/computer-repair",
    title: "Computer Repair",
    metaTitle: "Computer Repair Emporia KS | PixelNation",
    metaDescription:
      "Laptop and desktop repair in Emporia, KS—virus removal, SSD upgrades, backups, performance tuning, and hardware diagnostics.",
    headline: "Computer & Laptop Repair in Emporia",
    intro:
      "Slow boots, failing drives, and unreliable hardware interrupt work and school. We restore desktops and laptops with accurate testing and practical fixes.",
    capabilities: [
      "Laptop and desktop hardware repair",
      "Virus and malware removal",
      "SSD and hard drive replacement",
      "Data backup and recovery coordination",
      "Performance optimization and cleanup",
      "Thermal, power, and component diagnostics",
    ],
    image: "/images/repair-photos/laptop-motherboard-repair.webp",
    imageAlt: "A technician using a screwdriver inside an opened laptop",
  },
  "appliance-repair-emporia-ks": {
    slug: "appliance-repair-emporia-ks",
    shortPath: "/appliance-repair",
    title: "Appliance Repair",
    metaTitle: "Appliance Repair Emporia KS | PixelNation",
    metaDescription:
      "Appliance diagnostics and repair in Emporia, Kansas—structured troubleshooting for power, control, and mechanical faults.",
    headline: "Appliance Diagnostics & Repair",
    intro:
      "Appliance issues are a core focus at PixelNation. We methodically test circuits, controls, and mechanical systems to isolate the real failure.",
    capabilities: [
      "Structured appliance diagnostics",
      "Power and control board troubleshooting",
      "Component-level repair where practical",
      "Safety and performance verification after repair",
      "Clear explanation of findings and options",
      "Coordination with specialty parts when required",
    ],
    image: "/images/repair-photos/appliance-technician.webp",
    imageAlt: "Technician reaching inside an opened appliance at a workbench",
  },
  "console-repair-emporia-ks": {
    slug: "console-repair-emporia-ks",
    shortPath: "/console-repair",
    title: "Console Repair",
    metaTitle: "Console Repair Emporia KS | PixelNation",
    metaDescription:
      "Game console repair in Emporia, KS—HDMI, no display, overheating, power faults, port replacement, and internal diagnostics.",
    headline: "Game Console Repair",
    intro:
      "When your console will not display, overheats, or loses power, PixelNation traces the fault through ports, rails, and internal assemblies.",
    capabilities: [
      "HDMI port repair and replacement",
      "No video and no display troubleshooting",
      "Overheating and fan service",
      "Power supply and rail diagnostics",
      "USB and port replacement",
      "Internal board and connector repair",
    ],
    image: "/images/repair-photos/ps5-console.webp",
    imageAlt:
      "PlayStation 5 console with a DualSense controller on top",
  },
  "data-recovery-emporia-ks": {
    slug: "data-recovery-emporia-ks",
    shortPath: "/data-recovery",
    title: "Data Recovery",
    metaTitle: "Data Recovery Emporia KS | PixelNation",
    metaDescription:
      "Data recovery in Emporia, Kansas for phones, computers, SSDs, hard drives, USB drives, tablets, consoles, and board-level cases.",
    headline: "Data Recovery Services",
    intro:
      "Lost photos, documents, or entire drives need careful handling. We evaluate media health and repair paths before attempting recovery.",
    capabilities: [
      "Phones and tablets with storage faults",
      "Laptops and desktop drives (SSD and HDD)",
      "USB flash drives and external enclosures",
      "Gaming consoles with storage issues",
      "Board-level recovery when the device will not power on",
      "Clear status updates throughout the process",
    ],
    image: "/images/repair-photos/hard-drive-components.webp",
    imageAlt:
      "Disassembled hard drive with the platters and actuator exposed",
  },
  "microsoldering-emporia-ks": {
    slug: "microsoldering-emporia-ks",
    shortPath: "/microsoldering",
    title: "Microsoldering",
    metaTitle: "Microsoldering Emporia KS | PixelNation",
    metaDescription:
      "Microsoldering and precision board work in Emporia, KS—connectors, traces, pads, charging circuits, and complex electronics repair.",
    headline: "Microsoldering in Emporia",
    intro:
      "Microsoldering bridges the gap between part swaps and true electronics repair. Our bench handles fine-pitch work on phones, consoles, and computers.",
    capabilities: [
      "Connector and port microsoldering",
      "Trace and pad restoration",
      "Charging IC and power rail repair",
      "Short detection and isolation",
      "Reflow and rework on dense assemblies",
      "Post-repair verification and stress testing",
    ],
    image: "/images/repair-photos/circuit-board-soldering.webp",
    imageAlt: "Hands soldering components on an exposed circuit board",
  },
  "board-repair-emporia-ks": {
    slug: "board-repair-emporia-ks",
    shortPath: "/board-repair",
    title: "Board Repair",
    metaTitle: "Board Repair Emporia KS | PixelNation",
    metaDescription:
      "Board-level repair in Emporia, Kansas—HDMI, charging ports, shorts, connectors, trace repair, water damage, and power faults.",
    headline: "Board-Level Repair",
    intro:
      "When replacement parts alone cannot fix the device, board-level repair targets the actual fault on the logic board with microscopy and microsoldering.",
    capabilities: [
      "Charging port and HDMI port replacement",
      "Short circuit location and repair",
      "Connector and flex damage",
      "Trace and pad reconstruction",
      "Water and corrosion treatment",
      "Power management and rail faults",
    ],
    image: "/images/repair-photos/circuit-board-microsoldering.webp",
    imageAlt:
      "Technician working on exposed electronics with a soldering iron",
  },
};
