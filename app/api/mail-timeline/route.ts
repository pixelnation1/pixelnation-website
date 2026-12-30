import { mailProgress } from "@/lib/repairforge";
import { mailProgressView } from "@/lib/mail-progress";
import { crossSite, readBoundedJson } from "@/lib/contact-guard";

export async function POST(request: Request) {
  const headers = {
    "Cache-Control": "private, no-store",
    "Referrer-Policy": "no-referrer",
    "X-Content-Type-Options": "nosniff",
    "X-Robots-Tag": "noindex, nofollow",
  };
  const deny = () => new Response(null, { status: 404, headers });
  if (crossSite(request) || !request.headers.get("content-type")?.startsWith("application/json")) return deny();
  const body = await readBoundedJson(request,512).catch(() => null) as {token?:unknown}|null;
  if (typeof body?.token !== "string" || !/^[a-f0-9]{48}$/.test(body.token)) return deny();
  try {
    const data = await mailProgress(body.token);
    if (!data) return deny();
    const result = mailProgressView(data);
    return result ? Response.json(result,{headers}) : new Response(null, {status:503, headers});
  } catch {
    return new Response(null, {status:503, headers});
  }
}
