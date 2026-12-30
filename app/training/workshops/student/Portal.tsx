"use client";
import { resolveSession, scheduleFor } from "@/lib/workshops/catalog";
import Pass from "./Pass";
import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import {
  sessions,
  pathFor,
  when,
  google,
  money,
  type Session,
} from "@/lib/workshops/catalog";
import { track } from "@/lib/workshops/outreach";
import {
  materials,
  suggestions,
  type StudentView,
  type StudentRecord,
} from "@/lib/workshops/student";
import { Guest } from "../Registration";
import { certificate, worksheet } from "./downloads";
import ui from "./portal.module.css";
import base from "../work.module.css";
const home = "/training/workshops/student";
const list = "/training/workshops";
const session = (id: string) => resolveSession(id)!;
const status: Record<string, string> = {
  paid: "Confirmed",
  hold: "Awaiting payment",
  wait: "Waitlisted",
  review: "Payment under review",
  refunded: "Refunded",
};
export function Board({ view }: { view: StudentView }) {
  const [tab, choose] = useState("Upcoming");
  const completed = view.records.filter((b) => b.earned);
  const current = view.records.filter(
    (b) => !b.ended && b.state !== "refunded",
  );
  const past = view.records.filter((b) => !current.includes(b)).reverse();
  const hours = completed.reduce((n, b) => n + session(b.workshop).hours, 0);
  const picks = suggestions(
    view,
    track,
    view.ids ? scheduleFor(view.ids.map((id) => ({ id }))) : sessions,
  );
  const mine = tab === "Upcoming" ? current : past;
  return (
    <>
      <div className={ui.stats}>
        {[
          [current.length, "Upcoming"],
          [completed.length, "Completed"],
          [hours, "Hours earned"],
        ].map(([count, title]) => (
          <div key={title}>
            <strong>{count}</strong>
            {title}
          </div>
        ))}
      </div>
      <div className={base.tabs}>
        {["Upcoming", "History", "Skills"].map((label) => (
          <button
            key={label}
            aria-pressed={label === tab}
            onClick={() => choose(label)}
          >
            {label}
          </button>
        ))}
      </div>
      {tab === "Skills" ? (
        <>
          <h2>Skill badges</h2>
          <p>
            Earn a badge and a PDF certificate when staff confirm your
            attendance and completion after class.
          </p>
          {Array.from(
            new Set(Object.values(materials).map((x) => x.track)),
          ).map((name) => {
            const group = sessions.filter(
              (s) => materials[s.id.slice(0, 4)].track === name,
            );
            const done = group.filter((s) =>
              completed.some((b) => b.workshop.slice(0, 4) === s.id),
            );
            return (
              <article key={name} className={ui.row}>
                <h3>
                  {name} · {done.length} of {group.length}
                </h3>
                <progress
                  aria-label={name}
                  value={done.length}
                  max={group.length}
                />
                <div className={ui.badges}>
                  {group.map((s) => (
                    <Link
                      key={s.id}
                      href={pathFor(s)}
                      className={done.includes(s) ? ui.earned : ui.locked}
                    >
                      {done.includes(s) ? "✓ Earned · " : ""}
                      {materials[s.id.slice(0, 4)].badge}
                    </Link>
                  ))}
                </div>
              </article>
            );
          })}
          <p>
            Open History to download earned certificates. Badges recognize
            workshop completion and are not professional licenses.
          </p>
        </>
      ) : (
        <>
          <h2>{tab === "Upcoming" ? "Your schedule" : "Workshop history"}</h2>
          {mine.length === 0 && (
            <section>
              <h3>
                {tab === "Upcoming"
                  ? "No upcoming registrations"
                  : "No past workshops yet"}
              </h3>
              <p>
                {tab === "Upcoming"
                  ? "Choose a class below or browse the workshop calendar."
                  : "Finished workshops and refunded bookings will appear here."}
              </p>
              <Link href={list}>Browse workshops →</Link>
            </section>
          )}
          {mine.map((b) => (
            <Entry key={b.workshop} b={b} />
          ))}
        </>
      )}
      {picks.length > 0 && (
        <section>
          <h2>Try next</h2>
          <div className={ui.grid}>
            {picks.map(([id, reason]) => {
              const s = session(id);
              return (
                <article key={id}>
                  <strong>
                    {reason
                      ? "Build on " + reason.toLowerCase()
                      : "Open for registration"}
                  </strong>
                  <h3>{s.name}</h3>
                  <p>{when(s)}</p>
                  <Link href={pathFor(s)}>
                    View workshop · {money(s.cents)} →
                  </Link>
                </article>
              );
            })}
          </div>
        </section>
      )}
    </>
  );
}
function Entry({ b }: { b: StudentRecord }) {
  const s = session(b.workshop),
    m = materials[s.id.slice(0, 4)];
  const [error, set] = useState(false);
  const label = b.earned
    ? "Completed"
    : b.ended && b.state === "paid"
      ? b.attendance === "absent"
        ? "Absent"
        : b.attendance === "present"
          ? "Attended"
          : "Attendance pending"
      : b.ended && b.state !== "refunded"
        ? "Session ended"
        : status[b.state];
  return (
    <article className={ui.row}>
      <strong>{label}</strong>
      <h3>{s.name}</h3>
      <p>
        {when(s)} · {s.hours} hours
      </p>
      {b.pass && <Pass token={b.pass} />}
      {b.attendance === "present" && !b.ended && <p>Checked in</p>}
      {b.request && (
        <p>
          {b.request} · {b.resolution || "Pending staff review"}
        </p>
      )}
      {b.earned && b.recipient && (
        <>
          <p className={ui.earned}>✓ {m.badge}</p>
          <button
            onClick={() => {
              try {
                certificate(s, b.recipient!);
              } catch {
                set(true);
              }
            }}
          >
            Download certificate (PDF)
          </button>
          {error && (
            <p>
              Couldn’t create your PDF. Please try another browser or contact
              the shop.
            </p>
          )}
        </>
      )}
      {!b.ended && b.state !== "refunded" && (
        <>
          {b.state === "hold" && (
            <p>
              Payment deadline ·{" "}
              {new Date(b.expires).toLocaleString("en-US", {
                timeZone: "America/Chicago",
              })}{" "}
              Central
            </p>
          )}
          <div className={ui.actions}>
            <Link href={pathFor(s)}>
              {b.state === "hold" ? "Continue checkout" : "Manage registration"}{" "}
              →
            </Link>
            {b.state === "paid" && (
              <>
                <a href={google(s)} target="_blank" rel="noreferrer">
                  Google Calendar
                </a>
                <a href={pathFor(s) + "/calendar.ics"}>Apple Calendar</a>
              </>
            )}
          </div>
        </>
      )}
      {b.state === "paid" && (
        <details>
          <summary>Class materials & practice</summary>
          <p>{s.lesson}</p>
          <p>
            <b>Provided in class</b> · {s.kit}
          </p>
          <ol>
            {m.prompts.map((q) => (
              <li key={q}>{q}</li>
            ))}
          </ol>
          <p>
            <b>After class</b> · {m.practice}
          </p>
          <button onClick={() => worksheet(s)}>
            Download worksheet (.txt)
          </button>
        </details>
      )}
    </article>
  );
}
export default function Portal() {
  const [view, set] = useState<StudentView | null>(),
    [busy, lock] = useState(false),
    [error, warn] = useState("");
  const load = useCallback(async (signal?: AbortSignal) => {
    let response;
    try {
      response = await fetch("/api/workshops?mode=student", {
        cache: "no-store",
        signal,
      });
      if (signal?.aborted) return;
      if (response.status === 401) {
        set(null);
        return;
      }
      if (!response.ok) throw Error();
      const data = await response.json();
      if (!signal?.aborted) {
        set(data);
        warn("");
      }
    } catch {
      if (!signal?.aborted) {
        set(undefined);
        warn(
          "Couldn’t load your records. Please refresh or call 620-779-7158.",
        );
      }
    }
  }, []);
  useEffect(() => {
    let controller = new AbortController();
    const refresh = () => {
      controller.abort();
      controller = new AbortController();
      void load(controller.signal);
    };
    const visible = () => {
      if (document.visibilityState === "visible") refresh();
    };
    const restore = (e: PageTransitionEvent) => {
      if (e.persisted) refresh();
    };
    refresh();
    document.addEventListener("visibilitychange", visible);
    window.addEventListener("pageshow", restore);
    const timer = setInterval(visible, 60000);
    return () => {
      controller.abort();
      clearInterval(timer);
      document.removeEventListener("visibilitychange", visible);
      window.removeEventListener("pageshow", restore);
    };
  }, [load]);
  async function act(s: Session, action: string, params: object = {}) {
    lock(true);
    warn("");
    try {
      const r = await fetch("/api/workshops", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ workshop: s.id, action, ...params }),
      });
      if (!r.ok) throw Error((await r.json()).error);
      if (action !== "code") location.replace(home);
      return true;
    } catch (e) {
      warn((e as Error).message);
      return false;
    } finally {
      lock(false);
    }
  }
  return (
    <div className={base.wrap}>
      <div className={ui.shell}>
        <Link href={list}>← All community workshops</Link>
        <header className={ui.hero}>
          <strong>PIXELNATION · REPAIR ACADEMY</strong>
          <h1>My workshops</h1>
          <p>22 E. 5th Ave., Emporia, KS · All times Central</p>
        </header>
        {error && (
          <p role="alert">
            {error} <button onClick={() => location.reload()}>Refresh</button>
          </p>
        )}
        {view === undefined && !error && (
          <p role="status">Loading workshop records…</p>
        )}
        {view === null && (
          <article>
            <h2>Find your workshops</h2>
            <p>
              Use the same sign-in method you used to register. Account bookings
              and guest bookings are kept separate.
            </p>
            <Link
              className={ui.login}
              href={"/login?next=" + encodeURIComponent(home)}
            >
              Sign in with PixelNation →
            </Link>
            <Guest s={sessions[0]} busy={busy} act={act} next={home} />
            <section>
              <h3>What’s inside</h3>
              <p>
                Your upcoming dates, class worksheets, skill badges and
                completion certificates.
              </p>
            </section>
          </article>
        )}
        {view && (
          <>
            {view.guest ? (
              <button disabled={busy} onClick={() => act(sessions[0], "leave")}>
                End guest session
              </button>
            ) : (
              <p>
                Account bookings · For a guest booking, sign out and verify your
                guest email.
              </p>
            )}
            <Board view={view} />
          </>
        )}
      </div>
    </div>
  );
}
