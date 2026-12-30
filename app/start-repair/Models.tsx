"use client";

import { useState } from "react";

import { matchesModel } from "@/lib/model-search";

export function Models({ models, base }: { models: string[]; base: string }) {
  const [query, setQuery] = useState("");
  const results = models.filter(model => matchesModel(model, query));
  return (
    <>
      {models.length > 10 && (
        <input
          type="search"
          id="model-search"
          autoCapitalize="none"
          autoComplete="off"
          spellCheck={false}
          enterKeyHint="search"
          onKeyDown={event => {
            if (event.key === "Escape") setQuery("");
            if (event.key === "Enter") event.currentTarget.blur();
          }}
          aria-label="Search models"
          placeholder="Search by model"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          className="mb-4 w-full rounded-xl border border-white/30 bg-background px-4 py-3 text-base focus:border-accent"
        />
      )}
      {query && results.length > 0 && (
        <p role="status" className="mb-3 text-sm text-muted">
          {results.length} {results.length === 1 ? "match" : "matches"}. Choose your model below.
        </p>
      )}
      {!results.length && (
        <p role="status" className="text-muted">
          No matching model. <a className="inline-flex min-h-11 items-center text-accent underline" href={base + "other"}>Enter your device details for a quote</a>.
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
