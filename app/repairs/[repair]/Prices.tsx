"use client";

import { useState } from "react";

type Row = {
  model: string;
  repairs: { href: string; label: string; price: string; note?: string }[];
};

function normalize(s: string) {
  return s
    .toLowerCase()
    .replaceAll("+", "plus")
    .replaceAll("samsung", "")
    .replace(/[^a-z0-9]/g, "");
}

export function Prices({ rows }: { rows: Row[] }) {
  const [search, setSearch] = useState("");
  const matches = rows.filter((row) =>
    normalize(row.model).includes(normalize(search)),
  );
  const limit = search.trim() ? matches.length : 6;
  const items = matches.map((row) => (
    <div key={row.model} className="grid gap-2 py-4 sm:grid-cols-[10rem_1fr]">
      <h3 className="font-semibold sm:pt-3">{row.model}</h3>
      <div className="grid gap-2">
        {row.repairs.map((r) => (
          <a
            key={r.href}
            href={r.href}
            aria-label={row.model + " " + r.label + " " + r.price}
            className="flex min-h-12 items-center justify-between gap-2 rounded-lg border border-white/10 bg-card px-3 py-2 hover:border-accent-secondary"
          >
            <span className="text-sm font-medium">
              {r.label}
              {r.note && (
                <span className="block text-xs text-muted">{r.note}</span>
              )}
            </span>
            <span className="shrink-0 font-bold text-accent">{r.price} →</span>
          </a>
        ))}
      </div>
    </div>
  ));
  return (
    <>
      {rows.length > 8 && (
        <input
          type="search"
          aria-label="Find your model"
          placeholder="Find your model"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="mb-4 w-full rounded-xl border border-white/30 bg-background px-4 py-3 focus:border-accent-secondary"
        />
      )}
      <div className="divide-y divide-white/15">
        {items.slice(0, limit)}
        {items.length > limit && (
          <details>
            <summary className="cursor-pointer py-4 font-semibold text-accent">
              Show {items.length - limit} more models
            </summary>
            <div className="divide-y divide-white/15">{items.slice(limit)}</div>
          </details>
        )}
        {!matches.length && (
          <p role="status" className="py-4">
            No matching model. Use the quote link below and tell us which device
            you have.
          </p>
        )}
      </div>
    </>
  );
}
