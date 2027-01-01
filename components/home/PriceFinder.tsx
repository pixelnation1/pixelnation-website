"use client";

import Link from "next/link";
import { useState,useEffect } from "react";
import { matchesModel } from "@/lib/model-search";
import {repairs} from "@/lib/price-match";
import {amount} from "@/lib/repair-options";
import {retail,type Rates} from "@/lib/retail-rates";
import {fetchRates} from "@/lib/price-client";

const featured = ["PlayStation 5", "Xbox Series X", "Nintendo Switch"].map((model) =>
  repairs.find((r) => r.model === model && r.item.id === (model === "Nintendo Switch" ? "port" : "hdmi")),
);

const phoneExamples = repairs.filter(r => r.model === "iPhone 15").slice(0, 3);

export function PriceFinder({pixel=false,initial="",phone=false}:{pixel?:boolean;initial?:string;phone?:boolean}) {
  const [rates,set]=useState<Rates|null|undefined>(undefined);
  useEffect(()=>{
    let id=0;
    const refresh=()=>{const ticket=++id;void fetchRates().then(r=>{if(ticket===id)set(r)})};
    refresh();
    window.addEventListener("focus",refresh);
    return ()=>{id++;window.removeEventListener("focus",refresh)};
  },[]);
  const link=(url:string)=>pixel?url+"&via=pixel":url;

  const [query, setQuery] = useState(initial);
  const words = query.trim().toLowerCase().split(/\s+/).filter(Boolean);
  const matches = words.length
    ? repairs
        .filter(({ model, item }) =>
          words.every((word) => matchesModel(model, word) || item.label.toLowerCase().includes(word)),
        )
        .sort((a, b) => a.model.length - b.model.length)
    : [];

  return (
    <div className="grid items-start gap-4 lg:grid-cols-[minmax(0,1fr)_minmax(0,2.1fr)] lg:gap-10">
      <div>
        <h2 className="text-2xl font-bold tracking-tight sm:text-3xl">Check repair prices</h2>
        <p className="mt-1 text-sm leading-relaxed text-muted">
          {rates===null?"Prices unavailable. Choose a repair for a quote.":"Search phone and console repairs."} Labor included. Tax and shipping are extra.
        </p>
      </div>
      <div className="min-w-0">
        <label htmlFor="price-search" className="sr-only">
          Search phone and console repair prices
        </label>
        <div className="flex items-center gap-2 rounded-xl border border-white/25 bg-background px-4 focus-within:border-accent">
          <svg
            aria-hidden="true"
            width="20"
            height="20"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            className="shrink-0 text-accent-secondary"
          >
            <circle cx="10" cy="10" r="7" />
            <path d="m15 15 6 6" />
          </svg>
          <input
            id="price-search"
            type="search"
            maxLength={80}
            autoComplete="off"
            placeholder={phone ? "Try iPhone 15 or Galaxy S23" : "Try PS5 HDMI or iPhone 15"}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Escape") setQuery("");
            }}
            className="min-h-13 min-w-0 flex-1 bg-transparent text-base text-foreground placeholder:text-muted focus:outline-none"
          />
        </div>
        <p role="status" className={words.length ? "mt-2 text-sm text-muted" : "sr-only"}>
          {words.length
            ? matches.length
              ? matches.length > 6
                ? "First 6 matches. Add a model or repair to narrow results."
                : "Choose a repair to continue."
              : "No listed price found. Request a custom quote below."
            : "Common repairs"}
        </p>
        {!words.length ? (
          <div className="mt-1 grid gap-x-3 sm:flex sm:flex-wrap sm:justify-between">
            {(phone ? phoneExamples : featured).map(
              (r) =>
                r && (
                  <a
                    key={r.href}
                    href={link(r.href)}
                    className="inline-flex min-h-11 items-center justify-between gap-2 border-b border-white/10 text-sm font-medium hover:underline sm:border-0"
                  >
                    {r.model.replace("PlayStation ", "PS")} {r.item.label}{" "}
                    <strong className="text-accent">{rates===undefined?"…":amount(retail(r.item,r.model,rates))}</strong>
                  </a>
                ),
            )}
          </div>
        ) : (
          <div className="mt-2 divide-y divide-white/10 rounded-xl border border-white/15 bg-card px-4">
            {matches.slice(0, 6).map(({ model, item, href }) => (
              <a
                key={href}
                href={link(href)}
                className="flex min-h-14 items-center justify-between gap-3 py-3 text-sm hover:underline"
              >
                <span>
                  <strong>{model}</strong> · {item.label}
                  {item.note && <small className="block text-muted">{item.note}</small>}
                </span>
                <span className="shrink-0 font-bold text-accent">{rates===undefined?"…":amount(retail(item,model,rates))} →</span>
              </a>
            ))}
            <Link
              href="/contact?book=repair#contact-form"
              className="flex min-h-12 items-center text-sm font-semibold text-accent-secondary"
            >
              Request a custom quote →
            </Link>
          </div>
        )}
      </div>
    </div>
  );
}
