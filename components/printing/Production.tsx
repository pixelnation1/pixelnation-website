"use client";
import { demoKey } from "@/lib/print-lab/quote";
import { useEffect, useState } from "react";
import Link from "next/link";
import { printers, reference, money, type Job } from "@/lib/print-lab/jobs";
import type { Spool } from "@/lib/print-lab/costs";
import {
  totals,
  valid,
  type Run,
  type Ticket,
} from "@/lib/print-lab/production";
type Item = Pick<
  Job,
  "id" | "title" | "printer" | "stage" | "version" | "costs" | "quantity"
>;
type Props = {
  jobs: Item[];
  spools: Spool[];
  runs: Run[];
  orders: Ticket[];
  preview: boolean;
  now: number;
  starts: Record<string, number>;
};
const panel =
  "rounded-2xl border border-white/15 bg-white/[.035] p-5 space-y-4";
const button =
  "rounded-xl bg-cyan-300 px-4 py-3 font-semibold text-slate-950 disabled:opacity-40";
const field =
  "block rounded-lg border border-white/20 bg-slate-950 p-3 w-full text-white";
export function Production(p: Props) {
  const [state, setState] = useState(p);
  const { jobs, runs, orders, spools, starts, preview, now } = state;
  const [busy, setBusy] = useState(false),
    [notice, setNotice] = useState("");
  useEffect(() => {
    if (!preview) return;
    try {
      const sample = JSON.parse(sessionStorage.getItem(demoKey) || "null");
      if (
        sample?.stage !== "Queued" ||
        !Number.isInteger(sample.quantity) ||
        sample.quantity < 1 ||
        sample.quantity > 50
      )
        return;
      const id = "22222222-2222-4222-8222-222222222222";
      setState((old) =>
        old.jobs.some((j) => j.id === id)
          ? old
          : {
              ...old,
              jobs: [
                {
                  id,
                  version: 1,
                  title: "Custom model · Demo deposit",
                  printer: "",
                  stage: "Queued",
                  quantity: sample.quantity,
                },
                ...old.jobs,
              ],
            },
      );
    } catch {
      /* The rest of the preview works without storage. */
    }
  }, [preview]);
  const held = new Set(
    orders.filter((t) => t.state === "review").map((t) => t.job_id),
  );
  async function send(b: Record<string, unknown>) {
    if (busy) return;
    if (!valid(b)) {
      setNotice("Check quantities, prices and the reason for any failure.");
      return;
    }
    if (
      !preview &&
      !confirm(
        "Save this action? A finished run deducts filament and can send a pickup email.",
      )
    )
      return;
    setBusy(true);
    try {
      if (!preview) {
        const res = await fetch("/api/admin/print-lab/production", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(b),
        });
        const result = await res.json();
        if (!res.ok) {
          setNotice(result.message);
          return;
        }
        alert(result.message);
        location.reload();
        return;
      }
      const t = orders.find((t) => t.order_id === b.order);
      if (t) {
        setState({
          ...state,
          orders: orders.filter((x) => x !== t),
          jobs: [
            ...jobs,
            {
              title: t.items,
              id: crypto.randomUUID(),
              stage: b.action === "pick" ? "Ready" : "Queued",
              version: 1,
              printer: "",
              quantity: 1,
            },
          ],
        });
      } else {
        const j = jobs.find((j) => j.id === b.id)!;
        const start = b.action === "start",
          failed = b.action === "fail";
        const spool = spools.find((s) => s.id === b.spool);
        const grams = Number(b.grams);
        if (!start && (!spool || grams > spool.grams)) {
          setNotice("Insufficient filament on this spool.");
          return;
        }
        const next: Item = {
          ...j,
          version: j.version + 1,
          printer: start ? String(b.printer) : j.printer,
          stage: start ? "Printing" : failed ? "Queued" : "Ready",
        };
        setState({
          ...state,
          starts: { ...starts, [j.id]: Date.now() },
          jobs: jobs.map((x) => (x === j ? next : x)),
          spools: spools.map((s) =>
            s === spool ? { ...s, grams: s.grams - grams } : s,
          ),
          runs: !spool
            ? runs
            : [
                {
                  job_id: j.id,
                  printer: j.printer,
                  grams,
                  minutes: Number(b.minutes),
                  material: Math.round((spool.kg_cents * grams) / 1000),
                  failed,
                  reason: String(b.reason),
                  revenue: Number(b.revenue),
                  expenses: Number(b.expenses),
                },
                ...runs,
              ],
        });
      }
      setNotice("Preview updated. No inventory or emails changed.");
    } catch {
      setNotice("Could not verify save. Reload before retrying.");
    } finally {
      setBusy(false);
    }
  }
  return (
    <main className="mx-auto max-w-6xl space-y-6 px-4 py-10">
      <Link href="/admin/print-lab" className="text-accent">
        ← Print Lab
      </Link>
      <h1 className="text-4xl font-bold">Production</h1>
      <Link className="text-accent" href="/admin/print-lab/growth">
        Growth and capacity →
      </Link>
      {preview && (
        <p className="text-amber-300">Demo orders · Changes reset on reload</p>
      )}
      {notice && (
        <div
          role="status"
          className="sticky top-16 z-10 rounded-xl bg-cyan-950 p-4 text-white"
        >
          {notice}
        </div>
      )}
      {orders.length > 0 && (
        <section className={panel}>
          <h2 className="text-xl font-bold">Square pickup</h2>
          <p>
            Verify the full order in Square. Pull stocked items first. Queue
            only when printing is needed. Contact these customers through
            Square.
          </p>
          {orders.map((t) => (
            <div
              key={t.order_id}
              className="flex flex-wrap items-center gap-3 border-t border-white/10 pt-3"
            >
              <div className="grow break-all">
                {t.items}
                <div className="text-sm text-muted">{t.order_id}</div>
              </div>
              {t.state === "review" ? (
                <strong className="text-amber-300">
                  Refund review · Hold {t.job_id && reference(t.job_id)}
                </strong>
              ) : (
                <>
                  <button
                    disabled={busy}
                    className={button}
                    onClick={() => send({ action: "pick", order: t.order_id })}
                  >
                    Pulled from stock
                  </button>
                  <button
                    disabled={busy}
                    className="p-3 underline"
                    onClick={() => send({ action: "queue", order: t.order_id })}
                  >
                    Queue print
                  </button>
                </>
              )}
            </div>
          ))}
        </section>
      )}
      <p>
        Last 1,000 recorded runs · Profit uses entered net sales less spool cost
        and recorded expenses. Failed attempts count against the printer that
        ran them.
      </p>
      <div className="grid gap-4 lg:grid-cols-2">
        {printers.map((printer) => {
          const j = jobs.find(
            (j) => j.stage === "Printing" && j.printer === printer,
          );
          const s = totals(runs.filter((r) => r.printer === printer));
          const time = j && starts[j.id],
            hours = j?.costs?.hours;
          const end = time && hours ? time + hours * 3600000 : 0;
          return (
            <section key={printer} className={panel}>
              <div className="flex justify-between">
                <h2 className="text-2xl font-bold">{printer}</h2>
                <span className="text-cyan-300">
                  {j ? "Printing" : "Available"}
                </span>
              </div>
              <div className="flex flex-wrap gap-5">
                <strong>{money(s.profit)} profit</strong>
                <span>{s.hour === null ? "—" : money(s.hour)} / hr</span>
                <span>{s.waste} g waste</span>
              </div>
              {j && (
                <div
                  key={j.id}
                  className="space-y-3 border-t border-white/15 pt-4"
                >
                  <h3 className="text-lg font-bold">
                    {j.title} × {j.quantity}
                  </h3>
                  <p>
                    {reference(j.id)} ·{" "}
                    {end
                      ? (end < now
                          ? "Past estimate · "
                          : "Estimated finish · ") +
                        new Date(end).toLocaleString("en-US", {
                          timeZone: "America/Chicago",
                          dateStyle: "short",
                          timeStyle: "short",
                        }) +
                        " CT"
                      : "Set estimated machine hours in the job calculator for an ETA."}
                  </p>
                  {held.has(j.id) ? (
                    <p>On hold for refund review</p>
                  ) : (
                    <form
                      className="space-y-3"
                      onSubmit={(e) => {
                        e.preventDefault();
                        const f = new FormData(e.currentTarget);
                        const failed = f.get("outcome") === "fail";
                        void send({
                          action: failed ? "fail" : "finish",
                          id: j.id,
                          version: j.version,
                          spool: f.get("spool"),
                          grams: Number(f.get("grams")),
                          minutes: Number(f.get("minutes")),
                          reason: f.get("reason"),
                          expenses: Math.round(Number(f.get("expenses")) * 100),
                          revenue: failed
                            ? 0
                            : Math.round(Number(f.get("revenue")) * 100),
                        });
                      }}
                    >
                      <label className="block">
                        Spool
                        <select
                          required
                          name="spool"
                          className={field}
                          defaultValue=""
                        >
                          <option value="">Choose material</option>
                          {spools.map((s) => (
                            <option key={s.id} value={s.id}>
                              {s.label} · {s.grams} g
                            </option>
                          ))}
                        </select>
                      </label>
                      <div className="grid gap-3 sm:grid-cols-2">
                        {[
                          ["grams", "Grams used"],
                          ["minutes", "Actual minutes"],
                          ["expenses", "Labor, machine & fees ($)"],
                          ["revenue", "Net sales excl. tax ($)"],
                        ].map(([key, label], i) => (
                          <label key={key}>
                            {label}
                            <input
                              required
                              type="number"
                              className={field}
                              name={key}
                              min={i < 2 ? 1 : 0}
                              step={i < 2 ? 1 : 0.01}
                              defaultValue={
                                key === "minutes" && time
                                  ? Math.max(
                                      1,
                                      Math.round((now - time) / 60000),
                                    )
                                  : undefined
                              }
                            />
                          </label>
                        ))}
                      </div>
                      <p className="text-sm text-muted">
                        Log material here only once. For failures enter $0 sales
                        and explain why. Failure requeues the job.
                      </p>
                      <input
                        className={field}
                        name="reason"
                        maxLength={240}
                        placeholder="Failure reason or run notes"
                        aria-label="Run notes"
                      />
                      <select
                        className={field}
                        name="outcome"
                        required
                        defaultValue=""
                        aria-label="Outcome"
                      >
                        <option value="">Choose outcome</option>
                        <option value="finish">
                          Finished · Ready for pickup
                        </option>
                        <option value="fail">
                          Failed · Record waste and retry
                        </option>
                      </select>
                      <button disabled={busy} className={button}>
                        Record run
                      </button>
                    </form>
                  )}
                </div>
              )}
            </section>
          );
        })}
      </div>
      <section className={panel}>
        <h2 className="text-xl font-bold">Print queue</h2>
        {!jobs.some((j) => j.stage === "Queued") && <p>No jobs waiting.</p>}
        {jobs
          .filter((j) => j.stage === "Queued")
          .reverse()
          .map((j) => (
            <div key={j.id} className="flex flex-wrap items-center gap-3">
              <div className="grow">
                {j.title} × {j.quantity} · {reference(j.id)}{" "}
                {j.costs?.hours ? "· " + j.costs.hours + " hr" : ""}
              </div>
              {held.has(j.id)
                ? "Refund hold"
                : printers.map((name) => (
                    <button
                      key={name}
                      className={button}
                      disabled={
                        busy ||
                        jobs.some(
                          (x) => x.printer === name && x.stage === "Printing",
                        )
                      }
                      onClick={() =>
                        send({
                          id: j.id,
                          version: j.version,
                          action: "start",
                          printer: name,
                        })
                      }
                    >
                      Start · {name}
                    </button>
                  ))}
            </div>
          ))}
      </section>
      <section className={panel}>
        <h2 className="text-xl font-bold">Job results</h2>
        {!runs.length && <p>Record a run to see profit and waste here.</p>}
        {Array.from(new Set(runs.map((r) => r.job_id))).map((id) => {
          const list = runs.filter((r) => r.job_id === id),
            s = totals(list);
          return (
            <details key={id}>
              <summary className="cursor-pointer">
                {jobs.find((j) => j.id === id)?.title} · {reference(id)} ·{" "}
                {money(s.profit)} · {s.minutes} min · {s.waste} g waste
              </summary>
              {list.map((r, i) => (
                <p key={i}>
                  {r.printer} · {r.failed ? "Failed" : "Finished"} · {r.grams} g
                  · {money(r.material + r.expenses)} cost · {money(r.revenue)}{" "}
                  sales · {r.reason}
                </p>
              ))}
            </details>
          );
        })}
      </section>
    </main>
  );
}
