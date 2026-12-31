import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import { getAuthContext } from "@/lib/communities/auth";
import { requirePrintAdmin } from "@/lib/print-lab/auth";
import {
  clientIp,
  crossSite,
  readBoundedJson,
  permitContact,
  reviewReason,
} from "@/lib/contact-guard";
import { readBinary, encodeMesh } from "@/lib/print-mesh";
import {
  classify,
  publicCols,
  ref,
  services,
  purposes,
  windows,
  version,
} from "@/lib/inventor/catalog";
const fail = (error: string, status = 400) =>
  Response.json(
    { error },
    { status, headers: { "Cache-Control": "no-store" } },
  );
const uuid =
  /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/;
const denied = () => fail("Please check the request and try again.");
async function alertStaff(id: string) {
  const key = process.env.PIXELNATION_CONTACT_KEY;
  if (!key) return false;
  const link = "https://www.pixelnation.co/admin/print-lab/inquiries";
  const response = await fetch(
    "https://systemarc-assistant.vercel.app/api/pixelnation-contact",
    {
      method: "POST",
      redirect: "error",
      signal: AbortSignal.timeout(10000),
      headers: {
        "Content-Type": "application/json",
        Authorization: "Bearer " + key,
      },
      body: JSON.stringify({
        subject: "Inventor Lab inquiry " + ref(id),
        replyTo: "support@pixelnation.co",
        text:
          "New consultation request " +
          ref(id) +
          ". Review in the private Print Lab queue: " +
          link,
      }),
    },
  );
  return response.ok;
}
export async function POST(req: Request) {
  if (
    crossSite(req) ||
    !req.headers.get("origin") ||
    req.headers.get("content-type")?.split(";")[0] !== "application/json"
  )
    return fail("Use the Inventor Lab form.", 403);
  let raw: unknown;
  try {
    raw = await readBoundedJson(req, 705000);
  } catch {
    return denied();
  }
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) return denied();
  const b = raw as Record<string, unknown>;
  if (b.action === "review" || b.action === "download") {
    let staff: string;
    try {
      staff = await requirePrintAdmin();
    } catch {
      return fail("Staff only.", 403);
    }
    if (
      typeof b.id !== "string" ||
      !uuid.test(b.id) ||
      process.env.VERCEL_ENV !== "production"
    )
      return denied();
    const db = createSupabaseAdminClient().from("inventor_inquiries");
    if (b.action === "download") {
      const { data } = await db
        .select("model")
        .eq("id", b.id)
        .gt("expires_at", new Date().toISOString())
        .maybeSingle();
      if (!data?.model) return fail("No model available.", 404);
      return new Response(new Uint8Array(Buffer.from(data.model, "base64")), {
        headers: {
          "Cache-Control": "private,no-store",
          "Content-Type": "application/octet-stream",
          "X-Content-Type-Options": "nosniff",
          "Content-Disposition": 'attachment; filename="' + ref(b.id) + '.stl"',
        },
      });
    }
    const stage = b.stage;
    if (
      typeof stage !== "string" ||
      !["Reviewing", "Confirmed", "Contact shop", "Closed"].includes(stage) ||
      typeof b.updated !== "string"
    )
      return denied();
    let q = db
      .update({
        stage,
        updated_at: new Date().toISOString(),
        reviewed_by: staff,
      })
      .eq("id", b.id)
      .eq("updated_at", b.updated)
      .neq("stage", "Closed")
      .gt("expires_at", new Date().toISOString());
    if (stage === "Confirmed")
      q = q.in("window_ct", windows(new Date(Date.now() - 86400000)));
    const { data, error } = await q.select("id").maybeSingle();
    return error || !data
      ? fail("Unavailable slot or changed request. Refresh and review.", 409)
      : Response.json({ ok: true });
  }
  if (typeof b.key !== "string" || !uuid.test(b.key)) return denied();
  if (b.action !== "status") {
    if (
      Object.keys(b).some(
        (k) =>
          !"key name email service purpose qty nda slot consent model rights website"
            .split(" ")
            .includes(k),
      ) ||
      b.website ||
      b.consent !== version ||
      typeof b.nda !== "boolean" ||
      typeof b.name !== "string" ||
      !/^([\p{L}\p{M} .’'-]){2,70}$/u.test(b.name.trim()) ||
      typeof b.email !== "string" ||
      b.email.length > 254 ||
      !/^([^\s@<>;,]+)@[^\s@<>;,]+\.[^\s@<>;,]+$/.test(b.email) ||
      typeof b.service !== "number" ||
      !Number.isInteger(b.service) ||
      !services[b.service] ||
      typeof b.purpose !== "number" ||
      !Number.isInteger(b.purpose) ||
      !purposes[b.purpose] ||
      b.purpose >= 4 ||
      typeof b.qty !== "number" ||
      !Number.isInteger(b.qty) ||
      b.qty < 1 ||
      b.qty > 500 ||
      typeof b.slot !== "string" ||
      (b.slot && !windows().includes(b.slot)) ||
      reviewReason(b.name, b.email, "", process.env.PN_FORM_REVIEW_EMAILS)
    )
      return denied();
    if (
      b.model !== undefined &&
      (typeof b.model !== "string" ||
        b.model.length > 700000 ||
        b.rights !== true ||
        b.nda ||
        b.service !== 0 ||
        b.purpose === 3)
    )
      return denied();
  }
  if (process.env.VERCEL_ENV !== "production")
    return fail("Live intake is off in previews.", 403);
  if (!(await permitContact(clientIp(req))))
    return fail("Please wait before trying again.", 429);
  const db = createSupabaseAdminClient().from("inventor_inquiries");
  const existing = async () =>
    db
      .select(publicCols)
      .eq("request_key", b.key)
      .gt("expires_at", new Date().toISOString())
      .maybeSingle();
  if (b.action === "status") {
    const { data } = await existing();
    return data
      ? Response.json(data, { headers: { "Cache-Control": "no-store" } })
      : fail("Check your private tracking code or contact the shop.", 404);
  }
  const ctx = await getAuthContext();
  if (ctx && ctx.profile.accountStatus !== "active")
    return fail("Account unavailable.", 403);
  let model: string | null = null;
  if (typeof b.model === "string") {
    if (!ctx?.user.email_confirmed_at)
      return fail(
        "Sign in with a verified account for nonconfidential files.",
        403,
      );
    try {
      const bytes = Buffer.from(b.model, "base64");
      if (bytes.toString("base64") !== b.model || bytes.length > 500084)
        return denied();
      model = Buffer.from(
        encodeMesh(
          readBinary(
            new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength),
          ),
        ),
      ).toString("base64");
    } catch {
      return fail("Use a valid binary STL with at most 10,000 triangles.");
    }
  }
  const i = Number(b.service),
    p = Number(b.purpose),
    qty = Number(b.qty);
  const { data, error } = await db
    .insert({
      request_key: b.key,
      owner_id: ctx?.user.id ?? null,
      email: b.email,
      customer: String(b.name).trim(),
      kind: services[i].name,
      purpose: purposes[p],
      qty,
      nda: b.nda,
      window_ct: b.slot || null,
      disclosure: version,
      model,
      ...classify(i, p, qty, Boolean(b.nda)),
    })
    .select(publicCols)
    .single();
  if (error?.code === "23505") {
    const old = await existing();
    if (old.data) return Response.json(old.data);
  }
  if (error || !data)
    return fail(
      "We could not confirm your request. Retry here or call 620-779-7158.",
      503,
    );
  if (await alertStaff(data.id).catch(() => false))
    await db.update({ notified: true }).eq("id", data.id);
  return Response.json(data, {
    status: 201,
    headers: { "Cache-Control": "no-store" },
  });
}
