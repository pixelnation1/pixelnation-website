export const TECHLAB_PATH = "/techlab";
export const TECHLAB_PRICE = "$19.99";
export const TECHLAB_EXPERIENCE = ["Just getting started", "Device repair technician", "Board-level repair technician", "Repair shop owner / team lead", "Other technical professional"] as const;
export const TECHLAB_TOPICS = ["Microsoldering and connector repair", "Board-level diagnosis", "Console repair", "Data recovery workflows", "Shop workflow and repair documentation"] as const;
export const TECHLAB_PRICE_NOTE = "Planned founding membership: $19.99/month. No payment is collected during early access.";

export const TECHLAB_PLANNED_BENEFITS = [
  { title: "Member-only learning library", description: "Original practical guides, printable worksheets, tool-selection notes and reference checklists for developing stronger repair workflows." },
  { title: "Diagnostic walkthroughs", description: "Structured educational fault scenarios that show the questions to ask, what evidence matters, and when to stop or refer a job." },
  { title: "Case-study discussions", description: "An educational place for discussing repair decisions and anonymized examples without exposing customer data." },
  { title: "Continuing skills development", description: "Additional resources and group learning opportunities as the library grows, with the actual schedule and availability announced before paid enrollment." },
] as const;

type Interest = { experience?: unknown; topic?: unknown; shop?: unknown; notes?: unknown; confirmed?: unknown };
export function techlabInterestSummary(value: unknown): string | null {
  if (!value || typeof value !== "object" || Array.isArray(value)) return null;
  const input = value as Interest;
  if (input.confirmed !== true || typeof input.experience !== "string" || !TECHLAB_EXPERIENCE.some(item => item === input.experience)) return null;
  if (typeof input.topic !== "string" || !TECHLAB_TOPICS.some(item => item === input.topic)) return null;
  const clean = (v: unknown, max: number) => typeof v === "string" && v.length <= max ? v.replace(/\r\n/g, "\n").trim() : null;
  const shop = clean(input.shop ?? "", 120);
  const notes = clean(input.notes ?? "", 800);
  if (shop === null || notes === null) return null;
  return [
    "PixelNation TechLab — early-access interest",
    "Planned membership: " + TECHLAB_PRICE + "/month. No payment or subscription has been authorized.",
    "Experience: " + input.experience,
    "Primary learning interest: " + input.topic,
    ...(shop ? ["Shop / organization: " + shop] : []),
    ...(notes ? ["Additional learning goals: " + notes] : []),
    "Contact requested by email about the TechLab launch only.",
  ].join("\n");
}
