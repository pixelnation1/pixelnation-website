import { printers } from "./jobs";
const formatter = new Intl.DateTimeFormat("sv-SE", {
  timeZone: "America/Chicago",
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
});
export const day = (value: string | number) =>
  formatter.format(new Date(value));
export function shift(d: string, n: number) {
  return new Date(Date.parse(d) + 86400000 * n).toISOString().slice(0, 10);
}
export type Inputs = {
  products: { id: string; sku: string; name: string }[];
  sales: {
    product_id: string;
    created_at: string;
    delta: number;
    reason: string;
    cost: number;
    price: number;
    fees: number;
  }[];
  runs: {
    printer: string;
    recorded: string;
    minutes: number;
    revenue: number;
    expenses: number;
    material: number;
    failed: boolean;
  }[];
  spools: { id: string; label: string; grams: number; low_grams: number }[];
  use: {
    spool_id: string;
    grams: number;
    created_at: string;
    reason: string;
  }[];
  waiting: { costs: { hours: number } | null }[];
};
export function report(data: Inputs, today: string) {
  const start = shift(today, -28);
  const week = shift(today, -((new Date(today).getUTCDay() + 6) % 7));
  const periods = [
    { name: "Today", from: today },
    { name: "Week to date", from: week },
    { name: "Month to date", from: today.slice(0, 8) + "01" },
    { name: "Last 28 full days", from: start },
  ].map((p, i) => ({
    ...p,
    to: i === 3 ? shift(today, -1) : today,
    sales: 0,
    production: 0,
    units: 0,
    products: new Map<
      string,
      {
        sku: string;
        name: string;
        units: number;
        revenue: number;
        profit: number;
      }
    >(),
  }));
  const products = new Map(data.products.map((p) => [p.id, p]));
  for (const sale of data.sales) {
    if (sale.reason !== "Sale" && sale.reason !== "Damaged") continue;
    const date = day(sale.created_at);
    const product = products.get(sale.product_id);
    for (const p of periods) {
      if (date < p.from || date > p.to) continue;
      const r = p.products.get(sale.product_id) ?? {
        sku: product?.sku ?? sale.product_id,
        name: product?.name ?? "Unknown design",
        units: 0,
        revenue: 0,
        profit: 0,
      };
      const qty = -sale.delta;
      if (sale.reason === "Sale") {
        p.units += qty;
        p.sales += qty * sale.price;
        r.units += qty;
        r.revenue += qty * sale.price;
        r.profit += qty * (sale.price - sale.fees - sale.cost);
      } else r.profit -= qty * sale.cost;
      p.products.set(sale.product_id, r);
    }
  }
  const machines = printers.map((name) => ({
    name,
    minutes: 0,
    profit: 0,
    lifetime: 0,
    runs: 0,
    failed: 0,
    first: "",
    weeks: [0, 0, 0, 0],
  }));
  for (const r of data.runs) {
    const date = day(r.recorded);
    if (date > today) continue;
    for (const p of periods)
      if (date >= p.from && date <= p.to) p.production += r.revenue;
    const m = machines.find((x) => x.name === r.printer);
    if (!m) continue;
    const net = r.revenue - r.material - r.expenses;
    m.lifetime += net;
    if (!m.first || date < m.first) m.first = date;
    if (date < start || date >= today) continue;
    m.minutes += r.minutes;
    m.profit += net;
    m.runs++;
    if (r.failed) m.failed++;
    m.weeks[Math.floor((Date.parse(date) - Date.parse(start)) / 604800000)] +=
      r.minutes;
  }
  const consumption = new Map<string, number>();
  for (const u of data.use) {
    const d = day(u.created_at);
    if (
      d >= start &&
      d < today &&
      (u.reason === "Job usage" || u.reason === "Waste")
    )
      consumption.set(u.spool_id, (consumption.get(u.spool_id) || 0) - u.grams);
  }
  return {
    today,
    start,
    periods: periods.map((p) => ({ ...p, products: [...p.products.values()] })),
    machines,
    spools: data.spools.map((s) => ({
      ...s,
      used: consumption.get(s.id) || 0,
    })),
    hours: data.waiting.reduce((n, j) => n + (j.costs?.hours || 0), 0),
    unknown: data.waiting.filter((j) => !j.costs?.hours).length,
    count: data.waiting.length,
  };
}
export type Report = ReturnType<typeof report>;
export function restock(s: Report["spools"][number], lead: number) {
  const daily = s.used / 28;
  const target = s.low_grams + Math.ceil(lead * daily);
  return {
    days: daily ? Math.floor(s.grams / daily) : null,
    order: s.grams <= target,
    grams: Math.max(0, target + Math.ceil(7 * daily) - s.grams),
  };
}
export function capacity(
  r: Report,
  schedule: number[],
  price: number,
  extra: number,
) {
  const minutes = r.machines.reduce((a, m) => a + m.minutes, 0);
  const hourly = minutes
    ? (r.machines.reduce((a, m) => a + m.profit, 0) * 60) / minutes
    : 0;
  const months =
    hourly > 0 && extra > 0 && price > 0 ? price / (extra * hourly) : null;
  const reason = r.machines.some((m) => !m.first || m.first > r.start)
    ? "Collect 28 full days of run history on both printers."
    : r.machines.some((m, i) => m.minutes > schedule[i] * 60 * 28)
      ? "Check logged hours against planned capacity."
      : r.machines.some((m) => m.profit <= 0)
        ? "Improve production margins before adding capacity."
        : r.machines.some((m, i) =>
              m.weeks.some((w) => w < schedule[i] * 60 * 7 * 0.8),
            )
          ? "Use available time on the current printers first."
          : r.hours < 2 * (schedule[0] + schedule[1])
            ? "Confirm at least two days of queued work before expanding."
            : !months
              ? "Enter a purchase price and additional monthly hours to model payback."
              : months > 12
                ? "Projected payback exceeds 12 months. Recheck demand and costs."
                : "Review a third printer. Confirm repeat demand and cash flow before buying.";
  return { hourly, months, reason };
}
