import { applianceRequestHref } from "@/lib/appliance-services";
import type { REPAIR_SERVICE_OPTIONS } from "@/lib/contact-page";

export const BOOK_REPAIR_HREF = "/contact?book=repair#contact-form";

type RepairInquiry = (typeof REPAIR_SERVICE_OPTIONS)[number];

const repairRequests = {
  "ps5-hdmi-repair": { label: "PS5 HDMI port repair", inquiry: "Console Repair", device: "PlayStation 5" },
  "xbox-repair": { label: "Xbox Series X/S repair", inquiry: "Console Repair", device: "" },
  "hdmi-repair": { label: "HDMI port repair", inquiry: "Console Repair", device: "" },
  "console-repair": { label: "Game console repair", inquiry: "Console Repair", device: "" },
  "iphone-repair": { label: "iPhone repair", inquiry: "Phone Repair", device: "" },
  "phone-repair": { label: "Phone repair", inquiry: "Phone Repair", device: "" },
  "charging-port-repair": { label: "Charging port repair", inquiry: "Phone Repair", device: "" },
  "liquid-damage-repair": { label: "Liquid damage repair", inquiry: "Phone Repair", device: "" },
  "computer-repair": { label: "Computer repair", inquiry: "Computer Repair", device: "" },
  "appliance-repair": { label: "Appliance repair", inquiry: "Appliance Repair", device: "" },
  "data-recovery": { label: "Data recovery", inquiry: "Data Recovery", device: "" },
  "iphone-data-recovery": { label: "iPhone data recovery", inquiry: "Data Recovery", device: "" },
  "android-data-recovery": { label: "Samsung & Android data recovery", inquiry: "Data Recovery", device: "" },
  "tablet-data-recovery": { label: "iPad & tablet data recovery", inquiry: "Data Recovery", device: "" },
  "hard-drive-data-recovery": { label: "Hard drive & external drive data recovery", inquiry: "Data Recovery", device: "" },
  "ssd-data-recovery": { label: "SSD & solid-state drive data recovery", inquiry: "Data Recovery", device: "" },
  "usb-sd-data-recovery": { label: "USB flash drive & memory card data recovery", inquiry: "Data Recovery", device: "" },
  "severe-damage-data-recovery": { label: "Liquid-damaged & dead device data recovery", inquiry: "Data Recovery", device: "" },
  "board-repair": { label: "Board repair", inquiry: "Board Repair", device: "" },
  microsoldering: { label: "Microsoldering", inquiry: "Board Repair", device: "" },
} satisfies Record<string, { label: string; inquiry: RepairInquiry; device: string }>;

export function getRepairRequest(repair: string | string[] | undefined) {
  if (typeof repair !== "string" || !Object.hasOwn(repairRequests, repair)) {
    return undefined;
  }
  return repairRequests[repair as keyof typeof repairRequests];
}

export function repairRequestHref(repair?: string, mailIn = false) {
  if (repair === "appliance-repair") return applianceRequestHref();
  const query = new URLSearchParams();
  if (getRepairRequest(repair) && repair) query.set("repair", repair);
  const params = query.toString();
  if (mailIn) return `/mail-in-repair${params ? `?${params}` : ""}#mail-in-request`;
  return `/contact${params ? `?${params}` : ""}#contact-form`;
}
