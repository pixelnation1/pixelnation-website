"use client";
import { useEffect, useState } from "react";
import {
  type Session,
  type Booking,
  when,
  money,
  resolveSession,
} from "@/lib/workshops/catalog";
import {
  type Ops,
  type Supply,
  centralDay,
  checkWindow,
  series,
  finance,
  passCode,
} from "@/lib/workshops/operations";
import ui from "./operations.module.css";
type Shared = {
  busy: boolean;
  act: (
    s: Session,
    action: string,
    params?: object,
  ) => Promise<boolean | undefined>;
};
type Props = Shared & {
  list: Booking[];
  stock: Ops[];
  sessions: Session[];
  now: number;
  show: (id: string) => void;
};
const pretty = (day: string) =>
  new Date(day + "T12:00Z").toLocaleDateString("en-US", {
    weekday: "short",
    month: "short",
    day: "numeric",
    year: "numeric",
    timeZone: "UTC",
  });
function jump(id: string) {
  document.getElementById("w" + id)?.scrollIntoView({ block: "start" });
}
function Desk({
  list,
  act,
  busy,
  now,
}: Pick<Props, "list" | "act" | "busy" | "now">) {
  const [value, input] = useState(""),
    [note, notify] = useState("");
  useEffect(() => {
    const read = () => {
      if (location.hash.startsWith("#check=")) {
        input(location.hash.slice(7));
        notify("");
        history.replaceState(null, "", location.pathname + location.search);
        document.getElementById("checkin")?.scrollIntoView();
      }
    };
    read();
    window.addEventListener("hashchange", read);
    return () => window.removeEventListener("hashchange", read);
  }, []);
  const v = value.trim().toLowerCase();
  const code = passCode(v);
  const matches = list.filter(
    (b) =>
      b.state === "paid" &&
      b.pass_id &&
      (code
        ? b.pass_id === code
        : /^[a-f0-9]{8}$/.test(v) && b.pass_id.startsWith(v)),
  );
  const b = matches.length === 1 ? matches[0] : null;
  const s = b ? resolveSession(b.workshop) : null;
  return (
    <section id="checkin" className={ui.desk}>
      <h2>Check-in desk</h2>
      <p>
        Scan a student’s pass with your phone camera while signed in as staff,
        or enter the eight-character desk code. Check-in opens 30 minutes before
        class and closes at the end.
      </p>
      <label>
        Desk code or QR link
        <input
          autoComplete="off"
          spellCheck={false}
          maxLength={160}
          value={value}
          onChange={(e) => {
            input(e.target.value);
            notify("");
          }}
        />
      </label>
      {v && (
        <button type="button" onClick={() => input("")}>
          Clear code
        </button>
      )}
      <div role="status">
        {note}
        {s && b ? (
          <div>
            <h3>
              {b.student}
              {b.teen ? " + " + b.teen : ""}
            </h3>
            <p>
              {s.name} · {when(s)}
            </p>
            {b.attendance === "present" ? (
              "Already checked in"
            ) : b.attendance !== "pending" ? (
              "Check the roster before changing attendance."
            ) : !checkWindow(s, now) ? (
              "Outside the check-in window."
            ) : (
              <button
                disabled={busy}
                onClick={async () => {
                  if (await act(s, "checkin", { id: b.id, pass: b.pass_id })) {
                    notify("Checked in · " + b.student);
                    input("");
                  }
                }}
              >
                Confirm check-in
              </button>
            )}
          </div>
        ) : v.length >= 8 ? (
          "No unique paid booking. Verify the roster."
        ) : (
          ""
        )}
      </div>
    </section>
  );
}
function Repeat({ sessions, busy, act,now }: Props) {
  const [id, setId] = useState(sessions[0].id),
    [first, setDate] = useState(""),
    [cadence, repeat] = useState("once"),
    [n, count] = useState(2),
    [note, report] = useState("");
  const s = sessions.find((t) => t.id === id)??sessions[0],
    dates = series(first, cadence, cadence === "once" ? 1 : n);
  const conflicts = dates.filter(
    (d) => sessions.some((t) => t.date === d) || d <= centralDay(now),
  );
  return (
    <details>
      <summary>Duplicate or repeat a workshop</summary>
      <form
        onSubmit={async (e) => {
          e.preventDefault();
          if (!dates.length || conflicts.length) return;
          if (await act(s, "series", { first, cadence, count: dates.length })) {
            report(
              "Saved " +
                dates.length +
                " private draft" +
                (dates.length === 1 ? "" : "s") +
                ". Review and publish each date from its roster.",
            );
            setDate("");
          }
        }}
      >
        <label>
          Copy session
          <select value={id} onChange={(e) => setId(e.target.value)}>
            {sessions.map((t) => (
              <option key={t.id} value={t.id}>
                {t.date} · {t.name}
              </option>
            ))}
          </select>
        </label>
        <p>
          Copies saved instructor, supply requirements, price, duration and
          capacity. Starts with no attendees, costs or prepared supplies. Every
          session ends at 3 PM Central.
        </p>
        <div className={ui.columns}>
          <label>
            First date
            <input
              type="date"
              required
              value={first}
              onChange={(e) => {
                setDate(e.target.value);
                report("");
              }}
            />
          </label>
          <label>
            Frequency
            <select value={cadence} onChange={(e) => repeat(e.target.value)}>
              <option value="once">One date</option>
              <option value="weekly">Weekly</option>
              <option value="fortnight">Every two weeks</option>
              <option value="monthly">Monthly · same weekday position</option>
            </select>
          </label>
          {cadence !== "once" && (
            <label>
              Number of dates
              <input
                type="number"
                min={1}
                max={12}
                required
                value={n || ""}
                onChange={(e) => count(Number(e.target.value))}
              />
            </label>
          )}
        </div>
        {cadence === "monthly" && (
          <p>
            A fifth weekday becomes the last matching weekday in shorter months.
          </p>
        )}
        {dates.map((d) => (
          <p key={d}>
            {pretty(d)} ·{" "}
            {conflicts.includes(d) ? "Unavailable" : s.hours + " hours"}
          </p>
        ))}
        {conflicts.length > 0 && (
          <p>
            Choose future dates with no other workshops. Nothing will be created
            until all dates are available.
          </p>
        )}
        <button disabled={busy || !dates.length || !!conflicts.length}>
          Save as drafts
        </button>
        <p role="status">{note}</p>
      </form>
    </details>
  );
}
export function Operations(props: Props) {
  const { list, sessions, stock, show, now } = props;
  const [month, select] = useState(() => (sessions.find(s=>s.date>=centralDay(now))?.date??centralDay(now)).slice(0, 7));
  const start = new Date(month + "-01T12:00Z");
  const dates = sessions.filter((s) => s.date.startsWith(month));
  const advance = (n: number) => {
    const d = new Date(start);
    d.setUTCMonth(start.getUTCMonth() + n);
    select(d.toISOString().slice(0, 7));
  };
  const rows = dates.map((s) => {
    const x = stock.find((x) => x.id === s.id)!;
    return {
      s,
      x,
      totals: finance(
        list.filter((b) => b.workshop === s.id),
        x.costs,
      ),
    };
  });
  const totals = finance(
    list.filter((b) => dates.some((s) => s.id === b.workshop)),
    rows.reduce((sum, row) => sum + row.x.costs, 0),
  );
  return (
    <div className={ui.ops}>
      <Desk {...props} />
      <section>
        <h2>Monthly calendar</h2>
        <div className={ui.controls}>
          <button aria-label="Previous month" onClick={() => advance(-1)}>
            ‹
          </button>
          <label>
            Month
            <input
              type="month"
              value={month}
              onChange={(e) => {
                if (/^\d{4}-\d{2}$/.test(e.target.value))
                  select(e.target.value);
              }}
            />
          </label>
          <button aria-label="Next month" onClick={() => advance(1)}>
            ›
          </button>
        </div>
        <div className={ui.calendar}>
          {["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"].map((day) => (
            <b key={day}>{day}</b>
          ))}
          {Array.from(
            {
              length: new Date(
                Date.UTC(start.getUTCFullYear(), start.getUTCMonth() + 1, 0),
              ).getUTCDate(),
            },
            (_, i) => {
              const day = month + "-" + String(i + 1).padStart(2, "0"),
                s = dates.find((t) => t.date === day),
                slot = stock.find((x) => x.id === s?.id);
              const style = {
                gridColumnStart: i === 0 ? start.getUTCDay() + 1 : undefined,
              };
              return s ? (
                <button
                  style={style}
                  key={day}
                  aria-label={pretty(day) + " " + s.name}
                  data-muted={slot?.draft || slot?.paused}
                  onClick={() => show(s.id)}
                >
                  {i + 1}
                </button>
              ) : (
                <span
                  key={day}
                  style={style}
                  aria-current={centralDay(now) === day ? "date" : undefined}
                >
                  {i + 1}
                </span>
              );
            },
          )}
        </div>
        <p>
          Gold dates are published. Outlined dates are paused or drafts. Select
          a workshop to open its roster.
        </p>
        <h3>Monthly finances</h3>
        <p>
          By class date, using recorded Square payments and refunds. Estimated
          profit subtracts entered costs. Include labor, materials, fees and
          overhead in each class total.
        </p>
        <div className={ui.columns}>
          {Object.entries(totals).map(([key, value]) => (
            <div key={key} className={ui.stat}>
              {key === "paid"
                ? "Paid bookings"
                : key === "profit"
                  ? "Est. profit"
                  : key}
              <b>{key === "paid" ? value : money(value)}</b>
            </div>
          ))}
        </div>
        {!rows.length && <p>No sessions this month.</p>}
        {rows.map(({ s, x, totals: f }) => (
          <section key={s.id}>
            <button onClick={() => show(s.id)}>
              {s.date.slice(-2)} · {s.name}
            </button>
            <p>
              {x.draft ? "Draft" : x.paused ? "Paused" : "Published"} ·{" "}
              {x.instructor || "Unassigned"} · {f.paid}/{s.capacity} paid{" "}
              {s.capacity === 3 ? "pairs" : "seats"}
            </p>
            <p>
              Net {money(f.net)} · Costs {money(f.cost)} · Est. profit{" "}
              {money(f.profit)}
            </p>
            <p>
              {x.supplies?.length
                ? x.supplies.filter((t) => t.ready < t.need).length +
                  " supply lines short"
                : "Supplies not counted"}
            </p>
          </section>
        ))}
      </section>
      <Repeat {...props} />
    </div>
  );
}
export function Plan({
  x,
  s,
  busy,
  act,
  print,
}: { x: Ops; s: Session; print: () => void } & Shared) {
  const [rev,setRev]=useState(x.revision??0)
  const [items, set] = useState<Supply[]>(x.supplies ?? []),
    [saved, note] = useState("");
  function patch(i: number, p: Partial<Supply>) {
    set(items.map((t, j) => (j === i ? { ...t, ...p } : t)));
  }
  return (
    <div className={ui.ops}>
      <button type="button" onClick={print}>
        Print paid roster
      </button>
      <form
        onChange={() => note("")}
        onSubmit={async (e) => {
          e.preventDefault();
          const instructor = String(
            new FormData(e.currentTarget).get("instructor") || "",
          ).trim();
          if (
            await act(s, "plan", {
              revision: rev,
              instructor,
              supplies: items,
            })
          )
            {setRev(rev+1);note("Plan saved.");}
        }}
      >
        <label>
          Instructor
          <input
            name="instructor"
            defaultValue={x.instructor}
            placeholder="Unassigned"
            maxLength={80}
          />
        </label>
        {rev!==(x.revision??0)&&<p>Another save changed this plan. Reload before editing.</p>}<h3>Materials checklist</h3>
        <p>{s.kit}</p>
        {items.map((item, i) => (
          <div className={ui.item} key={i}>
            <label>
              Supply
              <input
                required
                maxLength={60}
                value={item.name}
                onChange={(e) => patch(i, { name: e.target.value })}
              />
            </label>
            <div className={ui.columns}>
              {(["need", "ready"] as const).map((field) => (
                <label key={field}>
                  {field === "need" ? "Required" : "Prepared"}
                  <input
                    type="number"
                    required
                    min={field === "need" ? 1 : 0}
                    max={999}
                    value={item[field] || "" + (field === "ready" ? "0" : "")}
                    onChange={(e) =>
                      patch(i, { [field]: Number(e.target.value) })
                    }
                  />
                </label>
              ))}
            </div>
            <p>Still needed · {Math.max(0, item.need - item.ready)}</p>
            <button
              type="button"
              onClick={() => set(items.filter((_, j) => i !== j))}
            >
              Remove supply
            </button>
          </div>
        ))}
        <button
          type="button"
          disabled={items.length >= 20}
          onClick={() => set([...items, { name: "", need: 1, ready: 0 }])}
        >
          Add supply
        </button>
        <button disabled={busy}>Save plan</button>
        <p role="status">{saved}</p>
      </form>
    </div>
  );
}
export function openRoster(id: string) {
  requestAnimationFrame(() => {
    const el = document.getElementById("w" + id);
    const d = el?.querySelector("details");
    if (d) d.open = true;
    jump(id);
  });
}
