import { guideLinks } from "@/lib/repair-guides";
import { PS5_HDMI_PATH, XBOX_REPAIR_PATH } from "@/lib/site";

export const REPAIRS_METADATA = {
  title:
    "Repair Services in Emporia, KS | Phone, Computer, Console, Appliance & Board Repair | PixelNation",
  description:
    "Explore PixelNation repair services in Emporia, KS, including phone repair, computer repair, appliance repair, console repair, data recovery, microsoldering, and board-level repair.",
  path: "/repairs",
  canonical: "https://www.pixelnation.co/repairs",
} as const;

export const REPAIR_CATEGORIES = {
  "phone-repair": {
    title: "Phone repair",
    description: "Cracked screen, short battery life, or a phone that only charges when you hold the cable at an angle? We can check your iPhone or Android.",
    image: "/images/repair-photos/phone-disassembly.webp",
    imageAlt: "An opened smartphone on the repair bench",
    links: [
      ...guideLinks(true),
      { label: "Phone won’t charge", href: "/services/charging-port-repair" },
    ],
  },
  "mobile-software-repair": {
    title: "Advanced mobile software repair",
    description: "Android diagnostics, firmware recovery, boot-loop repair and verified-owner account assistance.",
    image: "/images/repair-photos/phone-disassembly.webp",
    imageAlt: "Smartphone on a repair bench",
    links: [
      {label:"Forgot PIN or pattern",href:"/mobile-software-repair/forgotten-pin-pattern"},
      {label:"Failed updates and boot loops",href:"/mobile-software-repair/failed-update"},
      {label:"All software services and prices",href:"/mobile-software-repair"},
    ],
  },
  "console-repair": {
    title: "Game console repair",
    description: "If your console turns on but the TV shows no signal, bring it in. We check HDMI ports, power faults, and overheating on PlayStation, Xbox, and Nintendo systems.",
    image: "/images/repair-photos/ps5-console.webp",
    imageAlt: "PlayStation 5 and controller",
    links: [
      { label: "PS5 has no picture", href: PS5_HDMI_PATH },
      ...guideLinks(false),
      { label: "Other Xbox repairs", href: XBOX_REPAIR_PATH },
    ],
  },
  "computer-repair": {
    title: "Computer & laptop repair",
    description: "A laptop that won’t start and a desktop that slows down mid-game need different checks. Tell us what happens when you press the power button.",
    image: "/images/repair-photos/laptop-motherboard-repair.webp",
    imageAlt: "A technician inspecting a laptop motherboard",
    links: [
      { label: "Computer won’t start", href: "/computer-repair#common-problems" },
      { label: "Slow laptop or desktop", href: "/computer-repair#services" },
    ],
  },
  "data-recovery": {
    title: "Data recovery",
    description: "If the photos or files matter more than the device, tell us what you need back. We assess recovery options for phones, hard drives, and solid-state storage.",
    image: "/images/repair-photos/hard-drive-components.webp",
    imageAlt: "Hard drive with its platters exposed",
    links: [
      { label: "iPhone data recovery", href: "/data-recovery/iphone" },
      { label: "Android data recovery", href: "/data-recovery/android" },
      { label: "Hard drive recovery", href: "/data-recovery/hard-drive" },
      { label: "SSD recovery", href: "/data-recovery/ssd" },
    ],
  },
  "board-repair": {
    title: "Board repair & microsoldering",
    description: "A broken connector or a fault on the motherboard can stop an otherwise usable device. We inspect the board under a microscope and explain your options.",
    image: "/images/repair-photos/circuit-board-microsoldering.webp",
    imageAlt: "Soldering equipment and an exposed circuit board",
    links: [
      { label: "Device has no power", href: "/board-repair#dead-device" },
      { label: "Damaged board connector", href: "/board-repair#microsoldering" },
    ],
  },
  "appliance-repair": {
    title: "Appliance repair",
    description: "Dryer won’t heat or washer won’t drain? Call with the appliance type, model if known, and what it’s doing before bringing anything to the shop.",
    image: "/images/repair-photos/appliance-technician.webp",
    imageAlt: "Technician working inside an appliance",
    links: [
      { label: "Dryer won’t heat", href: "/appliance-repair#common-problems" },
      { label: "Which appliances we service", href: "/appliance-repair#appliances" },
    ],
  },
} as const;
