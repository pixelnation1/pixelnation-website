import { AuthError } from "@/lib/communities/auth";
import { requireBlogAdmin } from "@/lib/blog/auth";
import { getAdminBlogPost, saveAdminBlogPost } from "@/lib/blog/store";
import { effectiveBlogStatus, validateBlogInput, type BlogStatus } from "@/lib/blog/editor";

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
    if (raw.length > 500000) return response({ error: "Article is too large." }, 413);
    const result = JSON.parse(raw);
    if (!result || typeof result !== "object" || Array.isArray(result)) throw new Error();
    payload = result;
  } catch { return response({ error: "Invalid request." }, 400); }

  try {
    const id = typeof payload.id === "string" ? payload.id : null;
    if (id && !/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id)) return response({ error: "Invalid post ID." }, 400);
    const existing = id ? await getAdminBlogPost(id) : undefined;
    if (id && !existing) return response({ error: "Article not found." }, 404);
    if (existing && payload.expectedUpdatedAt !== existing.updatedAt) return response({ error: "The article changed. Reload before saving." }, 409);
    const intent = payload.intent;
    if (intent !== "draft" && intent !== "schedule" && intent !== "publish" && intent !== "save") return response({ error: "Invalid publishing action." }, 400);
    let status: BlogStatus = "draft", publishAt: string | null = null;
    if (intent === "save" && existing) {
      status = existing.status; publishAt = existing.publishAt;
    } else if (intent === "schedule") {
      const stamp = typeof payload.publishAt === "string" ? Date.parse(payload.publishAt) : NaN;
      if (!Number.isFinite(stamp) || stamp <= Date.now() + 30000) return response({ error: "Choose a publication time at least 30 seconds in the future." }, 400);
      status = "scheduled"; publishAt = new Date(stamp).toISOString();
    } else if (intent === "publish") {
      status = "published";
      publishAt = existing && effectiveBlogStatus(existing) === "published" ? existing.publishAt : new Date().toISOString();
    }
    const input = validateBlogInput(payload.post, status !== "draft");
    if (existing && effectiveBlogStatus(existing) === "published" && input.slug !== existing.slug) return response({ error: "A published article's URL cannot be changed." }, 400);
    const post = await saveAdminBlogPost(input, status, publishAt, id, existing?.updatedAt);
    return response({ post });
  } catch (error) {
    return response({ error: error instanceof Error ? error.message : "Unable to save post." }, 400);
  }
}
