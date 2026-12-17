"use client";

import { useState } from "react";
import { MAX_CSV_BYTES, parseCollection } from "@/lib/retail/tcgplayer";
import { reviewImportRows, type ReviewedRow } from "@/lib/retail/intake-review";

const example = "Quantity,Name,Game,Set Name,Card Number,Printing,Condition,Language,Market Price\n2,Sol Ring,Magic,Commander Masters,396,Normal,NM,EN,1.25\n1,Example card,Pokemon,,,,,,";
const pageSize = 25;
export function IntakeReview() {
  const [rows, setRows] = useState<ReviewedRow[]>([]);
  const [source, setSource] = useState("");
  const [error, setError] = useState("");
  const [page, setPage] = useState(1);
  const [busy, setBusy] = useState(false);

  function review(text: string, label: string) {
    setRows([]);
    setPage(1);
    setSource("");
    setError("");
    try {
      const result = reviewImportRows(parseCollection(text));
      setRows(result);
      setSource(label);
    } catch (e) { setError(e instanceof Error ? e.message : "Could not parse CSV."); }
  }

  async function openFile(file: File) {
    setBusy(true);
    setRows([]);
    setError("");
    setSource("");
    setPage(1);
    try {
      if (file.size > MAX_CSV_BYTES) throw new Error("Choose a CSV smaller than 2 MB.");
      review(await file.text(), file.name);
    } catch (e) { setError(e instanceof Error ? e.message : "Could not read CSV."); }
    finally { setBusy(false); }
  }

  const blocked = rows.filter(r => r.blockingIssues.length > 0).length;
  const reviewNeeded = rows.filter(r => !r.blockingIssues.length && r.warnings.length > 0).length;
  const count = rows.reduce((n, r) => n + (r.quantityNumber ?? 0), 0);
  const pages = Math.max(1, Math.ceil(rows.length / pageSize));

  return (
    <section className="rounded-2xl border border-white/15 bg-card p-5 sm:p-7">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold">Scanner CSV intake</h2>
          <p className="mt-1 max-w-xl text-sm text-muted">Review card names, printings, quantities and reference prices before importing. Files are parsed locally in your browser, not uploaded or saved.</p>
        </div>
        <button disabled={busy} onClick={() => review(example, "Synthetic example — not store inventory")} className="rounded-lg border border-accent-secondary/60 px-4 py-2 text-sm font-semibold text-accent-secondary disabled:opacity-50">Load example</button>
      </div>
      <label className="mt-5 block rounded-xl border border-dashed border-white/30 bg-background/40 p-4">
        <span className="block text-sm font-semibold">Choose TCGplayer CSV export</span>
        <input disabled={busy} type="file" accept=".csv,text/csv" className="mt-2 max-w-full text-sm text-muted file:mr-3 file:rounded-md file:border-0 file:bg-accent file:px-3 file:py-2 file:font-semibold file:text-background" onChange={e => { const file=e.currentTarget.files?.[0]; e.currentTarget.value=""; if (file) void openFile(file); }} />
        <span className="mt-2 block text-xs text-muted">2 MB maximum · 5,000 rows per batch</span>
      </label>
      {busy && <p role="status" className="mt-3 text-sm text-muted">Reading file…</p>}
      {error && <p role="alert" className="mt-3 rounded-lg border border-red-400/50 bg-red-950/40 p-3 text-sm text-red-200">{error}</p>}
      {rows.length > 0 && <>
        <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-4">
          {[["CSV rows",rows.length],["Units reviewed",count],["Needs confirmation",reviewNeeded],["Invalid rows",blocked]].map(([label,value]) => (
            <div key={label} className="rounded-xl border border-white/10 bg-background/50 p-3">
              <p className="text-xs text-muted">{label}</p><p className="mt-1 text-xl font-bold tabular-nums">{value}</p>
            </div>
          ))}
        </div>
        <p className="mt-4 break-words text-sm text-muted">{source}</p>
        <div className="mt-3 overflow-x-auto rounded-lg border border-white/15">
          <table className="w-full min-w-[750px] border-collapse text-left text-sm">
            <thead className="bg-background/80 text-xs text-muted"><tr>{["Product","Set / printing","Condition / language","Qty","Ref. price","Review"].map(s=><th key={s} scope="col" className="p-3 font-semibold">{s}</th>)}</tr></thead>
            <tbody>{rows.slice((page-1)*pageSize,page*pageSize).map(r=><tr key={r.row} className="border-t border-white/10 align-top">
              <td className="p-3 font-medium">{r.name || "Missing name"}<div className="mt-1 text-xs text-muted">{r.game || "Unknown game"} · Row {r.row}</div></td>
              <td className="p-3">{r.set || "—"}<div className="mt-1 text-xs text-muted">{[r.number,r.finish].filter(Boolean).join(" · ") || "—"}</div></td>
              <td className="p-3">{r.condition || "—"}<div className="mt-1 text-xs text-muted">{r.language || "—"}</div></td>
              <td className="p-3 tabular-nums">{r.quantityNumber ?? "—"}</td>
              <td className="p-3 tabular-nums">{r.unitPriceCents===null?"—":(r.unitPriceCents/100).toLocaleString("en-US",{style:"currency",currency:"USD"})}</td>
              <td className="p-3 text-xs">{r.blockingIssues.length ? <span className="text-red-200">{r.blockingIssues.join(" ")}</span>:r.warnings.length ? <span className="text-amber-200">{r.warnings.join(" ")}</span>:<span className="text-emerald-200">Ready for catalog matching</span>}</td>
            </tr>)}</tbody>
          </table>
        </div>
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
          <button disabled={page<=1} onClick={()=>setPage(p=>p-1)} className="rounded-md border border-white/20 px-3 py-2 text-sm disabled:opacity-40">Previous</button>
          <p className="text-xs text-muted">Page {page} of {pages}</p>
          <button disabled={page>=pages} onClick={()=>setPage(p=>p+1)} className="rounded-md border border-white/20 px-3 py-2 text-sm disabled:opacity-40">Next</button>
        </div>
      </>}
      <div className="mt-5 rounded-xl bg-background/70 p-4 text-sm text-muted">
        <p className="font-semibold text-foreground">Publishing is disabled in Phase 1.</p>
        <p className="mt-1">CSV prices are references only. No catalog matches, stock changes, Square payments or orders are created from this screen.</p>
      </div>
    </section>
  );
}
