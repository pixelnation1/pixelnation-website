import { mailSelection } from "@/lib/mail-selection";
import { validateMobileSoftwareIntake } from "@/lib/mobile-software-intake";
import { INTAKE_METHODS, getMobileSoftwareService } from "@/lib/mobile-software";
import { REPAIR_SERVICE_OPTIONS } from "@/lib/contact-page";
import { getRepairRequest } from "@/lib/repair-request";

export const MAIL_IN_SERVICES = REPAIR_SERVICE_OPTIONS.filter(service => service !== "Appliance Repair");
export const PARTNER_VOLUME = ["Occasional / as needed", "1–5 jobs per month", "6–15 jobs per month", "16+ jobs per month", "Not sure yet"] as const;
export const PARTNER_INTERESTS = ["Board repair / microsoldering", "Data recovery", "Console repair", "Phone / computer repair", "Multiple services"] as const;
export const MAIL_IN_SENDERS = ["Individual", "Repair shop / business"] as const;
export const BATTERY_CONDITIONS = ["No known battery damage", "No battery in the item", "Battery may be damaged / swollen", "Not sure"] as const;

function record(input: unknown): Record<string, unknown> | null {
  return input !== null && typeof input === "object" && !Array.isArray(input) ? input as Record<string, unknown> : null;
}
function field(value: unknown, max: number, min = 1, multiline = false): string | null {
  if (typeof value !== "string" || value.trim().length < min || value.length > max) return null;
  return multiline ? value.trim() : value.replace(/\s+/g, " ").trim();
}
function choice<T extends string>(value: unknown, options: readonly T[]): T | null {
  return options.find(item => item === value) ?? null;
}

export function partnerSummary(input: unknown): string | null {
  const data = record(input);
  if (!data || data.confirmed !== true) return null;
  const shop = field(data.shop, 160);
  const location = field(data.location, 120);
  const website = field(data.website, 250, 0);
  const volume = choice(data.volume, PARTNER_VOLUME);
  const interest = choice(data.interest, PARTNER_INTERESTS);
  const notes = field(data.notes, 1200, 0, true);
  if (!shop || !location || website === null || !volume || !interest || notes === null) return null;
  return [
    "REPAIR SHOP PARTNER APPLICATION",
    "Business: " + shop,
    "Location: " + location,
    ...(website ? ["Website or business listing: " + website] : []),
    "Estimated volume: " + volume,
    "Primary service interest: " + interest,
    ...(notes ? ["Notes: " + notes] : []),
    "Business representative confirmed. Partnership terms and pricing pending review.",
  ].join("\n");
}

export function mailInSummary(input: unknown,rates?:import("./retail-rates").Rates|null) {
  const data = record(input);
  if (!data || data.confirmed !== true) return null;
  const service = choice(data.repairService, MAIL_IN_SERVICES);
  const sender = choice(data.sender, MAIL_IN_SENDERS);
  const shop = field(data.shop, 160, 0);
  const model = field(data.model, 120);
  const zip = field(data.zip, 5);
  const battery = choice(data.battery, BATTERY_CONDITIONS);
  const symptoms = field(data.symptoms, 2400, 10, true);
  const reference = field(data.reference, 100, 0);
  const requested = typeof data.requestCode === "string" ? getRepairRequest(data.requestCode) : undefined;
  if (!service || !sender || shop === null || (sender === "Repair shop / business" && !shop) || !model || !zip || !/^\d{5}$/.test(zip) || !battery || !symptoms || reference === null) return null;
  const software = record(data.software);
  const mobile = software && validateMobileSoftwareIntake({...software, details:symptoms});
  if (data.software !== undefined && (!mobile || service !== "Phone Repair" || mobile.device !== model ||
      software?.method !== INTAKE_METHODS[1] || data.selectionCategory || data.selectionIssue)) return null;
  const selection=mailSelection(data,service,model,rates);
  const label = mobile ? getMobileSoftwareService(software?.service)?.name :
    selection?.label || (requested?.inquiry===service && (!requested.device || /\b(ps\s*5|playstation\s*5)\b/i.test(model)) ? requested.label : undefined);
  return {
    service, model,
    description: [
      "NATIONWIDE MAIL-IN REPAIR REQUEST",
      "Sender: " + sender,
      ...(sender === "Repair shop / business" ? ["Business: " + shop, ...(reference ? ["Shop job reference: " + reference] : [])] : []),
      "Shipping origin ZIP: " + zip,
      "Battery condition: " + battery,
      ...(mobile ? [mobile.description.split("\nCustomer-reported symptoms: ")[0]] : []),
      "Symptoms / requested outcome: " + symptoms,
      "Sender confirmed authority to request service and will wait for shipping instructions.",
      ...(label ? ["Requested repair: " + label] : []),
      "Intake preference: Mail-in",
    ].join("\n"),
  };
}

export function validMailAddress(v:unknown){
 const r=record(v)
 if ([r?.street,r?.city,r?.state,r?.zip].some(x=>typeof x!=="string"||/[\x00-\x1f]/.test(x))) return false
 return !!(field(r?.street,140,4)&&field(r?.city,80)&&validMailState(r?.state))
}

export function validMailState(input: unknown) {
 const state = field(input,2)?.toUpperCase();
 return Boolean(state && "AL AK AZ AR CA CO CT DE DC FL GA HI ID IL IN IA KS KY LA ME MD MA MI MN MS MO MT NE NV NH NJ NM NY NC ND OH OK OR PA RI SC SD TN TX UT VT VA WA WV WI WY PR GU VI AS MP AE AA AP".split(" ").includes(state));
}

// Syntax check only. Provider acceptance and delivery are tracked separately.
export function validMailEmail(input: string) {
  const email = input.trim();
  const [local, domain, extra] = email.split("@");
  return (
    email.length <= 254 &&
    !!local && local.length <= 64 &&
    extra === undefined &&
    /^[a-z0-9!#$%&'*+/=?^_`{|}~.-]+$/i.test(local) &&
    !local.startsWith(".") && !local.endsWith(".") && !local.includes("..") &&
    !!domain && /\.[a-z]{2,63}$/i.test(domain) &&
    domain.split(".").every(label => /^[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?$/i.test(label))
  );
}
