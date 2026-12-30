import { createSupabaseAdminClient as db } from "@/lib/supabase/admin";
import { live } from "@/lib/workshops/server";
const valid = (s: string) =>
  /^[a-f0-9]{8}(-[a-f0-9]{4}){3}-[a-f0-9]{12}$/.test(s);
function view(text: string, status = 200) {
  return new Response(
    '<!doctype html><html lang="en"><meta name="viewport" content="width=device-width,initial-scale=1"><title>PixelNation | Email preferences</title><main style="max-width:520px;margin:10vh auto;padding:20px;font:18px/1.55 system-ui;color:#102647"><strong>PixelNation · Repair Academy</strong><h1>Workshop emails</h1>' +
      text +
      "<p>Your registration and class reminders stay active.</p></main></html>",
    {
      status,
      headers: {
        "Content-Type": "text/html; charset=utf-8",
        "Cache-Control": "private, no-store",
        "Referrer-Policy": "no-referrer",
        "X-Robots-Tag": "noindex",
        "Content-Security-Policy":
          "default-src 'none'; style-src 'unsafe-inline'; frame-ancestors 'none'; form-action 'self'",
      },
    },
  );
}
export function GET(req: Request) {
  const token = new URL(req.url).searchParams.get("token") || "";
  if (!live() || !valid(token)) return view("This link is invalid.", 400);
  return view(
    '<form method="post" action="/api/workshops/preferences"><input type="hidden" name="token" value="' +
      token +
      '"><p>Stop review requests and recommendations for this email address?</p><button style="padding:14px 20px;background:#ffcb45;border:0;border-radius:10px;font:inherit">Unsubscribe</button></form>',
  );
}
export async function POST(req: Request) {
  if (
    !live() ||
    req.headers.get("origin") !== "https://" + req.headers.get("host") ||
    !req.headers
      .get("content-type")
      ?.startsWith("application/x-www-form-urlencoded") ||
    Number(req.headers.get("content-length")) > 256
  )
    return view("Invalid request.", 403);
  const token = new URLSearchParams(await req.text()).get("token") || "";
  if (!valid(token)) return view("Invalid link.", 400);
  const { error } = await db().rpc("workshop_unsubscribe", { token });
  return error
    ? view("Could not save. Please retry.", 503)
    : view("You’re unsubscribed from optional workshop emails.");
}
