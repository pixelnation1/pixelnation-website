import { cookies } from "next/headers";
import { isValidEmailFormat } from "@/lib/communities/display-name";
import {
  LOGIN_DESTINATION,
  getAppOrigin,
  getSafeInternalPath,
} from "@/lib/communities/redirect";
import { isSupabaseBrowserConfigured } from "@/lib/supabase/env";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { checkRateLimit } from "@/lib/trade/rate-limit";

const SUCCESS_MESSAGE =
  "Check your email for a PixelNation sign-in link. If it doesn’t arrive, check spam and wait a few minutes before retrying. Contact PixelNation if you still need help.";

function clientKey(request: Request): string {
  const forwarded = request.headers.get("x-forwarded-for");
  const ip = forwarded?.split(",")[0]?.trim() || "unknown";
  return ip;
}

/**
 * Expose service-wide outages only. Keep account-specific results indistinguishable.
 */
export async function POST(request: Request) {
  let body: { email?: string; next?: string };
  try {
    body = (await request.json()) as { email?: string; next?: string };
  } catch {
    return Response.json({ error: "Invalid request." }, { status: 400 });
  }

  const email = typeof body.email === "string" ? body.email.trim().toLowerCase() : "";
  if (!email || !isValidEmailFormat(email)) {
    return Response.json(
      { error: "Enter a valid email address." },
      { status: 400 },
    );
  }

  const hasSupabaseUrl = Boolean(process.env.NEXT_PUBLIC_SUPABASE_URL?.trim());
  const hasSupabaseAnonKey = Boolean(
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY?.trim(),
  );

  if (!isSupabaseBrowserConfigured()) {
    console.error("[magic-link] Sign-in unavailable: Supabase browser env incomplete", {
      hasSupabaseUrl,
      hasSupabaseAnonKey,
    });
    return Response.json(
      {
        error:
          "Sign-in is temporarily unavailable. Please try again later.",
      },
      { status: 503 },
    );
  }

  const next = getSafeInternalPath(body.next, "/account");
  const ip = clientKey(request);

  // Soft limits: generous per-IP for shared store Wi-Fi; tighter per-email.
  const emailLimit = checkRateLimit(
    `communities-magic-link:email:${email}`,
    5,
    15 * 60 * 1000,
  );
  const ipLimit = checkRateLimit(
    `communities-magic-link:ip:${ip}`,
    40,
    15 * 60 * 1000,
  );

  if (!emailLimit.ok || !ipLimit.ok) {
    const retryAfter = Math.max(
      emailLimit.retryAfterSeconds,
      ipLimit.retryAfterSeconds,
    );
    return Response.json(
      {
        error:
          "Too many sign-in requests. Please wait a few minutes and try again.",
        retryAfterSeconds: retryAfter,
      },
      {
        status: 429,
        headers: { "Retry-After": String(retryAfter || 60) },
      },
    );
  }

  const origin = getAppOrigin(request);
  const emailRedirectTo = `${origin}/auth/callback`;
  // Match the exact callback allowlist and keep the return route out of email.
  (await cookies()).set(LOGIN_DESTINATION, next.length <= 1024 ? next : "/account", {
    httpOnly: true, sameSite: "lax", secure: origin.startsWith("https:"),
    path: "/", maxAge: 3600,
  });

  const unavailable = () => Response.json(
    { error: "Sign-in email is temporarily unavailable. Please try again later." },
    { status: 503, headers: { "Cache-Control": "no-store" } },
  );

  try {
    const supabase = await createSupabaseServerClient();
    // Intentionally ignore detailed Supabase errors to avoid account enumeration.
    const { error } = await supabase.auth.signInWithOtp({
      email,
      options: {
        emailRedirectTo,
        shouldCreateUser: true,
      },
    });
    if (error) {
      console.error("[magic-link] Supabase signInWithOtp failed", {
        status: error.status,
        code: error.code,
        hasSupabaseUrl,
        hasSupabaseAnonKey,
        emailRedirectToOrigin: origin,
      });
      if (error.code === "over_email_send_rate_limit") {
        return Response.json(
          {
            error: "PixelNation has reached its hourly sign-in email limit. No new link was sent. Try again in about an hour or use a browser where you’re already signed in.",
            reason: "email_capacity",
          },
          { status: 429, headers: { "Cache-Control": "no-store" } },
        );
      }
      if ((error.status ?? 0) >= 500) {
        return unavailable();
      }
    }
  } catch {
    console.error("[magic-link] Unexpected signInWithOtp exception", {
      hasSupabaseUrl,
      hasSupabaseAnonKey,
      emailRedirectToOrigin: origin,
    });
    return unavailable();
  }

  return Response.json({ ok: true, message: SUCCESS_MESSAGE });
}
