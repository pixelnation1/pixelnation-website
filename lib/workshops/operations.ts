import type { Booking, Session } from "./catalog";
export type Supply = { name: string; need: number; ready: number };
export type Ops = {
  id: string;
  draft?: boolean;
  instructor?: string;
  supplies?: Supply[];
  revision?: number;
  costs: number;
  left: number;
  paused: boolean;
};
export const centralDay = (now: number) =>
  new Intl.DateTimeFormat("sv-SE", { timeZone: "America/Chicago" }).format(now);
export function series(first: string, cadence: string, count: number) {
  if (
    !/^\d{4}-\d{2}-\d{2}$/.test(first) ||
    !["once", "weekly", "fortnight", "monthly"].includes(cadence) ||
    !Number.isInteger(count) ||
    count < 1 ||
    count > 12 ||
    (cadence === "once" && count !== 1)
  )
    return [];
  const d = new Date(first + "T12:00Z");
  if (!Number.isFinite(d.valueOf()) || d.toISOString().slice(0, 10) !== first)
    return [];
  const days: string[] = [];
  for (let i = 0; i < count; i++) {
    const x = new Date(d);
    if (cadence === "monthly") {
      const nth = Math.floor((d.getUTCDate() - 1) / 7);
      x.setUTCMonth(d.getUTCMonth() + i, 1);
      const target = x.getUTCMonth();
      x.setUTCDate(1 + ((d.getUTCDay() - x.getUTCDay() + 7) % 7) + nth * 7);
      if (x.getUTCMonth() !== target) x.setUTCDate(x.getUTCDate() - 7);
    } else x.setUTCDate(d.getUTCDate() + i * (cadence === "weekly" ? 7 : 14));
    days.push(x.toISOString().slice(0, 10));
  }
  return days;
}
export function suppliesOk(v: unknown): v is Supply[] {
  return (
    Array.isArray(v) &&
    v.length <= 20 &&
    v.every(
      (row) =>
        row &&
        typeof row.name === "string" &&
        row.name.trim().length > 0 &&
        row.name.length <= 60 &&
        !/[<>\x00-\x1f]/.test(row.name) &&
        Number.isInteger(row.need) &&
        row.need > 0 &&
        row.need <= 999 &&
        Number.isInteger(row.ready) &&
        row.ready >= 0 &&
        row.ready <= 999,
    )
  );
}
export function finance(rows: Booking[], cost: number) {
  const settled = rows.filter(
    (b) => b.state === "paid" || b.state === "refunded",
  );
  const gross = settled.reduce((n, b) => n + b.cents, 0);
  const refunds = settled.reduce(
    (n, b) => n + (b.state === "refunded" ? b.cents : b.refund),
    0,
  );
  const net = gross - refunds;
  return {
    gross,
    refunds,
    net,
    cost,
    profit: net - cost,
    paid: rows.filter((b) => b.state === "paid").length,
  };
}
export const checkWindow = (s: Session, now: number) =>
  now >= Date.parse(s.start) - 30 * 60000 &&
  now < Date.parse(s.start) + s.hours * 3600000;
export function passCode(raw: string) {
  const v = raw.trim().toLowerCase();
  const prefix = "https://www.pixelnation.co/admin/academy/workshops#check=";
  const token = v.startsWith(prefix) ? v.slice(prefix.length) : v;
  return /^[a-f\d]{8}(-[a-f\d]{4}){3}-[a-f\d]{12}$/.test(token) ? token : "";
}
export const passURL = (id: string) =>
  "https://www.pixelnation.co/admin/academy/workshops#check=" + id;
