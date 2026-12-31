import { NextResponse, type NextRequest } from "next/server";
import { updateSupabaseSession } from "@/lib/supabase/middleware";

export async function proxy(request: NextRequest) {
  // Supabase may use its Site URL when a redirect is not allowlisted.
  // Only recover a root auth code for a pending flow. Leave repair codes alone.
  const url = request.nextUrl;
  const code = url.searchParams.get("code");
  if (request.method === "GET" && url.pathname === "/" && code &&
      /^[a-f0-9]{8}-(?:[a-f0-9]{4}-){3}[a-f0-9]{12}$/i.test(code) &&
      request.cookies.getAll().some(({name}) => name.startsWith("sb-") && name.endsWith("-code-verifier"))) {
    const callback = new URL("/auth/callback", request.url);
    callback.searchParams.set("code", code);
    const response = NextResponse.redirect(callback);
    response.headers.set("Cache-Control", "private, no-store");
    response.headers.set("Referrer-Policy", "no-referrer");
    return response;
  }
  return updateSupabaseSession(request);
}

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|images/|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)",
  ],
};
