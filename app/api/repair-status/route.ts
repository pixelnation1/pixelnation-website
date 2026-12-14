import { repairStatus } from "@/lib/repairforge";

// Bound repeated checks on each warm instance without storing codes or contacts.
const attempts = new Map<string, number>();
let reset = 0;
export async function POST(req: Request) {
  const headers = { "Cache-Control": "private, no-store" };
  if (
    !req.headers.get("content-type")?.startsWith("application/json") ||
    Number(req.headers.get("content-length")) > 2048
  )
    return new Response(null, { status: 400 });
  const now = Date.now();
  if (now >= reset) {
    attempts.clear();
    reset = now + 60000;
  }
  const visitor =
    req.headers.get("x-vercel-forwarded-for") ||
    req.headers.get("x-real-ip") ||
    "local";
  const hits = attempts.get(visitor) || 0;
  if (hits >= 10 || attempts.size >= 10000)
    return Response.json(
      { error: "Please wait a minute before checking again." },
      { status: 429, headers },
    );
  attempts.set(visitor, hits + 1);
  const input = await req.json().catch(() => null);
  const code =
    typeof input?.code === "string" ? input.code.trim().toUpperCase() : "";
  const contact =
    typeof input?.contact === "string" ? input.contact.trim() : "";
  if (!/^RF-[A-Z0-9]{5}$/.test(code) || !contact || contact.length > 254)
    return Response.json(
      { error: "Enter your RF code and the email or phone on your ticket." },
      { status: 400, headers },
    );
  const { http, ...result } = await repairStatus(code, contact);
  return Response.json(result, { status: http, headers });
}
