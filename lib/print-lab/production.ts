import { printers } from "./jobs";
export type Run = {
  job_id: string;
  printer: string;
  minutes: number;
  grams: number;
  failed: boolean;
  reason: string;
  material: number;
  expenses: number;
  revenue: number;
};
export type Ticket = {
  order_id: string;
  items: string;
  state: string;
  job_id: string | null;
};
export function totals(runs: Run[]) {
  const minutes = runs.reduce((s, r) => s + r.minutes, 0);
  const profit = runs.reduce(
    (s, r) => s + r.revenue - r.expenses - r.material,
    0,
  );
  return {
    profit,
    minutes,
    hour: minutes ? Math.round((profit * 60) / minutes) : null,
    waste: runs.reduce((s, r) => s + (r.failed ? r.grams : 0), 0),
  };
}
const uuid = (v: unknown) =>
  typeof v === "string" &&
  /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i.test(v);
const whole = (v: unknown, max: number, min = 0) =>
  typeof v === "number" && Number.isInteger(v) && v >= min && v <= max;
export function valid(b: Record<string, unknown>) {
  if (b.action === "queue" || b.action === "pick")
    return (
      typeof b.order === "string" && /^[a-zA-Z0-9_-]{1,128}$/.test(b.order)
    );
  if (!uuid(b.id) || !whole(b.version, 2147483646, 1)) return false;
  if (b.action === "start") return printers.some((p) => p === b.printer);
  return (
    (b.action === "finish" || b.action === "fail") &&
    uuid(b.spool) &&
    whole(b.minutes, 60000, 1) &&
    whole(b.grams, 100000, 1) &&
    whole(b.revenue, 99999999) &&
    whole(b.expenses, 99999999) &&
    typeof b.reason === "string" &&
    b.reason.length <= 240 &&
    (b.action === "finish" || (b.revenue === 0 && !!b.reason.trim()))
  );
}
