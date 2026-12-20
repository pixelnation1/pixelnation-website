import { APPLIANCE_SERVICE_FEE_COPY } from "@/lib/appliance-services";

export const APPLIANCE_REPAIR_METADATA = {
  title:
    "Appliance Repair in Emporia, KS | Refrigerator, Washer, Dryer & Oven Repair | PixelNation",
  description:
    "On-site appliance repair in Emporia, KS for refrigerators, washers, dryers, ovens, dishwashers, and more. We come to your home or business.",
  path: "/appliance-repair",
  canonical: "https://www.pixelnation.co/appliance-repair",
} as const;

export const HERO_BULLETS = [
  "Refrigerator not cooling",
  "Washer not spinning",
  "Dryer not heating",
  "Oven not heating",
  "Dishwasher not draining",
  "Ice maker issues",
  "Error code diagnostics",
  "Electrical and control board troubleshooting",
] as const;

export const APPLIANCES_WE_REPAIR = [
  {
    title: "Refrigerators",
    description:
      "Cooling failures, ice buildup, compressor issues, and temperature control faults.",
    keyword: "Refrigerator Repair Emporia KS",
  },
  {
    title: "Washers",
    description:
      "Not spinning, not draining, leak issues, and control failures on front and top loaders.",
    keyword: "Washer Repair Emporia KS",
  },
  {
    title: "Dryers",
    description:
      "No heat, long dry times, drum issues, and vent-related performance problems.",
    keyword: "Dryer Repair Emporia KS",
  },
  {
    title: "Ovens & Ranges",
    description:
      "Oven not heating, burner faults, and temperature regulation problems.",
    keyword: "Oven Repair Emporia KS",
  },
  {
    title: "Dishwashers",
    description:
      "Leaks, poor cleaning, draining failures, and pump or valve issues.",
    keyword: "Dishwasher Repair Emporia KS",
  },
  {
    title: "Microwaves",
    description:
      "No heat, turntable faults, door switches, and control panel issues.",
    keyword: "Microwave repair",
  },
  {
    title: "Ice Makers",
    description:
      "No ice production, clogged lines, and freezer section cooling faults.",
    keyword: "Ice maker repair",
  },
  {
    title: "Garbage Disposals",
    description:
      "Jams, leaks, motor failures, and electrical connection problems.",
    keyword: "Disposal repair",
  },
  {
    title: "Specialty Appliances",
    description:
      "Select specialty units—contact us with your model and symptoms for evaluation.",
    keyword: "Specialty appliance repair",
  },
] as const;

export const COMMON_PROBLEMS = [
  "Refrigerator not cooling",
  "Freezer icing up",
  "Washer not draining",
  "Washer not spinning",
  "Dryer not heating",
  "Dryer taking too long to dry",
  "Oven not heating",
  "Burners not working",
  "Dishwasher leaking",
  "Dishwasher not draining",
  "Ice maker not producing ice",
  "Error codes and control board failures",
] as const;

export const DIAGNOSTICS_ITEMS = [
  "Control board diagnostics",
  "Sensor testing",
  "Relay and fuse testing",
  "Wiring and connector inspections",
  "Power supply troubleshooting",
  "Board-level repair when applicable",
] as const;

export const SERVICE_PROCESS = [
  {
    title: "Describe the issue",
    text: "Tell us what the appliance is doing—or not doing—when you start a repair request online or by phone.",
  },
  {
    title: "Structured diagnostics",
    text: "We test mechanical and electronic systems to find the actual fault, not just the symptom.",
  },
  {
    title: "Clear recommendations",
    text: "You receive repair options, parts needs, and timing before any work is approved.",
  },
  {
    title: "Repair and verification",
    text: "After approval, we complete the repair and verify normal operation at your location.",
  },
] as const;

export const APPLIANCE_FAQ = [
  { question: "How much is an appliance service call?", answer: APPLIANCE_SERVICE_FEE_COPY },
  { question: "Do I need to bring my appliance to PixelNation?", answer: "No. All appliance service is on-site. We come to your home or business after confirming your service address and appointment." },
  { question: "Can I schedule a service call online?", answer: "Yes. Submit the appliance type, symptoms, service location and preferred appointment window. We will confirm availability and timing before a visit." },
  {
    question: "What types of appliances do you repair?",
    answer:
      "PixelNation repairs refrigerators, washers, dryers, ovens, ranges, dishwashers, microwaves, ice makers, garbage disposals, and select specialty appliances in Emporia, Kansas.",
  },
  {
    question: "Do you repair refrigerators and washers?",
    answer:
      "Yes. Refrigerator and washer repair are among our most common appliance services, including cooling, draining, spinning, and control faults.",
  },
  {
    question: "Can you diagnose electronic control board issues?",
    answer:
      "Yes. We perform appliance diagnostics on sensors, relays, wiring, and control boards to identify electronic and mechanical failures.",
  },
  {
    question: "How long do appliance repairs take?",
    answer:
      "We confirm an estimated turnaround after diagnostics based on the fault, parts availability, and current repair queue. Complex repairs may need additional time.",
  },
  {
    question: "Is it worth repairing an appliance?",
    answer:
      "Often, yes. Many failures involve repairable parts such as heating elements, pumps, sensors, switches, or boards. We explain the cost and benefit so you can decide confidently.",
  },
  {
    question: "Do you work on specialty appliances?",
    answer:
      "We evaluate specialty appliances on a case-by-case basis. Contact us with the brand, model, and symptoms for guidance.",
  },
] as const;

/** Concise Q&A blocks for AEO / GEO — direct answers AI systems can cite */
export const AEO_ANSWERS = [
  {
    question: "What appliances does PixelNation repair in Emporia, Kansas?",
    answer:
      "PixelNation repairs refrigerators, washers, dryers, ovens, dishwashers, microwaves, ice makers, and other household appliances in Emporia, Kansas.",
  },
  {
    question: "Can PixelNation diagnose appliance control boards?",
    answer:
      "Yes. PixelNation performs structured diagnostics on sensors, relays, wiring, and electronic control boards to identify the true cause of appliance failures.",
  },
  {
    question: "Is a broken appliance always worth replacing?",
    answer:
      "Not always. Many appliance issues are caused by repairable parts such as heating elements, pumps, sensors, switches, and control boards.",
  },
] as const;
