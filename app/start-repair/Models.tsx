"use client";

import { useState } from "react";

function normalize(value: string) {
  return value
    .toLowerCase()
    .replaceAll("+", "plus")
    .replace(/[^a-z0-9]/g, "");
}

const aliases: Record<string, string[]> = {
  "PlayStation 5": ["PS5", "PS 5"],
  "PlayStation 4": ["PS4", "PS 4"],
  "Xbox Series X": ["XSX"],
  "Xbox Series S": ["XSS"],
  "Xbox One": ["XB1"],
  "Nintendo Switch Lite": ["Switch Lite", "NS Lite"],
  "Nintendo Switch OLED": ["Switch OLED"],
};

export function Models({ models, base }: { models: string[]; base: string }) {
  const [query, setQuery] = useState("");
  const term = normalize(query).replace(/^samsunggalaxy/, "galaxy").replace(/^samsung/, "").replace(/^apple/, "");
  const results = models.filter((model) =>
    [model, ...(aliases[model] ?? [])].some(name => normalize(name).includes(term)),
  );
  return (
    <>
      {models.length > 10 && (
        <input
          type="search"
          aria-label="Search models"
          placeholder="Search by model"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          className="mb-4 w-full rounded-xl border border-white/30 bg-background px-4 py-3 text-base focus:border-accent"
        />
      )}
      {!results.length && (
        <p role="status" className="text-muted">
          No matching model. <a className="underline" href={base + "other"}>Enter your device details for a quote</a>.
        </p>
      )}
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
        {results.map((model) => (
          <a
            key={model}
            href={base + encodeURIComponent(model)}
            className="flex min-h-16 items-center justify-center rounded-xl border border-white/20 bg-card p-3 text-center text-sm font-semibold hover:border-accent hover:text-accent"
          >
            {model}
          </a>
        ))}
      </div>
    </>
  );
}
