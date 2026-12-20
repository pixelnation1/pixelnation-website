import { DATA_PREFERENCES, INTAKE_METHODS, MOBILE_SOFTWARE_BRANDS, getMobileSoftwareService, servicePrice } from "@/lib/mobile-software";
export type MobileSoftwareQuoteDetails = { brand:string; model:string; deviceType:"Phone"|"Tablet"; device:string; description:string };
export function validateMobileSoftwareIntake(value: unknown): MobileSoftwareQuoteDetails | null {
  if (!value || typeof value !== "object" || Array.isArray(value)) return null;
  const input = value as Record<string,unknown>;
  const service = getMobileSoftwareService(input.service);
  const read = (key:string,max:number) => typeof input[key]==="string" && input[key].length<=max ? input[key].trim() : null;
  const brand=read("brand",80), model=read("model",100), firmware=read("firmware",100), carrier=read("carrier",80), details=read("details",1800), method=read("method",80), dataPreference=read("dataPreference",80), deviceType=read("deviceType",20);
  if (!service || !brand || !MOBILE_SOFTWARE_BRANDS.some(b=>b===brand) || model===null || firmware===null || carrier===null || !details || details.length<10 || !INTAKE_METHODS.some(m=>m===method) || !DATA_PREFERENCES.some(p=>p===dataPreference) || (deviceType!=="Phone" && deviceType!=="Tablet") || input.ownership!==true || input.consent!==true) return null;
  const description = [
    "Advanced Mobile Software Repair — " + service.name,
    "Starting estimate: " + servicePrice(service) + (service.price === null ? "; final quote pending device evaluation." : " + applicable tax; final quote pending compatibility review."),
    ...(service.slug === "advanced-data-recovery" ? ["Storage media is separately quoted and requires customer approval; recovery is not guaranteed."] : []),
    ...(service.group === "IMEI & device identity" ? ["Original identity only: verify ownership and original manufacturer-assigned identity before any restoration; no changes to identifiers, cloning or blacklist removal."] : []),
    "Device: " + deviceType + " | " + brand + " | " + (model || "Model unknown"),
    "Android version / security patch: " + (firmware || "Unknown"), "Carrier: " + (carrier || "Unknown"),
    "Data preference: " + dataPreference, "Intake: " + method,
    "Customer attests ownership or authorization. Verify proof before service. No reset, unlocking or data loss authorized by this request.",
    "Customer-reported symptoms: " + details,
  ].join("\n");
  return { brand, deviceType, model:model || "Unknown", device: (brand + " " + (model || deviceType)).slice(0,120), description };
}
export function mobileSoftwareQuoteFields(details:MobileSoftwareQuoteDetails) {
  return {device_type:details.deviceType,brand:details.brand,model:details.model,issue:details.description};
}
