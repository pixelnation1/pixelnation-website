import { requireActiveUser } from "@/lib/communities/auth";
import { requireAcademyAdmin } from "@/lib/academy/auth";
import { readBoundedJson, clientIp, permitContact } from "@/lib/contact-guard";
import { createSupabaseAdminClient as db } from "@/lib/supabase/admin";
import { sessions, type Booking } from "@/lib/workshops/catalog";
import {
  inventory,
  live,
  payments,
  rows,
  reconcile,
  checkout,
  notices,
  promote,
  session,
} from "@/lib/workshops/server";
export const maxDuration = 120;
const reply = (body: object, status = 200) =>
  Response.json(body, {
    status,
    headers: { "Cache-Control": "private, no-store" },
  });
const fail = (error: string, status = 400) => reply({ error }, status);
export async function GET(req: Request) {
  if (!live()) return fail("Preview only", 403);
  const mode = new URL(req.url).searchParams.get("mode");
  try {
    if (mode === "cron") {
      if (
        !process.env.CRON_SECRET ||
        req.headers.get("authorization") !== "Bearer " + process.env.CRON_SECRET
      )
        return fail("Unauthorized", 401);
      const list = await rows(),
        queue = new Set<string>();
      let failed = 0;
      for (const b of list) {
        if (Date.now() - Date.parse(session(b).start) > 86400000 * 7) continue;
        if (b.state === "wait") queue.add(b.workshop);
        try {
          const check =
            (b.state === "hold" && b.order_id) ||
            (b.state === "paid" &&
              (!b.notices.confirmed ||
                Math.floor(Date.now() / 600000) % 144 ===
                  parseInt(b.id.slice(0, 4), 16) % 144 ||
                (Date.parse(session(b).start) - Date.now() < 49 * 3600000 &&
                  !b.notices.reminder)));
          const current = b.state === "hold" || check ? await reconcile(b) : b;
          if (current.state !== "wait" || !b.notices.waitlisted)
            await notices(current);
        } catch {
          failed++;
        }
      }
      for (const w of queue) await promote(w);
      if (queue.size)
        for (const b of await rows())
          if (b.notices.offer === "due") await notices(b);
      return reply({ failed }, failed ? 503 : 200);
    }
    if (mode === "admin") {
      if (!(await requireAcademyAdmin().catch(() => null)))
        return fail("Staff access required", 403);
      return reply({ list: await rows(), stock: await inventory() });
    }
    const account = await requireActiveUser().catch(() => null);
    const mine = account
      ? (await rows(account.user.id)).map((b) => ({
          workshop: b.workshop,
          state: b.state,
          expires: b.expires,
          id: b.id,
        }))
      : [];
    return reply({
      stock: (await inventory()).map(({ id, left, paused }) => ({
        id,
        left,
        paused,
      })),
      mine,
      enabled: payments(),
      signed: !!account,
    });
  } catch {
    return fail("Workshop information unavailable. Please retry.", 503);
  }
}
const clean = (v: unknown) =>
  typeof v === "string" && v.trim().length <= 80 && !/[<>\x00-\x1f]/.test(v)
    ? v.trim()
    : "";
