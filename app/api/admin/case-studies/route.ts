import { AuthError } from "@/lib/communities/auth";
import { requireBlogAdmin } from "@/lib/blog/auth";
import { saveAdminBlogPost } from "@/lib/blog/store";
import { caseSource } from "@/lib/repairforge";
import { caseDraft } from "@/lib/blog/case-study";

export const dynamic = "force-dynamic";

function response(body: object, status = 200) {
  return Response.json(body, { status, headers: { "Cache-Control": "no-store" } });
}

export async function POST(request: Request) {
  try { await requireBlogAdmin(); }
  catch (error) { return response({ error: error instanceof AuthError && error.reason === "unauthenticated" ? "Sign in to PixelNation first." : "Admin access required." }, error instanceof AuthError && error.reason === "unauthenticated" ? 401 : 403); }

  // Only same-site browser writes; no cross-origin forms or credentialed cross-site requests.
  const origin = request.headers.get("origin");
  const host = request.headers.get("host");
  let validOrigin = false;
  try { validOrigin = !!origin && !!host && new URL(origin).host === host; } catch { /* reject malformed origin */ }
  if (!validOrigin || request.headers.get("sec-fetch-site") === "cross-site") return response({ error: "Request origin not allowed." }, 403);
  if (!request.headers.get("content-type")?.includes("application/json")) return response({ error: "Invalid content type." }, 415);
  let payload: Record<string, unknown>;
  try {
    const raw = await request.text();
    if (raw.length > 24000) return response({ error: "Article is too large." }, 413);
    const result = JSON.parse(raw);
    if (!result || typeof result !== "object" || Array.isArray(result)) throw new Error();
    payload = result;
  } catch { return response({ error: "Invalid request." }, 400); }

  if (process.env.VERCEL_ENV !== "production") return response({error:"Preview only."},403);
  const { reference, action, fields } = payload;
  if (typeof reference !== "string" || !/^[a-z0-9_-]{1,64}$/i.test(reference))
    return response({error:"Enter a RepairForge ticket number or ID."},400);
  if (action !== "check" && action !== "draft") return response({error:"Invalid action."},400);
  let family;
  try { family = await caseSource(reference); }
  catch { return response({error:"RepairForge is unavailable. Try again later."},503); }
  if (!family) return response({error:"No matching completed PixelNation ticket."},404);
  if (action === "check") return response({family});
  if (payload.family !== family || payload.permission !== true || payload.reviewed !== true ||
      !fields || typeof fields !== "object" || Array.isArray(fields))
    return response({error:"Verify the source, permission and privacy review."},400);
  let input;
  try { input = caseDraft(family, fields as Record<string,unknown>, reference); }
  catch (error) { return response({error:error instanceof Error ? error.message : "Check your draft."},400); }
  try {
    await saveAdminBlogPost(input, "draft", null, null);
    return response({saved:true},201);
  } catch {
    return response({error:"Unable to save. Check the blog dashboard for a duplicate title before retrying."},409);
  }
}
