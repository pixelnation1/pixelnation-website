import { APPLIANCE_SERVICE_CALL, getApplianceService } from "@/lib/appliance-services";

export type ApplianceIntake = {
  appliance: string;
  brand: string;
  model: string;
  symptom: string;
  details: string;
  errorCode: string;
  serviceMethod: "On-site service" | "Shop drop-off (by confirmation)" | "Not sure";
  address: string;
  city: string;
  zip: string;
  preferredTime: string;
};

export function validateApplianceIntake(raw: unknown) {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) return null;
  const r = raw as Record<string, unknown>;
  function field(key: keyof ApplianceIntake, max: number, min = 0) {
    const v = r[key];
    if (typeof v !== "string") return null;
    const value = v.trim();
    return value.length >= min && value.length <= max ? value : null;
  }
  const item = getApplianceService(r.appliance);
  if (!item) return null;
  const brand = field("brand", 80), model = field("model", 100), symptom = field("symptom", 120);
  const details = field("details", 1800, 10), errorCode = field("errorCode", 80);
  const serviceMethod = r.serviceMethod;
  if (serviceMethod !== "On-site service" && serviceMethod !== "Shop drop-off (by confirmation)" && serviceMethod !== "Not sure") return null;
  if (brand === null || model === null || symptom === null || details === null || errorCode === null) return null;
  if (symptom !== "Other / not sure" && !(item.symptoms as readonly string[]).includes(symptom)) return null;
  const address = field("address", 160), city = field("city", 100), zip = field("zip", 10), preferredTime = field("preferredTime", 120);
  if (address === null || city === null || zip === null || preferredTime === null) return null;
  if (serviceMethod === "On-site service" && (!city || !/^\d{5}(?:-\d{4})?$/.test(zip))) return null;
  if (zip && !/^\d{5}(?:-\d{4})?$/.test(zip)) return null;

  const location = serviceMethod === "On-site service"
    ? [address, city, zip].filter(Boolean).join(", ")
    : "";
  return {
    appliance: item.short,
    brand,
    model,
    device: [item.short, brand, model].filter(Boolean).join(" · ").slice(0, 120),
    description: [
      "Appliance: " + item.short,
      "Brand: " + (brand || "Not provided"),
      "Model: " + (model || "Not provided"),
      "Problem: " + symptom,
      "Symptoms/details: " + details,
      ...(errorCode ? ["Error code: " + errorCode] : []),
      "Requested service: " + serviceMethod,
      ...(location ? ["Service location: " + location] : []),
      ...(preferredTime ? ["Preferred appointment window: " + preferredTime] : []),
      "Service-call fee: $" + APPLIANCE_SERVICE_CALL + " (on-site); repair quote and scheduling pending confirmation.",
    ].join("\n"),
  };
}

export type ApplianceQuoteDetails = NonNullable<ReturnType<typeof validateApplianceIntake>>;