export async function POST(req: Request) {
  if (
    !live() ||
    !req.headers.get("origin") ||
    req.headers.get("origin") !== "https://" + req.headers.get("host") ||
    !req.headers.get("content-type")?.includes("application/json")
  )
    return fail("Request not allowed", 403);
  const data = (await readBoundedJson(req, 4096).catch(() => null)) as Record<
    string,
    unknown
  > | null;
  const s = sessions.find((x) => x.id === data?.workshop);
  if (!s || !data) return fail("Choose a workshop.");
  const { action, id } = data;
  const admin = [
    "cost",
    "pause",
    "attendance",
    "recheck",
    "release",
    "retry",
  ].includes(String(action));
  const account = await (
    admin ? requireAcademyAdmin() : requireActiveUser()
  ).catch(() => null);
  if (!account?.user.email || !account.user.email_confirmed_at)
    return fail("Sign in with a verified email.", 403);
  const buyer = account.user.id,
    client = db();
  try {
    if (action === "cost" || action === "pause") {
      if (
        action === "cost" &&
        (typeof data.cost !== "number" ||
          !Number.isSafeInteger(data.cost) ||
          data.cost < 0 ||
          data.cost > 10000000)
      )
        return fail("Invalid expense total");
      if (action === "pause" && typeof data.paused !== "boolean")
        return fail("Invalid state");
      const { error } = await client
        .from("workshop_sessions")
        .update(
          action === "pause" ? { paused: data.paused } : { costs: data.cost },
        )
        .eq("id", s.id)
        .select("id")
        .single();
      if (error) throw error;
      return reply({ ok: true });
    }
    let key = id;
    if (action === "join") {
      const name = clean(data.name),
        teen = clean(data.teen);
      if (
        !payments() ||
        !name ||
        data.consent !== true ||
        (s.capacity === 3 ? !teen : !!teen)
      )
        return fail("Check the names and consent box.");
      if (!(await permitContact(clientIp(req))))
        return fail("Please wait before trying again.", 429);
      const { data: result, error } = await client.rpc("workshop_join", {
        w: s.id,
        person: buyer,
        addr: account.user.email,
        attendee: name,
        child: teen,
        wait_ok: data.wait === true,
      });
      if (error)
        return fail(
          "Availability changed. Refresh and check for a waitlist.",
          409,
        );
      key = result;
    }
    if (typeof key !== "string" || !/^[0-9a-f-]{36}$/i.test(key))
      return fail("Invalid booking");
    const q = client
      .from("workshop_bookings")
      .select("*")
      .eq("id", key)
      .eq("workshop", s.id);
    const { data: record } = await (admin ? q : q.eq("buyer", buyer)).single();
    if (!record) return fail("No matching booking", 404);
    let b = record as Booking;
    if (action === "attendance") {
      if (
        b.state !== "paid" ||
        Date.now() < Date.parse(s.start) ||
        !["pending", "present", "absent", "completed"].includes(
          String(data.value),
        )
      )
        return fail(
          "Attendance requires a paid place and the class must have started.",
        );
      const complete = data.value === "completed";
      if (complete && Date.now() < Date.parse(s.start) + s.hours * 3600000)
        return fail("Record completion after class ends.");
      const { error } = await client
        .from("workshop_bookings")
        .update({
          attendance: complete ? "present" : data.value,
          completed: complete,
        })
        .eq("id", b.id)
        .eq("state", "paid")
        .select("id")
        .single();
      if (error) throw error;
    } else if (action === "retry") {
      const k = String(data.kind);
      if (b.notices[k] !== "check delivery")
        return fail("Verify delivery before retrying.");
      const { error } = await client
        .from("workshop_bookings")
        .update({ notices: { ...b.notices, [k]: "due" } })
        .eq("id", b.id)
        .eq("notices", JSON.stringify(b.notices))
        .select("id")
        .single();
      if (error) throw error;
    } else if (action === "cancel" || action === "release") {
      if (b.state === "wait") {
        const { error } = await client
          .from("workshop_bookings")
          .update({ state: "closed" })
          .eq("state", "wait")
          .eq("id", b.id)
          .select("id")
          .single();
        if (error) throw error;
      } else if (
        b.state !== "hold" ||
        (await reconcile(b, true)).state !== "closed"
      )
        return fail("Unable to release. Check Square payment status.", 409);
      await promote(s.id);
    } else if (action === "join" || action === "pay") {
      if (b.state === "hold") {
        b = await reconcile(b);
        if (b.state === "hold" && Date.parse(b.expires) > Date.now()) {
          const link = await checkout(b);
          return reply({ url: link.checkout_url });
        }
      }
    } else if (action === "check" || action === "recheck") {
      b = await reconcile(b);
    } else return fail("Invalid action");
    return reply({ state: b.state });
  } catch {
    return fail(
      "Could not finish. Refresh your registration before retrying. If you paid, contact the shop before paying again.",
      503,
    );
  }
}
