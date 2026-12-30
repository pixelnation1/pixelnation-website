"use client";
import { useState, useEffect, useCallback, useRef } from "react";
import {
  sessions,
  when,
  money,
  type Booking,
  type Session,
} from "@/lib/workshops/catalog";
import styles from "./work.module.css";
type Data = {
  list?: Booking[];
  stock: { id: string; left: number; paused: boolean; costs: number }[];
  mine?: Booking[];
  enabled?: boolean;
  signed?: boolean;
};
const labels = ["January", "February", "March", "April", "May", "June"];
const month = (s: Session) => labels[Number(s.id.slice(0, 2)) - 1];
export default function Workshops({ admin = false }: { admin?: boolean }) {
  const [data, set] = useState<Data>(),
    [filter, choose] = useState("All"),
    [error, warn] = useState(""),
    [busy, lock] = useState(false),
    [certificate, print] = useState<{ b: Booking; s: Session }>();
  const returning = useRef("");
  const load = useCallback(async () => {
    const res = await fetch("/api/workshops" + (admin ? "?mode=admin" : ""), {
      cache: "no-store",
    });
    if (!res.ok)
      throw Error(
        "Live availability unavailable. Refresh or call 620-779-7158.",
      );
    const info: Data = await res.json();
    set(info);
    return info;
  }, [admin]);
  useEffect(() => {
    let active = true;
    const refresh = async () => {
      try {
        const info = await load();
        const key = new URLSearchParams(location.search).get("returning");
        const b = info.mine?.find((r) => r.workshop === key);
        if (active && b && b.state === "hold" && returning.current !== b.id) {
          returning.current = b.id;
          await fetch("/api/workshops", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ action: "check", workshop: key, id: b.id }),
          });
          await load();
        }
      } catch (e) {
        if (active) {
          set(undefined);
          warn((e as Error).message);
        }
      }
    };
    void refresh();
    const timer = setInterval(() => {
      if (!document.hidden && !admin) void refresh();
    }, 60000);
    return () => {
      active = false;
      clearInterval(timer);
    };
  }, [load, admin]);
  async function act(s: Session, action: string, params: object = {}) {
    lock(true);
    warn("");
    try {
      const r = await fetch("/api/workshops", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ workshop: s.id, action, ...params }),
      });
      const v = await r.json();
      if (!r.ok) throw Error(v.error);
      if (v.url) {
        location.assign(v.url);
        return;
      }
      await load();
    } catch (e) {
      warn((e as Error).message);
      await load().catch(() => set(undefined));
    } finally {
      lock(false);
    }
  }
  const list = data?.list || [];
  const sales = (rs: Booking[]) =>
    rs
      .filter((b) => b.state === "paid")
      .reduce((sum, b) => sum + b.cents - b.refund, 0);
  const total = data?.stock.reduce((n, x) => n + x.costs, 0) || 0;
  return (
    <div className={styles.wrap}>
      <div className={styles.screen}>
        <a href={admin ? "/admin/academy" : "/training"}>← Repair Academy</a>
        <h1>{admin ? "Workshop management" : "Community workshops"}</h1>
        <p>
          {admin
            ? "Private roster • Staff only"
            : "Get hands-on at our Emporia workbenches. Pick a Thursday, try a new skill and finish by 3 PM."}
        </p>
        <p>January–June 2027 · 22 E. 5th Ave., Emporia, KS</p>
        {admin && data ? (
          <p>
            All sessions · Net Square sales {money(sales(list))} · Costs{" "}
            {money(total)} · Contribution {money(sales(list) - total)}{" "}
            <button onClick={() => location.reload()}>Refresh</button>
          </p>
        ) : (
          <p>
            {!admin &&
              "Equipment provided • Six people per class • Full payment through Square"}
          </p>
        )}
        <div className={styles.tabs}>
          {["All", ...labels].map((m) => (
            <button
              key={m}
              aria-pressed={filter === m}
              onClick={() => choose(m)}
            >
              {m}
            </button>
          ))}
        </div>
        {error && (
          <p role="alert">
            {error} <button onClick={() => location.reload()}>Refresh</button>
          </p>
        )}
        <div className={admin ? styles.single : styles.grid}>
          {sessions
            .filter((s) => filter === "All" || month(s) === filter)
            .map((s) => {
              const stock = data?.stock.find((x) => x.id === s.id),
                mine = data?.mine?.find(
                  (b) => b.workshop === s.id && b.state !== "refunded",
                );
              const rs = list.filter((b) => b.workshop === s.id);
              const pair = s.capacity === 3,
                full = stock?.left === 0;
              const closed =
                stock?.paused || (!!data && Date.now() >= Date.parse(s.start));
              const price = money(s.cents) + (pair ? " / pair" : "");
              return (
                <article key={s.id} id={"w" + s.id}>
                  <strong>{when(s)}</strong>
                  <h2>{s.name}</h2>
                  <p>{s.lesson}</p>
                  <p>
                    <b>Takeaway</b> · {s.outcome}
                  </p>
                  <div className={styles.price}>
                    <b>{price}</b>{" "}
                    <span>
                      {!stock
                        ? "Checking availability…"
                        : closed
                          ? "Registration closed"
                          : full
                            ? "Waitlist open"
                            : stock.left +
                              " of " +
                              s.capacity +
                              (pair ? " pairs" : " places") +
                              " available"}
                    </span>
                  </div>
                  {admin && stock ? (
                    <details>
                      <summary>Roster & finances · {rs.length} records</summary>
                      <p>Prepare · {s.kit}</p>
                      <p>
                        {rs.filter((b) => b.attendance === "present").length}{" "}
                        bookings attended ·{" "}
                        {rs.filter((b) => b.state === "wait").length} waiting ·
                        Net sales {money(sales(rs))} · Contribution{" "}
                        {money(sales(rs) - stock.costs)}
                      </p>
                      <form
                        onSubmit={(e) => {
                          e.preventDefault();
                          void act(s, "cost", {
                            cost: Math.round(
                              Number(
                                new FormData(e.currentTarget).get("cost"),
                              ) * 100,
                            ),
                          });
                        }}
                      >
                        <label>
                          Total costs in dollars, including fees, labor and
                          supplies
                          <input
                            name="cost"
                            required
                            type="number"
                            min="0"
                            step="0.01"
                            defaultValue={stock.costs / 100}
                          />
                        </label>
                        <button disabled={busy}>Save costs</button>
                      </form>
                      <button
                        disabled={busy}
                        onClick={() =>
                          act(s, "pause", { paused: !stock.paused })
                        }
                      >
                        {stock.paused ? "Reopen" : "Pause new registrations"}
                      </button>
                      {rs.map((b) => (
                        <section key={b.id}>
                          <b>
                            {b.student} {b.teen && " + " + b.teen}
                          </b>{" "}
                          · {b.state} · {b.attendance}{" "}
                          {b.completed && "· completed"}
                          <p>
                            {b.email} · {b.order_id || "No order"} · Refunded{" "}
                            {money(b.refund)}
                          </p>
                          {Object.entries(b.notices).map(([k, v]) => (
                            <p key={k}>
                              {k} · {v}{" "}
                              {v === "check delivery" && (
                                <button
                                  disabled={busy}
                                  onClick={() => {
                                    if (
                                      confirm(
                                        "Delivery checked and email missing?",
                                      )
                                    )
                                      void act(s, "retry", {
                                        id: b.id,
                                        kind: k,
                                      });
                                  }}
                                >
                                  Retry
                                </button>
                              )}
                            </p>
                          ))}
                          {["hold", "wait"].includes(b.state) && (
                            <button
                              disabled={busy}
                              onClick={() => {
                                if (confirm("Remove this unpaid booking?"))
                                  void act(s, "release", { id: b.id });
                              }}
                            >
                              Release
                            </button>
                          )}
                          {b.order_id && (
                            <button
                              disabled={busy}
                              onClick={() => act(s, "recheck", { id: b.id })}
                            >
                              Check Square
                            </button>
                          )}
                          {b.state === "paid" && (
                            <>
                              <select
                                disabled={
                                  busy || Date.now() < Date.parse(s.start)
                                }
                                aria-label={"Attendance " + b.student}
                                value={b.completed ? "completed" : b.attendance}
                                onChange={(e) =>
                                  act(s, "attendance", {
                                    id: b.id,
                                    value: e.target.value,
                                  })
                                }
                              >
                                {[
                                  "pending",
                                  "present",
                                  "absent",
                                  "completed",
                                ].map((v) => (
                                  <option key={v}>{v}</option>
                                ))}
                              </select>
                              {b.completed && (
                                <button
                                  onClick={() => {
                                    print({ b, s });
                                    setTimeout(() => window.print(), 150);
                                  }}
                                >
                                  Print certificate
                                </button>
                              )}
                            </>
                          )}
                        </section>
                      ))}
                    </details>
                  ) : admin ? null : mine ? (
                    <section>
                      <b>
                        {
                          (
                            {
                              paid: "Registration confirmed",
                              hold: "Awaiting payment",
                              wait: "You’re on the waitlist",
                              review: "Contact the shop for a payment review",
                            } as Record<string, string>
                          )[mine.state]
                        }
                      </b>
                      {mine.state === "hold" && (
                        <>
                          <p>
                            Hold ends{" "}
                            {new Date(mine.expires).toLocaleString("en-US", {
                              timeZone: "America/Chicago",
                            })}{" "}
                            CT. Already paid? Check status before trying again.
                          </p>
                          <button
                            disabled={busy}
                            onClick={() => act(s, "check", { id: mine.id })}
                          >
                            Check status
                          </button>
                          <button
                            disabled={busy}
                            onClick={() => act(s, "pay", { id: mine.id })}
                          >
                            Continue to Square
                          </button>
                        </>
                      )}
                      {["hold", "wait"].includes(mine.state) && (
                        <button
                          disabled={busy}
                          onClick={() => {
                            if (
                              confirm("Release this hold or waitlist request?")
                            )
                              void act(s, "cancel", { id: mine.id });
                          }}
                        >
                          Withdraw
                        </button>
                      )}
                    </section>
                  ) : closed || !stock ? null : !data?.enabled ? (
                    <p>Online checkout unavailable. Call 620-779-7158.</p>
                  ) : !data.signed ? (
                    <a
                      href={
                        "/login?next=" +
                        encodeURIComponent("/training/workshops#w" + s.id)
                      }
                    >
                      Sign in to {full ? "join waitlist" : "register"} →
                    </a>
                  ) : (
                    <details>
                      <summary>
                        {full ? "Join waitlist" : "Register"} ·{" "}
                        {pair ? "one adult and one teen" : "one seat"}
                      </summary>
                      <form
                        onSubmit={(e) => {
                          e.preventDefault();
                          const f = new FormData(e.currentTarget);
                          void act(s, "join", {
                            name: f.get("name"),
                            teen: f.get("teen"),
                            consent: f.has("consent"),
                            wait: full,
                          });
                        }}
                      >
                        <label>
                          {pair
                            ? "Parent or guardian name"
                            : "Participant name"}
                          <input
                            name="name"
                            required
                            maxLength={80}
                            autoComplete="name"
                          />
                        </label>
                        {pair && (
                          <label>
                            Teen’s first name
                            <input name="teen" maxLength={50} required />
                          </label>
                        )}
                        <p>
                          {full
                            ? "No charge to join. We’ll email you if a spot opens. Offers expire after 24 hours or at class start, whichever comes first."
                            : "We hold your place for up to 30 minutes. Payment confirms your booking."}
                        </p>
                        <label>
                          <input type="checkbox" name="consent" required />{" "}
                          {pair
                            ? "I am the parent or guardian and will attend with my teen. "
                            : ""}
                          Send registration notices and reminders to my account
                          email. I’ve read the{" "}
                          <a href="/training/policies" target="_blank">
                            Academy policies
                          </a>
                          .
                        </label>
                        <button disabled={busy}>
                          {busy
                            ? "Working…"
                            : full
                              ? "Join waitlist"
                              : "Pay " + price + " with Square"}
                        </button>
                      </form>
                    </details>
                  )}
                </article>
              );
            })}
        </div>
      </div>
      {certificate && (
        <div className={styles.cert}>
          <h2>PixelNation Repair Academy</h2>
          <h1>Certificate of completion</h1>
          <p>
            {certificate.b.student}
            {certificate.b.teen && " & " + certificate.b.teen}
          </p>
          <p>completed {certificate.s.name}</p>
          <p>{when(certificate.s)} · Emporia, Kansas</p>
          <p>{certificate.s.hours} hours · Community workshop</p>
          <p>Instructor _______________________</p>
        </div>
      )}
    </div>
  );
}
