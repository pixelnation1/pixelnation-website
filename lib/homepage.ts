import { PS5_HDMI_PHOTOS } from "@/lib/console-hdmi";
import { PS5_HDMI_PATH, XBOX_REPAIR_PATH } from "@/lib/site";

export const HOME_METADATA = {
  title: "PixelNation | Electronics Repair in Emporia, KS",
  description: "Visit our Emporia, KS shop or mail in your phone, computer or console from anywhere in the U.S. We also offer board repair, data recovery and local on-site appliance service.",
  path: "/",
} as const;

export const HERO_HEADLINE = "Broken device?";
export const HERO_ANSWER = "We’ve got you covered.";
export const HERO_SUPPORT = "We repair phones, computers and game consoles. Visit our Emporia shop or mail your device from anywhere in the U.S.";
export const HERO_BULLETS = [
  "Phone screens, batteries and charging ports",
  "PS5 and Xbox HDMI port repair",
  "Microsoldering and data recovery",
] as const;

export const HOME_VISIT = {
  title: "Visit our repair shop",
  body: "Bring your phone, computer or console to our downtown Emporia shop. For appliances, we come to you; call ahead for mail-in electronics repairs.",
} as const;

export const HOME_TRUST_ITEMS = [
  "Downtown Emporia",
  "Board-level diagnostics",
  "Nationwide mail-in repair",
] as const;

export const HOME_SERVICES = [
  {
    title: "PS5 HDMI Port Repair",
    href: PS5_HDMI_PATH,
    image: PS5_HDMI_PHOTOS[1].src,
    imageAlt: PS5_HDMI_PHOTOS[1].alt,
    description: "PS5 turns on but your TV says No Signal? See our HDMI port replacements and get your console checked in downtown Emporia.",
  },
  {
    title: "Xbox Series X/S Repair",
    href: XBOX_REPAIR_PATH,
    image: "/images/repair-photos/xbox-series-s-console.webp",
    imageAlt: "Xbox Series S console beside an Xbox wireless controller",
    description: "Get help with a loose HDMI port, no picture, overheating, or power problems on your Xbox Series X or Series S.",
  },
  {
    title: "Phone Repair",
    seoLabel: "Phone Repair Emporia KS",
    href: "/phone-repair",
    image: "/images/repair-photos/phone-disassembly.webp",
    imageAlt:
      "Hands using a precision screwdriver on an opened smartphone",
    description:
      "Cracked screens, weak batteries, charging failures, and camera issues on iPhone and Android devices. Local iPhone repair in Emporia with board-level options when needed.",
  },
  {
    title: "Computer Repair",
    seoLabel: "Computer Repair Emporia KS",
    href: "/computer-repair-emporia-ks",
    image: "/images/repair-photos/laptop-motherboard-repair.webp",
    imageAlt:
      "A technician using a screwdriver inside an opened laptop",
    description:
      "Laptops and desktops that run slow, overheat, or fail to boot. Virus removal, SSD upgrades, and hardware diagnostics for work and school machines.",
  },
  {
    title: "Appliance Repair",
    seoLabel: "Appliance Repair Emporia KS",
    href: "/appliance-repair-emporia-ks",
    image: "/images/repair-photos/appliance-technician.webp",
    imageAlt:
      "Technician reaching inside an opened appliance at a workbench",
    description:
      "On-site troubleshooting for refrigerators, dryers, and other appliances with power, heat, or control board problems.",
  },
  {
    title: "Data Recovery",
    seoLabel: "Data Recovery Emporia KS",
    href: "/data-recovery",
    image: "/images/repair-photos/hard-drive-components.webp",
    imageAlt:
      "Disassembled hard drive with the platters and actuator exposed",
    description:
      "Recover photos, documents, and files from phones, SSDs, hard drives, and USB drives when devices stop booting or storage fails.",
  },
  {
    title: "Microsoldering & Board-Level Repair",
    seoLabel: "Board Repair Emporia KS",
    href: "/board-repair",
    image: "/images/repair-photos/circuit-board-microsoldering.webp",
    imageAlt:
      "Technician working on exposed electronics with a soldering iron",
    description:
      "Microsoldering Emporia KS for charging circuits, HDMI ports, trace damage, and power faults other shops may not attempt.",
  },
] as const;

export const MAIL_IN_STEPS = [
  {
    title: "Start a repair online",
    text: "Tell us about your device and issue through our contact form or by phone.",
  },
  {
    title: "Wait for packing instructions",
    text: "We confirm your device fits our mail-in service and share packing instructions before you ship.",
  },
  {
    title: "Diagnostics and updates",
    text: "We evaluate the fault, explain options, and keep you informed before work proceeds.",
  },
  {
    title: "Return shipping",
    text: "After approval and repair, your device is returned ready to use.",
  },
] as const;

export { HOME_FAQS } from "@/lib/faq/global";
