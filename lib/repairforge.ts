import "server-only";
import { createHmac } from "node:crypto";
import { mobileSoftwareQuoteFields, type MobileSoftwareQuoteDetails } from "@/lib/mobile-software-intake";
import type { ApplianceQuoteDetails } from "@/lib/appliance-intake";

const url = "https://www.getrepairforge.com/api/integrations/pixelnation";

async function send(payload: object) {
  const key = process.env.PN_RF_BRIDGE_SECRET;
  if (process.env.VERCEL_ENV !== "production" || !key || key.length < 40)
    return null;
  const body = JSON.stringify(payload);
  const at = String(Date.now());
  const signature = createHmac("sha256", key)
    .update(at + "." + body)
    .digest("hex");
  try {
    return await fetch(url, {
      method: "POST",
      redirect: "error",
      cache: "no-store",
      signal: AbortSignal.timeout(
        "op" in payload && payload.op === "offer" ? 14000 : 4500,
      ),
      headers: {
        "Content-Type": "application/json",
        "x-pn-time": at,
        "x-pn-signature": signature,
      },
      body,
    });
  } catch {
    return null;
  }
}

type Repair = {
  name: string;
  email: string;
  phone: string;
  deviceType: string;
  service: string;
  description: string;
  preferredContact: string;
  sms_consent: boolean;
};

export async function syncRepair(id: string, data: Repair, appliance?: ApplianceQuoteDetails, mobileSoftware?: MobileSoftwareQuoteDetails) {
  const [first_name, ...last] = data.name.split(/\s+/);
  const model = data.deviceType;
  const brand = /^(iPhone|iPad)/i.test(model)
    ? "Apple"
    : /^Galaxy/i.test(model)
      ? "Samsung"
      : /^PlayStation/i.test(model)
        ? "Sony"
        : /^Xbox/i.test(model)
          ? "Microsoft"
          : /^Nintendo/i.test(model)
            ? "Nintendo"
            : "";
  const quote = {
    first_name,
    last_name: last.join(" "),
    email: data.email,
    phone: data.phone.replace(/\D/g, ""),
    device_type: appliance ? "Appliance - " + appliance.appliance : data.service.replace(/ Repair$/, ""),
    brand: appliance ? appliance.brand : brand,
    model: appliance ? appliance.model : model,
    issue: data.description,
    ...(mobileSoftware ? mobileSoftwareQuoteFields(mobileSoftware) : {}),
  };
  for (let attempt = 0; attempt < 2; attempt++) {
    const response = await send({
      op: "quote",
      id,
      quote,
      preference: data.preferredContact,
      sms: data.sms_consent,
    });
    if (
      response?.ok &&
      (await response.json().catch(() => null))?.received === id.toLowerCase()
    )
      return true;
    if (response && response.status < 500) break;
  }
  console.error("[repairforge] Quote sync unconfirmed", id);
  return false;
}

export async function repairStatus(code: string, contact: string) {
  const result = await send({ op: "track", code, contact });
  if (result?.status === 404)
    return {
      error:
        "Check your code and contact details, or call us if tracking hasn’t been enabled.",
      http: 404,
    };
  const data = result?.ok ? await result.json().catch(() => null) : null;
  const status = data?.status;
  if (typeof status !== "string" || !status)
    return {
      error:
        "Tracking is temporarily unavailable. Call or email the shop for an update.",
      http: 503,
    };
  return {
    status,
    model: typeof data.model === "string" ? data.model : null,
    http: 200,
  };
}

export async function requestRepairOffer(
  email: string,
  marketing: boolean,
  visitor: string,
) {
  const key = process.env.PN_RF_BRIDGE_SECRET;
  if (!key) return false;
  const bucket = createHmac("sha256", key)
    .update("offer-ip:" + visitor)
    .digest("hex");
  const response = await send({ op: "offer", email, marketing, bucket });
  return (
    response?.ok && (await response.json().catch(() => null))?.accepted === true
  );
}

export async function checkRepairOffer(email: string, code: string): Promise<boolean | null> {
  try {
    const result = await send({ op: "check_offer", email, code });
    if (!result?.ok) return null;
    const body = await result.json();
    return typeof body.eligible === "boolean" ? body.eligible : null;
  } catch { return null; }
}

export async function repairDetails(repair: string): Promise<{ timing?: string; available?: boolean }> {
  try {
    const result = await send({ op: "repair_details", repair });
    if (!result?.ok) return {};
    const body = await result.json();
    return {
      timing: typeof body.timing === "string" ? body.timing : undefined,
      available: typeof body.available === "boolean" ? body.available : undefined,
    };
  } catch { return {}; }
}

export async function caseSource(reference: string) {
  const result = await send({ op: "case_source", reference });
  if (result?.status === 404) return null;
  if (!result?.ok) throw new Error("RepairForge unavailable");
  const { family } = await result.json();
  if (typeof family !== "string" || !["Phone","Tablet","Console","Computer","Electronics"].includes(family))
    throw new Error("Invalid case source");
  return family;
}
