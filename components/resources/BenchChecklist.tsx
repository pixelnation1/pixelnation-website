"use client";

import { useState } from "react";
import { BENCH_CHECKLIST } from "@/lib/technician-resources";

export function BenchChecklist() {
  const [selected, setSelected] = useState<string[]>([]);
  const all = BENCH_CHECKLIST.flatMap(group => group.items);
  const count = selected.length;
  function toggle(item: string) {
    setSelected(previous => previous.includes(item) ? previous.filter(i => i !== item) : [...previous, item]);
  }
  return <div>
    <div className="mb-6 rounded-xl border border-card-border bg-card p-4 print:border-0 print:bg-white print:px-0">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="font-semibold" aria-live="polite">{count} of {all.length} items checked</p>
        <div className="flex flex-wrap gap-2 print:hidden">
          <button type="button" onClick={() => window.print()} className="min-h-11 rounded-lg bg-accent px-5 py-2 text-sm font-semibold text-background hover:bg-accent-hover">Print / save as PDF</button>
          <button type="button" onClick={() => setSelected([])} className="min-h-11 rounded-lg border border-card-border px-4 text-sm font-semibold hover:border-accent-secondary">Reset checklist</button>
        </div>
      </div>
      <progress className="mt-3 block h-2 w-full accent-current print:hidden" value={count} max={all.length} aria-label="Checklist progress"/>
      <p className="mt-2 text-xs text-muted print:hidden">Check the gear you already have. Your selections stay on this page until you refresh; print or save a copy to keep them.</p>
    </div>
    <div className="grid gap-5 md:grid-cols-2 print:block">
      {BENCH_CHECKLIST.map(group => <fieldset key={group.title} className="rounded-xl border border-card-border bg-card px-5 pb-5 pt-2 print:mb-4 print:break-inside-avoid print:border-gray-500 print:bg-white">
        <legend className="px-2 text-lg font-bold">{group.title}</legend>
        {group.items.map(item => <label key={item} className="mt-3 flex min-h-10 cursor-pointer items-start gap-3 text-sm">
          <input type="checkbox" checked={selected.includes(item)} onChange={() => toggle(item)} className="mt-0.5 h-5 w-5 shrink-0 accent-current print:hidden"/>
          <span className="hidden shrink-0 font-mono print:inline" aria-hidden="true">[{selected.includes(item) ? "x" : " "}]</span>
          <span>{item}</span>
        </label>)}
      </fieldset>)}
    </div>
  </div>;
}
