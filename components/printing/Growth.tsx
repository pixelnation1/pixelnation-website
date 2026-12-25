"use client";
import { useState, useEffect } from "react";
import Link from "next/link";
import { capacity, restock, type Report } from "@/lib/print-lab/growth";
import { money } from "@/lib/print-lab/jobs";
const card = "rounded-2xl border border-white/15 bg-white/[.035] p-5 space-y-4";
const note = "text-sm text-muted";
const defaults = ["8", "8", "", "", "7", "", ""];
const labels = [
  "Kobra X hours/day",
  "Printer 2 hours/day",
  "Kobra X cost ($)",
  "Printer 2 cost ($)",
  "Delivery days",
  "Third printer ($)",
  "Extra sold hours/month",
];
const max = [24, 24, 1000000, 1000000, 120, 1000000, 672];
const good = (v: string, i: number) =>
  v === ""
    ? i !== 0 && i !== 1 && i !== 4
    : Number.isFinite(Number(v)) &&
      Number(v) >= (i < 2 ? 0.1 : 0) &&
      Number(v) <= max[i] &&
      (i !== 4 || Number.isInteger(Number(v)));
export function Growth({
  data: d,
  preview,
  storageKey,
}: {
  data: Report;
  preview: boolean;
  storageKey: string;
}) {
  const [index, select] = useState(3),
    [profit, sort] = useState(false),
    [values, set] = useState(defaults),
    [notice, msg] = useState("");
  useEffect(() => {
    try {
      const arr = JSON.parse(localStorage.getItem(storageKey) || "null");
      if (
        Array.isArray(arr) &&
        arr.length === 7 &&
        arr.every((v, i) => typeof v === "string" && good(v, i))
      )
        set(arr);
    } catch {
      msg("Browser storage unavailable.");
    }
  }, [storageKey]);
  const p = d.periods[index],
    n = values.map((v, i) => Number(good(v, i) ? v : defaults[i]));
  const valid = values.every(good);
  const plan = capacity(d, n, n[5] * 100, n[6]);
  const list = p.products
    .filter((a) => profit || a.units > 0)
    .sort((a, b) => (profit ? b.profit - a.profit : b.units - a.units));
  const supplies = d.spools
    .map((s) => ({ ...s, ...restock(s, n[4]) }))
    .sort((a, b) => b.grams - a.grams);
  return (
    <main className="mx-auto max-w-6xl space-y-6 px-4 py-10">
      <nav className="flex gap-6 text-accent">
        <Link href="/admin/print-lab">← Print Lab</Link>
        <Link href="/admin/print-lab/production">Production</Link>
        <Link href="/admin/print-lab/products">Products</Link>
      </nav>
      <header>
        <p className="text-xs uppercase tracking-widest text-cyan-300">
          Emporia · {d.today} CT
        </p>
        <h1 className="mt-2 text-4xl font-bold">Print Lab growth</h1>
      </header>
      {preview && (
        <p className="rounded-xl bg-amber-400/10 p-4 text-amber-200">
          Sample data only · These figures do not represent PixelNation sales.
        </p>
      )}
      <section className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {d.periods.map((item, i) => (
          <button
            type="button"
            key={item.name}
            aria-pressed={i === index}
            onClick={() => select(i)}
            className={
              "rounded-xl border p-4 text-left " +
              (i === index
                ? "border-cyan-300 bg-cyan-400/10"
                : "border-white/15")
            }
          >
            <span className="block text-sm">{item.name}</span>
            <strong className="my-2 block text-xl sm:text-2xl">
              {money(item.sales)}
            </strong>
            <span className={note}>Product sales · {item.units} units</span>
            <span className="mt-3 block border-t border-white/10 pt-3 text-sm">
              Run revenue {money(item.production)}
            </span>
          </button>
        ))}
      </section>
      <p className={note}>
        Product sales come from local sale entries. Run revenue is entered at
        completion and may overlap. Neither includes an automatic Square sales
        feed. Weeks start Monday.
      </p>
      <section className={card}>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-xl font-bold">Design rankings</h2>
            <p className={note}>
              {p.from} – {p.to}
            </p>
          </div>
          <div>
            {["Best sellers", "Most profitable"].map((v, i) => (
              <button
                key={v}
                aria-pressed={profit === !!i}
                onClick={() => sort(!!i)}
                className={
                  "rounded-lg px-3 py-2 " +
                  (profit === !!i ? "bg-cyan-300 text-slate-950" : "")
                }
              >
                {v}
              </button>
            ))}
          </div>
        </div>
        {!list.length ? (
          <p>No matching product activity.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-right text-sm">
              <thead>
                <tr>
                  <th className="text-left">Design</th>
                  <th>Units</th>
                  <th>Sales</th>
                  <th>Est. profit</th>
                </tr>
              </thead>
              <tbody>
                {list.map((a) => (
                  <tr key={a.sku} className="border-t border-white/10">
                    <td className="py-3 text-left">
                      {a.name}
                      <small className="block text-muted">{a.sku}</small>
                    </td>
                    <td>{a.units}</td>
                    <td className="px-2">{money(a.revenue)}</td>
                    <td
                      className={
                        a.profit < 0 ? "text-amber-300" : "text-emerald-300"
                      }
                    >
                      {money(a.profit)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
        <p className={note}>
          Uses unit costs and fees saved at sale, less damaged stock at cost.
          Shop overhead and later refunds require separate reconciliation.
        </p>
      </section>
      <div>
        <h2 className="text-2xl font-bold">Printer capacity</h2>
        <p className={note}>
          28 full days from {d.start} · Includes failed runs. Hours count on the
          day logged.
        </p>
      </div>
      <div className="grid gap-4 md:grid-cols-2">
        {d.machines.map((m, i) => {
          const pct = (m.minutes / (60 * 28 * n[i])) * 100;
          const cost = Math.round(n[i + 2] * 100);
          return (
            <section className={card} key={m.name}>
              <div className="flex justify-between">
                <strong>{m.name}</strong>
                <span className="text-cyan-300">
                  {pct.toFixed(1)}% utilized
                </span>
              </div>
              <div className="h-2 overflow-hidden rounded bg-white/10">
                <div
                  className="h-full bg-cyan-300"
                  style={{ width: Math.min(100, pct) + "%" }}
                />
              </div>
              <p>
                {(m.minutes / 60).toFixed(1)} / {(n[i] * 28).toFixed(1)} hours ·{" "}
                {m.failed} failed of {m.runs} runs
              </p>
              <p>
                {money(m.profit)} contribution ·{" "}
                {m.minutes
                  ? money(Math.round((m.profit * 60) / m.minutes)) + " / hour"
                  : "No hours"}
              </p>
              <div className="border-t border-white/15 pt-3">
                <p>
                  Recorded since {m.first || "first run"} · {money(m.lifetime)}
                </p>
                <p className="font-semibold">
                  {!cost
                    ? "Enter purchase cost below"
                    : m.lifetime >= cost
                      ? "Purchase cost covered"
                      : money(cost - m.lifetime) + " to break even"}
                </p>
              </div>
            </section>
          );
        })}
      </div>
      <section className="space-y-3 rounded-2xl border border-cyan-300/40 bg-cyan-400/5 p-5">
        <h2 className="text-xl font-bold">Is it time for printer three?</h2>
        <p className="text-lg text-cyan-200">
          {valid ? plan.reason : "Correct the planning inputs below."}
        </p>
        <p>
          {d.count} queued jobs · {d.hours.toFixed(1)} estimated hours ·{" "}
          {d.unknown} missing estimates
        </p>
        <p>
          Modeled payback ·{" "}
          {valid && plan.months
            ? plan.months.toFixed(1) + " months"
            : "Unavailable"}{" "}
          · {money(Math.round(plan.hourly))} per logged hour across both
          printers
        </p>
        <p className={note}>
          Planning rule: both printers profitable and at least 80% utilized in
          each of four weeks, two planned days of backlog and payback within 12
          months. Assumes additional sold hours earn the recent hourly
          contribution. Check refunds, overhead and recurring demand before
          purchasing.
        </p>
      </section>
      <section className={card}>
        <h2 className="text-xl font-bold">Filament replenishment</h2>
        {!supplies.length && <p>No spools recorded.</p>}
        {supplies.map((s) => (
          <div
            key={s.id}
            className="flex flex-wrap justify-between gap-3 border-t border-white/10 pt-3"
          >
            <div>
              {s.label}
              <p className={note}>
                {s.grams} g left · {s.used} g used in 28 days ·{" "}
                {s.days === null ? "No usage trend" : s.days + " days left"}
              </p>
            </div>
            <strong className={s.order ? "text-amber-300" : "text-emerald-300"}>
              {s.order
                ? s.grams
                  ? "Order " + s.grams + " g"
                  : "Check low stock"
                : "Stock OK"}
            </strong>
          </div>
        ))}
        <p className={note}>
          Reorder when stock reaches the low threshold plus expected usage
          during delivery. Suggested grams include seven extra days. Usage
          includes waste.
        </p>
      </section>
      <section className={card}>
        <h2 className="text-xl font-bold">Planning inputs</h2>
        <p className={note}>
          Defaults assume eight available hours per printer every day and seven
          days for delivery. Purchase cost recovery uses recorded run revenue
          less material and entered expenses. Exclude equipment depreciation
          from expenses when estimating payback.
        </p>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {labels.map((l, i) => (
            <label key={l} className="text-sm">
              {l}
              <input
                type="number"
                min={i < 2 ? 0.1 : 0}
                max={max[i]}
                step={i === 4 ? 1 : "any"}
                aria-invalid={!good(values[i], i)}
                value={values[i]}
                onChange={(e) => {
                  set(values.map((v, j) => (i === j ? e.target.value : v)));
                  msg("");
                }}
                className="mt-2 block w-full rounded-lg border border-white/20 bg-slate-950 p-3 text-white aria-invalid:border-amber-300"
              />
            </label>
          ))}
        </div>
        {!valid && (
          <p role="alert">
            Use 0.1–24 hours per printer, 0–120 whole delivery days and up to
            672 extra hours. Invalid fields use defaults.
          </p>
        )}
        <button
          disabled={!valid}
          onClick={() => {
            try {
              localStorage.setItem(storageKey, JSON.stringify(values));
              msg("Saved on this browser.");
            } catch {
              msg("Unable to save locally.");
            }
          }}
          className="rounded-lg bg-cyan-300 px-4 py-3 font-semibold text-slate-950 disabled:opacity-50"
        >
          Save on this browser
        </button>{" "}
        <span role="status">{notice}</span>
      </section>
    </main>
  );
}
