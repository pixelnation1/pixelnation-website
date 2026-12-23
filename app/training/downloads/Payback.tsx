"use client";

import { useState } from "react";

const fields = [
  ["Training, travel, tools and lost work ($)", "1100"],
  ["Outsourcing cost per job ($)", "85"],
  ["Parts and shipping per job ($)", "15"],
  ["Staff time per job ($)", "30"],
  ["Consumables and rework per job ($)", "10"],
  ["Eligible jobs per month", "5"],
] as const;
const example = fields.map(([,value]) => String(value));

export function Payback() {
  const [values, setValues] = useState<string[]>(example);
  const invalid = values.some((v,i) => !(i === 5 ? /^\d+$/ : /^\d+(\.\d{1,2})?$/).test(v) || Number(v) > 1000000);
  const [investment, outside, parts, labor, supplies] = values.map(v => Math.round(Number(v)*100));
  const volume = Number(values[5]);
  const savings = outside - parts - labor - supplies;
  const jobs = savings > 0 ? Math.ceil(investment / savings) : 0;
  const months = volume > 0 ? Math.ceil(jobs / volume) : 0;
  return (
    <section className="rounded-2xl border border-card-border bg-card p-5 sm:p-8">
      <h2 className="text-2xl font-bold">Would it pay to bring a repair in-house?</h2>
      <p className="mt-3 max-w-3xl text-muted">Replace the example with costs for one repair you outsource. Assume your customer price stays the same. Entries stay in your browser.</p>
      <div className="my-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {fields.map(([label],i) => (
          <label key={label} className="flex min-w-0 flex-col justify-between gap-2 text-sm font-medium">
            {label}
            <input type="number" min="0" max="1000000" step={i === 5 ? 1 : 0.01} value={values[i]}
              className="w-full rounded-lg border border-card-border bg-background px-4 py-3 text-base"
              onChange={e => setValues(values.map((v,j) => i === j ? e.target.value : v))}/>
          </label>
        ))}
      </div>
      <div aria-live="polite" className="rounded-xl bg-background p-5">
        {invalid ? <p>Enter amounts from 0 to 1,000,000 with up to two decimal places and a whole number of jobs.</p>
          : savings <= 0 ? <p>At these costs, moving the work in-house offers no savings per job.</p>
          : <><p className="text-xl font-bold text-accent-secondary">${(savings / 100).toFixed(2)} saved per job</p>
            <p className="mt-2">{investment === 0 ? "No upfront cost to recover." : volume === 0 ? "With zero jobs per month, there is no payback date." :
              `Recover the upfront cost after ${jobs} ${jobs === 1 ? "job" : "jobs"}, during month ${months} at this volume.`}</p></>}
      </div>
      <p className="mt-4 text-sm text-muted">Savings equal the outside cost less parts, staff time, supplies and rework. The estimate rounds up to whole jobs and assumes steady demand.</p>
      <button type="button" onClick={() => setValues(example)} className="mt-4 min-h-11 font-semibold underline">Restore example</button>
    </section>
  );
}
