"use client";

import { lazy, Suspense, useRef, useState } from "react";
import type { loadPrint } from "@/lib/print-reader";
const ModelPreview = lazy(() => import("./ModelPreview"));

export function ModelField({ onChange, preview }: {
  onChange: (data: string, busy: boolean) => void;
  preview: boolean;
}) {
  const [model, setModel] = useState<Awaited<ReturnType<typeof loadPrint>> | null>(null);
  const [message, setMessage] = useState("");
  const input = useRef<HTMLInputElement>(null);
  const version = useRef(0);
  function clear() {
    version.current++;
    if (input.current) input.current.value = "";
    setModel(null); setMessage(""); onChange("",false);
  }
  const size = model?.dimensions.map(n => Number(n.toFixed(2))).join(" × ");
  const low = (model?.cm3 || 0) * 1.24 * 0.2;
  const high = low * 2;
  return <div className="space-y-3 rounded-xl border border-white/20 p-4">
    <label htmlFor="lab-model" className="block font-semibold">Add a 3D model (optional)</label>
    <p className="text-sm text-muted">STL in millimeters or single-mesh 3MF · Up to 8 MB and 45,000 triangles. For assemblies or larger files, use the link below.</p>
    <input type="file" id="lab-model" ref={input} accept=".stl,.3mf" className="w-full min-w-0 text-sm file:mr-2 file:rounded-lg file:bg-background file:p-3 file:text-accent" onChange={async e => {
      const file = e.target.files?.[0];
      if (!file) { clear(); return; }
      const token = ++version.current;
      onChange("",true); setModel(null); setMessage("Reading model on this device…");
      try {
        const { loadPrint } = await import("@/lib/print-reader");
        const result = await loadPrint(file);
        if (token !== version.current) return;
        setModel(result); setMessage(""); onChange(result.encoded,false);
      } catch (error) {
        if (token !== version.current) return;
        clear();
        setMessage((error instanceof Error && /^(Choose|For assemblies|Check|Use |This model|Unsupported|Incomplete)/.test(error.message) ? error.message : "Unable to read that model.") + " No file attached.");
      }
    }} />
    <p role="status" className="text-sm text-accent">{message}</p>
    {model && <>
      <Suspense fallback={<p>Loading 3D view…</p>}><ModelPreview vertices={model.vertices} /></Suspense>
      <p className="font-semibold">{size} mm · {(model.vertices.length/9).toLocaleString("en-US")} triangles</p>
      <input name="meshSize" type="hidden" value={size} />
      {model.cm3 > 0 && high >= 1 ? <div className="rounded-lg bg-background p-3 text-sm">
        <p className="font-semibold text-accent-secondary">Rough PLA estimate per piece</p>
        <p className="mt-1">{Math.max(1,Math.round(low))}–{Math.ceil(high)} g · {Math.max(1,Math.round(low/18*60))}–{Math.ceil(high/8*60)} minutes</p>
        <p className="mt-2 text-xs text-muted">Assumes 20–40% of solid volume at 1.24 g/cm³ and 8–18 g/hour. Supports, color changes and finishing are extra. We’ll check the slicer before quoting.</p>
      </div> : <p className="text-sm text-muted">We’ll check material and time in the slicer.</p>}
      <p className="text-sm text-muted">{preview ? "Preview only. Your file stays on this device." : "Submitting sends a geometry-only STL to the shop by email. Colors and slicer settings are omitted."}</p>
      <label className="flex gap-2 text-sm"><input type="checkbox" required name="modelRights" />I have permission to share and print this model.</label>
    </>}
    {(model || message) && <button type="button" onClick={clear} className="min-h-11 text-sm text-accent underline">Clear model</button>}
  </div>;
}
