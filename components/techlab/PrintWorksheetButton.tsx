"use client";
export function PrintWorksheetButton() {
  return <button type="button" onClick={() => window.print()} className="inline-flex min-h-11 items-center justify-center rounded-lg bg-accent px-5 py-3 text-sm font-semibold text-background hover:bg-accent-hover print:hidden">Print / save as PDF</button>;
}
