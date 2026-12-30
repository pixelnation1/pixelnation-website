import { scheduleFor, money, type Booking } from "@/lib/workshops/catalog";
import { low, type Stock } from "@/lib/workshops/outreach";
import styles from "./work.module.css";
type Inventory = Stock & { alerts?: Record<string, string> };
export function Performance({
  list,
  stock,
  now,
}: {
  list: Booking[];
  stock: Inventory[];
  now: number;
}) {
  const sessions = scheduleFor(stock);
  const active = list.filter((b) => b.state !== "refunded");
  const paid = active.filter((b) => b.state === "paid");
  const net = (bookings: Booking[]) =>
    bookings.reduce((v, b) => v + b.cents - b.refund, 0);
  const groups = Array.from(new Set(active.map((b) => b.source || "direct")));
  const messages = list.flatMap((b) => Object.entries(b.notices));
  const check = messages.filter(([, v]) =>
    ["check delivery", "sending"].includes(v),
  ).length;
  const accepted = (k: string) =>
    messages.filter(([key, v]) => key === k && v === "accepted").length;
  const alerts = stock
    .map((x) => {
      const s = sessions.find((s) => s.id === x.id)!;
      const n = low(s, list, x, now);
      return { s, n, status: x.alerts?.[n] };
    })
    .filter((x) => x.n);
  const capacity = sessions.reduce((n, s) => n + s.capacity, 0);
  return (
    <section aria-label="Workshop marketing" className={styles.metrics}>
      <h2>Workshop marketing</h2>
      <p>
        {sessions.length} published sessions · Pairs count as one booking. Sales
        exclude refunds.
      </p>
      <div className={styles.tiles}>
        {[
          [paid.length + " / " + capacity, "Paid places"],
          [active.filter((b) => b.state === "wait").length, "Waitlisted"],
          [paid.filter((b) => b.followups).length, "Follow-up opt-ins"],
          [
            money(net(paid.filter((b) => b.source === "workshop_email"))),
            "Workshop email sales",
          ],
        ].map(([v, label]) => (
          <div key={label}>
            <b>{v}</b>
            {label}
          </div>
        ))}
      </div>
      <h3>Low availability</h3>
      {alerts.length ? (
        alerts.map(({ s, n, status }) => (
          <p key={s.id}>
            {s.name} · {n} {s.capacity === 3 ? "pair" : "seat"}
            {n === 1 ? "" : "s"} left · Staff email {status || "pending"}
          </p>
        ))
      ) : (
        <p>No workshops at the one- or two-place threshold.</p>
      )}
      <h3>Registration sources</h3>
      <p>
        Latest recognized source in this browser tab. Active registrations
        include holds and waitlists.
      </p>
      {groups.length ? (
        groups.map((g) => {
          const rows = active.filter((b) => (b.source || "direct") === g),
            p = rows.filter((b) => b.state === "paid");
          return (
            <p key={g}>
              <b>{g}</b> · {p.length} paid of {rows.length} active ·{" "}
              {money(net(p))}
            </p>
          );
        })
      ) : (
        <p>Source totals will appear after the first registration.</p>
      )}
      <h3>Emails accepted by Microsoft</h3>
      <p>
        Confirmations {accepted("confirmed")} · Waitlist notices{" "}
        {accepted("waitlisted")} · Offers {accepted("offer")}
      </p>
      <p>
        7 days {accepted("week")} · 48 hours {accepted("reminder")} · 2 hours{" "}
        {accepted("soon")}
      </p>
      <p>
        Review requests {accepted("review")} · Recommendations{" "}
        {accepted("next")}
      </p>
      <p>
        {check} sending or awaiting a delivery check. Counts cover the current
        roster. Acceptance does not confirm an inbox view.
      </p>
    </section>
  );
}
