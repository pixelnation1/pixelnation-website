import {pixelVisit,outcome} from "@/lib/pixel-server";
import { studentView } from "@/lib/workshops/student";
import { due, channel, recommend } from "@/lib/workshops/outreach";
import { access, guest } from "@/lib/workshops/guest";
import { waiver } from "@/lib/workshops/catalog";
async function visitor() {
  const a = await requireActiveUser().catch(() => null);
  return a?.user.email_confirmed_at ? a : await guest();
}
import { requireActiveUser } from "@/lib/communities/auth";
import { requireAcademyAdmin } from "@/lib/academy/auth";
import { readBoundedJson, clientIp, permitContact } from "@/lib/contact-guard";
import { createSupabaseAdminClient as db } from "@/lib/supabase/admin";
import {
  checkWindow,
  series,
  suppliesOk,
  passCode,
} from "@/lib/workshops/operations";
import {
  scheduleFor,
  resolveSession,
  type Booking,
} from "@/lib/workshops/catalog";
import {
  inventory,
  live,
  payments,
  rows,
  reconcile,
  checkout,
  notices,
  staffAlert,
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
      const list = await rows();
      const initialStock = await inventory();
      const queue = new Set<string>();
      let failed = 0;
      const pool = async <T>(items: T[], run: (item: T) => Promise<void>) => {
        let index = 0;
        await Promise.all(
          Array.from({ length: 4 }, async () => {
            while (index < items.length) {
              const item = items[index++];
              try {
                await run(item);
              } catch {
                failed++;
              }
            }
          }),
        );
      };
      const skip = new Set<string>();
      await pool(list, async (b) => {
        if (b.state === "wait") queue.add(b.workshop);
        if (Date.now() - Date.parse(session(b).start) > 7 * 86400000) return;
        if (
          due(b, session(b)) === "next" &&
          !recommend(b, list, initialStock, scheduleFor(initialStock))
        ) {
          skip.add(b.id);
          return;
        }
        if (
          b.state === "hold" ||
          (b.state === "paid" &&
            (due(b, session(b)) ||
              Math.floor(Date.now() / 600000) % 144 ===
                parseInt(b.id.slice(0, 4), 16) % 144))
        ) {
          try {
            await reconcile(b);
          } catch {
            skip.add(b.id);
            throw Error("Payment check failed");
          }
        }
      });
      await pool(Array.from(queue), promote);
      const [current, stock] = await Promise.all([rows(), inventory()]);
      await pool(current, async (b) => {
        if (!skip.has(b.id)) await notices(b, current, stock);
      });
      await pool(stock, async (x) => {
        const s = resolveSession(x.id);
        if (s) await staffAlert(s, current, x);
      });
      return reply({ failed }, failed ? 503 : 200);
    }
    if (mode === "admin") {
      if (!(await requireAcademyAdmin().catch(() => null)))
        return fail("Staff access required", 403);
      const { data: promos, error } = await db()
        .from("workshop_promos")
        .select("*");
      if (error) throw error;
      return reply({
        list: (await rows()).map((b) => ({ ...b, stop_key: undefined })),
        stock: await inventory(),
        promos,
      });
    }
    const account = await visitor();
    if (mode === "student") {
      if (!account) return fail("Verify your email or sign in.", 401);
      const buyer = account.user.id;
      const [bookings, stock] = await Promise.all([rows(buyer), inventory()]);
      return reply({
        ...studentView(
          buyer,
          bookings,
          scheduleFor(stock.filter((x) => !x.draft)),
          stock,
        ),
        guest: account.user.email_confirmed_at === "guest",
      });
    }
    const mine = account
      ? (await rows(account.user.id)).map((b) => ({
          workshop: b.workshop,
          state: b.state,
          expires: b.expires,
          cents: b.cents,
          request: b.request,
          resolution: b.resolution,
          gift: b.gift,
          id: b.id,
        }))
      : [];
    return reply({
      stock: (await inventory())
        .filter((x) => !x.draft)
        .map(({ id, left, paused }) => ({
          id,
          left,
          paused,
        })),
      mine,
      enabled: payments(),
      signed: !!account,
      guest: account?.user.email_confirmed_at === "guest",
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
  const s =
    typeof data?.workshop === "string"
      ? resolveSession(data.workshop)
      : undefined;
  if (!s || !data) return fail("Choose a workshop.");
  const { action, id } = data;
  if (action === "code" || action === "verify" || action === "leave") {
    try {
      await access(req, data);
      return reply({ ok: true });
    } catch {
      return fail(
        action === "verify"
          ? "Code invalid or expired. Request another code."
          : "Check your email address and wait a minute before retrying.",
        400,
      );
    }
  }
  const admin = [
    "plan",
    "series",
    "checkin",
    "publish",
    "promo",
    "resolve",
    "cost",
    "pause",
    "attendance",
    "recheck",
    "release",
    "retry",
  ].includes(String(action));
  const account = await (admin ? requireAcademyAdmin() : visitor()).catch(
    () => null,
  );
  if (!account?.user.email || !account.user.email_confirmed_at)
    return fail("Sign in with a verified email.", 403);
  const buyer = account.user.id,
    client = db();
  try {
    if (action === "series") {
      const dates = series(
        clean(data.first),
        clean(data.cadence),
        Number(data.count),
      );
      if (!dates.length) return fail("Check the first date and interval.");
      const { error } = await client.rpc("workshop_series", {
        source_id: s.id,
        dates,
      });
      if (error)
        return fail(
          "Use future dates within five years with no workshop conflicts. Refresh before retrying.",
          409,
        );
      return reply({ ok: true });
    }
    if (action === "plan") {
      const instructor = clean(data.instructor);
      if (
        (data.instructor && !instructor) ||
        !suppliesOk(data.supplies) ||
        !Number.isInteger(data.revision)
      )
        return fail("Check the instructor and supply quantities.");
      const { error } = await client
        .from("workshop_sessions")
        .update({
          instructor,
          supplies: data.supplies.map(({ name, need, ready }) => ({
            name: name.trim(),
            need,
            ready,
          })),
          revision: Number(data.revision) + 1,
        })
        .eq("id", s.id)
        .eq("revision", Number(data.revision))
        .select("id")
        .single();
      if (error) return fail("Plan changed. Reload before saving.", 409);
      return reply({ ok: true });
    }
    if (action === "publish") {
      if (Date.parse(s.start) <= Date.now())
        return fail("This date has passed.");
      const { error } = await client
        .from("workshop_sessions")
        .update({ paused: false, draft: false })
        .eq("id", s.id)
        .eq("draft", true)
        .select("id")
        .single();
      if (error) return fail("Refresh and check this draft.", 409);
      return reply({ ok: true });
    }
    const code = clean(data.code).toUpperCase();
    if (action === "promo") {
      if (
        !/^[A-Z0-9_-]{3,24}$/.test(code) ||
        typeof data.enabled !== "boolean" ||
        typeof data.percent !== "number" ||
        !Number.isInteger(data.percent) ||
        data.percent < 1 ||
        data.percent > 90
      )
        return fail("Choose a 3–24 character code and 1–90 percent.");
      const { error } =
        data.create === true
          ? await client.from("workshop_promos").insert({
              code,
              workshop: s.id,
              enabled: true,
              percent: data.percent,
            })
          : await client
              .from("workshop_promos")
              .update({ enabled: data.enabled })
              .eq("code", code)
              .eq("workshop", s.id)
              .select()
              .single();
      if (error) return fail("Code unavailable. Use a unique code.");
      return reply({ ok: true });
    }
    if (action === "quote") {
      if (!(await permitContact(clientIp(req))))
        return fail("Please wait before trying again.", 429);
      const { data: p } = await client
        .from("workshop_promos")
        .select("percent")
        .eq("workshop", s.id)
        .eq("code", code)
        .eq("enabled", true)
        .maybeSingle();
      if (!p) return fail("Code is invalid or inactive for this session.");
      return reply({ cents: Math.round((s.cents * (100 - p.percent)) / 100) });
    }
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
        name.length < 2 ||
        clean(data.signature) !== name ||
        data.accepted !== true ||
        (data.code && !code) ||
        data.consent !== true ||
        (s.capacity === 3 ? !teen : !!teen)
      )
        return fail("Check the names and consent box.");
      if (!(await permitContact(clientIp(req))))
        return fail("Please wait before trying again.", 429);
      const { data: result, error } = await client.rpc("workshop_signup", {
        channel: channel(data.source),
        opt_in: data.followups === true,
        sig: name,
        terms:
          waiver +
          (s.capacity === 3
            ? " I am the parent or guardian and will attend with my teen."
            : ""),
        discount: code,
        use_gift: data.gift === true,
        w: s.id,
        person: buyer,
        addr: account.user.email,
        attendee: name,
        child: teen,
        wait_ok: data.wait === true,
      });
      if (error)
        return fail(
          "Check your existing bookings, discount and seat availability.",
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
    const visit=pixelVisit(req);
    if(action==="join"&&visit?.category==="workshop"&&record.source==="pixel")outcome(visit,key,"accepted");
    let b = record as Booking;
    if (action === "checkin") {
      const token = typeof data.pass === "string" ? passCode(data.pass) : "";
      if (
        !token ||
        token !== b.pass_id ||
        b.state !== "paid" ||
        !checkWindow(s, Date.now())
      )
        return fail("Check the pass, payment and session time.", 409);
      if (b.attendance === "present") return reply({ ok: true, already: true });
      if (b.attendance !== "pending" || b.completed)
        return fail("Use the roster to correct prior attendance.", 409);
      const { error } = await client
        .from("workshop_bookings")
        .update({
          attendance: "present",
          checked_at: new Date().toISOString(),
          checked_by: buyer,
        })
        .eq("id", b.id)
        .eq("workshop", s.id)
        .eq("pass_id", token)
        .eq("state", "paid")
        .eq("attendance", "pending")
        .eq("completed", false)
        .select("id")
        .single();
      if (error) return fail("Record changed. Check the roster.", 409);
      return reply({ ok: true });
    }
    if (action === "request" || action === "resolve") {
      const choice = clean(data.choice);
      if (
        action === "request" &&
        (!["Cancellation", "Reschedule"].includes(choice) ||
          Date.parse(s.start) <= Date.now())
      )
        return fail("Contact the shop for help.");
      if (
        action === "resolve" &&
        (!b.request || !["Handled", "Declined"].includes(choice))
      )
        return fail("No pending request.");
      const q = client
        .from("workshop_bookings")
        .update(
          action === "request" ? { request: choice } : { resolution: choice },
        )
        .eq("id", b.id)
        .eq("state", "paid")
        .is("resolution", null);
      const { error } = await (action === "request" ? q.is("request", null) : q)
        .select()
        .single();
      if (error) return fail("Check the current request status.");
    } else if (action === "attendance") {
      if (
        b.state !== "paid" ||
        Date.now() < Date.parse(s.start) - 1800000 ||
        !["pending", "present", "absent", "completed"].includes(
          String(data.value),
        )
      )
        return fail(
          "Attendance requires a paid place and opens 30 minutes before class.",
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
