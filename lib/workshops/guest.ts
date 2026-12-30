import "server-only";
import {
  randomInt,
  randomUUID,
  createHmac,
  timingSafeEqual,
} from "node:crypto";
import { cookies } from "next/headers";
import { createSupabaseAdminClient as db } from "@/lib/supabase/admin";
import { permitContact, clientIp } from "@/lib/contact-guard";
const key = "__Host-pn-workshop";
function sign(message: string) {
  const secret = process.env.CRON_SECRET;
  if (!secret) throw Error("No signing key");
  return createHmac("sha256", secret)
    .update("workshops-v1:" + message)
    .digest("base64url");
}
export async function guest() {
  const token = (await cookies()).get(key)?.value;
  if (!token) return null;
  const [id, exp, mac] = token.split(".");
  const expected = sign(id + "." + exp);
  if (
    !mac ||
    Buffer.byteLength(mac) !== expected.length ||
    !timingSafeEqual(Buffer.from(expected), Buffer.from(mac)) ||
    !(Number(exp) > Date.now())
  )
    return null;
  const { data } = await db()
    .from("workshop_guests")
    .select("email")
    .eq("id", id)
    .maybeSingle();
  return data
    ? { user: { id, email: String(data.email), email_confirmed_at: "guest" } }
    : null;
}
export async function access(req: Request, d: Record<string, unknown>) {
  const box = await cookies(),
    opts = {
      secure: true,
      httpOnly: true,
      sameSite: "lax" as const,
      path: "/",
    };
  if (d.action === "leave") {
    box.set(key, "", { ...opts, maxAge: 0 });
    return;
  }
  const addr = String(d.email || "")
    .trim()
    .toLowerCase();
  if (
    addr.length > 254 ||
    !/^[^\s@,;<>]+@[^\s@,;<>]+\.[^\s@,;<>]+$/.test(addr) ||
    !(await permitContact(clientIp(req)))
  )
    throw Error("Check email or try later");
  const issue = d.action === "code",
    pin = issue ? String(randomInt(10000000, 100000000)) : String(d.pin || "");
  if (!/^\d{8}$/.test(pin)) throw Error("Check your code");
  const { data: id, error } = await db().rpc("workshop_pin", {
    addr,
    hash: sign("otp:" + addr + ":" + pin),
    issue,
  });
  if (error || !id) throw Error("Invalid or delayed");
  if (!issue) {
    const raw = id + "." + (Date.now() + 7200000);
    box.set(key, raw + "." + sign(raw), { ...opts, maxAge: 7200 });
    return;
  }
  const r = await fetch(
    "https://systemarc-assistant.vercel.app/api/pixelnation-contact",
    {
      method: "POST",
      redirect: "error",
      signal: AbortSignal.timeout(18000),
      headers: {
        Authorization: "Bearer " + process.env.PIXELNATION_CONTACT_KEY,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        academy: {
          stage: "inquiry",
          address: addr,
          workshop: "access",
          course: "Workshop | Guest access",
          dates: "Guest access",
          due: new Date().toISOString().slice(0, 10),
          balance: 0,
          reference: "PN-" + randomUUID().toUpperCase(),
          pin,
        },
      }),
    },
  );
  if (r.status !== 202 || r.headers.get("x-pn-academy") !== "accepted")
    throw Error("Delivery unavailable");
}
