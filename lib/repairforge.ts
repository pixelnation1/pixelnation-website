import "server-only";
import { trustCase, type TrustCase } from "./trust-case";
import type { Attribution, RepairAction } from "./repair-attribution";
import { mailSelection } from "@/lib/mail-selection";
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
        "op" in payload && payload.op === "offer" ? 14000 :
        "op" in payload && (payload.op === "mail_receipt" || payload.op === "trust_showcases") ? 2000 :
        "op" in payload && (payload.op === "mail" || payload.op === "mail_document") ? 9500 : 4500,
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

export type MailResult={number?:string;token?:string;duplicate?:boolean}
export async function syncMail(id:string,data:Repair,request:unknown,disclosure:string,photo?:string,rates?:Rates|null):Promise<MailResult|null>{
 const r=request as Record<string,unknown>
 const [first_name,...last]=data.name.split(/\s+/)
 const selection=mailSelection(r,data.service,data.deviceType,rates)
 const payload={op:'mail',id,quote:{first_name,last_name:last.join(' '),email:data.email,phone:data.phone,device_type:data.service.replace(/ Repair$/,''),model:data.deviceType,issue:data.description,brand:/^(ps5|playstation)/i.test(data.deviceType)?'Sony':''},
 address:{street:r.street,city:r.city,state:r.state,zip:r.zip},battery:r.battery,requestCode:selection || r.software ? undefined : r.requestCode,catalogPrice:selection?.price,sms:data.sms_consent,disclosure,photo}
 let result=await send(payload)
 // A lost response may have committed. Reuse the same intake ID and never
 // reconstruct a private token from a replay or from the repair number.
 if (!result || result.status>=500) result=await send(payload)
 if(!result?.ok)return null
 const value = await result.json()
 if (value?.received !== id) return null
 const number = typeof value.number === "string" && /^RF-\d+$/.test(value.number) ? value.number : undefined
 // Never return a portal credential on a replay, even if an upstream response includes it.
 if (value.duplicate === true) return { number, duplicate: true }
 if (!number) return null
 const token = typeof value.token === "string" && /^[a-f0-9]{48}$/.test(value.token) ? value.token : undefined
 return { number, token }
}

export async function mailProgress(token:string){
 const response=await send({op:'mail_status',token})
 if(response?.status===404) return null
 if(!response?.ok) throw Error("Timeline unavailable")
 return response.json()
}

export async function mailDocument(token:string,emailCopy=false):Promise<Buffer|null>{
  if(!/^[a-f0-9]{48}$/.test(token))return null
  const response=await send({op:"mail_document",token,emailCopy})
  if(response?.status===404) return null
  if(!response?.ok || !response.headers.get("content-type")?.startsWith("application/pdf") ||
     Number(response.headers.get("content-length"))>262144) throw Error("Form unavailable")
  const bytes=Buffer.from(await response.arrayBuffer())
  if(bytes.length>262144 || bytes.subarray(0,5).toString()!=="%PDF-" ||
     !bytes.subarray(-32).toString().trimEnd().endsWith("%%EOF")) throw Error("Form unavailable")
  return bytes
}

export async function reportMailReceipt(id: string, headers?: Headers) {
  const accepted = headers?.get("x-pn-receipt") === "accepted";
  const receipt = headers?.get("x-pn-receipt-id");
  const response = await send({
    op: "mail_receipt",
    id,
    state: accepted ? "accepted" : "unknown",
    receipt: accepted && receipt && /^[a-f0-9]{8}-[a-f0-9]{4}-[1-5][a-f0-9]{3}-[89ab][a-f0-9]{3}-[a-f0-9]{12}$/i.test(receipt)
      ? receipt : undefined,
  });
  if (!response?.ok) throw Error("Receipt status unavailable");
}

// Separate signed operations keep statistical delivery out of the booking path.
// Browser events cannot provide an intake reference or declare a conversion.
export async function recordRepairMeasurement(
  data: Attribution & { event: RepairAction | "confirmed" },
  id?: string,
) {
  if ((data.event === "confirmed") !== Boolean(id)) return false;
  const result = await send({ op: "pn_measure", data, id });
  return result?.ok === true;
}

export async function readTrustShowcases(): Promise<TrustCase[]> {
  try {
    const response=await send({op:"trust_showcases"});
    if(!response?.ok)return [];
    const body=await response.json();
    const cases: unknown[] = Array.isArray(body?.cases) ? body.cases.slice(0,12) : [];
    return cases.map(trustCase).filter((value): value is TrustCase => value !== null);
  } catch {return [];}
}

import {checkedRates,type Rates} from "./retail-rates";
export async function readRates():Promise<Rates|null>{
 const result=await send({op:"retail_prices"});
 if(!result?.ok)return null;
 return checkedRates(await result.json().catch(()=>null));
}
