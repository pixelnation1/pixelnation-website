"use client";
import {pixelHeader} from "@/lib/pixel-client";
import Link from "next/link";
import { useState, useEffect, useCallback, useRef } from "react";
import {
  sessions as original,
  resolveSession,
  scheduleFor,
  when,
  money,
  type Booking,
  type Session,
} from "@/lib/workshops/catalog";
import { Guest, Signup, Codes } from "./Registration";
import { pathFor, google, type Promo } from "@/lib/workshops/catalog";
import { capture } from "@/lib/workshops/outreach";
import { urlFor } from "@/lib/workshops/catalog";
import { Performance } from "./Performance";
import { Operations, Plan, openRoster } from "./Operations";
import type { Ops } from "@/lib/workshops/operations";
import styles from "./work.module.css";
type Data = {
  list?: Booking[];
  stock: Ops[];
  mine?: Booking[];
  enabled?: boolean;
  signed?: boolean;
  guest?: boolean;
  promos?: Promo[];
};
const month = (s: Session) =>
  new Date(s.start).toLocaleDateString("en-US", {
    month: "long",
    timeZone: "America/Chicago",
  }) + (s.date.startsWith("2027") ? "" : " " + s.date.slice(0, 4));
export default function Workshops({
  admin = false,
  focus,
}: {
  admin?: boolean;
  focus?: string;
}) {
  const selected = focus ? resolveSession(focus) : undefined;
  const [now, tick] = useState(0);
  useEffect(() => {
    const timer = setInterval(() => tick(Date.now()), 15000);
    return () => clearInterval(timer);
  }, []);
  const [data, set] = useState<Data>(),
    [filter, choose] = useState("All"),
    [error, warn] = useState(""),
    [busy, lock] = useState(false),
    [certificate, print] = useState<{ b: Booking; s: Session }>();
  const [roster, setRoster] = useState<Session>();
  const sessions = data
    ? scheduleFor(data.stock)
    : selected
      ? [selected]
      : original;
  const labels = Array.from(new Set(sessions.map(month)));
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
    tick(Date.now());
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
    if (!admin) capture();
    void refresh();
    const timer = setInterval(
      () => {
        if (!document.hidden) void refresh();
      },
      admin ? 30000 : 60000,
    );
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
        headers: { ...pixelHeader(), "Content-Type": "application/json" },
        body: JSON.stringify({ workshop: s.id, action, ...params }),
      });
      const v = await r.json();
      if (!r.ok) throw Error(v.error);
      if (v.url) {
        location.assign(v.url);
        return;
      }
      await load();
      return true;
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
    <div className={styles.wrap} style={focus ? { maxWidth: 780 } : undefined}>
      <div className={styles.screen}>
        {focus ? (
          <Link href="/training/workshops">← All community workshops</Link>
        ) : (
          <a href={admin ? "/admin/academy" : "/training"}>← Repair Academy</a>
        )}
        <h1>
          {admin
            ? "Workshop management"
            : (selected?.name ?? "Community workshops")}
        </h1>
        <p>
          {admin
            ? "Private roster • Staff only"
            : selected
              ? when(selected)
              : "Get hands-on at our Emporia workbenches. Pick a date, try a new skill and finish by 3 PM."}
        </p>
        <p>22 E. 5th Ave., Emporia, KS</p>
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
        {admin && data && (
          <>
            <Operations
              list={list}
              stock={data.stock}
              sessions={sessions}
              now={now}
              busy={busy}
              act={act}
              show={(id) => {
                choose("All");
                openRoster(id);
              }}
            />
            <details>
              <summary>Marketing performance</summary>
              <Performance
                list={list}
                stock={data.stock.filter((x) => !x.draft)}
                now={now}
              />
            </details>
          </>
        )}
        {!admin && (
          <p>
            <Link href="/training/workshops/student">
              My workshops, materials & certificates →
            </Link>
          </p>
        )}
        {data?.guest && (
          <button onClick={() => act(sessions[0], "leave")}>
            End guest session
          </button>
        )}
        {!focus && (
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
        )}
        {error && (
          <p role="alert">
            {error} <button onClick={() => location.reload()}>Refresh</button>
          </p>
        )}
        <div className={admin || focus ? styles.single : styles.grid}>
          {sessions
            .filter((s) => !focus || s.id === focus)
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
                stock?.paused || (!!data && now >= Date.parse(s.start));
              const price = money(s.cents) + (pair ? " / pair" : "");
              return (
                <article key={s.id} id={"w" + s.id}>
                  {!focus && (
                    <>
                      <strong>{when(s)}</strong>
                      <h2>
                        {stock?.draft ? (
                          "Draft · " + s.name
                        ) : (
                          <a href={pathFor(s)}>{s.name}</a>
                        )}
                      </h2>
                    </>
                  )}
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
                  {!admin && (
                    <>
                      {!closed && now > 0 && (
                        <p>
                          Registration closes in{" "}
                          {countdown(Date.parse(s.start) - now)} or at capacity.
                        </p>
                      )}
                      <div className={styles.links}>
                        {!focus && <a href={pathFor(s)}>Workshop details</a>}
                        <a
                          href={
                            "https://www.facebook.com/sharer/sharer.php?u=" +
                            encodeURIComponent(
                              urlFor(s) + "?utm_source=facebook",
                            )
                          }
                          target="_blank"
                          rel="noopener noreferrer"
                        >
                          Share on Facebook
                        </a>
                        <a href={google(s)} target="_blank" rel="noreferrer">
                          Google Calendar
                        </a>
                        <a href={pathFor(s) + "/calendar.ics"}>
                          Apple Calendar
                        </a>
                      </div>
                      {focus && (
                        <p>
                          Adding this date to your calendar does not reserve a
                          seat.
                        </p>
                      )}
                    </>
                  )}
                  {admin && stock ? (
                    <details>
                      <summary>
                        Roster & finances · {rs.length} records ·{" "}
                        {rs.filter((b) => b.request && !b.resolution).length}{" "}
                        requests
                      </summary>
                      <Plan
                        x={stock}
                        s={s}
                        busy={busy}
                        act={act}
                        print={() => {
                          print(undefined);
                          setRoster(s);
                          setTimeout(() => window.print(), 150);
                        }}
                      />
                      <Codes
                        s={s}
                        busy={busy}
                        act={act}
                        promos={data?.promos ?? []}
                      />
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
                      {stock.draft ? (
                        <button
                          disabled={busy}
                          onClick={() => {
                            if (
                              confirm(
                                "Publish " +
                                  s.name +
                                  " on " +
                                  s.date +
                                  " and open registration?",
                              )
                            )
                              void act(s, "publish");
                          }}
                        >
                          Publish and open registration
                        </button>
                      ) : (
                        <button
                          disabled={busy}
                          onClick={() =>
                            act(s, "pause", { paused: !stock.paused })
                          }
                        >
                          {stock.paused ? "Reopen" : "Pause new registrations"}
                        </button>
                      )}
                      {rs.map((b) => (
                        <section key={b.id}>
                          <b>
                            {b.student} {b.teen && " + " + b.teen}
                          </b>{" "}
                          · {b.state} · {b.attendance}{" "}
                          {b.completed && "· completed"}
                          <p>
                            {b.source || "direct"} ·{" "}
                            {b.followups ? "Opted in" : "Registration only"} ·{" "}
                            {b.email} · {b.order_id || "No order"} · Refunded{" "}
                            {money(b.refund)}
                          </p>
                          <p>
                            Booked at {money(b.cents)} {b.promo} ·{" "}
                            {b.gift ? "Gift card invoice" : "Square checkout"}
                          </p>
                          {b.signature && (
                            <details>
                              <summary>Signed release</summary>
                              <p>{b.waiver}</p>
                              <p>
                                {b.signature} ·{" "}
                                {new Date(b.created_at).toLocaleString(
                                  "en-US",
                                  { timeZone: "America/Chicago" },
                                )}{" "}
                                CT
                              </p>
                            </details>
                          )}
                          {b.request && (
                            <p>
                              {b.request} ·{" "}
                              {b.resolution ||
                                "Pending. Contact the guest and handle any transfer or refund separately."}
                              {!b.resolution &&
                                ["Handled", "Declined"].map((choice) => (
                                  <button
                                    key={choice}
                                    disabled={busy}
                                    onClick={() =>
                                      act(s, "resolve", { choice, id: b.id })
                                    }
                                  >
                                    {choice}
                                  </button>
                                ))}
                            </p>
                          )}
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
                                  busy ||
                                  Date.now() < Date.parse(s.start) - 1800000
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
                                    setRoster(undefined);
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
                      <p>
                        {money(mine.cents ?? s.cents)}{" "}
                        {mine.gift ? " · Gift card invoice" : ""}
                      </p>
                      {mine.state === "paid" &&
                        (mine.request ? (
                          <p>
                            {mine.request} ·{" "}
                            {mine.resolution || "Awaiting staff review"}
                          </p>
                        ) : (
                          !closed && (
                            <details>
                              <summary>Request a change</summary>
                              <p>
                                We’ll contact you by email. Requests do not
                                automatically cancel, move or refund your seat.
                              </p>
                              {["Cancellation", "Reschedule"].map((choice) => (
                                <button
                                  key={choice}
                                  disabled={busy}
                                  onClick={() => {
                                    if (
                                      confirm(
                                        "Send this request to PixelNation?",
                                      )
                                    )
                                      void act(s, "request", {
                                        id: mine.id,
                                        choice,
                                      });
                                  }}
                                >
                                  {choice}
                                </button>
                              ))}
                            </details>
                          )
                        ))}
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
                    <Guest s={s} busy={busy} act={act} />
                  ) : (
                    <Signup s={s} full={full} busy={busy} act={act} />
                  )}
                </article>
              );
            })}
        </div>
      </div>
      {roster && (
        <div className={styles.cert}>
          <h2>PixelNation · Paid roster</h2>
          <h2>{roster.name}</h2>
          <p>{when(roster)}</p>
          <p>
            Instructor ·{" "}
            {data?.stock.find((x) => x.id === roster.id)?.instructor ||
              "Unassigned"}
          </p>
          <table
            style={{
              width: "100%",
              borderCollapse: "collapse",
              textAlign: "left",
            }}
          >
            <thead>
              <tr>
                <th>Participant</th>
                <th>Attendance</th>
                <th>Completed</th>
              </tr>
            </thead>
            <tbody>
              {list
                .filter((b) => b.workshop === roster.id && b.state === "paid")
                .map((b) => (
                  <tr
                    key={b.id}
                    style={{ height: 55, borderBottom: "1px solid #999" }}
                  >
                    <td>
                      {b.student}
                      {b.teen && " + " + b.teen}
                    </td>
                    <td>{b.attendance === "pending" ? "□" : b.attendance}</td>
                    <td>{b.completed ? "Yes" : "□"}</td>
                  </tr>
                ))}
            </tbody>
          </table>
          <p>Staff use only · Return to the instructor</p>
        </div>
      )}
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

function countdown(ms: number) {
  const m = Math.max(1, Math.ceil(ms / 60000));
  return [
    m >= 1440 ? Math.floor(m / 1440) + "d" : "",
    m >= 60 ? (Math.floor(m / 60) % 24) + "h" : "",
    (m % 60) + "m",
  ]
    .filter(Boolean)
    .join(" ");
}
