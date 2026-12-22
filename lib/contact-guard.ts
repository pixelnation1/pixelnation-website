import "server-only";
import { createHmac } from "node:crypto";
import { isIP } from "node:net";
import { normalizeSender } from "@/lib/security/types";

export type ReviewReason = "directed_abuse" | "violent_language" | "review_sender";
export type ContactReview = {
  inquiry_id: string;
  name: string;
  email: string;
  phone: string;
  service: string;
  message: string;
  client_ip: string | null;
  user_agent: string | null;
  reason: ReviewReason;
};

export function clientIp(request: Request): string | null {
  const value = (request.headers.get("x-vercel-forwarded-for") || request.headers.get("x-real-ip") || request.headers.get("x-forwarded-for"))?.split(",")[0]?.trim();
  return value && isIP(value) ? value : null;
}

export function crossSite(request: Request): boolean {
  if (request.headers.get("sec-fetch-site") === "cross-site") return true;
  const origin = request.headers.get("origin");
  if (!origin) return false;
  const allowed = [new URL(request.url).origin, "https://pixelnation.co", "https://www.pixelnation.co"];
  return !allowed.includes(origin);
}

export class BodyTooLarge extends Error {}
export async function readBoundedJson(request: Request, maxBytes = 65_536): Promise<unknown> {
  if (Number(request.headers.get("content-length")) > maxBytes) throw new BodyTooLarge();
  const reader = request.body?.getReader();
  if (!reader) throw new SyntaxError("Missing body");
  let size = 0;
  let raw = "";
  const decoder = new TextDecoder("utf-8", { fatal: true });
  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      size += value.byteLength;
      if (size > maxBytes) {
        await reader.cancel().catch(() => undefined);
        throw new BodyTooLarge();
      }
      raw += decoder.decode(value, { stream: true });
    }
    return JSON.parse(raw + decoder.decode());
  } finally {
    reader.releaseLock();
  }
}

export function reviewReason(name: string, email: string, message: string, reviewEmails = ""): ReviewReason | null {
  const normalize = (value: string) => value.normalize("NFKC").replace(/[\u200B-\u200D\uFEFF]/g, "").toLowerCase();
  const normalizedEmail = normalize(email.trim());
  const list = reviewEmails.split(",").map(value => normalize(value.trim())).filter(Boolean);
  const text = normalize(message);
  if (/\b(?:kill|stab|shoot|murder|hurt)\s+(?:you|your\s+(?:family|staff|employees))\b/.test(text)) return "violent_language";
  // Only severe personal insults paired with explicit direct address; ordinary
  // complaints, profanity about a broken device, and accusations alone pass.
  const insult = "(?:retard(?:ed)?|worthless|fuckface|fuck face|piece of shit|go fuck yourself)";
  const directed = new RegExp("(?:\\byou(?:'re| are)?\\b[^.!?\\n]{0,65}\\b" + insult + "\\b|\\b" + insult + "\\b[^.!?\\n]{0,65}\\byou\\b)", "i");
  if (directed.test(text) || /\bgo fuck yourself\b/.test(text) ||
      (/\b(?:eat shit|fuck you|fuckface|fuck face)\b/.test(normalize(name)) && /\byou\b/.test(text))) return "directed_abuse";
  return list.includes(normalizedEmail) ? "review_sender" : null;
}

const local = new Map<string, { count: number; expires: number }>();
function localLimit(key: string): boolean {
  const now = Date.now();
  for (const [id, entry] of local) if (entry.expires <= now) local.delete(id);
  if (!local.has(key) && local.size >= 10000) return true;
  const record = local.get(key) ?? { count: 0, expires: now + 600_000 };
  record.count++;
  local.set(key, record);
  return record.count <= 8;
}

function dbConfig() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim();
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY?.trim();
  if (!url || !key) return null;
  return { url: url.replace(/\/$/, ""), key };
}
async function dbRequest(path: string, body: unknown): Promise<Response | null> {
  const config = dbConfig();
  if (!config) return null;
  try {
    return await fetch(config.url + "/rest/v1/" + path, {
      method: "POST", cache: "no-store", redirect: "error", signal: AbortSignal.timeout(3500),
      headers: { apikey: config.key, Authorization: "Bearer " + config.key, "Content-Type": "application/json", ...(path.startsWith("rpc/") ? {} : { Prefer: "return=minimal" }) },
      body: JSON.stringify(body),
    });
  } catch { return null; }
}

// A database-backed counter is shared by all Vercel instances. An outage
// must not stop a legitimate request; the bounded local counter is a fallback.
export async function permitContact(ip: string | null): Promise<boolean> {
  if (!ip) return true;
  const config = dbConfig();
  const key = config ? createHmac("sha256", config.key).update("contact-rate:" + ip).digest("hex") : ip;
  const result = await dbRequest("rpc/pn_contact_rate_allow", { p_key: key });
  if (result?.ok) {
    try {
      const allowed: unknown = await result.json();
      if (typeof allowed === "boolean") return allowed;
    } catch { /* fall back below */ }
  }
  if (config) console.warn("[contact guard] Shared rate limit unavailable; using local fallback.");
  return localLimit(key);
}

// Do not send a quarantined message to HQX, AI, RepairForge or email.
// A failure must be visible rather than silently discarding the evidence.
export async function preserveContactReview(review: ContactReview): Promise<boolean> {
  const result = await dbRequest("pn_contact_review", review);
  return !!result?.ok;
}

// Sender controls enter the existing review queue; they never identify a person
// or automatically discard evidence. No sender rules are exposed to the client.
export async function matchesSenderRule(email:string, phone:string):Promise<boolean> {
  if (!dbConfig()) return false;
  const result=await dbRequest("rpc/pn_security_sender_match",{
    p_email:normalizeSender("email",email), p_phone:normalizeSender("phone",phone),
  });
  if(result?.ok){try{return (await result.json()) === true;}catch{/* fallback */}}
  console.warn("[contact guard] Sender rule lookup unavailable; continuing existing checks.");
  return false;
}
